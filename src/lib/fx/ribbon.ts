/**
 * Ribbon: a thick accent stroke that draws itself across a section while it
 * scrolls through the viewport. By default it draws on and then away again;
 * with `stay` it finishes drawn once the section is centred.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { screenLength } from "./svg.ts";

gsap.registerPlugin(ScrollTrigger);

export interface RibbonOptions {
	/** Element whose scroll position drives the stroke. */
	trigger: Element;
	stay?: boolean;
	/** Rebuilds the path before measuring, for shapes that depend on layout. */
	shape?: () => void;
}

export function setupRibbon(
	path: SVGPathElement,
	options: RibbonOptions,
): () => void {
	const { trigger, stay = false, shape } = options;
	let length = 1;
	const measure = () => {
		shape?.();
		length = screenLength(path);
		path.style.strokeDasharray = `${length} ${length}`;
	};
	measure();

	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		path.style.strokeDashoffset = "0";
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}

	const tween = gsap.fromTo(
		path,
		{ strokeDashoffset: () => length },
		{
			strokeDashoffset: () => (stay ? 0 : -length),
			ease: "none",
			scrollTrigger: {
				trigger,
				start: "top 85%",
				end: stay ? "center center" : "bottom 15%",
				scrub: 0.8,
				invalidateOnRefresh: true,
				onRefreshInit: measure,
			},
		},
	);

	return () => {
		tween.scrollTrigger?.kill();
		tween.kill();
	};
}
