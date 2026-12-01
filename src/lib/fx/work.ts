/**
 * Work section motion.
 *
 * - A hand-drawn marker loop circles the heading when the section arrives.
 * - Rows rise in one after another.
 * - On devices with a fine pointer, a preview card follows the cursor over
 *   the list, tilting with its speed and swapping image per row.
 * - A ribbon draws across the bottom of the section.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupRibbon } from "./ribbon.ts";
import { screenLength } from "./svg.ts";

gsap.registerPlugin(ScrollTrigger);

export interface WorkRefs {
	section: HTMLElement;
	mark: SVGPathElement;
	list: HTMLElement;
	rows: HTMLElement[];
	preview: HTMLElement;
	previewImage: HTMLImageElement;
	ribbon: SVGPathElement;
	ribbonScope: Element;
}

/** Resting tilt of the preview card, in degrees. */
const TILT = -5;
const EDGE = 16;

export function setupWork(refs: WorkRefs): () => void {
	const { section, mark, list, rows, preview, previewImage } = refs;
	const cleanups: (() => void)[] = [
		setupRibbon(refs.ribbon, { trigger: refs.ribbonScope }),
	];
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

	let markLength = screenLength(mark);
	mark.style.strokeDasharray = `${markLength} ${markLength}`;

	if (reducedMotion) {
		mark.style.strokeDashoffset = "0";
	} else {
		const drawMark = gsap.fromTo(
			mark,
			{ strokeDashoffset: () => markLength },
			{
				strokeDashoffset: 0,
				duration: 1.6,
				ease: "power1.inOut",
				scrollTrigger: {
					trigger: section,
					start: "top 70%",
					once: true,
					onRefreshInit: () => {
						markLength = screenLength(mark);
						mark.style.strokeDasharray = `${markLength} ${markLength}`;
					},
				},
			},
		);
		const riseRows = gsap.from(rows, {
			y: 40,
			opacity: 0,
			duration: 0.8,
			ease: "power3.out",
			stagger: 0.08,
			scrollTrigger: { trigger: list, start: "top 80%", once: true },
		});
		cleanups.push(() => {
			drawMark.scrollTrigger?.kill();
			drawMark.kill();
			riseRows.scrollTrigger?.kill();
			riseRows.kill();
		});
	}

	if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
		cleanups.push(followPreview(rows, preview, previewImage, reducedMotion));
	}

	return () => {
		for (const cleanup of cleanups.reverse()) cleanup();
	};
}

function followPreview(
	rows: HTMLElement[],
	preview: HTMLElement,
	image: HTMLImageElement,
	reducedMotion: boolean,
) {
	// Warm the cache so the first hover shows the image straight away.
	for (const row of rows) {
		const src = row.dataset.image;
		if (src) new Image().src = src;
	}

	const moveX = gsap.quickTo(preview, "x", {
		duration: reducedMotion ? 0 : 0.5,
		ease: "power3",
	});
	const moveY = gsap.quickTo(preview, "y", {
		duration: reducedMotion ? 0 : 0.5,
		ease: "power3",
	});
	const tilt = gsap.quickTo(preview, "rotation", {
		duration: 0.8,
		ease: "power3",
	});
	gsap.set(preview, { rotation: TILT, scale: 0.6, autoAlpha: 0 });

	let active: HTMLElement | null = null;
	let pointerX = -1;
	let pointerY = -1;
	let lastX = 0;
	let settle = 0;

	const show = (on: boolean) =>
		gsap.to(preview, {
			scale: on ? 1 : 0.6,
			autoAlpha: on ? 1 : 0,
			duration: reducedMotion ? 0 : on ? 0.4 : 0.25,
			ease: on ? "expo.out" : "power2.in",
			overwrite: "auto",
		});

	const activate = (row: HTMLElement | null) => {
		if (row === active) return;
		active?.classList.remove("is-active");
		active = row;
		if (!row) {
			show(false);
			return;
		}
		row.classList.add("is-active");
		const src = row.dataset.image ?? "";
		if (image.getAttribute("src") !== src) image.src = src;
		if (!reducedMotion)
			gsap.fromTo(
				image,
				{ scale: 1.12 },
				{ scale: 1, duration: 0.7, ease: "expo.out" },
			);
		show(true);
	};

	const update = () => {
		if (pointerX < 0) return;
		const hit = document.elementFromPoint(pointerX, pointerY);
		const row = (hit?.closest("[data-image]") as HTMLElement | null) ?? null;
		activate(rows.includes(row as HTMLElement) ? row : null);
		// Sit right of the cursor, or flip left when there is no room.
		const width = preview.offsetWidth;
		const height = preview.offsetHeight;
		const x =
			pointerX + 40 + width <= window.innerWidth - EDGE
				? pointerX + 40
				: Math.max(EDGE, pointerX - 40 - width);
		const y = gsap.utils.clamp(
			EDGE,
			Math.max(EDGE, window.innerHeight - height - EDGE),
			pointerY - height * 0.55,
		);
		moveX(x);
		moveY(y);
	};

	const onMove = (event: PointerEvent) => {
		if (event.pointerType === "touch") return;
		pointerX = event.clientX;
		pointerY = event.clientY;
		update();
		if (!reducedMotion) {
			tilt(TILT + gsap.utils.clamp(-10, 10, (event.clientX - lastX) * 0.4));
			window.clearTimeout(settle);
			settle = window.setTimeout(() => tilt(TILT), 120);
		}
		lastX = event.clientX;
	};
	const onLeave = () => {
		pointerX = -1;
		pointerY = -1;
		activate(null);
	};

	window.addEventListener("pointermove", onMove);
	window.addEventListener("scroll", update, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);

	return () => {
		window.clearTimeout(settle);
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("scroll", update);
		document.documentElement.removeEventListener("pointerleave", onLeave);
		activate(null);
	};
}
