/**
 * Services page motion: the title rises out of its mask, the rest of the
 * header fades up, and blocks rise in as they scroll into view.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";

gsap.registerPlugin(ScrollTrigger);

export interface ServicesPageRefs {
	head: HTMLElement;
	title: HTMLElement;
	headRest: HTMLElement[];
	ribbon: SVGPathElement;
	reveals: HTMLElement[];
}

export interface ServicesPage {
	/** Finishes every pending reveal, e.g. before search results jump into view. */
	revealAll(): void;
	destroy(): void;
}

export function setupServicesPage(refs: ServicesPageRefs): ServicesPage {
	const cleanups: (() => void)[] = [
		setupRibbon(refs.ribbon, { trigger: refs.head }),
	];
	const tweens: gsap.core.Tween[] = [];
	const page: ServicesPage = {
		revealAll() {
			for (const tween of tweens) tween.progress(1);
		},
		destroy() {
			for (const cleanup of cleanups.reverse()) cleanup();
		},
	};
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return page;

	const intro = gsap
		.timeline()
		.fromTo(
			refs.title,
			{ yPercent: 110 },
			{ yPercent: 0, duration: 1.2, ease: "expo.out" },
			0,
		)
		.fromTo(
			refs.headRest,
			{ y: 30, opacity: 0 },
			{ y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08 },
			0.3,
		);
	cleanups.push(() => intro.kill());

	for (const el of refs.reveals) {
		const tween = gsap.from(el, {
			y: 40,
			opacity: 0,
			duration: 0.9,
			ease: "power3.out",
			scrollTrigger: { trigger: el, start: "top 88%", once: true },
		});
		tweens.push(tween);
		cleanups.push(() => {
			tween.scrollTrigger?.kill();
			tween.kill();
		});
	}

	return page;
}
