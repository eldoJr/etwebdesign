/**
 * Hero choreography: two collaborator cursors "design" the hero live.
 *
 * Taibo drags out an artboard, the word pours in as draft ink, Taibo scales it
 * up by a selection handle, Eldo picks the brand blue from a palette, the rest
 * of the hero fades up, Taibo draws the underline and a spacing guide flashes.
 * Afterwards the word can be grabbed by its selection box and snaps back.
 * Scrolling melts the ink away.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type GhostElements, Ghosts } from "./ghosts.ts";
import { InkFluid } from "./ink-fluid.ts";

gsap.registerPlugin(ScrollTrigger);

export interface HeroRefs {
	section: HTMLElement;
	canvas: HTMLCanvasElement;
	word: HTMLElement;
	glyphs: HTMLElement[];
	kicker: HTMLElement;
	meta: HTMLElement;
	claim: HTMLElement;
	mark: HTMLElement;
	markPath: SVGPathElement;
	frame: HTMLElement;
	frameName: HTMLElement;
	box: HTMLElement;
	boxSize: HTMLElement;
	palette: HTMLElement;
	pickedSwatch: HTMLElement;
	guide: HTMLElement;
	guideLabel: HTMLElement;
	/** Taibo first, then Eldo. */
	ghosts: [GhostElements, GhostElements];
	/** Called once the canvas has taken over drawing the word. */
	onInked: () => void;
}

const TAIBO = 0;
const ELDO = 1;
/** Home spots from the design, as a share of the hero size. */
const HOMES: [number, number][] = [
	[0.133, 0.726],
	[0.899, 0.165],
];
const QUIPS = [
	"Back on the grid 😉",
	"Nice, but it was better before",
	"Pixel-perfect, please",
	"We spent ages on that",
];

interface LocalRect {
	left: number;
	top: number;
	width: number;
	height: number;
	right: number;
	bottom: number;
}

