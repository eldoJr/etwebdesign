/**
 * Collaborator cursors that act out little design moves on the hero.
 *
 * Every cursor eases toward a target each frame. Depending on its mode the
 * target is a placed point, a followed element, or a slow drift around the
 * cursor's home spot. Coordinates are local to the container element.
 */

export interface GhostElements {
	el: HTMLElement;
	say: HTMLElement;
	tag: HTMLElement;
}

type Mode = "idle" | "placed" | "follow";

interface Ghost extends GhostElements {
	x: number;
	y: number;
	targetX: number;
	targetY: number;
	mode: Mode;
	follow: Element | null;
	/** Home spot as a share of the container size. */
	home: [number, number];
	sayTimer: number;
}

/** Easing per 60 fps frame for each mode. */
const EASE: Record<Mode, number> = { placed: 0.3, follow: 0.09, idle: 0.03 };

export class Ghosts {
	private readonly ghosts: Ghost[];
	private time = 0;

	constructor(
		private readonly container: HTMLElement,
		elements: GhostElements[],
		homes: [number, number][],
	) {
		const { width } = container.getBoundingClientRect();
		this.ghosts = elements.map((ghost, i) => {
			const home = homes[i] ?? [0.5, 0.5];
			// Start just outside the nearest side edge so they glide in.
			const x = home[0] < 0.5 ? -80 : width + 80;
			const y = home[1] * container.clientHeight;
			ghost.el.style.left = "0";
			ghost.el.style.top = "0";
			ghost.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			return {
				...ghost,
				x,
				y,
				targetX: x,
				targetY: y,
				mode: "placed",
				follow: null,
				home,
				sayTimer: 0,
			};
		});
	}

	/** Moves a cursor to a point. `snap` jumps there without easing. */
	place(index: number, x: number, y: number, snap = false) {
		const ghost = this.ghosts[index];
		ghost.mode = "placed";
		ghost.targetX = x;
		ghost.targetY = y;
		if (snap) {
			ghost.x = x;
			ghost.y = y;
		}
	}

	follow(index: number, element: Element) {
		const ghost = this.ghosts[index];
		ghost.mode = "follow";
		ghost.follow = element;
	}

	idle(index: number) {
		const ghost = this.ghosts[index];
		ghost.mode = "idle";
		ghost.follow = null;
	}

	say(index: number, text: string, duration = 2600) {
		const ghost = this.ghosts[index];
		ghost.say.textContent = text;
		ghost.el.classList.add("is-saying");
		window.clearTimeout(ghost.sayTimer);
		ghost.sayTimer = window.setTimeout(
			() => ghost.el.classList.remove("is-saying"),
			duration,
		);
	}

	tick(dt: number) {
		this.time += dt;
		const box = this.container.getBoundingClientRect();
		const width = box.width;
		const height = box.height;

		this.ghosts.forEach((ghost, i) => {
			let x = ghost.targetX;
			let y = ghost.targetY;

			if (ghost.mode === "follow" && ghost.follow) {
				const rect = ghost.follow.getBoundingClientRect();
				x = rect.left - box.left + rect.width * 0.72;
				y = rect.top - box.top + Math.min(rect.height * 0.35, 90);
			} else if (ghost.mode === "idle") {
				x = ghost.home[0] * width + Math.sin(this.time * 0.5 + i * 2) * 40;
				y = ghost.home[1] * height + Math.cos(this.time * 0.37 + i) * 30;
			}

			if (ghost.mode !== "placed") {
				// Keep the whole tag inside the container.
				const reach = 30 + ghost.tag.offsetWidth;
				x = Math.min(Math.max(x, 12), width - reach);
				y = Math.min(Math.max(y, 12), height - 60);
			}

			const ease = 1 - (1 - EASE[ghost.mode]) ** (dt * 60);
			ghost.x += (x - ghost.x) * ease;
			ghost.y += (y - ghost.y) * ease;
			ghost.el.style.transform = `translate3d(${ghost.x}px, ${ghost.y}px, 0)`;
			// Flip the speech bubble when it would run off the right edge.
			ghost.el.classList.toggle("is-left", ghost.x > width - 300);
			// Open the bubble upward when it would run off the bottom edge.
			ghost.el.classList.toggle("is-up", ghost.y > height - 110);
		});
	}

	destroy() {
		for (const ghost of this.ghosts) window.clearTimeout(ghost.sayTimer);
	}
}
