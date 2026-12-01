/**
 * Liquid ink effect for a headline.
 *
 * A small stable-fluids solver (advect, splat, divergence, pressure, gradient)
 * runs on the GPU at a quarter of the canvas resolution. The headline glyphs are
 * painted into a texture, and every pixel shows the ink from upstream in the
 * flow, so moving the pointer bends and smears the letters like wet ink.
 * Fast strokes heat the ink up to the accent colour and leave a trail.
 */

export interface InkColors {
	/** Final ink colour. */
	ink: string;
	/** Colour the ink has before it is tinted (see `tint`). */
	draft: string;
	/** Colour of fast-moving ink and its trail. */
	hot: string;
}

export interface InkFluidOptions {
	colors: InkColors;
	/** Area the idle sweep travels through, in viewport coordinates. */
	sweepArea?: () => DOMRect | null;
}

const SIM_SCALE = 0.25;
const PRESSURE_ITERATIONS = 20;
/** Velocity kept per 60 fps frame. */
const DISSIPATION = 0.975;
/** Share of the pointer speed injected into the flow per frame. */
const POINTER_FORCE = 0.35;
/** Pointer influence radius in CSS pixels. */
const CURSOR_RADIUS = 70;
/** How far the ink is carried by the flow, in seconds of travel. */
const PUSH = 0.09;
/** Flow speed (simulation px/s) at which the ink is fully heated. */
const HOT_SPEED = 140;
const IDLE_BEFORE_SWEEP = 6000;
const SWEEP_DURATION = 2400;

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
`;

const ADVECT = `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
  vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  outColor = vec4(uDissipation * texture(uVelocity, from).xy, 0.0, 1.0);
}`;

const SPLAT = `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uPoint;
uniform vec2 uForce;
uniform float uRadius;
uniform float uAspect;
void main() {
  vec2 d = vUv - uPoint;
  d.x *= uAspect;
  float falloff = exp(-dot(d, d) / uRadius);
  outColor = vec4(texture(uVelocity, vUv).xy + uForce * falloff, 0.0, 1.0);
}`;

const DIVERGENCE = `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float t = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

const PRESSURE = `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float div = texture(uDivergence, vUv).x;
  outColor = vec4((l + r + b + t - div) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 v = texture(uVelocity, vUv).xy - 0.5 * vec2(r - l, t - b);
  outColor = vec4(v, 0.0, 1.0);
}`;

const INK = `${HEAD}
uniform sampler2D uLetters;
uniform sampler2D uVelocity;
uniform vec2 uSimSize;
uniform float uPush;
uniform float uHotSpeed;
uniform vec3 uInk;
uniform vec3 uDraft;
uniform vec3 uHot;
uniform float uTint;
uniform float uIntro;
uniform float uLeave;
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 15731.743);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float easeOutBack(float t) {
  float s = t - 1.0;
  return 1.0 + 2.2 * s * s * s + 1.2 * s * s;
}

void main() {
  vec2 v = texture(uVelocity, vUv).xy;
  vec2 push = v / uSimSize * uPush;

  // Pour in: the word drops from above in soft vertical bands, each band
  // landing on its own beat with a small overshoot and a sideways wobble.
  float delay = noise(vec2(vUv.x * 11.0, 2.3)) * 0.5;
  float landed = clamp(((1.0 - uIntro) - delay) / 0.5, 0.0, 1.0);
  float drop = 1.0 - easeOutBack(landed);
  vec2 pour = vec2(sin(vUv.y * 20.0 + uTime * 6.0) * 0.006 * abs(drop), drop * 0.95);

  // Melt away: bands rise at their own speed and drift as they go.
  float lift = uLeave * (0.3 + 0.7 * noise(vec2(vUv.x * 8.0, 9.1)));
  vec2 melt = vec2((noise(vUv * vec2(4.0, 2.0) + uTime * 0.25) - 0.5) * 0.07 * uLeave, lift * 0.85);

  vec2 uv = vUv - push - pour - melt;
  float ink = texture(uLetters, uv).a;
  float trail = texture(uLetters, uv - push * 1.5).a;
  float smear = clamp(trail - ink, 0.0, 1.0);
  float heat = smoothstep(0.2, 1.0, length(v) / uHotSpeed);
  vec3 base = mix(uDraft, uInk, uTint);
  vec3 colour = mix(base, uHot, clamp(heat * 0.9 + smear, 0.0, 1.0));
  float alpha = max(ink, smear * 0.9) * (1.0 - smoothstep(0.5, 1.0, uLeave));
  outColor = vec4(colour * alpha, alpha);
}`;

type GL = WebGL2RenderingContext;

interface Target {
	texture: WebGLTexture;
	framebuffer: WebGLFramebuffer;
}

