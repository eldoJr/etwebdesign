<script lang="ts">
import Faq from "#lib/components/Faq.svelte";
import Outro from "#lib/components/Outro.svelte";
import ServiceArt from "#lib/components/ServiceArt.svelte";
import { processSteps } from "#lib/site.ts";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
const pad = (n: number) => String(n).padStart(2, "0");
</script>

<svelte:head>
	<title>{data.service.title} | Services | etwebdesign</title>
	<meta name="description" content={data.service.text} />
</svelte:head>

<section
	class="grid min-h-[80svh] content-end gap-x-[clamp(2rem,5vw,6rem)] gap-y-12 px-4 pt-30 pb-16 sm:px-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end"
>
	<div>
		<nav aria-label="Breadcrumb" class="mb-8 font-mono text-xs text-muted">
			<ol class="m-0 flex list-none flex-wrap gap-2 p-0">
				<li><a href="/services" class="crumb text-muted no-underline">Services</a> <span aria-hidden="true">/</span></li>
				<li><a href="/services#{data.pillar.slug}" class="crumb text-muted no-underline">{data.pillar.label}</a> <span aria-hidden="true">/</span></li>
				<li aria-current="page" class="text-ink">{data.service.title}</li>
			</ol>
		</nav>
		<p class="m-0 mb-4 font-mono text-xs text-accent">
			{pad(data.pillarIndex + 1)}.{data.serviceIndex + 1} · {data.pillar.verb}
		</p>
		<h1
			class="m-0 font-display text-[clamp(3rem,8vw,8.5rem)] leading-[0.88] tracking-[-0.055em] text-balance"
		>
			{data.service.title}
		</h1>
		<p class="m-0 mt-8 max-w-[40ch] text-[clamp(1.25rem,2vw,1.875rem)] leading-snug text-pretty">
			{data.service.text}
		</p>
		<div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
			<a href="/contact" class="cta inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs text-bg no-underline">
				Start a project <span aria-hidden="true">→</span>
			</a>
			<a href="/services" class="more font-mono text-xs text-ink">All services</a>
		</div>
	</div>
	<div class="art aspect-[16/10] overflow-hidden rounded-2xl border border-line">
		<ServiceArt kind={data.pillar.art} variant={data.serviceIndex} />
	</div>
</section>

<section
	aria-labelledby="includes-title"
	class="grid gap-x-8 gap-y-8 border-t border-line px-4 py-24 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
>
	<div>
		<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">What you get</p>
		<h2 id="includes-title" class="m-0 text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
			Included, every time.
		</h2>
	</div>
	<ol class="m-0 grid list-none gap-x-8 p-0 sm:grid-cols-2">
		{#each data.pillar.includes as item, i (item)}
			<li class="flex items-baseline gap-4 border-t border-line py-5 text-[clamp(1.125rem,1.5vw,1.375rem)] font-semibold tracking-[-0.02em]">
				<span class="font-mono text-xs font-normal text-accent">{pad(i + 1)}</span>{item}
			</li>
		{/each}
	</ol>
</section>

<section data-header-theme="dark" aria-labelledby="how-title" class="bg-ink px-4 py-24 text-bg sm:px-8">
	<p class="m-0 mb-4 font-mono text-xs text-[#a6a39a] uppercase">How it works</p>
	<h2 id="how-title" class="m-0 text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
		Five steps, no surprises.
	</h2>
	<ol class="m-0 mt-14 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-5">
		{#each processSteps as step, i (step.title)}
			<li class="border-t border-white/20 pt-5">
				<span class="font-mono text-xs text-accent">{pad(i + 1)}</span>
				<h3 class="m-0 mt-3 mb-3 text-2xl font-bold tracking-[-0.03em]">{step.title}</h3>
				<p class="m-0 text-white/75 text-pretty">{step.text}</p>
				<p class="m-0 mt-3 font-mono text-xs text-[#a6a39a]">{step.duration}</p>
			</li>
		{/each}
	</ol>
</section>

{#if data.work.length}
	<section aria-labelledby="work-title" class="px-4 py-24 sm:px-8">
		<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">Related work</p>
		<h2 id="work-title" class="m-0 mb-12 text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
			{data.pillar.label} we’ve built.
		</h2>
		<ul class="m-0 grid list-none gap-8 p-0 md:grid-cols-2">
			{#each data.work as project (project.slug)}
				<li>
					<a href="/work/{project.slug}" class="tile block text-ink no-underline">
						<div class="overflow-hidden rounded-[18px] shadow-[0_30px_70px_rgb(0_0_0/0.12)]">
							<img src={project.image} alt="Website of {project.title}" width="1200" height="600" loading="lazy" class="block aspect-[2/1] w-full object-cover object-top" />
						</div>
						<span class="mt-5 flex items-baseline justify-between gap-3">
							<span class="name text-[clamp(1.5rem,2.4vw,2.25rem)] font-bold tracking-[-0.035em]">{project.title}</span>
							<span class="font-mono text-xs text-muted">{project.year}</span>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section aria-labelledby="related-title" class="border-t border-line px-4 py-24 sm:px-8">
	<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">Also in {data.pillar.label}</p>
	<h2 id="related-title" class="sr-only">Related services</h2>
	<ul class="m-0 list-none border-b border-line p-0">
		{#each data.related as other (other.slug)}
			<li class="border-t border-line">
				<a href="/services/{other.slug}" class="row grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 text-ink no-underline md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
					<span class="title text-[clamp(1.375rem,2.2vw,2rem)] font-semibold tracking-[-0.03em]">{other.title}</span>
					<span class="text-muted max-md:col-span-2 max-md:row-start-2">{other.text}</span>
					<span aria-hidden="true" class="arrow font-mono">→</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<Faq />
<Outro />

<style>
	.art {
		background:
			radial-gradient(rgb(18 18 18 / 0.12) 1px, transparent 1.2px) 0 0 / 16px 16px,
			var(--color-bg);
	}

	.crumb,
	.title,
	.name,
	.arrow,
	.cta,
	.row {
		transition:
			color 0.25s,
			background-color 0.25s,
			translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1),
			padding 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.crumb:hover {
		color: var(--color-ink);
	}

	.cta:hover,
	.cta:focus-visible {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.more {
		text-decoration: underline;
		text-decoration-color: var(--color-line);
		text-underline-offset: 4px;
	}

	.more:hover {
		text-decoration-color: var(--color-accent);
	}

	.tile:hover .name,
	.tile:focus-visible .name,
	.row:hover .title,
	.row:focus-visible .title {
		color: var(--color-accent);
	}

	.row:hover,
	.row:focus-visible {
		padding-left: 1rem;
	}

	.row:hover .arrow,
	.row:focus-visible .arrow {
		translate: 6px 0;
		color: var(--color-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.crumb,
		.title,
		.name,
		.arrow,
		.cta,
		.row {
			transition: none;
		}
	}
</style>
