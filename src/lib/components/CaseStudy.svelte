<script lang="ts">
import { onMount } from "svelte";
import { setupCaseStudy } from "#lib/fx/case-study.ts";
import type { Project } from "#lib/site.ts";

interface Props {
	project: Project;
	index: number;
	total: number;
	next: Project;
}

let { project, index, total, next }: Props = $props();

const pad = (n: number) => String(n).padStart(2, "0");
const words = $derived(
	project.title.split(" ").map((word, w, all) => ({
		word,
		start: all.slice(0, w).join("").length,
		chars: [...word],
	})),
);

let head: HTMLElement;
let chars: HTMLElement[] = $state([]);
let top: HTMLElement;
let meta: HTMLElement;
let ribbon: SVGPathElement;
let shot: HTMLElement;
let shotImage: HTMLElement;
let intro: HTMLElement;
let steps: HTMLElement[] = $state([]);
let views: HTMLElement;
let track: HTMLElement;
let counter: HTMLElement;

onMount(() =>
	setupCaseStudy({
		head,
		chars: chars.filter(Boolean),
		headRest: [top, meta],
		ribbon,
		shot,
		shotImage,
		reveals: [intro, ...steps.filter(Boolean)],
		views,
		track,
		counter,
	}),
);
</script>

<svelte:head>
	<title>{project.title} | Work | etwebdesign</title>
	<meta name="description" content={project.intro} />
</svelte:head>

<section
	bind:this={head}
	class="relative grid min-h-[88svh] content-end overflow-hidden px-4 pt-28 pb-12 sm:px-8 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
