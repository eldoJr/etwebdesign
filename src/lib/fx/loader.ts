/**
 * First-visit loader and page-change curtain.
 *
 * The loader is in the prerendered HTML, so it covers the page from the first
 * paint. The wordmark fills from left to right with a 0–100 counter tracking
 * fonts and the window load event. Then the letters lift away and the panel
 * slides up. `loaderDone` resolves when it has gone, so intros can wait.
 */

import gsap from "gsap";

let resolveDone: () => void = () => {};
export const loaderDone = new Promise<void>((resolve) => {
	resolveDone = resolve;
});

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function runLoader(
	root: HTMLElement,
	fill: HTMLElement,
	count: HTMLElement,
	letters: HTMLElement[],
) {
	const finish = () => {
		root.remove();
		document.documentElement.classList.remove("is-loading");
		resolveDone();
	};

	if (reduced()) {
		gsap.to(root, {
			autoAlpha: 0,
			duration: 0.3,
			delay: 0.1,
			onComplete: finish,
		});
		return;
	}

	const pageLoaded = new Promise<void>((resolve) => {
		if (document.readyState === "complete") resolve();
		else window.addEventListener("load", () => resolve(), { once: true });
	});
	const ready = Promise.all([pageLoaded, document.fonts?.ready]);

	// Count to 90 on its own, then wait for the page before finishing.
	const state = { p: 0 };
	const paint = () => {
		fill.style.clipPath = `inset(0 ${100 - state.p}% 0 0)`;
		count.textContent = String(Math.round(state.p)).padStart(3, "0");
	};
	const toNinety = gsap.to(state, {
		p: 90,
		duration: 1.1,
		ease: "power2.out",
		onUpdate: paint,
	});

	ready.then(() => {
		toNinety.kill();
		gsap
			.timeline({ onComplete: finish })
			.to(state, {
				p: 100,
				duration: 0.35,
				ease: "power2.inOut",
				onUpdate: paint,
			})
			.to(
				letters,
				{
					yPercent: -120,
					opacity: 0,
					duration: 0.45,
					ease: "power3.in",
					stagger: 0.03,
				},
				"+=0.1",
			)
			.to(
				fill,
				{ yPercent: -120, opacity: 0, duration: 0.45, ease: "power3.in" },
				"<",
			)
			.to(count, { opacity: 0, duration: 0.3 }, "<")
			.to(root, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, ">-0.1");
	});
}

/**
 * Curtain for client-side navigation: the ink panel rises over the old page,
 * the new page renders underneath, then the panel leaves through the top.
 */
export async function curtain(
	panel: HTMLElement,
	label: HTMLElement,
	title: string,
	swap: Promise<unknown>,
) {
	if (reduced()) return swap;
	label.textContent = title;
	gsap.killTweensOf([panel, label]);
	await gsap
		.timeline()
		.set(panel, { yPercent: 100, visibility: "visible" })
		.set(label, { yPercent: 110, opacity: 1 })
		.to(panel, { yPercent: 0, duration: 0.5, ease: "expo.inOut" })
		.to(label, { yPercent: 0, duration: 0.45, ease: "expo.out" }, "-=0.15");
	await swap;
	await gsap
		.timeline()
		.to(
			label,
			{ yPercent: -110, opacity: 0, duration: 0.3, ease: "power3.in" },
			"+=0.05",
		)
		.to(panel, { yPercent: -100, duration: 0.6, ease: "expo.inOut" }, "-=0.1")
		.set(panel, { visibility: "hidden" });
}
