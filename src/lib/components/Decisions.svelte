<script lang="ts">
import { onMount } from "svelte";
import { STEPS, setupDecisions } from "#lib/fx/decisions.ts";
import type { GhostElements } from "#lib/fx/ghosts.ts";
import CursorTag from "./CursorTag.svelte";

let section: HTMLElement;
let pin: HTMLElement;
let board: HTMLElement;
let boardSize: HTMLElement;
let text: HTMLElement;
let frame: HTMLElement;
let dims: HTMLElement;
let stepNumber: HTMLElement;
let stepLabel: HTMLElement;
let sizeValue: HTMLElement;
let weightValue: HTMLElement;
let trackingValue: HTMLElement;
let leadingValue: HTMLElement;
let colourValue: HTMLElement;
let detailValue: HTMLElement;
let sizeRow: HTMLElement;
let weightRow: HTMLElement;
let trackingRow: HTMLElement;
let leadingRow: HTMLElement;
let colourRow: HTMLElement;
let detailRow: HTMLElement;
let taibo: Partial<GhostElements> = $state({});
let eldo: Partial<GhostElements> = $state({});

onMount(() =>
	setupDecisions({
		section,
		pin,
		board,
		boardSize,
		text,
		frame,
		dims,
		stepNumber,
		stepLabel,
		values: {
			size: sizeValue,
			weight: weightValue,
			tracking: trackingValue,
			leading: leadingValue,
			colour: colourValue,
			detail: detailValue,
		},
		rows: {
			size: [sizeRow],
			weight: [weightRow],
			spacing: [trackingRow, leadingRow],
			colour: [colourRow],
			detail: [detailRow],
		},
		ghosts: [taibo as GhostElements, eldo as GhostElements],
	}),
);
</script>

<section
	bind:this={section}
	id="how-we-think"
	aria-labelledby="how-we-think-title"
	data-header-theme="dark"
	class="decisions text-bg"
>
	<div
		bind:this={pin}
		class="relative grid h-svh grid-rows-[auto_1fr] gap-5 overflow-hidden px-4 pt-24 pb-6 sm:px-8 sm:pb-8"
	>
		<header class="flex items-baseline justify-between font-mono text-xs">
			<p class="text-muted-dark">How we think</p>
			<p class="text-muted-dark max-sm:hidden" aria-hidden="true">
				Decision <b bind:this={stepNumber} class="font-normal text-bg">00</b>/{String(
					STEPS.length
				).padStart(2, '0')}
				<span
					bind:this={stepLabel}
					class="ml-2 rounded-full bg-accent px-2.5 py-[3px] text-on-accent">Raw draft</span
				>
			</p>
		</header>

		<div class="grid min-h-0 grid-rows-[1fr_auto] gap-5 md:grid-cols-[minmax(0,1fr)_16rem] md:grid-rows-1">
			<div
				bind:this={board}
				class="board relative mt-6 flex min-h-0 items-center p-[clamp(1.25rem,4vw,4rem)]"
			>
				<p
					class="absolute -top-6 left-0 flex items-center gap-1.5 font-mono text-[11px] text-bg/80"
					aria-hidden="true"
				>
					<svg viewBox="0 0 12 12" class="size-[11px] fill-none stroke-current stroke-[1.2]">
						<path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" />
					</svg>
					<span>Manifesto</span>
					<span bind:this={boardSize} class="text-muted-dark">Desktop · 1440</span>
				</p>

				<div bind:this={frame} class="frame pointer-events-none absolute top-0 left-0 z-10" aria-hidden="true">
					<i></i><i></i><i></i><i></i>
					<span
						bind:this={dims}
						class="absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 rounded-[3px] bg-accent px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-on-accent"
					></span>
				</div>

				<h2 bind:this={text} id="how-we-think-title" class="manifesto relative m-0 w-fit max-w-full text-ink">
					A website is a thousand small decisions. We make every one of them
					<span class="key relative whitespace-nowrap"
						><svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"
							><path d="M4 15C62 6 118 21 178 12S268 8 296 14" /></svg
						>by hand</span
					>.
				</h2>
			</div>

			<aside class="panel self-start font-mono text-xs md:mt-6" aria-hidden="true">
				<p class="layer"><b>T</b> Manifesto</p>
				<p class="group">Typography</p>
				<div class="field"><span>Font</span><b>Inter Tight</b></div>
				<div bind:this={sizeRow} class="field" data-field><span>Size</span><b bind:this={sizeValue}>16</b></div>
				<div bind:this={weightRow} class="field" data-field>
					<span>Weight</span><b bind:this={weightValue}>400</b>
				</div>
				<div bind:this={trackingRow} class="field" data-field>
					<span>Tracking</span><b bind:this={trackingValue}>0%</b>
				</div>
				<div bind:this={leadingRow} class="field" data-field>
					<span>Leading</span><b bind:this={leadingValue}>150%</b>
				</div>
				<p class="group">Colour</p>
				<div bind:this={colourRow} class="field" data-field>
					<span><i class="swatch"></i>Accent</span><b bind:this={colourValue}>#121212</b>
				</div>
				<p class="group">Details</p>
				<div bind:this={detailRow} class="field" data-field>
					<span>Underline</span><b bind:this={detailValue}>Off</b>
				</div>
			</aside>
		</div>

		<CursorTag
			name="Taibo"
			tone="brand"
			class="ghost-light top-[82%] left-[6%]"
			bind:el={taibo.el}
			bind:say={taibo.say}
			bind:tag={taibo.tag}
		/>
		<CursorTag
			name="Eldo"
			tone="accent"
			class="top-[22%] left-[84%]"
			bind:el={eldo.el}
			bind:say={eldo.say}
			bind:tag={eldo.tag}
		/>
	</div>
