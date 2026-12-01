<script lang="ts">
import { onMount, tick } from "svelte";
import { cubicOut } from "svelte/easing";
import { fly } from "svelte/transition";
import { createLiquidLens } from "#lib/fx/liquid-lens.ts";
import { servicePillars } from "#lib/site.ts";
import GlassLens from "./GlassLens.svelte";
import ServiceArt from "./ServiceArt.svelte";

/** Seconds each pillar stays on screen while autoplay runs. */
const AUTOPLAY_SECONDS = 7;

let active = $state(0);
let playing = $state(false);
let paused = $state(false);
let progress = $state(0);
let atStart = $state(true);
let atEnd = $state(false);
let reducedMotion = $state(false);

let section: HTMLElement;
let container: HTMLElement;
let rail: HTMLElement;
let track: HTMLElement;
let tabs: HTMLButtonElement[] = $state([]);
let lensEl: HTMLElement | undefined = $state();
let refract: HTMLElement | undefined = $state();
let mapImage: SVGFEImageElement | undefined = $state();
let mapRed: SVGFEDisplacementMapElement | undefined = $state();
let mapGreen: SVGFEDisplacementMapElement | undefined = $state();
let mapBlue: SVGFEDisplacementMapElement | undefined = $state();
let lens: ReturnType<typeof createLiquidLens> | null = null;
let hasLens = $state(false);

const pillar = $derived(servicePillars[active]);

async function select(index: number, focus = false) {
	const next = (index + servicePillars.length) % servicePillars.length;
	if (next === active) return;
	active = next;
	progress = 0;
	if (focus) tabs[next]?.focus();
	await tick();
	track?.scrollTo({ left: 0, behavior: "instant" });
	updateEnds();
	lens?.update();
}

// Tabs pattern: arrow keys move between tabs and select them.
function onTabKey(event: KeyboardEvent) {
	const keys: Record<string, number> = {
		ArrowRight: active + 1,
		ArrowLeft: active - 1,
		Home: 0,
		End: servicePillars.length - 1,
	};
	if (!(event.key in keys)) return;
	event.preventDefault();
	select(keys[event.key], true);
}

function updateEnds() {
	if (!track) return;
	atStart = track.scrollLeft <= 2;
	atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}

function step(direction: 1 | -1) {
	const card = track.querySelector<HTMLElement>(".service-card");
	const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
	const distance = card ? card.offsetWidth + gap : track.clientWidth * 0.8;
	track.scrollBy({
		left: direction * distance,
		behavior: reducedMotion ? "instant" : "smooth",
	});
}

// Autoplay advances pillars; it pauses while the section is hovered or
// focused, and only runs while the section is on screen.
onMount(() => {
	reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let visible = false;
	let last = performance.now();
	let raf = 0;
	const loop = (now: number) => {
		const dt = (now - last) / 1000;
		last = now;
		if (playing && !paused && visible) {
			progress = Math.min(1, progress + dt / AUTOPLAY_SECONDS);
			if (progress >= 1) select(active + 1);
		}
		raf = requestAnimationFrame(loop);
	};
	raf = requestAnimationFrame(loop);
	const observer = new IntersectionObserver(([entry]) => {
		visible = entry?.isIntersecting ?? false;
	});
	observer.observe(section);

	lens = createLiquidLens({
		rail,
		container,
		lens: lensEl as HTMLElement,
		refract: refract as HTMLElement,
		links: tabs,
		activeIndex: () => active,
		filter: {
			image: mapImage as SVGFEImageElement,
			red: mapRed as SVGFEDisplacementMapElement,
			green: mapGreen as SVGFEDisplacementMapElement,
			blue: mapBlue as SVGFEDisplacementMapElement,
		},
	});
	hasLens = true;
	updateEnds();

	// Links such as #services-tab-ecommerce (from the hero) open that tab.
	const fromHash = () => {
		const slug = location.hash.replace("#services-tab-", "");
		const index = servicePillars.findIndex((item) => item.slug === slug);
		if (index >= 0) select(index);
	};
	fromHash();
	window.addEventListener("hashchange", fromHash);

	return () => {
		cancelAnimationFrame(raf);
		window.removeEventListener("hashchange", fromHash);
		observer.disconnect();
		lens?.destroy();
	};
});

const enter = (i: number) => ({
	y: reducedMotion ? 0 : 28,
	duration: reducedMotion ? 0 : 520,
	delay: reducedMotion ? 0 : i * 60,
	easing: cubicOut,
});
</script>

