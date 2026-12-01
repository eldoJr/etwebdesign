/**
 * About page motion: words that light up while you read, the pinned "lift"
 * section, the swipeable values deck, the draggable desk of project prints
 * and the toolbox pills that fall in with simple physics.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = () =>
	matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () =>
	matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Marks words as read (`is-read`) as the block scrolls through the viewport. */
export function readAlong(block: HTMLElement, words: HTMLElement[]) {
	if (reducedMotion()) {
		for (const word of words) word.classList.add("is-read");
		return () => {};
	}
	const trigger = ScrollTrigger.create({
		trigger: block,
		start: "top 80%",
		end: "bottom 45%",
		scrub: true,
		onUpdate: (self) => {
			const read = Math.round(self.progress * words.length);
			words.forEach((word, i) => {
				word.classList.toggle("is-read", i < read);
			});
		},
	});
	return () => trigger.kill();
}

/** Pins the lift section: the title lines slide in and the card grows. */
export function lift(
	pin: HTMLElement,
	lines: HTMLElement[],
	card: HTMLElement,
) {
	if (reducedMotion()) return () => {};
	const mm = gsap.matchMedia();
	mm.add("(min-width: 48rem)", () => {
		gsap
			.timeline({
				scrollTrigger: {
					trigger: pin,
					pin: true,
					start: "top top",
					end: "+=120%",
					scrub: 0.6,
				},
			})
			.from(lines[0], { xPercent: -30, ease: "none" }, 0)
			.from(lines[1], { xPercent: 30, ease: "none" }, 0)
			.fromTo(
				card,
				{ scale: 0.55, borderRadius: 48 },
				{ scale: 1, borderRadius: 18, ease: "none" },
				0,
			);
	});
	return () => mm.revert();
}

/**
 * Card deck: drag the top card away (or press "Next") to send it to the
 * back. Arrow keys work while the deck is focused.
 */
export function deck(
	root: HTMLElement,
	cards: HTMLElement[],
	onChange: (index: number) => void,
) {
	let order = cards.map((_, i) => i);
	let busy = false;
	const reduced = reducedMotion();

	const layout = (instant = false) => {
		order.forEach((card, depth) => {
			const el = cards[card];
			el.classList.toggle("is-top", depth === 0);
			el.setAttribute("aria-hidden", depth === 0 ? "false" : "true");
			gsap.to(el, {
				zIndex: cards.length - depth,
				y: depth * 14,
				scale: 1 - depth * 0.04,
				rotation: depth === 0 ? 0 : (depth % 2 ? 1 : -1) * depth * 1.6,
				opacity: depth > 3 ? 0 : 1,
				duration: instant || reduced ? 0 : 0.5,
				ease: "power3.out",
			});
		});
		onChange(order[0]);
	};

	const send = (direction: number) => {
		if (busy) return;
		busy = true;
		const top = cards[order[0]];
		const finish = () => {
			order = [...order.slice(1), order[0]];
			gsap.set(top, { x: 0 });
			layout();
			busy = false;
		};
		if (reduced) return finish();
		gsap.to(top, {
			x: direction * window.innerWidth * 0.7,
			rotation: direction * 18,
			opacity: 0,
			duration: 0.45,
			ease: "power2.in",
			onComplete: finish,
		});
	};

	let start: { x: number; y: number; id: number } | null = null;
	const onDown = (event: PointerEvent) => {
		const top = cards[order[0]];
		if (!top.contains(event.target as Node) || busy) return;
		start = { x: event.clientX, y: event.clientY, id: event.pointerId };
		top.setPointerCapture(event.pointerId);
		top.classList.add("is-dragging");
	};
	const onMove = (event: PointerEvent) => {
		if (!start || event.pointerId !== start.id) return;
		const dx = event.clientX - start.x;
		gsap.set(cards[order[0]], { x: dx, rotation: dx * 0.05 });
	};
	const onUp = (event: PointerEvent) => {
		if (!start || event.pointerId !== start.id) return;
		const dx = event.clientX - start.x;
		const top = cards[order[0]];
		top.classList.remove("is-dragging");
		start = null;
		if (Math.abs(dx) > top.offsetWidth * 0.22) send(Math.sign(dx));
		else
			gsap.to(top, {
				x: 0,
				rotation: 0,
				duration: 0.5,
				ease: "elastic.out(1, 0.6)",
			});
	};
	const onKey = (event: KeyboardEvent) => {
		if (event.key === "ArrowRight") send(1);
		else if (event.key === "ArrowLeft") send(-1);
		else return;
		event.preventDefault();
	};

	root.addEventListener("pointerdown", onDown);
	root.addEventListener("pointermove", onMove);
	root.addEventListener("pointerup", onUp);
	root.addEventListener("pointercancel", onUp);
	root.addEventListener("keydown", onKey);
	layout(true);

	return {
		next: () => send(1),
		destroy() {
			root.removeEventListener("pointerdown", onDown);
			root.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerup", onUp);
			root.removeEventListener("pointercancel", onUp);
			root.removeEventListener("keydown", onKey);
			gsap.killTweensOf(cards);
		},
	};
}