</section>

<style>
	/* Dark design-tool canvas with a dot grid. */
	.decisions {
		--muted-dark: #9a978e;
		background:
			radial-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1.2px) 0 0 / 22px 22px,
			var(--color-ink);
	}

	.text-muted-dark {
		color: var(--muted-dark);
	}

	.board {
		background: var(--board, #fff);
		box-shadow: 0 30px 80px rgb(0 0 0 / 0.45);
	}

	.manifesto {
		font-family: var(--font-body);
		font-size: var(--fs, 16px);
		font-weight: var(--wght, 400);
		letter-spacing: var(--ls, 0);
		line-height: var(--lh, 1.5);
		text-wrap: pretty;
	}

	.key {
		color: var(--key, var(--color-ink));
	}

	.key svg {
		position: absolute;
		left: -2%;
		bottom: -0.12em;
		width: 104%;
		height: 0.28em;
		overflow: visible;
		clip-path: inset(-50% calc((1 - var(--draw, 0)) * 100%) -50% 0);
	}

	.key path {
		fill: none;
		stroke: var(--color-ink);
		stroke-width: 5;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}

	.frame {
		border: 1.5px solid var(--color-accent);
	}

	.frame i {
		position: absolute;
		width: 9px;
		height: 9px;
		border: 1.5px solid var(--color-accent);
		background: #fff;
	}

	.frame i:nth-child(1) {
		left: -5px;
		top: -5px;
	}

	.frame i:nth-child(2) {
		right: -5px;
		top: -5px;
	}

	.frame i:nth-child(3) {
		left: -5px;
		bottom: -5px;
	}

	.frame i:nth-child(4) {
		right: -5px;
		bottom: -5px;
	}

	.panel {
		padding: 6px 0 10px;
		border-radius: 10px;
		background: #1f1f1f;
		box-shadow: 0 20px 50px rgb(0 0 0 / 0.35);
	}

	.layer {
		margin: 0;
		padding: 10px 14px 12px;
		border-bottom: 1px solid #333;
		color: #fff;
	}

	.layer b {
		margin-right: 6px;
		font-weight: 400;
		color: var(--muted-dark);
	}

	.group {
		margin: 0;
		padding: 14px 14px 6px;
		font-size: 11px;
		color: var(--muted-dark);
	}

	.field {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 2px 8px;
		padding: 7px 8px;
		border: 1px solid transparent;
		border-radius: 6px;
		color: #c4c1b8;
		transition:
			border-color 0.25s,
			background-color 0.25s;
	}

	.field b {
		font-weight: 400;
		color: #fff;
		font-variant-numeric: tabular-nums;
	}

	.field span {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.field:global(.is-active) {
		border-color: var(--color-accent);
		background: rgb(255 61 0 / 0.14);
	}

	.swatch {
		width: 12px;
		height: 12px;
		border-radius: 3px;
		background: var(--key, var(--color-ink));
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.25);
	}

	/* Taibo's black tag needs a light edge on the dark canvas. */
	:global(.ghost-light) :global(.bg-brand) {
		box-shadow: 0 0 0 1px rgb(255 255 255 / 0.35);
	}

	/* Phones: board on top, the changing fields in two columns below. */
	@media (width < 48rem) {
		.panel {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 4px;
			padding: 6px;
		}

		.layer,
		.group,
		.field:not([data-field]) {
			display: none;
		}

		.field {
			gap: 6px;
			min-width: 0;
			margin: 0;
			padding: 6px 8px;
			font-size: 10px;
		}

		.field span,
		.field b {
			min-width: 0;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}

		.field b {
			flex: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.field {
			transition: none;
		}
	}
</style>
