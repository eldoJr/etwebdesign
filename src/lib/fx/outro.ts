/**
 * Outro motion: an endless "Let's talk" marquee that also drifts with scroll,
 * a call-to-action button that rises in, and a ribbon that sweeps in and ends
 * wrapped once around the button.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";

gsap.registerPlugin(ScrollTrigger);

export interface OutroRefs {
	section: HTMLElement;
	marquee: HTMLElement;
	track: HTMLElement;
	button: HTMLElement;
	ribbonSvg: SVGSVGElement;
	ribbon: SVGPathElement;
}

/** Bézier handle length for a quarter circle. */
const KAPPA = 0.5523;

export function setupOutro(refs: OutroRefs): () => void {
	const { section, marquee, track, button, ribbonSvg, ribbon } = refs;

	// The viewBox is stretched to the section, so the loop's radii are set per
	// axis to stay a true circle around the button on screen.
	const shape = () => {
		const box = ribbonSvg.getBoundingClientRect();
		const view = ribbonSvg.viewBox.baseVal;
		const stroke =
			Number.parseFloat(getComputedStyle(ribbon).strokeWidth) || 40;
		const radius = button.offsetWidth / 2 + stroke * 0.8;
		const a = (radius * view.width) / Math.max(1, box.width);
		const b = (radius * view.height) / Math.max(1, box.height);
		const u = view.width / 2;
		const c = view.height / 2;
		const ka = a * KAPPA;
		const kb = b * KAPPA;
		const n = (v: number) => v.toFixed(1);
		const top = `C ${n(u - a)} ${n(c - kb)} ${n(u - ka)} ${n(c - b)} ${n(u)} ${n(c - b)}`;
		ribbon.setAttribute(
			"d",
			[
				`M -120 760 C 260 880 ${n(u - a * 1.2)} ${n(c + b * 2.6)} ${n(u - a)} ${n(c)}`,
				top,
				`C ${n(u + ka)} ${n(c - b)} ${n(u + a)} ${n(c - kb)} ${n(u + a)} ${n(c)}`,
				`C ${n(u + a)} ${n(c + kb)} ${n(u + ka)} ${n(c + b)} ${n(u)} ${n(c + b)}`,
				`C ${n(u - ka)} ${n(c + b)} ${n(u - a)} ${n(c + kb)} ${n(u - a)} ${n(c)}`,
				top,
				`C ${n(u + a * 1.4)} ${n(c - b)} 1120 180 1560 80`,
			].join(" "),
		);
	};

	const cleanups: (() => void)[] = [
		setupRibbon(ribbon, { trigger: section, stay: true, shape }),
	];

	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return () => {
			for (const cleanup of cleanups) cleanup();
		};
	}

	// The track holds identical copies, so shifting by half loops seamlessly.
	const loop = gsap.to(track, {
		xPercent: -50,
		ease: "none",
		duration: 18,
		repeat: -1,
	});
	const drift = gsap.fromTo(
		marquee,
		{ x: "10vw" },
		{
			x: "-10vw",
			ease: "none",
			scrollTrigger: {
				trigger: section,
				start: "top bottom",
				end: "bottom top",
				scrub: true,
			},
		},
	);
	const rise = gsap.from(button, {
		opacity: 0,
		y: 24,
		duration: 0.8,
		ease: "power3.out",
		clearProps: "opacity,transform",
		scrollTrigger: { trigger: section, start: "top 70%", once: true },
	});

	cleanups.push(() => {
		loop.kill();
		drift.scrollTrigger?.kill();
		drift.kill();
		rise.scrollTrigger?.kill();
		rise.kill();
	});

	return () => {
		for (const cleanup of cleanups) cleanup();
	};
}