interface PingPong {
	read: Target;
	write: Target;
	swap(): void;
}

class Program {
	readonly program: WebGLProgram;
	private readonly locations = new Map<string, WebGLUniformLocation | null>();

	constructor(
		private readonly gl: GL,
		vertex: WebGLShader,
		fragmentSource: string,
	) {
		const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
		const program = gl.createProgram();
		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.bindAttribLocation(program, 0, "aPosition");
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
		}
		this.program = program;
	}

	uniform(name: string) {
		if (!this.locations.has(name)) {
			this.locations.set(name, this.gl.getUniformLocation(this.program, name));
		}
		return this.locations.get(name) ?? null;
	}
}

function compile(gl: GL, type: number, source: string) {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("Shader creation failed");
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compile failed");
	}
	return shader;
}

function hexToRgb(hex: string): [number, number, number] {
	const value = Number.parseInt(hex.trim().replace("#", ""), 16);
	return [
		((value >> 16) & 255) / 255,
		((value >> 8) & 255) / 255,
		(value & 255) / 255,
	];
}

export class InkFluid {
	private readonly gl: GL;
	private readonly programs: Record<
		"advect" | "splat" | "divergence" | "pressure" | "gradient" | "ink",
		Program
	>;
	private readonly letters: WebGLTexture;
	private readonly sheet = document.createElement("canvas");
	private readonly ink: [number, number, number];
	private readonly draft: [number, number, number];
	private readonly hot: [number, number, number];

	/** 1 = word not poured in yet, 0 = settled. */
	intro = 0;
	/** 0 = in place, 1 = fully melted away. */
	leave = 0;
	/** 0 = draft colour, 1 = ink colour. */
	tint = 1;
	/** The idle sweep only runs while this is true. */
	sweepEnabled = true;
	private time = 0;

	private velocity!: PingPong;
	private pressure!: PingPong;
	private divergence!: Target;
	private simWidth = 1;
	private simHeight = 1;

	private raf = 0;
	private lastFrame = 0;
	private running = false;

	private pointer: { x: number; y: number } | null = null;
	private pendingForce: {
		x: number;
		y: number;
		dx: number;
		dy: number;
	} | null = null;
	private lastPointerTime = performance.now();
	private sweepStart = Number.NEGATIVE_INFINITY;
	private sweepForward = true;

