<script lang="ts">
import type { Snippet } from "svelte";
import { company, legal } from "#lib/site.ts";

interface Section {
	id: string;
	title: string;
}

interface Props {
	title: string;
	eyebrow: string;
	intro: string;
	sections: Section[];
	children: Snippet;
}

let { title, eyebrow, intro, sections, children }: Props = $props();

const updated = new Date(company.updated).toLocaleDateString("en-CH", {
	day: "numeric",
	month: "long",
	year: "numeric",
});
</script>

<svelte:head>
	<title>{title.replace(/\.$/, "")} | etwebdesign</title>
	<meta name="description" content={intro} />
</svelte:head>

<section class="px-4 pt-30 pb-14 sm:px-8">
	<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">{eyebrow}</p>
	<h1 class="m-0 font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.86] tracking-[-0.06em]">{title}</h1>
	<div class="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
		<p class="m-0 max-w-[52ch] text-[clamp(1.0625rem,1.4vw,1.375rem)] leading-snug text-pretty">{intro}</p>
		<p class="m-0 font-mono text-xs text-muted">Last updated {updated}</p>
	</div>
</section>

<div class="grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-10 px-4 pb-30 sm:px-8 md:grid-cols-[14rem_minmax(0,1fr)]">
	<nav aria-label="On this page" class="md:sticky md:top-32 md:self-start">
		<p class="m-0 mb-3 font-mono text-xs text-muted uppercase">On this page</p>
		<ol class="m-0 grid list-none gap-2 p-0 font-mono text-xs">
			{#each sections as section, i (section.id)}
				<li>
					<a href="#{section.id}" class="toc text-ink no-underline">
						<span class="text-muted">{String(i + 1).padStart(2, '0')}</span>
						{section.title}
					</a>
				</li>
			{/each}
		</ol>
		<p class="m-0 mt-8 mb-3 font-mono text-xs text-muted uppercase">Legal</p>
		<ul class="m-0 grid list-none gap-2 p-0 font-mono text-xs">
			{#each legal as item (item.href)}
				<li><a href={item.href} class="toc text-ink no-underline">{item.label}</a></li>
			{/each}
		</ul>
	</nav>

	<article class="prose max-w-[68ch]">
		{@render children()}
	</article>
</div>

<style>
	.toc {
		transition: color 0.2s;
	}

	.toc:hover,
	.toc:focus-visible {
		color: var(--color-accent);
	}

	.prose :global(section) {
		scroll-margin-top: 8rem;
		padding-top: 2.5rem;
		margin-top: 2.5rem;
		border-top: 1px solid var(--color-line);
	}

	.prose :global(section:first-child) {
		margin-top: 0;
	}

	.prose :global(h2) {
		margin: 0 0 1rem;
		font-size: clamp(1.5rem, 2.2vw, 2rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.1;
	}

	.prose :global(h3) {
		margin: 1.5rem 0 0.5rem;
		font-size: 1.125rem;
		font-weight: 600;
	}

	.prose :global(p),
	.prose :global(li) {
		font-size: 1.0625rem;
		line-height: 1.65;
		color: color-mix(in oklab, var(--color-ink) 85%, var(--color-bg));
		text-wrap: pretty;
	}

	.prose :global(p) {
		margin: 0 0 1rem;
	}

	.prose :global(ul) {
		margin: 0 0 1rem;
		padding-left: 1.25rem;
		list-style: disc;
	}

	.prose :global(li) {
		margin-bottom: 0.35rem;
	}

	.prose :global(li::marker) {
		color: var(--color-accent);
	}

	.prose :global(a) {
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-color: var(--color-accent);
		text-underline-offset: 3px;
	}

	.prose :global(address) {
		margin: 0 0 1rem;
		font-style: normal;
		font-size: 1.0625rem;
		line-height: 1.65;
	}

	.prose :global(dl) {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.5rem 1.5rem;
		margin: 0 0 1rem;
	}

	.prose :global(dt) {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--color-muted);
		padding-top: 0.3rem;
	}

	.prose :global(dd) {
		margin: 0;
		font-size: 1.0625rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.toc {
			transition: none;
		}
	}
</style>
