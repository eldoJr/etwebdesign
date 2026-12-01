/**
 * Liquid glass lens for a row of links.
 *
 * A glass pill rests on the current link. On hover it springs to the hovered
 * link and leans toward the pointer (magnetic), stretching with its speed like
 * a drop of liquid. Pressing squishes it. On browsers that support SVG
 * `backdrop-filter`s it also refracts what is under it: the centre magnifies,
 * the rim bends, and the colour channels split slightly at the edge.
 */

/** Damped spring, integrated in two half steps per frame for stability. */
class Spring {
	velocity = 0;
	target: number;

	constructor(
		public value: number,
		private readonly stiffness: number,
		private readonly damping: number,
	) {
		this.target = value;
	}

	step(dt: number) {
		const half = dt / 2;
		for (let i = 0; i < 2; i++) {
			this.velocity +=
				(this.stiffness * (this.target - this.value) -
					this.damping * this.velocity) *
				half;
			this.value += this.velocity * half;
		}
	}

	snap() {
		this.value = this.target;
		this.velocity = 0;
	}

	get settled() {
		return (
			Math.abs(this.target - this.value) < 0.05 && Math.abs(this.velocity) < 0.5
		);
	}
}

export interface LiquidLensOptions {
	/** Element that holds the links. */
	rail: HTMLElement;
	/**
	 * Positioned element the lens is placed in. It must not be inside the rail:
	 * a rail with its own backdrop-filter would cut the lens off from the page.
	 */
	container: HTMLElement;
	lens: HTMLElement;
	/** Inner element that carries the backdrop filter. */
	refract: HTMLElement;
	links: HTMLElement[];
	/** Index of the current page link, or -1. */
	activeIndex: () => number;
	/** ids of the SVG filter parts this lens drives. */
	filter: {
		image: SVGFEImageElement;
		red: SVGFEDisplacementMapElement;
		green: SVGFEDisplacementMapElement;
		blue: SVGFEDisplacementMapElement;
	};
}

/** Lens size beyond the link, in px. */
const PAD_X = 8;
const PAD_Y = 4;
/** How strongly the lens and label lean toward the pointer. */
const LENS_PULL = 0.22;
const LENS_PULL_MAX = 12;
const LABEL_PULL = 0.16;
const LABEL_PULL_MAX = 5;
/** Centre magnification and rim bend of the glass. */
const MAGNIFY = 1.14;
const RIM_BEND = 7;

export function supportsRefraction() {
	try {
		return (
			CSS.supports("backdrop-filter", "url(#lens)") &&
			!CSS.supports("-moz-appearance", "none")
		);
	} catch {
		return false;
	}
}