	private constructor(
		private readonly canvas: HTMLCanvasElement,
		gl: GL,
		private readonly options: InkFluidOptions,
	) {
		this.gl = gl;
		this.ink = hexToRgb(options.colors.ink);
		this.draft = hexToRgb(options.colors.draft);
		this.hot = hexToRgb(options.colors.hot);

		const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
		this.programs = {
			advect: new Program(gl, vertex, ADVECT),
			splat: new Program(gl, vertex, SPLAT),
			divergence: new Program(gl, vertex, DIVERGENCE),
			pressure: new Program(gl, vertex, PRESSURE),
			gradient: new Program(gl, vertex, GRADIENT),
			ink: new Program(gl, vertex, INK),
		};

		// One triangle that covers the whole viewport.
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, 3, -1, -1, 3]),
			gl.STATIC_DRAW,
		);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

		this.letters = this.createTexture();
		this.resize();
	}

	/** Returns null when the browser cannot run the simulation. */
	static create(canvas: HTMLCanvasElement, options: InkFluidOptions) {
		const gl = canvas.getContext("webgl2", {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false,
			depth: false,
			stencil: false,
		});
		if (!gl?.getExtension("EXT_color_buffer_float")) return null;
		try {
			return new InkFluid(canvas, gl, options);
		} catch (error) {
			console.warn("Ink effect disabled:", error);
			return null;
		}
	}

	resize() {
		const { gl, canvas } = this;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.max(1, Math.round(rect.width * dpr));
		canvas.height = Math.max(1, Math.round(rect.height * dpr));

		const simWidth = Math.max(16, Math.round(rect.width * SIM_SCALE));
		const simHeight = Math.max(16, Math.round(rect.height * SIM_SCALE));
		if (
			simWidth === this.simWidth &&
			simHeight === this.simHeight &&
			this.velocity
		)
			return;

		for (const target of [
			this.velocity?.read,
			this.velocity?.write,
			this.pressure?.read,
			this.pressure?.write,
			this.divergence,
		]) {
			if (!target) continue;
			gl.deleteTexture(target.texture);
			gl.deleteFramebuffer(target.framebuffer);
		}

		this.simWidth = simWidth;
		this.simHeight = simHeight;
		this.velocity = this.createPingPong(gl.RG16F, gl.RG);
		this.pressure = this.createPingPong(gl.R16F, gl.RED);
		this.divergence = this.createTarget(gl.R16F, gl.RED);
	}

	/** Paints the glyphs into the letters texture at their on-screen positions. */
	drawLetters(glyphs: HTMLElement[]) {
		const { gl, canvas, sheet } = this;
		sheet.width = canvas.width;
		sheet.height = canvas.height;
		const ctx = sheet.getContext("2d");
		if (!ctx || glyphs.length === 0) return;

		const bounds = canvas.getBoundingClientRect();
		const scale = canvas.width / Math.max(1, bounds.width);
		const style = getComputedStyle(glyphs[0]);
		// Include any CSS transform scale on the word.
		const transformScale =
			glyphs[0].getBoundingClientRect().height /
			Math.max(1, glyphs[0].offsetHeight);
		ctx.clearRect(0, 0, sheet.width, sheet.height);
		ctx.font = `${style.fontWeight} ${Number.parseFloat(style.fontSize) * scale * transformScale}px ${style.fontFamily}`;
		ctx.fillStyle = "#fff";
		ctx.textBaseline = "alphabetic";

		for (const glyph of glyphs) {
			const text = glyph.textContent ?? "";
			const rect = glyph.getBoundingClientRect();
			const metrics = ctx.measureText(text);
			const contentHeight =
				metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
			// CSS centres the font's content area inside the line box.
			const baseline =
				(rect.top - bounds.top) * scale +
				(rect.height * scale - contentHeight) / 2 +
				metrics.fontBoundingBoxAscent;
			ctx.fillText(text, (rect.left - bounds.left) * scale, baseline);
		}

		gl.bindTexture(gl.TEXTURE_2D, this.letters);
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
		this.render();
	}

	/** Pointer position in viewport coordinates. */
	pointerMove(clientX: number, clientY: number) {
		this.lastPointerTime = performance.now();
		this.sweepStart = Number.NEGATIVE_INFINITY;
		this.movePoint(clientX, clientY);
	}

	pointerLeave() {
		this.pointer = null;
	}

	start() {
		if (this.running) return;
		this.running = true;
		this.lastFrame = performance.now();
		this.raf = requestAnimationFrame(this.frame);
	}

	stop() {
		this.running = false;
		cancelAnimationFrame(this.raf);
	}

	destroy() {
		this.stop();
		this.gl.getExtension("WEBGL_lose_context")?.loseContext();
	}

	private movePoint(clientX: number, clientY: number) {
		const rect = this.canvas.getBoundingClientRect();
		const x = (clientX - rect.left) / rect.width;
		const y = 1 - (clientY - rect.top) / rect.height;
		if (this.pointer) {
			const dx = x - this.pointer.x;
			const dy = y - this.pointer.y;
			const pending = this.pendingForce;
			this.pendingForce = {
				x,
				y,
				dx: dx + (pending?.dx ?? 0),
				dy: dy + (pending?.dy ?? 0),
			};
		}
		this.pointer = { x, y };
	}

	private updateSweep(now: number) {
		if (!this.sweepEnabled || this.intro > 0 || this.leave > 0.01) {
			this.lastPointerTime = Math.max(
				this.lastPointerTime,
				now - IDLE_BEFORE_SWEEP / 2,
			);
			return;
		}
		const area = this.options.sweepArea?.();
		if (!area) return;

		if (this.sweepStart === Number.NEGATIVE_INFINITY) {
			if (now - this.lastPointerTime < IDLE_BEFORE_SWEEP) return;
			this.sweepStart = now;
			this.pointer = null;
		}

		const t = (now - this.sweepStart) / SWEEP_DURATION;
		if (t >= 1) {
			this.sweepStart = Number.NEGATIVE_INFINITY;
			this.lastPointerTime = now;
			this.sweepForward = !this.sweepForward;
			this.pointer = null;
			return;
		}

		const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
		const progress = this.sweepForward ? eased : 1 - eased;
		const x = area.left + area.width * (0.02 + 0.96 * progress);
		const y =
			area.top + area.height * (0.5 + 0.3 * Math.sin(t * Math.PI * 2.5));
		this.movePoint(x, y);
	}

	private frame = (now: number) => {
		if (!this.running) return;
		const dt = Math.min((now - this.lastFrame) / 1000, 1 / 30);
		this.lastFrame = now;
		this.time += dt;
		this.updateSweep(now);
		this.step(dt);
		this.render();
		this.raf = requestAnimationFrame(this.frame);
	};

	private step(dt: number) {
		if (dt <= 0) return;
		const { gl, programs, velocity, pressure, divergence } = this;
		const texel = [1 / this.simWidth, 1 / this.simHeight] as const;
		gl.viewport(0, 0, this.simWidth, this.simHeight);
		gl.disable(gl.BLEND);

		if (this.pendingForce) {
			const { x, y, dx, dy } = this.pendingForce;
			this.pendingForce = null;
			const rect = this.canvas.getBoundingClientRect();
			const radius = CURSOR_RADIUS / Math.max(1, rect.height);
			this.use(programs.splat);
			this.bind(programs.splat, "uVelocity", velocity.read.texture, 0);
			gl.uniform2f(programs.splat.uniform("uPoint"), x, y);
			// Pointer travel in simulation pixels per second.
			gl.uniform2f(
				programs.splat.uniform("uForce"),
				((dx * this.simWidth) / dt) * POINTER_FORCE,
				((dy * this.simHeight) / dt) * POINTER_FORCE,
			);
			gl.uniform1f(programs.splat.uniform("uRadius"), radius * radius);
			gl.uniform1f(
				programs.splat.uniform("uAspect"),
				this.simWidth / this.simHeight,
			);
			this.draw(velocity.write);
			velocity.swap();
		}

		this.use(programs.advect);
		this.bind(programs.advect, "uVelocity", velocity.read.texture, 0);
		gl.uniform2f(programs.advect.uniform("uTexel"), ...texel);
		gl.uniform1f(programs.advect.uniform("uDt"), dt);
		gl.uniform1f(
			programs.advect.uniform("uDissipation"),
			DISSIPATION ** (dt * 60),
		);
		this.draw(velocity.write);
		velocity.swap();

		this.use(programs.divergence);
		this.bind(programs.divergence, "uVelocity", velocity.read.texture, 0);
		gl.uniform2f(programs.divergence.uniform("uTexel"), ...texel);
		this.draw(divergence);

		this.use(programs.pressure);
		gl.uniform2f(programs.pressure.uniform("uTexel"), ...texel);
		this.bind(programs.pressure, "uDivergence", divergence.texture, 1);
		for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
			this.bind(programs.pressure, "uPressure", pressure.read.texture, 0);
			this.draw(pressure.write);
			pressure.swap();
		}

		this.use(programs.gradient);
		this.bind(programs.gradient, "uPressure", pressure.read.texture, 0);
		this.bind(programs.gradient, "uVelocity", velocity.read.texture, 1);
		gl.uniform2f(programs.gradient.uniform("uTexel"), ...texel);
		this.draw(velocity.write);
		velocity.swap();
	}

	private render() {
		const { gl, programs } = this;
		const program = programs.ink;
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.viewport(0, 0, this.canvas.width, this.canvas.height);
		this.use(program);
		this.bind(program, "uLetters", this.letters, 0);
		this.bind(program, "uVelocity", this.velocity.read.texture, 1);
		gl.uniform2f(program.uniform("uSimSize"), this.simWidth, this.simHeight);
		gl.uniform1f(program.uniform("uPush"), PUSH);
		gl.uniform1f(program.uniform("uHotSpeed"), HOT_SPEED);
		gl.uniform3f(program.uniform("uInk"), ...this.ink);
		gl.uniform3f(program.uniform("uHot"), ...this.hot);
		gl.uniform3f(program.uniform("uDraft"), ...this.draft);
		gl.uniform1f(program.uniform("uTint"), this.tint);
		gl.uniform1f(program.uniform("uIntro"), this.intro);
		gl.uniform1f(program.uniform("uLeave"), this.leave);
		gl.uniform1f(program.uniform("uTime"), this.time);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	private use(program: Program) {
		this.gl.useProgram(program.program);
	}

	private bind(
		program: Program,
		name: string,
		texture: WebGLTexture,
		unit: number,
	) {
		const { gl } = this;
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.uniform1i(program.uniform(name), unit);
	}

	private draw(target: Target) {
		const { gl } = this;
		gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	private createTexture() {
		const { gl } = this;
		const texture = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return texture;
	}

	private createTarget(internalFormat: number, format: number): Target {
		const { gl } = this;
		const texture = this.createTexture();
		gl.texImage2D(
			gl.TEXTURE_2D,
			0,
			internalFormat,
			this.simWidth,
			this.simHeight,
			0,
			format,
			gl.HALF_FLOAT,
			null,
		);
		const framebuffer = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
		gl.framebufferTexture2D(
			gl.FRAMEBUFFER,
			gl.COLOR_ATTACHMENT0,
			gl.TEXTURE_2D,
			texture,
			0,
		);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
			throw new Error("Half-float render targets are not supported");
		}
		return { texture, framebuffer };
	}

	private createPingPong(internalFormat: number, format: number): PingPong {
		const pair = {
			read: this.createTarget(internalFormat, format),
			write: this.createTarget(internalFormat, format),
			swap() {
				[pair.read, pair.write] = [pair.write, pair.read];
			},
		};
		return pair;
	}
}
