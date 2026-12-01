<script lang="ts">
import { onMount } from "svelte";
import { setupWork } from "#lib/fx/work.ts";
import { projects } from "#lib/site.ts";

let section: HTMLElement;
let mark: SVGPathElement;
let list: HTMLElement;
let rows: HTMLElement[] = $state([]);
let preview: HTMLElement;
let previewImage: HTMLImageElement;
let ribbon: SVGPathElement;

onMount(() =>
	setupWork({
		section,
		mark,
		list,
		rows: rows.filter(Boolean),
		preview,
		previewImage,
		ribbon,
		ribbonScope: section,
	}),
);
</script>

<section
	bind:this={section}
	id="work"
	aria-labelledby="work-title"
	class="relative overflow-x-clip border-t border-line px-4 pt-30 pb-40 sm:px-8"
>
	<header class="relative z-10 mb-12">
		<p class="m-0 mb-4 font-mono text-xs text-muted">Selected work</p>
		<div class="relative w-fit">
			<h2
				id="work-title"
				class="m-0 font-display text-[clamp(3.5rem,10vw,11.25rem)] leading-[0.85] tracking-[-0.06em]"
			>
				Work.
			</h2>
			<!-- Hand-drawn marker loop around the heading. -->
			<svg
				class="mark pointer-events-none absolute -inset-x-[14%] -inset-y-[30%] size-auto overflow-visible"
				viewBox="0 0 600 260"
				preserveAspectRatio="none"
				fill="none"
				aria-hidden="true"
			>
				<path
					bind:this={mark}
					d="M98 150C70 82 196 34 330 30C468 26 566 66 568 128C570 196 452 236 300 238C164 240 52 208 40 150C30 98 118 62 222 50"
				/>
			</svg>
		</div>
	</header>

	<ol bind:this={list} class="relative z-10 m-0 list-none p-0">
		{#each projects as project, i (project.slug)}
			<li bind:this={rows[i]} data-image={project.image} class="row border-t border-line last:border-b">
				<a
					href="/work/{project.slug}"
					class="link grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 text-ink no-underline md:grid-cols-[3rem_minmax(max-content,1fr)_auto_4rem]"
				>
					<span class="font-mono text-xs text-muted" aria-hidden="true"
						>{String(i + 1).padStart(2, '0')}</span
					>
					<span class="title text-[clamp(1.375rem,3vw,3rem)] leading-[1.05] font-semibold tracking-[-0.03em]"
						>{project.title}</span
					>
					<span class="flex flex-wrap justify-end gap-1.5 font-mono text-xs max-md:hidden">
						{#each project.tools as tool (tool)}
							<span class="rounded-full border border-line px-2.5 py-[3px]">{tool}</span>
						{/each}
					</span>
					<span class="text-right font-mono text-xs text-muted">{project.year}</span>
				</a>
			</li>
		{/each}
	</ol>

	<a
		href="/work"
		class="relative z-10 mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-mono text-xs text-bg no-underline transition-colors hover:bg-accent hover:text-on-accent"
	>
		See all projects <span aria-hidden="true">→</span>
	</a>

	<svg
		class="ribbon pointer-events-none absolute inset-x-0 bottom-0 h-[190px] w-full overflow-visible"
		viewBox="0 0 1440 190"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={ribbon} d="M-120 140C240 120 520 168 830 146S1270 70 1560 44" />
	</svg>

	<div
		bind:this={preview}
		aria-hidden="true"
		class="preview pointer-events-none invisible fixed top-0 left-0 z-30 aspect-[2/1] w-[clamp(min(22.5rem,80vw),40vw,40rem)] overflow-hidden rounded-[14px] bg-[#1a1a1a] shadow-[0_40px_90px_rgb(0_0_0/0.3)] max-md:hidden"
	>
		<img bind:this={previewImage} alt="" decoding="async" class="block size-full object-cover object-top" />
	</div>
</section>

<style>
	.mark path {
		stroke: var(--color-accent);
		stroke-width: 9;
		stroke-linecap: round;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.link {
		transition:
			padding 0.4s cubic-bezier(0.2, 0.7, 0.2, 1),
			color 0.3s;
	}

	.row:global(.is-active) .link,
	.link:hover,
	.link:focus-visible {
		padding-left: 1rem;
	}

	.row:global(.is-active) .title,
	.link:hover .title,
	.link:focus-visible .title {
		color: var(--color-accent);
	}

	.ribbon path {
		stroke: var(--color-accent);
		stroke-width: 22;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		opacity: 0.85;
	}

	@media (prefers-reduced-motion: reduce) {
		.link {
			transition: none;
		}
	}
</style>
