<script lang="ts">
import { onMount } from "svelte";
import type { GhostElements } from "#lib/fx/ghosts.ts";
import { setupHero } from "#lib/fx/hero.ts";
import CursorTag from "./CursorTag.svelte";

const lines = ["etweb", "design"];
const rows = lines.map((line, row) => ({
	row,
	letters: [...line].map((char, i) => ({
		char,
		index: lines.slice(0, row).join("").length + i,
	})),
}));

let section: HTMLElement;
let canvas: HTMLCanvasElement;
let word: HTMLElement;
let kicker: HTMLElement;
let meta: HTMLElement;
let claim: HTMLElement;
let mark: HTMLElement;
let markPath: SVGPathElement;
let frame: HTMLElement;
let frameName: HTMLElement;
let box: HTMLElement;
let boxSize: HTMLElement;
let palette: HTMLElement;
let pickedSwatch: HTMLElement;
let guide: HTMLElement;
let guideLabel: HTMLElement;
let glyphs: HTMLElement[] = $state([]);
let taibo: Partial<GhostElements> = $state({});
let eldo: Partial<GhostElements> = $state({});
let inked = $state(false);

onMount(() =>
	setupHero({
		section,
		canvas,
		word,
		glyphs: glyphs.filter(Boolean),
		kicker,
		meta,
		claim,
		mark,
		markPath,
		frame,
		frameName,
		box,
		boxSize,
		palette,
		pickedSwatch,
		guide,
		guideLabel,
		ghosts: [taibo as GhostElements, eldo as GhostElements],
		onInked: () => {
			inked = true;
		},
	}),
);
</script>

<section
	bind:this={section}
	class="relative isolate flex min-h-[calc(100svh-5.75rem)] flex-col justify-between gap-10 overflow-hidden px-4 pt-1 pb-6 sm:px-8 sm:pb-8"
