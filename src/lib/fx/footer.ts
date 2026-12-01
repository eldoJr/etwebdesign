/**
 * Footer: a sticky reveal (the page scrolls up off it) and a giant wordmark
 * drawn as liquid ink with the same fluid engine as the hero, light on dark.
 * The idle sweep runs here too, so the word moves even without a pointer.
 */

import { InkFluid } from "./ink-fluid.ts";

export interface FooterRefs {
	footer: HTMLElement;
	stage: HTMLElement;
	canvas: HTMLCanvasElement;
	word: HTMLElement;
	glyphs: HTMLElement[];
	/** Called once the canvas has taken over drawing the word. */
	onInked: () => void;
}

export function setupFooter(refs: FooterRefs): () => void {
	const { footer, stage, canvas, word, glyphs } = refs;
	const cleanups: (() => void)[] = [];

	// A footer taller than the viewport sticks by its overflow, so its top
	// still scrolls into view.
	const overflow = () =>
		footer.style.setProperty(
			"--foot-over",
			`${Math.max(0, footer.offsetHeight - window.innerHeight)}px`,
		);
	overflow();
	const size = new ResizeObserver(overflow);
	size.observe(footer);
	window.addEventListener("resize", overflow);
	cleanups.push(() => {
		size.disconnect();
		window.removeEventListener("resize", overflow);
	});

	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return () => {
			for (const cleanup of cleanups) cleanup();
		};
	}

	const theme = getComputedStyle(document.documentElement);
	const light = theme.getPropertyValue("--color-bg").trim() || "#f5f4f0";
	const fluid = InkFluid.create(canvas, {
		colors: {
			ink: light,
			draft: light,
			hot: theme.getPropertyValue("--color-accent").trim() || "#ff3d00",
		},
		sweepArea: () => word.getBoundingClientRect(),
	});

	if (fluid) {
		const redraw = () => {
			fluid.resize();
			fluid.drawLetters(glyphs);
		};
		let cancelled = false;
		document.fonts.ready.then(() => {
			if (cancelled) return;
			redraw();
			refs.onInked();
		});
		const resize = new ResizeObserver(redraw);
		resize.observe(stage);

		const onMove = (event: PointerEvent) =>
			fluid.pointerMove(event.clientX, event.clientY);
		const onLeave = () => fluid.pointerLeave();
		footer.addEventListener("pointermove", onMove);
		footer.addEventListener("pointerleave", onLeave);

		const visibility = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) fluid.start();
			else fluid.stop();
		});
		visibility.observe(stage);

		cleanups.push(() => {
			cancelled = true;
			resize.disconnect();
			visibility.disconnect();
			footer.removeEventListener("pointermove", onMove);
			footer.removeEventListener("pointerleave", onLeave);
			fluid.destroy();
		});
	}

	return () => {
		for (const cleanup of cleanups.reverse()) cleanup();
	};
}
