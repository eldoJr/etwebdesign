/**
 * "How we think": a pinned design board where scrolling typesets a sentence
 * one decision at a time (size, weight, spacing, colour, details). An
 * inspector panel shows the live values, a selection frame tracks the text,
 * and the collaborator cursors comment on each step.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type GhostElements, Ghosts } from "./ghosts.ts";

gsap.registerPlugin(ScrollTrigger);

export interface DecisionStep {
	label: string;
	field: "size" | "weight" | "spacing" | "colour" | "detail";
	say: string;
}

export const STEPS: DecisionStep[] = [
	{ label: "Size", field: "size", say: "Bigger. Much bigger." },
	{ label: "Weight", field: "weight", say: "More weight" },
	{ label: "Spacing", field: "spacing", say: "Tighter, it breathes better" },
	{ label: "Colour", field: "colour", say: "One accent is enough" },
	{ label: "Details", field: "detail", say: "Looks good. Ship it ✓" },
];

export interface DecisionRefs {
	section: HTMLElement;
	pin: HTMLElement;
	board: HTMLElement;
	boardSize: HTMLElement;
	text: HTMLElement;
	frame: HTMLElement;
	dims: HTMLElement;
	stepNumber: HTMLElement;
	stepLabel: HTMLElement;
	/** Value elements keyed by panel field. */
	values: Record<
		"size" | "weight" | "tracking" | "leading" | "colour" | "detail",
		HTMLElement
	>;
	/** Panel rows keyed by step field; spacing covers tracking and leading. */
	rows: Record<DecisionStep["field"], HTMLElement[]>;
	/** Taibo first, then Eldo. */
	ghosts: [GhostElements, GhostElements];
}

interface Look {
	fs: number;
	wght: number;
	ls: number;
	lh: number;
	board: string;
	key: string;
	draw: number;
}

const TAIBO = 0;
const ELDO = 1;
const HOMES: [number, number][] = [
	[0.06, 0.82],
	[0.84, 0.22],
];
const FINAL_WEIGHT = 800;
const FINAL_TRACKING = -0.045;

