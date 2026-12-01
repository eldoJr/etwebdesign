/**
 * Work page motion.
 *
 * - Header: the title rises out of a mask, the rest fades up.
 * - Tiles reveal from the bottom edge as they scroll in, the shot zooming out.
 * - Filtering by year animates tiles to their new places (GSAP Flip).
 * - A round "View" pill follows the cursor while it is over a tile image.
 */

import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";

gsap.registerPlugin(Flip, ScrollTrigger);

export interface WorkPageRefs {
	head: HTMLElement;
	title: HTMLElement;
	headRest: HTMLElement[];
	headRibbon: SVGPathElement;
	grid: HTMLElement;
	gridRibbon: SVGPathElement;
	list: HTMLElement;
	tiles: HTMLElement[];
	pill: HTMLElement;
}

/** Every second visible tile sits lower, for a staggered two-column grid. */
function stagger(tiles: HTMLElement[]) {
	tiles
		.filter((tile) => !tile.hidden)
		.forEach((tile, i) => {
			tile.classList.toggle("is-low", i % 2 === 1);
		});
}

export function setupWorkPage(refs: WorkPageRefs) {
	const { head, title, headRest, grid, list, tiles, pill } = refs;
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const cleanups: (() => void)[] = [
		setupRibbon(refs.headRibbon, { trigger: head }),
		setupRibbon(refs.gridRibbon, { trigger: grid }),
	];
	stagger(tiles);

	if (!reducedMotion) {
		const intro = gsap.timeline();
		intro
			.fromTo(
				title,
				{ yPercent: 110 },
				{ yPercent: 0, duration: 1.2, ease: "expo.out" },
				0,
			)
			.fromTo(
				headRest,
				{ y: 30, opacity: 0 },
				{ y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08 },
				0.3,
			);
		cleanups.push(() => intro.kill());

		for (const tile of tiles) {
			const frame = tile.querySelector(".frame");
			const image = tile.querySelector(".shot img");
			const info = tile.querySelector(".info");
			const reveal = gsap
				.timeline({
					scrollTrigger: { trigger: tile, start: "top 95%", once: true },
				})
				.fromTo(
					frame,
					{ clipPath: "inset(100% 0 0 0 round 18px)" },
					{
						clipPath: "inset(0% 0 0 0 round 18px)",
						duration: 1.1,
						ease: "power3.out",
					},
					0,
				)
				.from(image, { scale: 1.3, duration: 1.4, ease: "power3.out" }, 0)
				.from(
					info,
					{ y: 24, opacity: 0, duration: 0.8, ease: "power3.out" },
					0.15,
				);
			cleanups.push(() => {
				reveal.scrollTrigger?.kill();
				reveal.kill();
			});
		}
	}

	if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
		cleanups.push(followPill(pill, reducedMotion));
	}

	/** Shows only tiles from `year` ("all" shows every tile). */
	const filter = (year: string) => {
		const state = Flip.getState(tiles);
		for (const tile of tiles)
			tile.hidden = year !== "all" && tile.dataset.year !== year;
		stagger(tiles);
		// Hold the height while tiles move, so the page doesn't jump.
		list.style.minHeight = `${list.offsetHeight}px`;
		Flip.from(state, {
			duration: reducedMotion ? 0 : 0.7,
			ease: "power3.inOut",
			absolute: true,
			onEnter: (els) =>
				gsap.fromTo(
					els,
					{ opacity: 0, scale: 0.92 },
					{ opacity: 1, scale: 1, duration: 0.6 },
				),
			onLeave: (els) =>
				gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.4 }),
			onComplete: () => {
				list.style.minHeight = "";
				ScrollTrigger.refresh();
			},
		});
	};

	return {
		filter,
		destroy() {
			for (const cleanup of cleanups.reverse()) cleanup();
		},
	};
}

function followPill(pill: HTMLElement, reducedMotion: boolean) {
	const moveX = gsap.quickTo(pill, "x", {
		duration: reducedMotion ? 0 : 0.45,
		ease: "power3",
	});
	const moveY = gsap.quickTo(pill, "y", {
		duration: reducedMotion ? 0 : 0.45,
		ease: "power3",
	});
	gsap.set(pill, { xPercent: -50, yPercent: -50, scale: 0 });

	let shown = false;
	let point: { x: number; y: number } | null = null;
	const update = () => {
		const over =
			!!point &&
			!!document.elementFromPoint(point.x, point.y)?.closest(".frame");
		if (over === shown) return;
		shown = over;
		gsap.to(
			pill,
			over
				? { scale: 1, duration: 0.4, ease: "back.out(2)" }
				: { scale: 0, duration: 0.25 },
		);
	};
	const onMove = (event: PointerEvent) => {
		if (event.pointerType === "touch") return;
		point = { x: event.clientX, y: event.clientY };
		moveX(event.clientX);
		moveY(event.clientY);
		update();
	};
	const onLeave = () => {
		point = null;
		update();
	};

	window.addEventListener("pointermove", onMove);
	window.addEventListener("scroll", update, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);
	return () => {
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("scroll", update);
		document.documentElement.removeEventListener("pointerleave", onLeave);
		gsap.killTweensOf(pill);
	};
}
