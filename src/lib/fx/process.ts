/**
 * "The path": a winding route through the process steps. A glowing rider
 * travels the route with scroll, drawing a bright trail behind it, and each
 * step lights up as the rider reaches it.
 *
 * Steps sit in two text columns on either side of the route; the route only
 * swings between the inner lanes, so it never crosses step text. Below
 * 900px the steps fall back to a plain list.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface ProcessRefs {
	map: HTMLElement;
	svg: SVGSVGElement;
	route: SVGPathElement;
	trail: SVGPathElement;
	rider: SVGGElement;
	steps: HTMLElement[];
}

/** Layout in a 1400-unit wide space; scaled to the map width. */
const SPACE = 1400;
const LANES = { left: 500, right: 900 } as const;
const ROW = 360;
const TOP = 110;
const sides: ("left" | "right")[] = ["right", "left", "right", "left", "right"];

interface Point {
	x: number;
	y: number;
}

/** Smooth path through the points (Catmull-Rom converted to cubic Béziers). */
function smoothPath(points: Point[]) {
	const f = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
	let d = `M ${f(points[0])}`;
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[i - 1] ?? points[i];
		const p1 = points[i];
		const p2 = points[i + 1];
		const p3 = points[i + 2] ?? p2;
		const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
		const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
		d += ` C ${f(c1)} ${f(c2)} ${f(p2)}`;
	}
	return d;
}

export function setupProcess(refs: ProcessRefs): () => void {
	const { map, svg, route, trail, rider, steps } = refs;
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const wide = matchMedia("(min-width: 900px)");

	let total = 1;
	let stops: number[] = [];
	let reached = -2;
	let trigger: ScrollTrigger | null = null;
	let width = 0;

	const layout = () => {
		width = map.clientWidth;
		const scale = width / SPACE;
		const anchors = steps.map((_, i) => ({
			x: LANES[sides[i % sides.length]] * scale,
			y: (TOP + i * ROW) * scale,
		}));
		const last = anchors[anchors.length - 1];
		const points = [
			{ x: (SPACE / 2) * scale, y: 0 },
			...anchors,
			{ x: (SPACE / 2) * scale, y: last.y + (ROW / 2) * scale },
		];
		const height = points[points.length - 1].y + 40 * scale;
		map.style.height = `${height}px`;
		svg.setAttribute("width", String(width));
		svg.setAttribute("height", String(height));
		svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

		const d = smoothPath(points);
		route.setAttribute("d", d);
		trail.setAttribute("d", d);
		total = trail.getTotalLength();
		trail.style.strokeDasharray = `${total} ${total}`;

		// Distance along the route at which each step's anchor is reached.
		stops = anchors.map((a) => {
			let best = 0;
			let bestDistance = Number.POSITIVE_INFINITY;
			for (let l = 0; l <= total; l += 4) {
				const p = trail.getPointAtLength(l);
				const distance = Math.hypot(p.x - a.x, p.y - a.y);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = l;
				}
			}
			return best;
		});

		steps.forEach((step, i) => {
			const side = sides[i % sides.length];
			const a = anchors[i];
			step.dataset.side = side;
			step.style.top = `${a.y}px`;
			step.style.left = side === "right" ? `${a.x}px` : "";
			step.style.right = side === "left" ? `${width - a.x}px` : "";
		});
	};

	const ride = (progress: number) => {
		const at = total * progress;
		trail.style.strokeDashoffset = String(total - at);
		const p = trail.getPointAtLength(at);
		rider.setAttribute("transform", `translate(${p.x} ${p.y})`);
		const index = stops.filter((stop) => at >= stop - 2).length - 1;
		if (index === reached) return;
		reached = index;
		steps.forEach((step, i) => {
			step.classList.toggle("is-reached", i <= index);
		});
	};

	const enable = () => {
		map.classList.add("is-drawn");
		layout();
		if (reducedMotion) {
			ride(1);
			return;
		}
		map.classList.add("is-riding");
		trigger = ScrollTrigger.create({
			trigger: map,
			start: "top 60%",
			end: "bottom 60%",
			scrub: 0.6,
			onUpdate: (self) => ride(self.progress),
			onRefresh: (self) => ride(self.progress),
		});
		ride(0);
	};

	const disable = () => {
		trigger?.kill();
		trigger = null;
		reached = -2;
		map.classList.remove("is-drawn", "is-riding");
		map.style.height = "";
		for (const step of steps) {
			step.style.top = step.style.left = step.style.right = "";
			step.classList.remove("is-reached");
			delete step.dataset.side;
		}
	};

	const apply = () => (wide.matches ? enable() : disable());
	apply();
	const onChange = () => {
		disable();
		apply();
		ScrollTrigger.refresh();
	};
	wide.addEventListener("change", onChange);

	// Re-lay the route when the width changes (not on every height change).
	const resize = new ResizeObserver(() => {
		if (!wide.matches || map.clientWidth === width) return;
		layout();
		ScrollTrigger.refresh();
	});
	resize.observe(map);

	return () => {
		resize.disconnect();
		wide.removeEventListener("change", onChange);
		disable();
	};
}
