<script lang="ts">
import { onMount } from "svelte";
import { setupFooter } from "#lib/fx/footer.ts";
import { legal, navigation, site } from "#lib/site.ts";

const socials = site.socials.filter((social) => social.url);
const letters = [...site.name];
const year = new Date().getFullYear();

// "#top" is the sticky header, which is always in view, so the browser would
// not scroll. Scroll to the top ourselves and move focus there for keyboards.
function toTop(event: MouseEvent) {
	event.preventDefault();
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
	document
		.querySelector<HTMLElement>("header a")
		?.focus({ preventScroll: true });
}

let footer: HTMLElement;
let stage: HTMLElement;
let canvas: HTMLCanvasElement;
let word: HTMLElement;
let glyphs: HTMLElement[] = $state([]);
let inked = $state(false);

onMount(() =>
	setupFooter({
		footer,
		stage,
		canvas,
		word,
		glyphs: glyphs.filter(Boolean),
		onInked: () => {
			inked = true;
		},
	}),
);
</script>

<footer
	bind:this={footer}
	data-header-theme="dark"
	class="foot sticky z-0 flex flex-col overflow-hidden bg-ink px-4 pt-24 text-bg sm:px-8"
>
	<div class="flex items-start justify-between gap-6 max-md:flex-col">
		<div>
			<p class="label">Write to us</p>
			<a
				href="mailto:{site.email}"
				class="mail block text-[clamp(1.875rem,5.8vw,6.5rem)] leading-none font-semibold tracking-[-0.04em]"
			>
				{site.email}
			</a>
		</div>
		<a
			href="#top"
			onclick={toTop}
			class="top flex-none self-center rounded-full border border-white/30 px-3.5 py-2 font-mono text-xs whitespace-nowrap max-md:self-end"
		>
			Back to top <span aria-hidden="true">↑</span>
		</a>
	</div>

	<div
		class="links mt-24 grid items-end gap-x-8 gap-y-6 border-t border-white/15 pt-5 font-mono text-xs max-[900px]:grid-cols-2 max-[900px]:items-start min-[900px]:grid-cols-[1.5fr_1.4fr_1.1fr_auto]"
	>
		<nav aria-label="Footer">
			<p class="label">Site</p>
			<div class="list">
				{#each navigation as item (item.href)}<a href={item.href}>{item.label}</a>{/each}
			</div>
		</nav>
		{#if socials.length}
			<nav aria-label="Social media">
				<p class="label">Social</p>
				<div class="list">
					{#each socials as social (social.name)}
						<a href={social.url} target="_blank" rel="noopener">
							{social.name} <span aria-hidden="true">↗</span>
						</a>
					{/each}
				</div>
			</nav>
		{/if}
		<nav aria-label="Legal">
			<p class="label">Legal</p>
			<div class="list">
				{#each legal as item (item.href)}<a href={item.href}>{item.label}</a>{/each}
			</div>
		</nav>
		<p class="m-0 text-[#a6a39a]">© {year} {site.name}</p>
	</div>

	<div bind:this={stage} class="stage relative -mx-4 px-4 @container sm:-mx-8 sm:px-8">
		<canvas
			bind:this={canvas}
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 z-10 size-full"
		></canvas>
		<p
			bind:this={word}
			role="img"
			aria-label={site.name}
			data-text={site.name}
			class="word relative m-0 mt-2 flex justify-center font-display text-[length:15.5cqi] leading-[0.78] tracking-[-0.05em] whitespace-nowrap select-none pointer-events-none"
			class:is-inked={inked}
		>
			{#each letters as letter, i (i)}<span bind:this={glyphs[i]} aria-hidden="true" class="inline-block"
					>{letter}</span
				>{/each}
		</p>
	</div>
</footer>

<style>
	/* Sticky reveal: the page (z-10 above) scrolls up off the footer. */
	.foot {
		bottom: calc(var(--foot-over, 0px) * -1);
	}

	.label {
		margin: 0 0 10px;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-transform: uppercase;
		color: #a6a39a;
	}

	.foot a {
		width: fit-content;
		color: inherit;
		text-decoration: none;
		transition: color 0.2s;
	}

	.foot a:hover,
	.foot a:focus-visible {
		color: var(--color-accent);
	}

	.top {
		transition:
			color 0.2s,
			border-color 0.2s;
	}

	.top:hover {
		border-color: var(--color-accent);
	}

	.list {
		display: flex;
		flex-wrap: wrap;
		gap: 5px 18px;
	}

	/* Bottom padding clears Archivo Black's deep "g" descender, which hangs
	   below the tight 0.78 line box. */
	.word {
		padding: 0.06em 0 0.3em;
		color: var(--color-bg);
	}

	/* Once the canvas draws the ink, the DOM letters step back and an outline
	   of the original word stays underneath the moving ink. */
	.word:global(.is-inked) {
		color: transparent;
	}

	.word:global(.is-inked)::after {
		content: attr(data-text);
		position: absolute;
		inset: 0;
		display: flex;
		justify-content: center;
		padding: inherit;
		color: var(--color-ink);
		-webkit-text-stroke: 2px rgb(245 244 240 / 0.35);
		paint-order: stroke fill;
		font-kerning: none;
		font-variant-ligatures: none;
		pointer-events: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.foot a,
		.top {
			transition: none;
		}
	}
</style>
