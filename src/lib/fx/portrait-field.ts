/**
 * Portraits drawn as a field of monospace characters on a canvas.
 *
 * Each portrait is sampled into a grid; brighter cells get denser glyphs.
 * Characters near the pointer are pushed away and spring back, so the faces
 * scatter and re-form as the cursor moves. The canvas only redraws while
 * something is moving.
 */

const GLYPHS = " .·:-=+*%#";
const CELL_W = 9;
const CELL_H = 14;
const RADIUS = 110;
const PUSH = 34;

interface Cell {
	x: number;
	y: number;
	glyph: string;
	/** 0–1 brightness, drives colour. */
	level: number;
	ox: number;
	oy: number;
}

export interface PortraitFieldOptions {
	canvas: HTMLCanvasElement;
	/** Image URLs, laid out side by side. */
	sources: string[];
	colors: { dim: string; bright: string };
}

function load(src: string) {
	return new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = reject;
		image.src = src;
	});
}

export function createPortraitField(options: PortraitFieldOptions) {
	const { canvas, sources, colors } = options;
	const ctx = canvas.getContext("2d");
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let images: HTMLImageElement[] = [];
	let cells: Cell[] = [];
	let pointer: { x: number; y: number } | null = null;
	let raf = 0;
	let destroyed = false;

	const sample = () => {
		if (!ctx || !images.length) return;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(rect.width * dpr);
		canvas.height = Math.round(rect.height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		const cols = Math.floor(rect.width / CELL_W);
		const rows = Math.floor(rect.height / CELL_H);
		const sheet = document.createElement("canvas");
		sheet.width = cols;
		sheet.height = rows;
		const sctx = sheet.getContext("2d", { willReadFrequently: true });
		if (!sctx) return;

		// Each portrait fills a column slot, anchored to the bottom edge.
		const slot = cols / images.length;
		images.forEach((image, i) => {
			// Skip the top 12% of the source (placeholder label lives there).
			const sy = image.height * 0.12;
			const sh = image.height - sy;
			// Cells are taller than wide, so widths are stretched by this ratio.
			const aspect = image.width / sh / (CELL_W / CELL_H);
			let h = rows * 0.86;
			let w = h * aspect;
			// On narrow screens fit the width to the slot instead.
			if (w > slot * 0.96) {
				w = slot * 0.96;
				h = w / aspect;
			}
			const x = slot * i + (slot - w) / 2;
			sctx.drawImage(image, 0, sy, image.width, sh, x, rows - h, w, h);
		});

		const data = sctx.getImageData(0, 0, cols, rows).data;
		// Normalise brightness so faint placeholders still read.
		let min = 255;
		let max = 0;
		for (let i = 0; i < data.length; i += 4) {
			if (data[i + 3] < 10) continue;
			const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
			min = Math.min(min, l);
			max = Math.max(max, l);
		}
		const span = Math.max(1, max - min);
		cells = [];
		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < cols; col++) {
				const i = (row * cols + col) * 4;
				if (data[i + 3] < 10) continue;
				const l =
					(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2] - min) /
					span;
				const level = Math.max(0, (l - 0.32) / 0.68);
				const glyph =
					GLYPHS[
						Math.min(GLYPHS.length - 1, Math.floor(level * GLYPHS.length))
					];
				if (glyph === " ") continue;
				cells.push({
					x: col * CELL_W,
					y: row * CELL_H,
					glyph,
					level,
					ox: 0,
					oy: 0,
				});
			}
		}
		draw();
	};

	const draw = () => {
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		ctx.clearRect(0, 0, rect.width, rect.height);
		ctx.font = `${CELL_H - 2}px "Space Mono", monospace`;
		ctx.textBaseline = "top";
		for (const cell of cells) {
			ctx.fillStyle = cell.level > 0.62 ? colors.bright : colors.dim;
			ctx.globalAlpha = 0.35 + cell.level * 0.65;
			ctx.fillText(cell.glyph, cell.x + cell.ox, cell.y + cell.oy);
		}
		ctx.globalAlpha = 1;
	};

	const frame = () => {
		raf = 0;
		let moving = false;
		for (const cell of cells) {
			let tx = 0;
			let ty = 0;
			if (pointer) {
				const dx = cell.x - pointer.x;
				const dy = cell.y - pointer.y;
				const d = Math.hypot(dx, dy);
				if (d < RADIUS && d > 0.01) {
					const f = (1 - d / RADIUS) ** 2 * PUSH;
					tx = (dx / d) * f;
					ty = (dy / d) * f;
				}
			}
			cell.ox += (tx - cell.ox) * 0.18;
			cell.oy += (ty - cell.oy) * 0.18;
			if (Math.abs(tx - cell.ox) > 0.1 || Math.abs(ty - cell.oy) > 0.1)
				moving = true;
		}
		draw();
		if (moving) raf = requestAnimationFrame(frame);
	};

	const kick = () => {
		if (!raf && !reduced) raf = requestAnimationFrame(frame);
	};

	const onMove = (event: PointerEvent) => {
		const rect = canvas.getBoundingClientRect();
		pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
		kick();
	};
	const onLeave = () => {
		pointer = null;
		kick();
	};

	const target = canvas.parentElement ?? canvas;
	target.addEventListener("pointermove", onMove);
	target.addEventListener("pointerleave", onLeave);
	const resize = new ResizeObserver(() => sample());
	resize.observe(canvas);

	Promise.all(sources.map(load))
		.then((loaded) => {
			if (destroyed) return;
			images = loaded;
			document.fonts.ready.then(sample);
		})
		.catch(() => {});

	return () => {
		destroyed = true;
		cancelAnimationFrame(raf);
		resize.disconnect();
		target.removeEventListener("pointermove", onMove);
		target.removeEventListener("pointerleave", onLeave);
	};
}
