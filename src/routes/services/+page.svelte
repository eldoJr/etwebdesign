<script lang="ts">
import { onMount } from "svelte";
import Faq from "#lib/components/Faq.svelte";
import Outro from "#lib/components/Outro.svelte";
import ServiceArt from "#lib/components/ServiceArt.svelte";
import { setupServicesPage } from "#lib/fx/services-page.ts";
import { servicePillars } from "#lib/site.ts";

const pad = (n: number) => String(n).padStart(2, "0");
const total = servicePillars.reduce(
	(sum, pillar) => sum + pillar.services.length,
	0,
);

let query = $state("");
const needle = $derived(query.trim().toLowerCase());
const matches = (text: string) => text.toLowerCase().includes(needle);
const filtered = $derived(
	servicePillars.map((pillar) => ({
		...pillar,
		shown: needle
			? pillar.services.filter(
					(service) =>
						matches(service.title) ||
						matches(service.text) ||
						matches(pillar.label),
				)
			: pillar.services,
	})),
);
const found = $derived(
	filtered.reduce((sum, pillar) => sum + pillar.shown.length, 0),
);

let head: HTMLElement;
let title: HTMLElement;
let eyebrow: HTMLElement;
let lede: HTMLElement;
let chain: HTMLElement;
let ribbon: SVGPathElement;
let blocks: HTMLElement[] = $state([]);
let flow: HTMLElement;
let results: HTMLElement;
let page: ReturnType<typeof setupServicesPage> | null = null;

// Filtering shortens the list, so bring the top of the results back into
// view when searching from further down the page.
$effect(() => {
	void needle;
	if (!results) return;
	if (needle) page?.revealAll();
	// Wait for the filtered layout, then jump: a smooth scroll gets cut short
	// while the page height keeps changing with each keystroke.
	const frame = requestAnimationFrame(() => {
		const top = results.getBoundingClientRect().top;
		if (top < 0)
			window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
	});
	return () => cancelAnimationFrame(frame);
});

onMount(() => {
	page = setupServicesPage({
		head,
		title,
		headRest: [eyebrow, lede, chain],
		ribbon,
		reveals: [...blocks.filter(Boolean), flow],
	});
	return () => page?.destroy();
});
</script>

<svelte:head>
	<title>Services | etwebdesign</title>
	<meta
		name="description"
		content="Websites, brand identity, online shops, web apps and ongoing care, designed and built by hand in the Basel region."
	/>
</svelte:head>

<section
	bind:this={head}
	class="relative grid min-h-[86svh] content-end overflow-hidden px-4 pt-30 pb-14 sm:px-8 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