export function createLiquidLens(options: LiquidLensOptions) {
	const { rail, container, lens, refract, links, filter } = options;
	const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
	const refraction = supportsRefraction();
	if (refraction) refract.classList.add("has-map");

	const x = new Spring(0, 380, 30);
	const y = new Spring(0, 300, 26);
	const width = new Spring(0, 340, 30);
	const press = new Spring(1, 520, 22);

	let hovered = -1;
	let focused = -1;
	let raf = 0;
	let last = 0;
	let visible = false;
	const maps = new Map<string, string>();
	let mapKey = "";

	/** Magnetic offset toward the pointer, in px. */
	const lean = { x: 0, y: 0 };

	const target = () =>
		hovered >= 0 ? hovered : focused >= 0 ? focused : options.activeIndex();

	function layout(snap: boolean) {
		const index = target();
		const link = links[index];
		if (!link || !rail.offsetWidth) {
			visible = false;
			lens.style.opacity = "0";
			return;
		}
		width.target = link.offsetWidth + PAD_X;
		// Measure in the container: the lens lives outside the rail.
		const left =
			link.getBoundingClientRect().left -
			container.getBoundingClientRect().left;
		x.target =
			left +
			link.offsetWidth / 2 -
			width.target / 2 +
			(index === hovered ? lean.x : 0);
		y.target = index === hovered ? lean.y : 0;
		if (!visible || snap || reduceMotion.matches) {
			x.snap();
			y.snap();
			width.snap();
		}
		visible = true;
		lens.style.opacity = "1";
		kick();
	}

	function paint() {
		const height = rail.offsetHeight + PAD_Y * 2;
		// Stretch along the direction of travel, like a moving drop.
		const speed = Math.abs(x.velocity);
		const stretch = reduceMotion.matches ? 0 : Math.min(speed / 2600, 0.18);
		const squash = 1 - press.value;
		const scaleX = 1 + stretch + squash * 0.6;
		const scaleY = 1 - stretch * 0.45 - squash;
		lens.style.width = `${width.value}px`;
		lens.style.height = `${height}px`;
		lens.style.transform = `translate3d(${x.value}px, calc(-50% + ${y.value}px), 0) scale(${scaleX}, ${scaleY})`;
		if (refraction) updateMap(width.value, height);
	}

	function updateMap(w: number, h: number) {
		// Quantise so a moving lens reuses a handful of cached maps.
		const qw = Math.max(8, Math.round(w / 4) * 4);
		const qh = Math.round(h);
		const key = `${qw}x${qh}`;
		if (key === mapKey) return;
		mapKey = key;
		let url = maps.get(key);
		const scale = Math.max(24, Math.round(qh * 0.7));
		if (!url) {
			url = displacementMap(qw, qh, scale);
			maps.set(key, url);
		}
		filter.image.setAttribute("width", String(w));
		filter.image.setAttribute("height", String(qh));
		filter.image.setAttribute("href", url);
		// A slight per-channel difference splits colour faintly at the rim.
		filter.red.setAttribute("scale", String(scale * 0.975));
		filter.green.setAttribute("scale", String(scale));
		filter.blue.setAttribute("scale", String(scale * 1.025));
	}

	function frame(now: number) {
		raf = 0;
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		for (const spring of [x, y, width, press]) spring.step(dt);
		paint();
		if (![x, y, width, press].every((s) => s.settled)) {
			raf = requestAnimationFrame(frame);
		} else {
			for (const spring of [x, y, width, press]) spring.snap();
			paint();
		}
	}

	function kick() {
		if (reduceMotion.matches) {
			for (const spring of [x, y, width, press]) spring.snap();
			paint();
			return;
		}
		if (raf) return;
		last = performance.now();
		raf = requestAnimationFrame(frame);
	}

	// Magnetic pull toward the pointer while it is over a link.
	const onMove = (event: PointerEvent) => {
		if (event.pointerType === "touch") return;
		const index = links.findIndex((link) =>
			link.contains(event.target as Node),
		);
		if (index < 0) return;
		const link = links[index];
		const box = link.getBoundingClientRect();
		const dx = event.clientX - (box.left + box.width / 2);
		const dy = event.clientY - (box.top + box.height / 2);
		const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
		lean.x = clamp(dx * LENS_PULL, LENS_PULL_MAX);
		lean.y = clamp(dy * LENS_PULL, 3);
		if (!reduceMotion.matches) {
			link.style.setProperty(
				"--magnet-x",
				`${clamp(dx * LABEL_PULL, LABEL_PULL_MAX)}px`,
			);
			link.style.setProperty("--magnet-y", `${clamp(dy * LABEL_PULL, 2)}px`);
		}
		if (hovered !== index && hovered >= 0) resetLabel(links[hovered]);
		hovered = index;
		layout(false);
	};

	const resetLabel = (link: HTMLElement) => {
		link.style.removeProperty("--magnet-x");
		link.style.removeProperty("--magnet-y");
	};

	const onLeave = () => {
		if (hovered >= 0) resetLabel(links[hovered]);
		hovered = -1;
		lean.x = 0;
		lean.y = 0;
		press.target = 1;
		layout(false);
	};

	const onDown = (event: PointerEvent) => {
		if (!links.some((link) => link.contains(event.target as Node))) return;
		press.target = 0.9;
		kick();
	};
	const onUp = () => {
		press.target = 1;
		kick();
	};

	const onFocusIn = (event: FocusEvent) => {
		focused = links.indexOf(event.target as HTMLElement);
		layout(false);
	};
	const onFocusOut = () => {
		focused = -1;
		layout(false);
	};

	rail.addEventListener("pointermove", onMove);
	rail.addEventListener("pointerleave", onLeave);
	rail.addEventListener("pointerdown", onDown);
	window.addEventListener("pointerup", onUp);
	rail.addEventListener("focusin", onFocusIn);
	rail.addEventListener("focusout", onFocusOut);

	const resize = new ResizeObserver(() => layout(true));
	resize.observe(rail);
	document.fonts?.ready.then(() => layout(true));
	layout(true);

	return {
		/** Call when the current page changes. */
		update: () => layout(false),
		destroy() {
			cancelAnimationFrame(raf);
			resize.disconnect();
			rail.removeEventListener("pointermove", onMove);
			rail.removeEventListener("pointerleave", onLeave);
			rail.removeEventListener("pointerdown", onDown);
			window.removeEventListener("pointerup", onUp);
			rail.removeEventListener("focusin", onFocusIn);
			rail.removeEventListener("focusout", onFocusOut);
			for (const link of links) resetLabel(link);
		},
	};
}

/**
 * Displacement map for a pill-shaped lens. Red and green encode where each
 * pixel samples from: toward the centre inside (magnifying), outward along the
 * edge normal near the rim (bending the edge), for `feDisplacementMap`.
 */
function displacementMap(width: number, height: number, scale: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	const image = ctx.createImageData(width, height);
	const data = image.data;
	const radius = height / 2;
	const straight = Math.max(0, width / 2 - radius);
	const rimWidth = Math.max(6, radius * 0.6);
	const shrink = 1 - 1 / MAGNIFY;

	for (let py = 0; py < height; py++) {
		for (let px = 0; px < width; px++) {
			const cx = px + 0.5 - width / 2;
			const cy = py + 0.5 - height / 2;
			// Signed distance to the pill outline (negative inside).
			const qx = Math.max(Math.abs(cx) - straight, 0) * Math.sign(cx);
			const length = Math.hypot(qx, cy);
			const distance = length - radius;
			let dx = 0;
			let dy = 0;
			if (distance < 0) {
				const depth = Math.min(1, -distance / rimWidth);
				const inner = depth * depth * (3 - 2 * depth);
				const edge = (1 - inner) ** 2;
				const nx = length ? qx / length : 0;
				const ny = length ? cy / length : 0;
				dx = -cx * shrink * inner + nx * RIM_BEND * edge;
				dy = -cy * shrink * inner + ny * RIM_BEND * edge;
			}
			const i = (py * width + px) * 4;
			data[i] = Math.round(
				128 + Math.max(-1, Math.min(1, dx / (scale / 2))) * 127,
			);
			data[i + 1] = Math.round(
				128 + Math.max(-1, Math.min(1, dy / (scale / 2))) * 127,
			);
			data[i + 2] = 128;
			data[i + 3] = 255;
		}
	}
	ctx.putImageData(image, 0, 0);
	return canvas.toDataURL();
}