export function setupHero(refs: HeroRefs): () => void {
	const { section, word, glyphs, markPath } = refs;
	const root = document.documentElement;
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const canHover = matchMedia("(hover: hover)").matches;

	const markLength = () => screenLength(markPath);
	let lineLength = markLength();
	markPath.style.strokeDasharray = `${lineLength} ${lineLength}`;

	if (reducedMotion) {
		markPath.style.strokeDashoffset = "0";
		root.classList.remove("hero-intro");
		return () => {};
	}

	const cleanups: (() => void)[] = [];
	const theme = getComputedStyle(root);
	const color = (name: string, fallback: string) =>
		theme.getPropertyValue(name).trim() || fallback;

	const fluid = InkFluid.create(refs.canvas, {
		colors: {
			ink: color("--color-blue", "#3a1cff"),
			draft: color("--color-ink", "#111111"),
			hot: color("--color-accent", "#ff4b2b"),
		},
		sweepArea: () => word.getBoundingClientRect(),
	});
	const ghosts = new Ghosts(section, refs.ghosts, HOMES);
	cleanups.push(() => ghosts.destroy());

	const tick = (_time: number, deltaMs: number) =>
		ghosts.tick(Math.min(deltaMs / 1000, 0.1));
	gsap.ticker.add(tick);
	cleanups.push(() => gsap.ticker.remove(tick));

	// Geometry helpers, all local to the hero section.
	const local = (rect: DOMRect): LocalRect => {
		const s = section.getBoundingClientRect();
		return {
			left: rect.left - s.left,
			top: rect.top - s.top,
			width: rect.width,
			height: rect.height,
			right: rect.right - s.left,
			bottom: rect.bottom - s.top,
		};
	};
	const wordRect = () => {
		const rects = glyphs.map((g) => g.getBoundingClientRect());
		const left = Math.min(...rects.map((r) => r.left));
		const top = Math.min(...rects.map((r) => r.top));
		const right = Math.max(...rects.map((r) => r.right));
		const bottom = Math.max(...rects.map((r) => r.bottom));
		return local(new DOMRect(left, top, right - left, bottom - top));
	};
	const place = (
		el: HTMLElement,
		r: Pick<LocalRect, "left" | "top" | "width" | "height">,
	) => {
		el.style.transform = `translate(${r.left}px, ${r.top}px)`;
		el.style.width = `${r.width}px`;
		el.style.height = `${r.height}px`;
	};
	const pointOnMark = (t: number) => {
		const point = markPath.getPointAtLength(markPath.getTotalLength() * t);
		const matrix = markPath.getScreenCTM();
		const screen = matrix
			? new DOMPoint(point.x, point.y).matrixTransform(matrix)
			: new DOMPoint();
		const s = section.getBoundingClientRect();
		return { x: screen.x - s.left, y: screen.y - s.top };
	};

	const fontName = getComputedStyle(word)
		.fontFamily.split(",")[0]
		.replace(/["']/g, "");
	let wordScale = 1;
	const applyScale = (scale: number) => {
		wordScale = scale;
		word.style.transform = scale === 1 ? "" : `scale(${scale})`;
		fluid?.drawLetters(glyphs);
		const r = wordRect();
		place(refs.box, {
			left: r.left - 10,
			top: r.top - 10,
			width: r.width + 20,
			height: r.height + 20,
		});
		const size = Number.parseFloat(getComputedStyle(word).fontSize) * scale;
		refs.boxSize.textContent = `${fontName} · ${Math.round(size)} px`;
	};

	const revealTargets = [...refs.kicker.children, ...refs.meta.children];
	const revealRest = () =>
		gsap.to(revealTargets, {
			opacity: 1,
			y: 0,
			duration: 0.9,
			ease: "power3.out",
			stagger: 0.08,
		});

	gsap.set(revealTargets, { opacity: 0, y: 20 });
	markPath.style.strokeDashoffset = String(lineLength);

	// Underline redraws itself on hover.
	const redrawMark = (event: PointerEvent) => {
		if (event.pointerType === "touch" || gsap.isTweening(markPath)) return;
		gsap.fromTo(
			markPath,
			{ strokeDashoffset: lineLength },
			{ strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" },
		);
	};
	refs.mark.addEventListener("pointerenter", redrawMark);
	cleanups.push(() =>
		refs.mark.removeEventListener("pointerenter", redrawMark),
	);

	let introRunning = true;
	let timeline: gsap.core.Timeline | null = null;

	if (fluid) {
		fluid.intro = 1;
		fluid.tint = 0;
		fluid.sweepEnabled = false;
		refs.onInked();
		root.classList.remove("hero-intro");

		const onMove = (event: PointerEvent) =>
			fluid.pointerMove(event.clientX, event.clientY);
		const onLeave = () => fluid.pointerLeave();
		section.addEventListener("pointermove", onMove);
		section.addEventListener("pointerleave", onLeave);
		cleanups.push(() => {
			section.removeEventListener("pointermove", onMove);
			section.removeEventListener("pointerleave", onLeave);
		});

		const visibility = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) fluid.start();
			else fluid.stop();
		});
		visibility.observe(section);
		cleanups.push(() => {
			visibility.disconnect();
			fluid.destroy();
		});

		let cancelled = false;
		cleanups.push(() => {
			cancelled = true;
		});
		document.fonts.ready.then(() => {
			if (cancelled) return;
			fluid.resize();
			timeline = playBuild();
		});
	} else {
		gsap.set(glyphs, {
			yPercent: -120,
			rotation: () => gsap.utils.random(-25, 25),
			opacity: 0,
		});
		root.classList.remove("hero-intro");
		ghosts.idle(ELDO);
		timeline = gsap
			.timeline({ onComplete: finishIntro })
			.to(glyphs, {
				yPercent: 0,
				rotation: 0,
				opacity: 1,
				duration: 1.2,
				ease: "elastic.out(1, 0.55)",
				stagger: { each: 0.05, from: "random" },
			})
			.call(revealRest, [], 0.5)
			.to(
				markPath,
				{ strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
				1.4,
			)
			.call(() => ghosts.follow(TAIBO, word), [], 1.6)
			.call(
				() => ghosts.say(TAIBO, "Hi 👋 Nice to have you here", 2800),
				[],
				2.2,
			)
			.call(() => ghosts.idle(TAIBO), [], 5.2);
	}
	cleanups.push(() => timeline?.kill());

	function playBuild() {
		if (!fluid) return null;
		const state = { frame: 0, scale: 0.42, line: 0 };
		const sectionPad = () =>
			Number.parseFloat(getComputedStyle(section).paddingLeft);
		const frameArea = () => {
			const pad = sectionPad();
			const s = section.getBoundingClientRect();
			const top = local(refs.kicker.getBoundingClientRect()).bottom + 12;
			return {
				left: pad * 0.5,
				top,
				width: s.width - pad,
				height: s.height - top - pad * 0.5,
			};
		};
		refs.frameName.textContent = window.innerWidth < 768 ? "Mobile" : "Desktop";
		applyScale(state.scale);

		const tl = gsap.timeline({ onComplete: finishIntro });
		tl.call(
			() => {
				const a = frameArea();
				ghosts.place(TAIBO, a.left, a.top);
				place(refs.frame, { ...a, width: 0, height: 0 });
				refs.frame.classList.add("is-on");
			},
			[],
			0,
		);
		tl.to(
			state,
			{
				frame: 1,
				duration: 0.85,
				ease: "power2.inOut",
				onUpdate: () => {
					const a = frameArea();
					const width = a.width * state.frame;
					const height = a.height * state.frame;
					place(refs.frame, { left: a.left, top: a.top, width, height });
					ghosts.place(TAIBO, a.left + width, a.top + height);
				},
			},
			0.35,
		);
		tl.call(
			() => {
				const r = wordRect();
				ghosts.place(ELDO, r.left + r.width * 0.55, r.top + r.height * 0.6);
				ghosts.say(ELDO, `${fontName}, heavy`, 1600);
			},
			[],
			1.2,
		);
		tl.to(fluid, { intro: 0, duration: 1.1, ease: "power2.out" }, 1.25);
		tl.call(
			() => {
				applyScale(state.scale);
				refs.box.classList.add("is-on");
				const b = local(refs.box.getBoundingClientRect());
				ghosts.place(TAIBO, b.right, b.bottom);
			},
			[],
			2.15,
		);
		tl.to(
			state,
			{
				scale: 1,
				duration: 1.05,
				ease: "power2.inOut",
				onUpdate: () => {
					applyScale(state.scale);
					const b = local(refs.box.getBoundingClientRect());
					ghosts.place(TAIBO, b.right, b.bottom);
				},
			},
			2.5,
		);
		tl.call(
			() => {
				const b = local(refs.box.getBoundingClientRect());
				const width = section.getBoundingClientRect().width;
				refs.palette.style.transform = `translate(${Math.min(b.right - 120, width - 180)}px, ${Math.max(12, b.top - 56)}px)`;
				refs.palette.classList.add("is-on");
				const swatch = local(refs.pickedSwatch.getBoundingClientRect());
				ghosts.place(
					ELDO,
					swatch.left + swatch.width / 2,
					swatch.top + swatch.height / 2,
				);
			},
			[],
			3.65,
		);
		tl.call(
			() => {
				refs.palette.classList.add("is-picked");
				ghosts.say(ELDO, `${color("--color-blue", "#3a1cff")} 💙`, 1500);
			},
			[],
			4.2,
		);
		tl.to(fluid, { tint: 1, duration: 0.55, ease: "power1.inOut" }, 4.2);
		tl.call(
			() => {
				refs.palette.classList.remove("is-on");
				refs.box.classList.remove("is-on");
				revealRest();
			},
			[],
			4.75,
		);
		tl.call(
			() => {
				const p = pointOnMark(0);
				ghosts.place(TAIBO, p.x, p.y);
			},
			[],
			5.05,
		);
		tl.to(
			state,
			{
				line: 1,
				duration: 0.85,
				ease: "power2.inOut",
				onUpdate: () => {
					markPath.style.strokeDashoffset = String(
						lineLength * (1 - state.line),
					);
					const p = pointOnMark(state.line);
					ghosts.place(TAIBO, p.x, p.y);
				},
			},
			5.4,
		);
		tl.call(
			() => {
				const w = wordRect();
				const claim = local(refs.claim.getBoundingClientRect());
				const gap = Math.max(0, claim.top - w.bottom);
				place(refs.guide, {
					left: claim.left + 40,
					top: w.bottom,
					width: 1,
					height: gap,
				});
				refs.guideLabel.textContent = String(Math.round(gap));
				refs.guide.classList.add("is-on");
			},
			[],
			6.25,
		);
		tl.call(
			() => {
				refs.guide.classList.remove("is-on");
				refs.frame.classList.remove("is-on");
				ghosts.idle(ELDO);
				ghosts.say(
					TAIBO,
					canHover ? "Done. Go on, grab the frame 👆" : "Done ✓",
					2600,
				);
			},
			[],
			6.95,
		);
		tl.call(() => ghosts.idle(TAIBO), [], 9.2);
		return tl;
	}

	function finishIntro() {
		introRunning = false;
		if (fluid) fluid.sweepEnabled = true;
		else {
			// Without the ink canvas, the letters themselves drift away on scroll.
			const melt = gsap.timeline({
				scrollTrigger: {
					trigger: section,
					start: () => `top ${section.offsetTop}px`,
					end: "65% top",
					scrub: 0.4,
				},
			});
			melt.to(glyphs, {
				yPercent: -80,
				opacity: 0,
				ease: "power1.in",
				stagger: { each: 0.03, from: "center" },
			});
			cleanups.push(() => {
				melt.scrollTrigger?.kill();
				melt.kill();
			});
		}
	}

	// Scroll: melt the ink, lift the copy away.
	const meltTrigger = ScrollTrigger.create({
		trigger: section,
		start: () => `top ${section.offsetTop}px`,
		end: "70% top",
		scrub: true,
		onUpdate: (self) => {
			if (fluid) fluid.leave = self.progress;
		},
	});
	const lift = gsap.timeline({
		scrollTrigger: {
			trigger: section,
			start: () => `top ${section.offsetTop}px`,
			end: "65% top",
			scrub: 0.4,
		},
	});
	lift.to(
		[refs.meta, refs.kicker],
		{ y: -60, opacity: 0, ease: "power1.in" },
		0.1,
	);
	cleanups.push(() => {
		meltTrigger.kill();
		lift.scrollTrigger?.kill();
		lift.kill();
	});

	// After the intro the word can be grabbed by its selection box.
	let dragging = false;
	let dragStartScale = 1;
	let dragStartDistance = 1;
	const wordCenter = () => {
		const r = wordRect();
		const s = section.getBoundingClientRect();
		return {
			x: s.left + r.left + r.width / 2,
			y: s.top + r.top + r.height / 2,
		};
	};
	const onHover = (event: PointerEvent) => {
		if (introRunning || event.pointerType === "touch" || !canHover) return;
		if (dragging) {
			const c = wordCenter();
			const distance = Math.hypot(event.clientX - c.x, event.clientY - c.y);
			applyScale(
				gsap.utils.clamp(
					0.35,
					1.45,
					(dragStartScale * distance) / dragStartDistance,
				),
			);
			return;
		}
		const s = section.getBoundingClientRect();
		const r = wordRect();
		const x = event.clientX - s.left;
		const y = event.clientY - s.top;
		const over =
			(fluid?.leave ?? 0) < 0.01 &&
			x > r.left - 40 &&
			x < r.right + 40 &&
			y > r.top - 40 &&
			y < r.bottom + 40;
		if (over && !refs.box.classList.contains("is-on")) applyScale(wordScale);
		refs.box.classList.toggle("is-on", over);
		refs.box.classList.toggle("is-live", over);
	};
	const hideBox = () => {
		if (!dragging) refs.box.classList.remove("is-on", "is-live");
	};
	const onHandleDown = (event: PointerEvent) => {
		if (!(event.target as Element).closest("[data-handle]")) return;
		event.preventDefault();
		gsap.killTweensOf(scaleState);
		dragging = true;
		dragStartScale = wordScale;
		const c = wordCenter();
		dragStartDistance = Math.max(
			20,
			Math.hypot(event.clientX - c.x, event.clientY - c.y),
		);
		section.classList.add("is-pulling");
	};
	const scaleState = { scale: 1 };
	const onRelease = () => {
		if (!dragging) return;
		dragging = false;
		section.classList.remove("is-pulling");
		const changed = Math.abs(wordScale - 1) > 0.06;
		scaleState.scale = wordScale;
		gsap.to(scaleState, {
			scale: 1,
			duration: 1.1,
			ease: "elastic.out(1, 0.45)",
			onUpdate: () => applyScale(scaleState.scale),
		});
		if (changed)
			ghosts.say(ELDO, QUIPS[Math.floor(Math.random() * QUIPS.length)], 2200);
	};
	section.addEventListener("pointermove", onHover);
	section.addEventListener("pointerleave", hideBox);
	window.addEventListener("scroll", hideBox, { passive: true });
	refs.box.addEventListener("pointerdown", onHandleDown);
	window.addEventListener("pointerup", onRelease);
	cleanups.push(() => {
		section.removeEventListener("pointermove", onHover);
		section.removeEventListener("pointerleave", hideBox);
		window.removeEventListener("scroll", hideBox);
		refs.box.removeEventListener("pointerdown", onHandleDown);
		window.removeEventListener("pointerup", onRelease);
		gsap.killTweensOf(scaleState);
	});

	// Keep the canvas, underline and box in step with layout changes.
	const resize = new ResizeObserver(() => {
		fluid?.resize();
		fluid?.drawLetters(glyphs);
		const drawn =
			1 -
			Number.parseFloat(markPath.style.strokeDashoffset || "0") / lineLength;
		lineLength = markLength();
		markPath.style.strokeDasharray = `${lineLength} ${lineLength}`;
		markPath.style.strokeDashoffset = String(
			lineLength * (1 - Math.min(1, Math.max(0, drawn))),
		);
		ScrollTrigger.refresh();
	});
	resize.observe(section);
	cleanups.push(() => resize.disconnect());

	return () => {
		for (const cleanup of cleanups.reverse()) cleanup();
		word.style.transform = "";
	};
}

/** On-screen length of a path, which is what a non-scaling stroke dashes along. */
function screenLength(path: SVGPathElement, samples = 48) {
	const total = path.getTotalLength();
	const matrix = path.getScreenCTM();
	if (!matrix || total === 0) return total || 1;
	let length = 0;
	let previous: DOMPoint | null = null;
	for (let i = 0; i <= samples; i++) {
		const p = path.getPointAtLength((total * i) / samples);
		const screen = new DOMPoint(p.x, p.y).matrixTransform(matrix);
		if (previous)
			length += Math.hypot(screen.x - previous.x, screen.y - previous.y);
		previous = screen;
	}
	return Math.max(1, length);
}