>
	<svg
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible max-md:hidden"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={ribbon} d="M1560 60C1180 20 980 240 1040 440S1500 760 1560 860" />
	</svg>

	<p bind:this={eyebrow} class="m-0 mb-4 font-mono text-xs text-muted">
		What we do · {pad(servicePillars.length)} areas · {total} services
	</p>
	<h1
		class="m-0 mb-10 overflow-hidden pb-[0.06em] font-display text-[clamp(5rem,17vw,20.625rem)] leading-[0.82] tracking-[-0.065em]"
	>
		<span bind:this={title} class="inline-block">Services.</span>
	</h1>
	<p
		bind:this={lede}
		class="m-0 mb-12 max-w-[46ch] text-[clamp(1.125rem,1.6vw,1.5rem)] leading-snug text-pretty"
	>
		Strategy, brand, websites, shops, web apps and the care that keeps them running. Each area
		works on its own, and they work best together, built by the same two people.
	</p>

	<!-- The five areas as one connected chain. -->
	<nav bind:this={chain} aria-label="Service areas" class="border-t border-line pt-6">
		<ol class="chain m-0 grid list-none grid-cols-2 gap-x-6 gap-y-6 p-0 sm:grid-cols-3 lg:grid-cols-5">
			{#each servicePillars as pillar, i (pillar.slug)}
				<li class="relative">
					<a href="#{pillar.slug}" class="step group block text-ink no-underline">
						<span class="dot" aria-hidden="true"></span>
						<span class="mt-4 block font-mono text-xs text-muted">{pad(i + 1)}</span>
						<span
							class="verb mt-1 block text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none font-bold tracking-[-0.04em]"
							>{pillar.verb}</span
						>
						<span class="mt-1.5 block font-mono text-xs text-muted">{pillar.label}</span>
					</a>
				</li>
			{/each}
		</ol>
	</nav>
</section>

<!-- Search and areas share a wrapper so the sticky bar stops after the last area. -->
<div bind:this={results}>
<!-- Search -->
<div class="sticky top-[76px] z-20 px-4 py-4 sm:top-[92px] sm:px-8">
	<div class="search bar-pill mx-auto flex max-w-2xl items-center gap-3 rounded-full px-5">
		<svg viewBox="0 0 20 20" class="size-4 flex-none fill-none stroke-current stroke-2 text-muted" aria-hidden="true">
			<circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5 5" stroke-linecap="round" />
		</svg>
		<label for="service-search" class="sr-only">Search services</label>
		<input
			id="service-search"
			type="search"
			bind:value={query}
			placeholder="Search services: try “Shopify”, “SEO” or “logo”"
			autocomplete="off"
			class="min-h-12 w-full min-w-0 bg-transparent font-mono text-sm outline-none placeholder:text-muted"
		/>
		<span class="flex-none font-mono text-xs text-muted" aria-live="polite">
			{#if needle}{found} found{/if}
		</span>
	</div>
</div>

{#if needle && found === 0}
	<div class="px-4 py-24 text-center sm:px-8">
		<p class="m-0 text-[clamp(1.5rem,2.4vw,2.25rem)] font-semibold tracking-[-0.03em]">
			Nothing for “{query.trim()}” yet.
		</p>
		<p class="m-0 mt-3 text-muted">
			Tell us what you need and we’ll say honestly whether we’re the right fit.
		</p>
		<a href="/contact" class="cta mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-xs text-bg no-underline">
			Ask us <span aria-hidden="true">→</span>
		</a>
	</div>
{/if}

<!-- Areas -->
{#each filtered as pillar, i (pillar.slug)}
	<section
		bind:this={blocks[i]}
		id={pillar.slug}
		aria-labelledby="{pillar.slug}-title"
		hidden={pillar.shown.length === 0}
		class="area grid scroll-mt-40 gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 border-t border-line px-4 py-24 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
	>
		<div class="md:sticky md:top-44 md:self-start">
			<p class="m-0 mb-3 font-mono text-xs text-muted">{pad(i + 1)} / {pad(servicePillars.length)}</p>
			<h2
				id="{pillar.slug}-title"
				class="m-0 font-display text-[clamp(3rem,6vw,6.5rem)] leading-[0.88] tracking-[-0.055em]"
			>
				{pillar.verb}.
			</h2>
			<p class="m-0 mt-2 font-mono text-xs text-accent uppercase">{pillar.label}</p>
			<p class="m-0 mt-6 max-w-[38ch] text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-normal text-pretty">
				{pillar.intro}
			</p>
			<div class="art mt-8 aspect-[16/10] max-w-md overflow-hidden rounded-2xl border border-line">
				<ServiceArt kind={pillar.art} variant={i} />
			</div>
			<p class="m-0 mt-8 mb-3 font-mono text-xs text-muted uppercase">Every project includes</p>
			<ul class="m-0 grid list-none gap-2 p-0">
				{#each pillar.includes as item (item)}
					<li class="flex items-center gap-3 text-[0.9375rem]">
						<span class="tick" aria-hidden="true"></span>{item}
					</li>
				{/each}
			</ul>
		</div>

		<ol class="m-0 list-none self-start border-b border-line p-0">
			{#each pillar.shown as service (service.slug)}
				<li class="border-t border-line">
					<a
						href="/services/{service.slug}"
						class="row grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-2 py-7 text-ink no-underline"
					>
						<span class="title text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em]"
							>{service.title}</span
						>
						<span aria-hidden="true" class="arrow mt-2 font-mono text-lg">→</span>
						<span class="col-span-2 max-w-[52ch] text-muted text-pretty">{service.text}</span>
					</a>
				</li>
			{/each}
		</ol>
	</section>
{/each}

</div>

<!-- How the areas connect -->
<section
	data-header-theme="dark"
	aria-labelledby="flow-title"
	class="bg-ink px-4 py-30 text-bg sm:px-8"
>
	<div bind:this={flow}>
		<p class="m-0 mb-4 font-mono text-xs text-[#a6a39a] uppercase">How it fits together</p>
		<h2
			id="flow-title"
			class="m-0 max-w-[16ch] text-[clamp(2.5rem,5.4vw,5.75rem)] leading-[0.92] font-bold tracking-[-0.045em] text-balance"
		>
			One team, from first sketch to long after launch.
		</h2>
		<ol class="m-0 mt-16 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-5">
			{#each servicePillars as pillar, i (pillar.slug)}
				<li class="border-t border-white/20 pt-5">
					<span class="font-mono text-xs text-accent">{pad(i + 1)}</span>
					<h3 class="m-0 mt-3 mb-3 text-[1.75rem] font-bold tracking-[-0.03em]">{pillar.verb}</h3>
					<p class="m-0 text-white/75 text-pretty">{pillar.intro}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>

<Faq />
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

	/* Chain: dots joined by a line across the five areas. */
	.dot {
		position: relative;
		display: block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-ink);
		transition:
			background-color 0.25s,
			scale 0.3s cubic-bezier(0.3, 1.8, 0.5, 1);
	}

	@media (width >= 64rem) {
		.chain li:not(:last-child) .dot::after {
			content: '';
			position: absolute;
			top: 4px;
			left: 14px;
			width: calc(20vw - 2rem);
			height: 1px;
			background: var(--color-line);
		}
	}

	.step:hover .dot,
	.step:focus-visible .dot {
		background: var(--color-accent);
		scale: 1.5;
	}

	.verb,
	.title {
		transition: color 0.25s;
	}

	.step:hover .verb,
	.step:focus-visible .verb {
		color: var(--color-accent);
	}

	.search:focus-within {
		border-color: var(--color-ink);
	}

	.art {
		background:
			radial-gradient(rgb(18 18 18 / 0.12) 1px, transparent 1.2px) 0 0 / 16px 16px,
			var(--color-bg);
	}

	.tick {
		flex: none;
		width: 8px;
		height: 8px;
		border-radius: 2px;
		background: var(--color-accent);
	}

	.row {
		transition: padding 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.arrow {
		transition: translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.row:hover,
	.row:focus-visible {
		padding-left: 1rem;
	}

	.row:hover .title,
	.row:focus-visible .title {
		color: var(--color-accent);
	}

	.row:hover .arrow,
	.row:focus-visible .arrow {
		translate: 6px 0;
		color: var(--color-accent);
	}

	.cta {
		transition: background-color 0.25s, color 0.25s;
	}

	.cta:hover,
	.cta:focus-visible {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.dot,
		.verb,
		.title,
		.row,
		.arrow,
		.cta {
			transition: none;
		}
	}
</style>