export function setupDecisions(refs: DecisionRefs): () => void {
	const { section, pin, board, text } = refs;
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const theme = getComputedStyle(document.documentElement);
	const color = (name: string, fallback: string) =>
		theme.getPropertyValue(name).trim() || fallback;

	const raw: Look = {
		fs: 16,
		wght: 400,
		ls: 0,
		lh: 1.5,
		board: "#ffffff",
		key: color("--color-ink", "#121212"),
		draw: 0,
	};
	let final: Look = {
		fs: fitSize(),
		wght: FINAL_WEIGHT,
		ls: FINAL_TRACKING,
		lh: 0.95,
		board: color("--color-bg", "#f5f4f0"),
		key: color("--color-accent", "#ff3d00"),
		draw: 1,
	};

	/** Largest size at which the longest word still fits the board. */
	function fitSize() {
		const style = getComputedStyle(board);
		const inner =
			board.clientWidth -
			Number.parseFloat(style.paddingLeft) -
			Number.parseFloat(style.paddingRight);
		const probe = document.createElement("span");
		probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${FINAL_WEIGHT} 100px ${getComputedStyle(text).fontFamily};letter-spacing:${FINAL_TRACKING}em`;
		board.append(probe);
		let longest = 0;
		for (const word of (text.textContent ?? "").split(/\s+/)) {
			probe.textContent = word;
			longest = Math.max(longest, probe.getBoundingClientRect().width);
		}
		probe.remove();
		const byWord = (inner * 0.96 * 100) / Math.max(1, longest);
		return Math.min(
			inner * (inner < 500 ? 0.135 : 0.1),
			board.clientHeight * 0.15,
			132,
			byWord,
		);
	}

	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	const ease = gsap.parseEase("power2.inOut");
	const toHex = (value: string) =>
		`#${gsap.utils
			.splitColor(value)
			.slice(0, 3)
			.map((c) => Math.round(Number(c)).toString(16).padStart(2, "0"))
			.join("")}`;

	function apply(progress: number) {
		// Each decision owns a fifth of the scroll and eases in on its own.
		const t = STEPS.map((_, i) =>
			ease(gsap.utils.clamp(0, 1, progress * STEPS.length - i)),
		);
		const look: Look = {
			fs: mix(raw.fs, final.fs, t[0]),
			wght: mix(raw.wght, final.wght, t[1]),
			ls: mix(raw.ls, final.ls, t[2]),
			lh: mix(mix(raw.lh, 1.1, t[0]), final.lh, t[2]),
			board: gsap.utils.interpolate(raw.board, final.board, t[3]),
			key: gsap.utils.interpolate(raw.key, final.key, t[3]),
			draw: t[4],
		};
		text.style.setProperty("--fs", `${look.fs.toFixed(2)}px`);
		text.style.setProperty("--wght", look.wght.toFixed(0));
		text.style.setProperty("--ls", `${look.ls.toFixed(4)}em`);
		text.style.setProperty("--lh", look.lh.toFixed(3));
		text.style.setProperty("--draw", look.draw.toFixed(3));
		board.style.setProperty("--board", look.board);
		section.style.setProperty("--key", look.key);

		refs.values.size.textContent = String(Math.round(look.fs));
		refs.values.weight.textContent = String(Math.round(look.wght / 10) * 10);
		refs.values.tracking.textContent = `${(look.ls * 100).toFixed(1)}%`;
		refs.values.leading.textContent = `${Math.round(look.lh * 100)}%`;
		refs.values.colour.textContent = toHex(look.key);
		refs.values.detail.textContent =
			look.draw > 0.02 ? `${Math.round(look.draw * 100)}%` : "Off";

		const b = board.getBoundingClientRect();
		const r = text.getBoundingClientRect();
		gsap.set(refs.frame, {
			x: r.left - b.left - 6,
			y: r.top - b.top - 6,
			width: r.width + 12,
			height: r.height + 12,
		});
		refs.dims.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
	}

	const deviceLabel = () => {
		const w = window.innerWidth;
		return w < 600
			? "iPhone · 390"
			: w < 1100
				? "iPad · 834"
				: "Desktop · 1440";
	};
	refs.boardSize.textContent = deviceLabel();

	if (reducedMotion) {
		apply(1);
		return () => {};
	}

	const ghosts = new Ghosts(pin, refs.ghosts, HOMES);
	ghosts.idle(TAIBO);
	ghosts.idle(ELDO);
	const tick = (_time: number, deltaMs: number) =>
		ghosts.tick(Math.min(deltaMs / 1000, 0.1));
	gsap.ticker.add(tick);

	let current = -2;
	let buildCall: gsap.core.Tween | null = null;
	const setStep = (index: number) => {
		if (index === current) return;
		current = index;
		refs.stepNumber.textContent = String(Math.max(0, index + 1)).padStart(
			2,
			"0",
		);
		refs.stepLabel.textContent = index < 0 ? "Raw draft" : STEPS[index].label;
		for (const step of STEPS) {
			const on = index >= 0 && step.field === STEPS[index].field;
			for (const row of refs.rows[step.field])
				row.classList.toggle("is-active", on);
		}
		buildCall?.kill();
		if (index < 0) {
			ghosts.idle(ELDO);
			ghosts.idle(TAIBO);
			return;
		}
		const step = STEPS[index];
		ghosts.follow(ELDO, refs.rows[step.field][0]);
		ghosts.say(ELDO, step.say, 2200);
		if (index === STEPS.length - 1) {
			ghosts.follow(TAIBO, text);
			buildCall = gsap.delayedCall(1.2, () =>
				ghosts.say(TAIBO, "And I’ll build it 👀", 2400),
			);
		} else {
			ghosts.idle(TAIBO);
		}
	};

	apply(0);
	setStep(-1);
	const trigger = ScrollTrigger.create({
		trigger: section,
		pin,
		start: "top top",
		end: "+=400%",
		scrub: true,
		invalidateOnRefresh: true,
		onRefresh: (self) => {
			final = { ...final, fs: fitSize() };
			refs.boardSize.textContent = deviceLabel();
			apply(self.progress);
		},
		onUpdate: (self) => {
			apply(self.progress);
			setStep(
				self.progress < 0.02
					? -1
					: Math.min(
							STEPS.length - 1,
							Math.floor(self.progress * STEPS.length),
						),
			);
		},
		onLeave: () => {
			ghosts.idle(ELDO);
			ghosts.idle(TAIBO);
		},
		onLeaveBack: () => setStep(-1),
	});

	document.fonts?.ready.then(() => ScrollTrigger.refresh());

	return () => {
		trigger.kill();
		buildCall?.kill();
		gsap.ticker.remove(tick);
		ghosts.destroy();
	};
}
