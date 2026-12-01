/**
 * Case-study page motion.
 *
 * - The title rises in letter by letter, then the meta row fades up.
 * - The hero shot opens from the bottom edge and slowly zooms out on scroll.
 * - Intro and story steps rise in as they arrive.
 * - On wide screens the gallery is pinned and scrolls sideways with the page,
 *   with a live "02 / 03" counter. Phones get a native swipeable row.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";

gsap.registerPlugin(ScrollTrigger);

export interface CaseStudyRefs {
	head: HTMLElement;
	chars: HTMLElement[];
	headRest: HTMLElement[];
	ribbon: SVGPathElement;
	shot: HTMLElement;
	shotImage: HTMLElement;
	reveals: HTMLElement[];
	views: HTMLElement;
	track: HTMLElement;
	counter: HTMLElement;
}

export function setupCaseStudy(refs: CaseStudyRefs): () => void {
	const {
		head,
		chars,
		headRest,
		shot,
		shotImage,
		reveals,
		views,
		track,
		counter,
	} = refs;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const cleanups: (() => void)[] = [
		setupRibbon(refs.ribbon, { trigger: head }),
	];
	const count = track.children.length;
	const setCounter = (i: number) => {
		counter.textContent = `${String(i + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
	};
	setCounter(0);

	const mm = gsap.matchMedia();
	cleanups.push(() => mm.revert());

	if (!reduced) {
		mm.add("all", () => {
			gsap
				.timeline()
				.from(
					chars,
					{ yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.03 },
					0,
				)
				.from(
					headRest,
					{
						y: 30,
						opacity: 0,
						duration: 0.9,
						ease: "power3.out",
						stagger: 0.08,
					},
					0.35,
				);

			gsap.fromTo(
				shot,
				{ clipPath: "inset(18% 6% 0% 6% round 24px)" },
				{
					clipPath: "inset(0% 0% 0% 0% round 18px)",
					ease: "none",
					scrollTrigger: {
						trigger: shot,
						start: "top bottom",
						end: "top 20%",
						scrub: true,
					},
				},
			);
			gsap.fromTo(
				shotImage,
				{ scale: 1.15 },
				{
					scale: 1,
					ease: "none",
					scrollTrigger: {
						trigger: shot,
						start: "top bottom",
						end: "bottom top",
						scrub: true,
					},
				},
			);

			for (const el of reveals) {
				gsap.from(el, {
					y: 40,
					opacity: 0,
					duration: 0.9,
					ease: "power3.out",
					scrollTrigger: { trigger: el, start: "top 85%", once: true },
				});
			}
		});
	}

	// Wide screens: pin the gallery and move the track sideways with scroll.
	mm.add("(min-width: 48rem)", () => {
		if (reduced) return;
		const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
		const tween = gsap.to(track, {
			x: () => -distance(),
			ease: "none",
			scrollTrigger: {
				trigger: views,
				pin: true,
				start: "top top",
				end: () => `+=${distance()}`,
				scrub: 0.6,
				invalidateOnRefresh: true,
				onUpdate: (self) => setCounter(Math.round(self.progress * (count - 1))),
			},
		});
		return () => tween.scrollTrigger?.kill();
	});

	// Phones (or reduced motion): native swipe, counter follows the nearest item.
	const onScroll = () => {
		const items = [...track.children] as HTMLElement[];
		const left = track.scrollLeft;
		let nearest = 0;
		items.forEach((item, i) => {
			if (
				Math.abs(item.offsetLeft - left) <
				Math.abs(items[nearest].offsetLeft - left)
			)
				nearest = i;
		});
		setCounter(nearest);
	};
	track.addEventListener("scroll", onScroll, { passive: true });
	cleanups.push(() => track.removeEventListener("scroll", onScroll));

	document.fonts?.ready.then(() => ScrollTrigger.refresh());

	return () => {
		for (const cleanup of cleanups.reverse()) cleanup();
	};
}
