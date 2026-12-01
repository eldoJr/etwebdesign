<script lang="ts">
import { onMount } from "svelte";
import { setupProcess } from "#lib/fx/process.ts";
import { processSteps } from "#lib/site.ts";

let map: HTMLElement;
let svg: SVGSVGElement;
let route: SVGPathElement;
let trail: SVGPathElement;
let rider: SVGGElement;
let steps: HTMLElement[] = $state([]);

onMount(() =>
	setupProcess({ map, svg, route, trail, rider, steps: steps.filter(Boolean) }),
);
</script>

<section
	id="process"
	aria-labelledby="process-title"
	data-header-theme="dark"
	class="process overflow-hidden bg-ink pt-30 pb-40 text-bg"
>
	<header class="px-4 sm:px-8">
		<p class="m-0 mb-4 font-mono text-xs text-[#a6a39a]">From idea to launch</p>
		<h2
			id="process-title"
			class="m-0 font-display text-[clamp(3.5rem,10vw,11.25rem)] leading-[0.85] tracking-[-0.06em]"
		>
			The path.
		</h2>
	</header>

	<div bind:this={map} class="map relative mt-12 min-[900px]:mt-[10vh]">
		<svg bind:this={svg} class="line pointer-events-none absolute top-0 left-0 overflow-visible" aria-hidden="true">
			<path bind:this={route} class="route" />
			<path bind:this={trail} class="trail" />
			<g bind:this={rider} class="rider"><circle r="22" /><circle r="8" /></g>
		</svg>

		<ol class="steps m-0 list-none px-4 sm:px-8">
			{#each processSteps as step, i (step.title)}
				<li bind:this={steps[i]} class="step">
					<i class="dot" aria-hidden="true"></i>
					<span class="mb-2.5 block font-mono text-xs text-[#a6a39a]">{String(i + 1).padStart(2, '0')}</span>
					<h3 class="m-0 mb-3 text-[clamp(2.25rem,4.4vw,4.75rem)] leading-[0.95] font-bold tracking-[-0.04em]">
						{step.title}
					</h3>
					<p class="text m-0 mb-3.5 max-w-[30ch] text-white/80">{step.text}</p>
					<span class="font-mono text-xs text-[#a6a39a]">{step.duration}</span>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.line path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.route {
		stroke: rgb(255 255 255 / 0.28);
		stroke-width: 2;
		stroke-dasharray: 2 9;
	}

	.trail {
		stroke: var(--color-bg);
		stroke-width: 4;
		filter: drop-shadow(0 0 8px rgb(255 255 255 / 0.55));
	}

	.rider circle:first-child {
		fill: rgb(255 61 0 / 0.28);
		transform-box: fill-box;
		transform-origin: center;
		animation: rider-pulse 1.2s ease-in-out infinite;
	}

	.rider circle:last-child {
		fill: var(--color-accent);
		filter: drop-shadow(0 0 10px rgb(255 61 0 / 0.9));
	}

	@keyframes rider-pulse {
		50% {
			scale: 1.35;
			opacity: 0.6;
		}
	}

	/* Plain list (phones, and before the route is laid out). */
	.step {
		position: relative;
		padding-top: 2rem;
		margin-bottom: 2.5rem;
		border-top: 1px solid rgb(255 255 255 / 0.2);
	}

	.dot {
		display: none;
	}

	/* Route layout. */
	.map:global(.is-drawn) .steps {
		position: absolute;
		inset: 0;
		padding: 0;
	}

	.map:global(.is-drawn) .step {
		position: absolute;
		width: min(26vw, 22.5rem);
		margin: -10px 0 0;
		padding-top: 0;
		border-top: 0;
	}

	.map:global(.is-drawn) .step:global([data-side='right']) {
		padding-left: 34px;
	}

	.map:global(.is-drawn) .step:global([data-side='left']) {
		padding-right: 34px;
		text-align: right;
	}

	.map:global(.is-drawn) .step:global([data-side='left']) .text {
		margin-left: auto;
	}

	.map:global(.is-drawn) .dot {
		display: block;
		position: absolute;
		top: 2px;
		width: 16px;
		height: 16px;
		border: 2px solid var(--color-bg);
		border-radius: 50%;
		background: var(--color-ink);
		box-shadow: 0 0 0 6px var(--color-ink);
		transition:
			background-color 0.3s,
			transform 0.5s cubic-bezier(0.3, 1.8, 0.5, 1);
	}

	.map:global(.is-drawn) .step:global([data-side='right']) .dot {
		left: -8px;
	}

	.map:global(.is-drawn) .step:global([data-side='left']) .dot {
		right: -8px;
	}

	.map:global(.is-drawn) .step:global(.is-reached) .dot {
		background: var(--color-accent);
		border-color: var(--color-accent);
		transform: scale(1.35);
	}

	/* While riding, steps wait dimmed until the rider reaches them. */
	.map:global(.is-riding) .step > :not(.dot) {
		opacity: 0.25;
		transform: translateY(24px);
		transition:
			opacity 0.5s,
			transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.map:global(.is-riding) .step:global(.is-reached) > :not(.dot) {
		opacity: 1;
		transform: none;
	}

	.map:global(.is-riding) .step:global(.is-reached) h3 {
		transition-delay: 0.06s;
	}

	.map:global(.is-riding) .step:global(.is-reached) .text {
		transition-delay: 0.12s;
	}

	@media (prefers-reduced-motion: reduce) {
		.rider circle:first-child {
			animation: none;
		}
	}
</style>
