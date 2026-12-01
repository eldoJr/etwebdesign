/**
 * Team section motion.
 *
 * "Design × Code": while the intro is pinned, the two words slide in from
 * opposite sides and the × spins up between them, all tied to scroll.
 * Below it, a ribbon draws itself across the team body.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";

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
	const cleanRibbon = setupRibbon(ribbon, { trigger: body });

	if (matchMedia("(prefers-reduced-motion: reduce)").matches)
		return cleanRibbon;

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

	return () => {
		cleanRibbon();
		words.scrollTrigger?.kill();
		words.kill();
	};
}