<section
	bind:this={section}
	id="services"
	aria-labelledby="services-title"
	class="relative overflow-x-clip px-4 pt-30 pb-30 sm:px-8"
	onpointerenter={() => (paused = true)}
	onpointerleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={(event) => {
		if (!section.contains(event.relatedTarget as Node)) paused = false;
	}}
>
	<header class="grid items-end gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
		<div>
			<p class="m-0 mb-4 font-mono text-xs text-muted">What we do</p>
			<h2
				id="services-title"
				class="m-0 text-[clamp(2.5rem,5.4vw,5.75rem)] leading-[0.92] font-bold tracking-[-0.045em] text-balance"
			>
				Services built to be remembered.
			</h2>
		</div>
		<p class="m-0 max-w-[44ch] text-[clamp(1.0625rem,1.5vw,1.375rem)] leading-snug text-pretty text-muted">
			Strategy, design, code and care under one roof. Two people take your project from the
			first sketch to a fast live site, and look after it afterwards.
		</p>
	</header>

	<!-- Tab rail with the liquid glass lens (wide screens). -->
	<div bind:this={container} class="relative mx-auto mt-14 w-fit max-w-full">
		<div
			bind:this={rail}
			role="tablist"
			aria-label="Service areas"
			tabindex="-1"
			class="rail glass flex max-w-full gap-1 overflow-x-auto rounded-full p-[5px] [scrollbar-width:none]"
			class:has-lens={hasLens}
		>
			{#each servicePillars as item, i (item.slug)}
				<button
					bind:this={tabs[i]}
					type="button"
					role="tab"
					id="services-tab-{item.slug}"
					aria-selected={i === active}
					aria-controls="services-panel"
					tabindex={i === active ? 0 : -1}
					onclick={() => select(i)}
					onkeydown={onTabKey}
					class="tab relative inline-flex min-h-11 flex-none items-center gap-2 rounded-full px-5 font-mono text-xs whitespace-nowrap"
				>
					<span class="label">
						<span class="mr-1.5 text-[10px] opacity-60">{String(i + 1).padStart(2, '0')}</span>
						<span class="max-sm:hidden">{item.label}</span><span class="sm:hidden">{item.short}</span>
					</span>
				</button>
			{/each}
		</div>
		<GlassLens
			class="hidden md:block"
			bind:lens={lensEl}
			bind:refract
			bind:image={mapImage}
			bind:red={mapRed}
			bind:green={mapGreen}
			bind:blue={mapBlue}
		/>
	</div>

	<div
		id="services-panel"
		role="tabpanel"
		aria-labelledby="services-tab-{pillar.slug}"
		class="mt-12"
	>
		<ul
			bind:this={track}
			onscroll={updateEnds}
			class="track -mx-4 m-0 flex snap-x snap-mandatory list-none gap-5 overflow-x-auto scroll-px-4 px-4 pt-2 pb-6 sm:-mx-8 sm:scroll-px-8 sm:px-8"
		>
			{#key pillar.slug}
				{#each pillar.services as service, i (service.slug)}
					<li in:fly={enter(i)} class="w-[min(82vw,22rem)] flex-none snap-start">
						<article
							class="service-card relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface"
						>
							<div class="art aspect-[16/10] border-b border-line">
								<ServiceArt kind={pillar.art} variant={i} />
							</div>
							<div class="flex flex-1 flex-col p-6">
								<p class="m-0 mb-2 font-mono text-[11px] text-muted">
									{String(active + 1).padStart(2, '0')}.{i + 1} · {pillar.label}
								</p>
								<h3 class="m-0 mb-2 text-[1.375rem] leading-tight font-semibold tracking-[-0.02em]">
									{service.title}
								</h3>
								<p class="m-0 mb-6 text-[0.9375rem] leading-relaxed text-pretty text-muted">
									{service.text}
								</p>
								<a
									href="/services/{service.slug}"
									class="more mt-auto inline-flex w-fit items-center gap-1.5 font-mono text-xs text-ink no-underline after:absolute after:inset-0"
								>
									Learn more <span class="sr-only">about {service.title}</span><span
										aria-hidden="true"
										class="arrow">→</span
									>
								</a>
							</div>
						</article>
					</li>
				{/each}
			{/key}
		</ul>
	</div>

	<!-- Carousel controls -->
	<div class="mt-4 flex items-center justify-center gap-3">
		<div class="glass flex items-center gap-2 rounded-full p-1.5 pr-3">
			<button
				type="button"
				onclick={() => (playing = !playing)}
				aria-label={playing ? 'Pause autoplay' : 'Start autoplay'}
				class="control size-8"
			>
				{#if playing}
					<svg viewBox="0 0 12 12" class="size-3" aria-hidden="true"
						><rect x="2" y="1.5" width="2.6" height="9" rx="1" /><rect x="7.4" y="1.5" width="2.6" height="9" rx="1" /></svg
					>
				{:else}
					<svg viewBox="0 0 12 12" class="size-3" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z" /></svg>
				{/if}
			</button>
			<div class="flex items-center gap-1.5" aria-hidden="true">
				{#each servicePillars as item, i (item.slug)}
					<span class="segment" class:is-active={i === active}>
						<span
							class="fill"
							style="--p: {i < active ? 1 : i === active ? (playing ? progress : 1) : 0}"
						></span>
					</span>
				{/each}
			</div>
		</div>
		<button type="button" onclick={() => step(-1)} disabled={atStart} aria-label="Previous services" class="control glass size-11">
			<span aria-hidden="true">←</span>
		</button>
		<button type="button" onclick={() => step(1)} disabled={atEnd} aria-label="Next services" class="control glass size-11">
			<span aria-hidden="true">→</span>
		</button>
	</div>

	<div class="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
		<a href="/services#{pillar.slug}" class="link-text font-mono text-xs text-ink">
			View all {pillar.label} services <span aria-hidden="true">→</span>
		</a>
		<a
			href="/services"
			class="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-mono text-xs text-bg no-underline transition-colors hover:bg-accent hover:text-on-accent"
		>
			View all services <span aria-hidden="true">→</span>
		</a>
	</div>
</section>

<style>
	.tab {
		color: var(--color-muted);
		transition: color 0.2s;
	}

	.tab:hover,
	.tab:focus-visible {
		color: var(--color-ink);
	}

	.tab[aria-selected='true'] {
		color: var(--color-ink);
		font-weight: 700;
	}

	/* Without the lens (phones, no script) the selected tab gets a fill. */
	.rail:not(.has-lens) .tab[aria-selected='true'] {
		background: var(--color-brand);
		color: var(--color-on-brand);
	}

	@media (width < 48rem) {
		.tab[aria-selected='true'] {
			background: var(--color-brand);
			color: var(--color-on-brand);
		}
	}

	/* Label leans toward the pointer (set by the lens script). */
	.label {
		display: inline-block;
		translate: var(--magnet-x, 0) var(--magnet-y, 0);
		transition: translate 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.track {
		scrollbar-width: none;
	}

	.track::-webkit-scrollbar {
		display: none;
	}

	.art {
		background:
			radial-gradient(rgb(18 18 18 / 0.12) 1px, transparent 1.2px) 0 0 / 16px 16px,
			var(--color-bg);
	}

	.service-card {
		transition:
			translate 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
			box-shadow 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
			border-color 0.3s;
	}

	.service-card:hover,
	.service-card:focus-within {
		translate: 0 -4px;
		border-color: color-mix(in oklab, var(--color-line) 60%, var(--color-ink));
		box-shadow: 0 24px 48px -24px rgb(18 18 18 / 0.28);
	}

	.more .arrow,
	.link-text span {
		display: inline-block;
		transition: translate 0.3s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.service-card:hover .arrow,
	.more:focus-visible .arrow,
	.link-text:hover span {
		translate: 4px 0;
	}

	.service-card:hover .more {
		color: var(--color-accent);
	}

	.link-text {
		text-decoration: underline;
		text-decoration-color: var(--color-line);
		text-underline-offset: 4px;
		transition: text-decoration-color 0.2s;
	}

	.link-text:hover {
		text-decoration-color: var(--color-accent);
	}

	.control {
		display: inline-grid;
		place-items: center;
		border-radius: 999px;
		font-size: 0.875rem;
		color: var(--color-ink);
		fill: currentColor;
		transition:
			opacity 0.2s,
			scale 0.15s;
	}

	.control:active:not(:disabled) {
		scale: 0.94;
	}

	.control:disabled {
		opacity: 0.4;
		cursor: default;
	}

	button.control:not(.glass) {
		background: var(--color-surface);
		box-shadow: 0 1px 3px rgb(18 18 18 / 0.16);
	}

	.segment {
		position: relative;
		display: block;
		width: 1.25rem;
		height: 3px;
		overflow: hidden;
		border-radius: 99px;
		background: var(--color-line);
		transition: width 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.segment.is-active {
		width: 2.5rem;
	}

	.fill {
		position: absolute;
		inset: 0;
		background: var(--color-ink);
		transform-origin: left;
		transform: scaleX(var(--p));
	}

	.segment.is-active .fill {
		background: var(--color-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.label,
		.service-card,
		.more .arrow,
		.link-text span,
		.segment {
			transition: none;
		}
	}
</style>
