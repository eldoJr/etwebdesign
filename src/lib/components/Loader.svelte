<script lang="ts">
import { onMount } from "svelte";
import { curtain, runLoader } from "#lib/fx/loader.ts";
import { navigation, site } from "#lib/site.ts";
import { onNavigate } from "$app/navigation";

const letters = [...site.name];

let root: HTMLElement | undefined = $state();
let fill: HTMLElement;
let count: HTMLElement;
let glyphs: HTMLElement[] = $state([]);
let panel: HTMLElement;
let label: HTMLElement;

onMount(() => {
	if (root) runLoader(root, fill, count, glyphs.filter(Boolean));
});

// Page-to-page curtain. Hash links and same-page changes stay instant.
onNavigate((navigation_) => {
	const from = navigation_.from?.url;
	const to = navigation_.to?.url;
	if (!from || !to || from.pathname === to.pathname) return;
	const item = navigation.find((entry) =>
		entry.href === "/"
			? to.pathname === "/"
			: to.pathname.startsWith(entry.href),
	);
	const title = item?.label ?? "Loading";
	return new Promise<void>((resolve) => {
		curtain(panel, label, title, navigation_.complete).catch(() => {});
		// Let the new page render once the panel covers the old one.
		setTimeout(
			resolve,
			matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520,
		);
	});
});
</script>

<!-- First visit: covers the page until fonts and assets are in. -->
<div bind:this={root} class="loader fixed inset-0 z-[100] grid place-items-center bg-ink text-bg" aria-hidden="true">
	<div class="relative">
		<p class="word m-0 font-display text-[clamp(3rem,13vw,12rem)] leading-none tracking-[-0.06em] whitespace-nowrap">
			{#each letters as letter, i (i)}<span class="inline-block overflow-hidden pb-[0.1em] align-top"
					><span bind:this={glyphs[i]} class="inline-block">{letter}</span></span
				>{/each}
		</p>
		<p
			bind:this={fill}
			class="word fill absolute inset-0 m-0 font-display text-[clamp(3rem,13vw,12rem)] leading-none tracking-[-0.06em] whitespace-nowrap text-accent"
		>
			{site.name}
		</p>
	</div>
	<span bind:this={count} class="absolute right-4 bottom-6 font-mono text-xs text-[#a6a39a] sm:right-8 sm:bottom-8"
		>000</span
	>
</div>

<!-- Between pages. -->
<div bind:this={panel} class="curtain fixed inset-0 z-[90] grid place-items-center bg-ink text-bg" aria-hidden="true">
	<span class="overflow-hidden pb-[0.1em]">
		<span
			bind:this={label}
			class="block font-display text-[clamp(2.5rem,8vw,7rem)] leading-none tracking-[-0.05em]"
		></span>
	</span>
</div>

<style>
	.fill {
		clip-path: inset(0 100% 0 0);
	}

	.curtain {
		visibility: hidden;
	}

	/* No script: never hide the page behind the loader. */
	:global(html:not(.is-loading)) .loader {
		display: none;
	}
</style>
