/**
 * Team section motion.
 *
 * "Design × Code": while the intro is pinned, the two words slide in from
 * opposite sides and the × spins up between them, all tied to scroll.
 * Ribbon: a thick accent stroke draws itself across the team body as it
 * scrolls through the viewport, then draws itself away.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { screenLength } from "./svg.ts";

gsap.registerPlugin(ScrollTrigger);

export interface TeamRefs {
	pin: HTMLElement;
	design: HTMLElement;
	times: HTMLElement;
	code: HTMLElement;
	body: HTMLElement;
	ribbon: SVGPathElement;
}

export function setupTeam(refs: TeamRefs): () => void {
	const { pin, design, times, code, body, ribbon } = refs;
	let length = screenLength(ribbon);
	const measure = () => {
		length = screenLength(ribbon);
		ribbon.style.strokeDasharray = `${length} ${length}`;
	};
	measure();

	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		ribbon.style.strokeDashoffset = "0";
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}

	const words = gsap
		.timeline({
			scrollTrigger: {
				trigger: pin,
				pin: true,
				start: "top top",
				end: "+=110%",
				scrub: true,
			},
		})
		.from(design, { xPercent: -140, ease: "none" }, 0)
		.from(code, { xPercent: 140, ease: "none" }, 0)
		.from(times, { scale: 0, rotation: -180, ease: "none" }, 0.2);

	const draw = gsap.fromTo(
		ribbon,
		{ strokeDashoffset: () => length },
		{
			strokeDashoffset: () => -length,
			ease: "none",
			scrollTrigger: {
				trigger: body,
				start: "top 85%",
				end: "bottom 15%",
				scrub: 0.8,
				invalidateOnRefresh: true,
				onRefreshInit: measure,
			},
		},
	);

	return () => {
		words.scrollTrigger?.kill();
		words.kill();
		draw.scrollTrigger?.kill();
		draw.kill();
	};
}