/**
 * Desk: project prints scattered over a table. They drop in when the
 * section arrives, and on fine pointers they can be picked up and moved.
 */
export function desk(table: HTMLElement, prints: HTMLElement[]) {
	const reduced = reducedMotion();
	let z = prints.length;

	const scatter = () => {
		const w = table.clientWidth;
		const h = table.clientHeight;
		const cols = w < 760 ? 2 : 4;
		const rows = Math.ceil(prints.length / cols);
		prints.forEach((print, i) => {
			const col = i % cols;
			const row = Math.floor(i / cols);
			const pw = print.offsetWidth;
			const ph = print.offsetHeight;
			const cellW = w / cols;
			const cellH = h / rows;
			// Deterministic jitter so the layout stays the same between visits.
			const jx = Math.sin(i * 12.9898) * 0.5;
			const jy = Math.cos(i * 78.233) * 0.5;
			const x =
				col * cellW +
				(cellW - pw) / 2 +
				jx * cellW * 0.25 +
				(row % 2) * cellW * 0.2;
			const y = row * cellH + (cellH - ph) / 2 + jy * cellH * 0.3;
			gsap.set(print, {
				x: gsap.utils.clamp(0, Math.max(0, w - pw), x),
				y: gsap.utils.clamp(0, Math.max(0, h - ph), y),
				rotation: Math.sin(i * 3.7) * 7,
			});
		});
	};
	scatter();

	const cleanups: (() => void)[] = [];
	const resize = new ResizeObserver(scatter);
	resize.observe(table);
	cleanups.push(() => resize.disconnect());

	if (!reduced) {
		const drop = gsap.from(prints, {
			y: "-=260",
			opacity: 0,
			rotation: () => gsap.utils.random(-30, 30),
			duration: 1,
			ease: "back.out(1.4)",
			stagger: 0.07,
			scrollTrigger: { trigger: table, start: "top 75%", once: true },
		});
		cleanups.push(() => {
			drop.scrollTrigger?.kill();
			drop.kill();
		});
	}

	if (finePointer()) {
		for (const print of prints) {
			let grab: {
				x: number;
				y: number;
				px: number;
				py: number;
				id: number;
			} | null = null;
			let moved = false;
			const onDown = (event: PointerEvent) => {
				event.preventDefault();
				grab = {
					x: event.clientX,
					y: event.clientY,
					px: Number(gsap.getProperty(print, "x")),
					py: Number(gsap.getProperty(print, "y")),
					id: event.pointerId,
				};
				moved = false;
				print.setPointerCapture(event.pointerId);
				gsap.set(print, { zIndex: ++z });
				gsap.to(print, { scale: 1.05, rotation: "+=2", duration: 0.25 });
				print.classList.add("is-held");
			};
			const onMove = (event: PointerEvent) => {
				if (!grab || event.pointerId !== grab.id) return;
				const dx = event.clientX - grab.x;
				const dy = event.clientY - grab.y;
				if (Math.hypot(dx, dy) > 4) moved = true;
				gsap.set(print, { x: grab.px + dx, y: grab.py + dy });
			};
			const onUp = () => {
				if (!grab) return;
				grab = null;
				print.classList.remove("is-held");
				gsap.to(print, { scale: 1, duration: 0.4, ease: "back.out(2)" });
			};
			// A drag must not also follow the link.
			const onClick = (event: MouseEvent) => {
				if (moved) event.preventDefault();
			};
			print.addEventListener("pointerdown", onDown);
			print.addEventListener("pointermove", onMove);
			print.addEventListener("pointerup", onUp);
			print.addEventListener("pointercancel", onUp);
			print.addEventListener("click", onClick);
			cleanups.push(() => {
				print.removeEventListener("pointerdown", onDown);
				print.removeEventListener("pointermove", onMove);
				print.removeEventListener("pointerup", onUp);
				print.removeEventListener("pointercancel", onUp);
				print.removeEventListener("click", onClick);
			});
		}
	}

	return () => {
		for (const cleanup of cleanups) cleanup();
		gsap.killTweensOf(prints);
	};
}