>
	<svg
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={ribbon} d="M1560 40C1300 30 1170 130 1210 240S1470 330 1560 350" />
	</svg>

	<div bind:this={top} class="mb-7 flex justify-between font-mono text-xs text-muted">
		<a href="/work" class="back text-muted no-underline">← All work</a>
		<span aria-label="Project {index + 1} of {total}">{pad(index + 1)} / {pad(total)}</span>
	</div>

	<h1
		class="m-0 mb-12 font-display text-[clamp(4rem,12.5vw,15rem)] leading-[0.84] tracking-[-0.055em]"
		aria-label={project.title}
	>
		{#each words as { word, start, chars: letters }, w (w)}
			<span class="inline-block whitespace-nowrap" aria-hidden="true"
				>{#each letters as char, c (c)}<span class="ch"
						><span bind:this={chars[start + c]} class="inline-block">{char}</span></span
					>{/each}</span
			>{w < words.length - 1 ? ' ' : ''}
		{/each}
	</h1>

	<dl
		bind:this={meta}
		class="m-0 flex flex-wrap justify-between gap-x-10 gap-y-5 border-t border-line bg-bg pt-5"
	>
		{#each [['Year', project.year], ['Service', project.service], ['Tools', project.tools.join(', ')]] as [label, value] (label)}
			<div>
				<dt class="mb-1.5 font-mono text-xs text-muted uppercase">{label}</dt>
				<dd class="m-0 text-[clamp(1.0625rem,1.4vw,1.375rem)] font-semibold">{value}</dd>
			</div>
		{/each}
		<div>
			<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Live</dt>
			<dd class="m-0 text-[clamp(1.0625rem,1.4vw,1.375rem)] font-semibold">
				{#if project.url}
					<a href={project.url} target="_blank" rel="noopener" class="visit text-accent no-underline"
						>Visit website <span aria-hidden="true">↗</span></a
					>
				{:else}
					<span class="text-muted">Launching soon</span>
				{/if}
			</dd>
		</div>
	</dl>
</section>

<div class="px-4 sm:px-8">
	<div bind:this={shot} class="overflow-hidden rounded-[18px] bg-surface shadow-[0_40px_90px_rgb(0_0_0/0.16)]">
		<img
			bind:this={shotImage}
			src={project.image}
			alt="Home page of the {project.title} website"
			width="1200"
			height="600"
			fetchpriority="high"
			class="block aspect-[2/1] w-full object-cover object-top"
		/>
	</div>
</div>

<section
	aria-label="About the project"
	class="grid gap-x-8 gap-y-6 px-4 py-40 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] max-md:py-24"
>
	<p class="m-0 font-mono text-xs text-muted uppercase">The project</p>
	<p
		bind:this={intro}
		class="m-0 text-[clamp(1.875rem,4vw,4.25rem)] leading-[1.1] font-semibold tracking-[-0.04em] text-pretty"
	>
		{project.intro}
	</p>
</section>

<section aria-labelledby="story-title" class="px-4 pb-40 sm:px-8 max-md:pb-24">
	<h2 id="story-title" class="m-0 mb-10 font-mono text-xs font-normal text-muted uppercase">The story</h2>
	<ol class="m-0 grid list-none gap-x-8 gap-y-12 p-0 md:grid-cols-2 xl:grid-cols-4">
		{#each project.story as step, i (step.title)}
			<li bind:this={steps[i]} class="grid content-start gap-3.5 border-t border-line pt-5">
				<span class="font-mono text-xs text-accent">{pad(i + 1)}</span>
				<h3 class="m-0 text-[clamp(1.5rem,2.2vw,2.125rem)] font-bold tracking-[-0.03em]">{step.title}</h3>
				<p class="m-0 text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-normal text-pretty text-muted">
					{step.text}
				</p>
			</li>
		{/each}
	</ol>
</section>

<section
	bind:this={views}
	aria-labelledby="views-title"
	data-header-theme="dark"
	class="views flex flex-col justify-center gap-12 overflow-hidden bg-ink py-28 text-bg md:h-svh md:py-0"
>
	<div class="flex items-baseline justify-between px-4 font-mono text-xs sm:px-8">
		<h2 id="views-title" class="m-0 font-normal text-[#a6a39a] uppercase">A closer look</h2>
		<span bind:this={counter} class="text-[#a6a39a]" aria-hidden="true">01 / 03</span>
	</div>
	<ul
		bind:this={track}
		class="track m-0 flex list-none items-center gap-8 px-4 sm:px-8 max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto"
	>
		{#each project.gallery as view (view.src)}
			<li class="flex-none snap-start {view.kind === 'mobile' ? 'w-[min(44vw,16rem)] md:w-auto' : 'w-[84vw] md:w-auto'}">
				<img
					src={view.src}
					alt={view.alt}
					width={view.kind === 'mobile' ? 600 : 1600}
					height={view.kind === 'mobile' ? 1200 : 1000}
					loading="lazy"
					decoding="async"
					class="block w-full rounded-[14px] shadow-[0_30px_80px_rgb(0_0_0/0.5)] md:h-[62svh] md:w-auto"
				/>
			</li>
		{/each}
	</ul>
</section>

{#if project.url}
	<section class="border-b border-line px-4 py-24 sm:px-8">
		<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">See it live</p>
		<a
			href={project.url}
			target="_blank"
			rel="noopener"
			class="visit text-[clamp(2.5rem,6vw,6rem)] leading-none font-bold tracking-[-0.04em] text-ink no-underline"
			>Visit website <span aria-hidden="true">↗</span></a
		>
	</section>
{/if}

<a
	href="/work/{next.slug}"
	class="next relative grid items-end gap-x-8 gap-y-4 border-t border-line px-4 pt-30 pb-35 text-ink no-underline sm:px-8 md:grid-cols-[minmax(0,1fr)_auto]"
>
	<p class="m-0 font-mono text-xs text-muted md:col-span-2">
		Next project <span class="ml-4 text-accent">{pad(((index + 1) % total) + 1)} / {pad(total)}</span>
	</p>
	<p class="title m-0 font-display text-[clamp(3rem,8vw,9.375rem)] leading-[0.92] tracking-[-0.06em]">
		{next.title} <i class="not-italic text-accent">→</i>
	</p>
	<figure class="shot m-0 w-[clamp(13.75rem,30vw,28.75rem)] overflow-hidden rounded-[14px] max-md:w-full">
		<img src={next.image} alt="" width="1200" height="600" loading="lazy" class="block h-auto w-full" />
	</figure>
</a>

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

	/* Each letter rises out of its own mask. */
	.ch {
		display: inline-block;
		overflow: hidden;
		padding: 0 0.1em 0.24em;
		margin: 0 -0.1em -0.16em;
		vertical-align: top;
	}

	.back,
	.visit {
		transition: color 0.2s;
	}

	.back:hover,
	.back:focus-visible {
		color: var(--color-ink);
	}

	.visit:hover,
	.visit:focus-visible {
		color: var(--color-accent);
	}

	.track {
		scrollbar-width: none;
	}

	/* Reduced motion keeps the gallery as a plain scrollable row. */
	@media (prefers-reduced-motion: reduce) {
		.track {
			overflow-x: auto;
		}
	}

	.next .title {
		transition: color 0.4s;
	}

	.next .title i {
		display: inline-block;
		transition: translate 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.next:hover .title,
	.next:focus-visible .title {
		color: var(--color-accent);
	}

	.next:hover .title i,
	.next:focus-visible .title i {
		translate: 0.12em 0;
	}

	/* The next project's shot opens on hover (shown fully on touch screens). */
	@media (hover: hover) and (width >= 48rem) {
		.next .shot {
			clip-path: inset(100% 0 0 0 round 14px);
			transition: clip-path 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
		}

		.next:hover .shot,
		.next:focus-visible .shot {
			clip-path: inset(0 0 0 0 round 14px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.back,
		.visit,
		.next .title,
		.next .title i,
		.next .shot {
			transition: none;
		}
	}
</style>
