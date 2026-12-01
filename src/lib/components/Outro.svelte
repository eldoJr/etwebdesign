<script lang="ts">
import { onMount } from "svelte";
import { setupOutro } from "#lib/fx/outro.ts";

let section: HTMLElement;
let marquee: HTMLElement;
let track: HTMLElement;
let button: HTMLElement;
let ribbonSvg: SVGSVGElement;
let ribbon: SVGPathElement;

// Six copies: shifting the track by half (three copies) loops seamlessly.
const copies = Array.from({ length: 6 }, (_, i) => i);

onMount(() =>
	setupOutro({ section, marquee, track, button, ribbonSvg, ribbon }),
);
</script>

<section
	bind:this={section}
	id="contact-cta"
	aria-labelledby="outro-title"
	class="relative grid min-h-svh place-items-center overflow-hidden"
>
	<svg
		bind:this={ribbonSvg}
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={ribbon} d="M-120 760C260 880 600 760 720 450S1120 180 1560 80" />
	</svg>

	<h2 bind:this={marquee} id="outro-title" class="relative z-10 m-0 w-full overflow-hidden whitespace-nowrap">
		<span bind:this={track} class="inline-flex items-center">
			{#each copies as copy (copy)}
				<span
					class="px-[0.3em] font-display text-[clamp(5.625rem,17vw,20.625rem)] leading-none tracking-[-0.065em]"
					aria-hidden={copy > 0 ? 'true' : undefined}>Let’s talk</span
				><i class="text-[clamp(2.5rem,6vw,6.875rem)] text-accent not-italic" aria-hidden="true">✦</i>
			{/each}
		</span>
	</h2>

	<a
		bind:this={button}
		href="/contact"
		class="cta absolute top-1/2 left-1/2 z-20 grid aspect-square w-[clamp(9.375rem,15vw,14.375rem)] -translate-1/2 place-items-center rounded-full bg-brand text-center text-[clamp(1rem,1.4vw,1.375rem)] leading-[1.1] font-semibold text-on-brand no-underline"
	>
		<span>Start a<br />project</span>
		<i aria-hidden="true" class="arrow absolute bottom-[22%] not-italic">→</i>
	</a>
</section>

<style>
	.ribbon path {
		stroke: var(--color-accent);
		stroke-width: 46;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		opacity: 0.92;
	}

	@media (width < 48rem) {
		.ribbon path {
			stroke-width: 22;
		}
	}

	.cta {
		box-shadow: 0 20px 60px rgb(18 18 18 / 0.35);
		transition:
			background-color 0.3s,
			color 0.3s,
			scale 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.cta:hover,
	.cta:focus-visible {
		background: var(--color-accent);
		color: var(--color-on-accent);
		scale: 1.04;
	}

	.arrow {
		transition: rotate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1), translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.cta:hover .arrow,
	.cta:focus-visible .arrow {
		translate: 6px 0;
		rotate: -45deg;
	}

	@media (prefers-reduced-motion: reduce) {
		.cta,
		.arrow {
			transition: none;
		}
	}
</style>