interface Body {
	el: HTMLElement;
	x: number;
	y: number;
	vx: number;
	vy: number;
	w: number;
	h: number;
	angle: number;
	spin: number;
	held: boolean;
}

/**
 * Toolbox: pills fall into the field under gravity, collide with each other
 * and the walls, and can be thrown around on fine pointers.
 */
export function toolbox(field: HTMLElement, pills: HTMLElement[]) {
	if (reducedMotion()) {
		field.classList.add("is-static");
		return () => {};
	}

	const GRAVITY = 2200;
	const BOUNCE = 0.25;
	const FRICTION = 0.985;
	let bodies: Body[] = [];
	let raf = 0;
	let last = 0;
	let running = false;
	let grabbed: {
		body: Body;
		dx: number;
		dy: number;
		lastX: number;
		lastY: number;
		t: number;
	} | null = null;

	const spawn = () => {
		const w = field.clientWidth;
		bodies = pills.map((el, i) => {
			const bw = el.offsetWidth;
			const bh = el.offsetHeight;
			return {
				el,
				w: bw,
				h: bh,
				x: gsap.utils.clamp(0, w - bw, ((i * 0.618) % 1) * (w - bw)),
				y: -bh - i * 70,
				vx: Math.sin(i * 1.7) * 120,
				vy: 0,
				angle: Math.sin(i * 2.3) * 20,
				spin: 0,
				held: false,
			};
		});
	};

	const step = (dt: number) => {
		const w = field.clientWidth;
		const h = field.clientHeight;
		for (const b of bodies) {
			if (b.held) continue;
			b.vy += GRAVITY * dt;
			b.vx *= FRICTION;
			b.x += b.vx * dt;
			b.y += b.vy * dt;
			b.angle += b.spin * dt;
			b.spin *= 0.96;
			if (b.y + b.h > h) {
				b.y = h - b.h;
				b.vy *= -BOUNCE;
				b.vx *= 0.9;
				b.angle *= 0.9;
			}
			if (b.x < 0) {
				b.x = 0;
				b.vx *= -BOUNCE;
			}
			if (b.x + b.w > w) {
				b.x = w - b.w;
				b.vx *= -BOUNCE;
			}
		}
		// Separate overlapping pills along the shallower axis.
		for (let pass = 0; pass < 3; pass++) {
			for (let i = 0; i < bodies.length; i++) {
				for (let j = i + 1; j < bodies.length; j++) {
					const a = bodies[i];
					const b = bodies[j];
					const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
					const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
					if (ox <= 0 || oy <= 0) continue;
					const shareA = a.held ? 0 : b.held ? 1 : 0.5;
					const shareB = 1 - shareA;
					if (oy < ox) {
						const dir = a.y < b.y ? -1 : 1;
						a.y += dir * oy * shareA;
						b.y -= dir * oy * shareB;
						const v = (a.vy + b.vy) / 2;
						if (!a.held) a.vy = v * BOUNCE;
						if (!b.held) b.vy = v * BOUNCE;
					} else {
						const dir = a.x < b.x ? -1 : 1;
						a.x += dir * ox * shareA;
						b.x -= dir * ox * shareB;
						const v = (a.vx + b.vx) / 2;
						if (!a.held) a.vx = v;
						if (!b.held) b.vx = v;
					}
				}
			}
		}
	};

	const render = () => {
		for (const b of bodies) {
			b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.angle}deg)`;
		}
	};

	const frame = (now: number) => {
		const dt = Math.min((now - last) / 1000, 1 / 30);
		last = now;
		const sub = 3;
		for (let i = 0; i < sub; i++) step(dt / sub);
		render();
		if (running) raf = requestAnimationFrame(frame);
	};

	const start = () => {
		if (running) return;
		running = true;
		last = performance.now();
		raf = requestAnimationFrame(frame);
	};
	const stop = () => {
		running = false;
		cancelAnimationFrame(raf);
	};

	spawn();
	render();
	const enter = ScrollTrigger.create({
		trigger: field,
		start: "top 80%",
		once: true,
		onEnter: start,
	});
	// Pause the loop while the field is off screen.
	const visibility = new IntersectionObserver(([entry]) => {
		if (!enter.progress && !entry?.isIntersecting) return;
		if (entry?.isIntersecting) start();
		else stop();
	});
	visibility.observe(field);

	const cleanups: (() => void)[] = [];
	if (finePointer()) {
		const point = (event: PointerEvent) => {
			const rect = field.getBoundingClientRect();
			return { x: event.clientX - rect.left, y: event.clientY - rect.top };
		};
		const onDown = (event: PointerEvent) => {
			const body = bodies.find((b) => b.el.contains(event.target as Node));
			if (!body) return;
			event.preventDefault();
			const p = point(event);
			body.held = true;
			body.vx = body.vy = 0;
			grabbed = {
				body,
				dx: p.x - body.x,
				dy: p.y - body.y,
				lastX: p.x,
				lastY: p.y,
				t: performance.now(),
			};
			field.setPointerCapture(event.pointerId);
			body.el.classList.add("is-held");
		};
		const onMove = (event: PointerEvent) => {
			if (!grabbed) return;
			const p = point(event);
			const now = performance.now();
			const dt = Math.max(0.008, (now - grabbed.t) / 1000);
			grabbed.body.vx = (p.x - grabbed.lastX) / dt;
			grabbed.body.vy = (p.y - grabbed.lastY) / dt;
			grabbed.body.x = p.x - grabbed.dx;
			grabbed.body.y = p.y - grabbed.dy;
			grabbed.lastX = p.x;
			grabbed.lastY = p.y;
			grabbed.t = now;
		};
		const onUp = () => {
			if (!grabbed) return;
			const { body } = grabbed;
			body.held = false;
			body.vx = gsap.utils.clamp(-2400, 2400, body.vx);
			body.vy = gsap.utils.clamp(-2400, 2400, body.vy);
			body.spin = body.vx * 0.05;
			body.el.classList.remove("is-held");
			grabbed = null;
		};
		field.addEventListener("pointerdown", onDown);
		field.addEventListener("pointermove", onMove);
		field.addEventListener("pointerup", onUp);
		field.addEventListener("pointercancel", onUp);
		cleanups.push(() => {
			field.removeEventListener("pointerdown", onDown);
			field.removeEventListener("pointermove", onMove);
			field.removeEventListener("pointerup", onUp);
			field.removeEventListener("pointercancel", onUp);
		});
	}

	return () => {
		stop();
		enter.kill();
		visibility.disconnect();
		for (const cleanup of cleanups) cleanup();
	};
}