>
	<canvas
		bind:this={canvas}
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 -z-10 size-full"
	></canvas>

	<div
		bind:this={kicker}
		class="flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-xs"
	>
		<p data-hero-hide>STUDIO FOR BRAND, WEB & DIGITAL PRODUCTS</p>
		<p data-hero-hide>Vadodara, Gujarat, India</p>
	</div>

	<div class="@container">
		<h1
			bind:this={word}
			data-hero-hide
			class="w-fit origin-center font-display text-[length:27cqi] leading-[0.86] tracking-[-0.06em] md:text-[length:15.5cqi] md:leading-none {inked
				? 'text-transparent'
				: 'text-brand'}"
		>
			<span class="sr-only">{lines.join('')}: brand, web and digital product studio in Basel</span>
			{#each rows as { row, letters } (row)}
				<span class="block whitespace-nowrap md:inline" aria-hidden="true">
					{#each letters as { char, index } (index)}
						<span bind:this={glyphs[index]} class="inline-block">{char}</span>
					{/each}
				</span>
			{/each}
		</h1>
	</div>

	<div
		bind:this={meta}
		class="flex items-end justify-between gap-x-10 gap-y-8 max-md:flex-col max-md:items-start"
	>
		<div data-hero-hide class="max-w-[46rem]">
			<p
				bind:this={claim}
				class="m-0 text-[clamp(2rem,1.2rem+2.5vw,3.25rem)] leading-[1.15] font-semibold tracking-[-0.035em] text-balance"
			>
				<span class="block">Brands, websites and apps</span>
				people
				<span bind:this={mark} class="relative inline-block text-brand">
					never forget.
					<svg
						class="absolute -bottom-[0.26em] -left-[2%] h-[0.32em] w-[104%] overflow-visible"
						viewBox="0 0 300 24"
						preserveAspectRatio="none"
						aria-hidden="true"
					>
						<path
							bind:this={markPath}
							d="M4 13C58 5 112 20 168 17S258 6 296 11"
							class="fill-none stroke-accent"
							stroke-width="7"
							stroke-linecap="round"
							vector-effect="non-scaling-stroke"
						/>
					</svg>
				</span>
			</p>
		</div>

		<div data-hero-hide class="flex flex-col items-end gap-5 max-md:items-start">
			<div class="flex flex-wrap items-center gap-x-6 gap-y-3 md:flex-row-reverse">
				<a
					href="/contact"
					class="cta inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs text-bg no-underline"
				>
					Start a project <span aria-hidden="true" class="arrow">→</span>
				</a>
				<a href="#services" class="explore font-mono text-xs text-ink">Explore our services</a>
			</div>
			<p aria-hidden="true" class="m-0 font-mono text-xs max-md:hidden">
				Scroll <span class="nod inline-block">↓</span>
			</p>
		</div>
	</div>

	<!-- Design tool overlay used by the intro and the draggable selection box. -->
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 z-10 font-mono">
		<div bind:this={frame} class="build absolute top-0 left-0 border border-accent">
			<span
				class="absolute top-1.5 left-2 flex items-center gap-1.5 text-[11px] whitespace-nowrap text-ink"
			>
				<svg viewBox="0 0 12 12" class="size-[11px] fill-none stroke-accent stroke-[1.2]">
					<path d="M3 0v12M9 0v12M0 3h12M0 9h12" />
				</svg>
				Hero · <span bind:this={frameName}>Desktop</span>
			</span>
		</div>

		<div bind:this={box} class="build box absolute top-0 left-0 border-[1.5px] border-accent">
			{#each ['nw', 'ne', 'sw', 'se'] as handle (handle)}
				<i data-handle={handle} class="handle handle-{handle}"></i>
			{/each}
			<span
				bind:this={boxSize}
				class="absolute top-[calc(100%+8px)] right-0 rounded-sm bg-accent px-2 py-[3px] text-[11px] whitespace-nowrap text-on-accent"
			></span>
		</div>

		<div
			bind:this={palette}
			class="build palette absolute top-0 left-0 flex items-center gap-2 rounded-full border border-line bg-surface p-2 shadow-[0_6px_24px_-8px_rgb(17_17_17/0.25)]"
		>
			<span class="size-6 rounded-full bg-muted"></span>
			<span class="size-6 rounded-full bg-accent"></span>
			<span bind:this={pickedSwatch} class="swatch size-6 rounded-full bg-brand"></span>
		</div>

		<div bind:this={guide} class="build absolute top-0 left-0 w-px bg-accent">
			<span class="absolute top-0 left-[-4px] h-px w-[9px] bg-accent"></span>
			<span class="absolute bottom-0 left-[-4px] h-px w-[9px] bg-accent"></span>
			<span
				bind:this={guideLabel}
				class="absolute top-1/2 left-2 -translate-y-1/2 rounded-sm bg-accent px-1.5 py-0.5 text-[11px] text-on-accent"
			></span>
		</div>
	</div>

	<CursorTag
		name="Taibo"
		tone="brand"
		class="top-[72.6%] left-[13.3%]"
		bind:el={taibo.el}
		bind:say={taibo.say}
		bind:tag={taibo.tag}
	/>
	<CursorTag
		name="Eldo"
		tone="accent"
		class="top-[16.5%] left-[89.9%]"
		bind:el={eldo.el}
		bind:say={eldo.say}
		bind:tag={eldo.tag}
	/>
</section>

<style>
	.build {
		opacity: 0;
		transition: opacity 0.3s;
	}

	.build:global(.is-on) {
		opacity: 1;
	}

	.handle {
		position: absolute;
		width: 11px;
		height: 11px;
		border: 1.5px solid var(--color-accent);
		background: #fff;
	}

	.handle-nw {
		left: -6px;
		top: -6px;
		cursor: nwse-resize;
	}

	.handle-ne {
		right: -6px;
		top: -6px;
		cursor: nesw-resize;
	}

	.handle-sw {
		left: -6px;
		bottom: -6px;
		cursor: nesw-resize;
	}

	.handle-se {
		right: -6px;
		bottom: -6px;
		cursor: nwse-resize;
	}

	.box:global(.is-live) .handle {
		pointer-events: auto;
	}

	.palette {
		scale: 0.9;
		transition:
			opacity 0.3s,
			scale 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.palette:global(.is-on) {
		scale: 1;
	}

	.swatch {
		transition: box-shadow 0.25s;
	}

	.palette:global(.is-picked) .swatch {
		box-shadow:
			0 0 0 2px var(--color-surface),
			0 0 0 4px var(--color-brand);
	}

	:global(.is-pulling) {
		cursor: nwse-resize;
		user-select: none;
	}

	.cta {
		transition:
			background-color 0.25s,
			color 0.25s,
			scale 0.15s;
	}

	.cta:hover,
	.cta:focus-visible {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.cta:active {
		scale: 0.97;
	}

	.explore {
		text-decoration: underline;
		text-decoration-color: var(--color-line);
		text-underline-offset: 4px;
		transition: text-decoration-color 0.2s;
	}

	.explore:hover,
	.explore:focus-visible {
		text-decoration-color: var(--color-accent);
	}

	.arrow {
		display: inline-block;
		transition:
			translate 0.3s cubic-bezier(0.2, 0.7, 0.2, 1),
			color 0.2s;
	}

	.cta:hover .arrow {
		translate: 4px 0;
	}


	.nod {
		animation: nod 2.4s cubic-bezier(0.65, 0, 0.35, 1) infinite;
	}

	@keyframes nod {
		0%,
		100% {
			translate: 0 0;
		}
		50% {
			translate: 0 3px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.build,
		.palette,
		.swatch {
			transition: none;
		}

		.cta,
		.arrow {
			transition: none;
		}

		.nod {
			animation: none;
		}
	}
</style>
