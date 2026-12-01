<script lang="ts">
import { onMount } from "svelte";
import Outro from "#lib/components/Outro.svelte";
import { setupWorkPage } from "#lib/fx/work-page.ts";
import { projects } from "#lib/site.ts";

const years = [...new Set(projects.map((project) => project.year))]
	.sort()
	.reverse();
const filters = [
	{ value: "all", label: "All", count: projects.length },
	...years.map((year) => ({
		value: year,
		label: year,
		count: projects.filter((project) => project.year === year).length,
	})),
];

let current = $state("all");
let head: HTMLElement;
let title: HTMLElement;
let eyebrow: HTMLElement;
let foot: HTMLElement;
let headRibbon: SVGPathElement;
let grid: HTMLElement;
let gridRibbon: SVGPathElement;
let list: HTMLElement;
let tiles: HTMLElement[] = $state([]);
let pill: HTMLElement;
let page: ReturnType<typeof setupWorkPage> | null = null;

function choose(value: string) {
	if (value === current) return;
	current = value;
	page?.filter(value);
}

onMount(() => {
	page = setupWorkPage({
		head,
		title,
		headRest: [eyebrow, ...foot.children] as HTMLElement[],
		headRibbon,
		grid,
		gridRibbon,
		list,
		tiles: tiles.filter(Boolean),
		pill,
	});
	return () => page?.destroy();
});
</script>

<svelte:head>
	<title>Work | etwebdesign</title>
	<meta
		name="description"
		content="Selected brands, websites, online shops and web apps designed and built by etwebdesign in the Basel region."
	/>
</svelte:head>

<section
	bind:this={head}
	class="relative grid min-h-[86svh] content-end overflow-hidden px-4 pt-30 pb-15 sm:px-8 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
>
	<svg
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={headRibbon} d="M1560 60C1180 20 980 240 1040 440S1500 760 1560 860" />
	</svg>

	<p bind:this={eyebrow} class="m-0 mb-4 font-mono text-xs text-muted">All projects</p>
	<h1
		class="m-0 mb-10 overflow-hidden pb-[0.06em] font-display text-[clamp(5rem,17vw,20.625rem)] leading-[0.82] tracking-[-0.065em]"
	>
		<span bind:this={title} class="inline-block">Work.</span>
	</h1>
	<div
		bind:this={foot}
		class="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6"
	>
		<p class="m-0 max-w-[42ch] text-[clamp(1.125rem,1.6vw,1.5rem)] leading-snug text-pretty">
			Brands, websites, shops and web apps, each designed and built by hand. Filter by year, open
			a project and see how it came together.
		</p>
		<p class="m-0 font-mono text-xs text-muted">
			{String(projects.length).padStart(2, '0')} projects · {years.at(-1)}–{years[0]}
		</p>
	</div>
</section>

<section bind:this={grid} aria-label="Projects" class="relative px-4 pt-10 pb-40 sm:px-8">
	<svg
		class="ribbon pointer-events-none absolute inset-x-0 top-0 h-[74vw] w-full overflow-visible max-md:h-[300vw]"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={gridRibbon} d="M-120 40C300 0 260 300 120 420S200 700 500 640 1300 700 1560 980" />
	</svg>

	<div role="group" aria-label="Filter by year" class="relative z-10 mb-14 flex flex-wrap gap-2 font-mono text-xs">
		{#each filters as item (item.value)}
			<button
				type="button"
				aria-pressed={current === item.value}
				onclick={() => choose(item.value)}
				class="filter rounded-full border border-ink px-[18px] py-2.5"
			>
				{item.label}<sup class="ml-1 opacity-60">{item.count}</sup>
			</button>
		{/each}
	</div>

	<ol
		bind:this={list}
		class="relative z-10 m-0 grid list-none gap-x-[clamp(1.5rem,4vw,4.5rem)] gap-y-[90px] p-0 md:grid-cols-2 max-md:gap-y-16"
	>
		{#each projects as project, i (project.slug)}
			<li bind:this={tiles[i]} data-year={project.year} class="tile">
				<a href="/work/{project.slug}" class="link block text-ink no-underline">
					<div class="frame overflow-hidden rounded-[18px] bg-surface">
						<div class="shot aspect-[2/1] overflow-hidden">
							<img
								src={project.image}
								alt="Website of {project.title}"
								width="1200"
								height="600"
								loading={i < 2 ? 'eager' : 'lazy'}
								decoding="async"
								class="block size-full object-cover object-top"
							/>
						</div>
					</div>
					<div class="info grid grid-cols-[1fr_auto] items-baseline gap-3 bg-bg pt-5">
						<h2 class="title m-0 text-[clamp(1.625rem,2.6vw,2.75rem)] font-bold tracking-[-0.035em]">
							{project.title}
						</h2>
						<span class="font-mono text-xs text-muted">{project.year}</span>
						<p class="col-span-2 m-0 flex flex-wrap gap-1.5 font-mono text-[11px] text-muted">
							{#each project.tools as tool (tool)}
								<span class="rounded-full border border-line px-2.5 py-[3px]">{tool}</span>
							{/each}
						</p>
					</div>
				</a>
			</li>
		{/each}
	</ol>

	<div
		bind:this={pill}
		aria-hidden="true"
		class="pill pointer-events-none fixed top-0 left-0 z-40 grid size-24 place-items-center rounded-full bg-accent font-mono text-xs text-on-accent uppercase max-md:hidden"
	>
		View
	</div>
</section>

<Outro />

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
			opacity: 0.6;
		}
	}

	.filter {
		background: var(--color-bg);
		color: var(--color-ink);
		transition:
			background-color 0.3s,
			color 0.3s,
			border-color 0.3s;
	}

	.filter:hover {
		background: var(--color-surface);
	}

	.filter[aria-pressed='true'] {
		border-color: var(--color-ink);
		background: var(--color-ink);
		color: var(--color-bg);
	}

	@media (width >= 48rem) {
		.tile:global(.is-low) {
			transform: translateY(12vh);
		}

		.frame {
			cursor: none;
		}
	}

	.frame {
		box-shadow: 0 30px 70px rgb(0 0 0 / 0.12);
	}

	.shot img {
		transition: scale 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.link:hover .shot img,
	.link:focus-visible .shot img {
		scale: 1.06;
	}

	.title {
		transition: color 0.3s;
	}

	.link:hover .title,
	.link:focus-visible .title {
		color: var(--color-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.filter,
		.shot img,
		.title {
			transition: none;
		}
	}
</style>
