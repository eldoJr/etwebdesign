<script lang="ts">
import { onMount } from "svelte";
import { navigation as items } from "#lib/site.ts";
import { page } from "$app/state";

let menu: HTMLUListElement;
let rail: HTMLElement;
let blob: HTMLElement;
let links: HTMLAnchorElement[] = $state([]);
/** Link the blob sits behind: hovered or focused, else the current page. */
let lit: HTMLAnchorElement | null = $state(null);
let ready = $state(false);

function isCurrent(href: string) {
	return href === "/"
		? page.url.pathname === "/"
		: page.url.pathname.startsWith(href);
}

const current = () =>
	links[items.findIndex((item) => isCurrent(item.href))] ?? null;

// Move the blob behind a link. When it appears from nothing it snaps into
// place instead of sliding in from the left edge.
function light(link: HTMLAnchorElement | null) {
	const appearing = !!link && !blob.classList.contains("is-on");
	blob.classList.toggle("is-snap", appearing);
	blob.classList.toggle("is-on", !!link);
	lit = link;
	if (!link) return;
	blob.style.setProperty("--x", `${link.offsetLeft}px`);
	blob.style.setProperty("--w", `${link.offsetWidth}px`);
	if (appearing) {
		void blob.offsetWidth;
		blob.classList.remove("is-snap");
	}
}

function closeOnNavigate(event: MouseEvent) {
	if (
		(event.target as HTMLElement).closest("a") &&
		menu.matches(":popover-open")
	) {
		menu.hidePopover();
	}
}

onMount(() => {
	const wide = matchMedia("(min-width: 48rem)");
	const reset = () => light(wide.matches ? current() : null);
	reset();
	ready = true;
	document.fonts?.ready.then(reset);
	const resize = new ResizeObserver(reset);
	resize.observe(rail);
	wide.addEventListener("change", reset);
	return () => {
		resize.disconnect();
		wide.removeEventListener("change", reset);
	};
});

$effect(() => {
	// Follow the current page after navigation.
	void page.url.pathname;
	if (ready && matchMedia("(min-width: 48rem)").matches) light(current());
});
</script>

<nav aria-label="Primary" class="relative">
	<button
		type="button"
		popovertarget="site-menu"
		class="bar-pill inline-flex min-h-10 items-center rounded-full px-4 font-mono text-xs transition-[scale] duration-150 active:scale-95 md:hidden"
	>
		Menu
	</button>

	<!-- The leave handlers only move the decorative blob back; links keep their own semantics. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={rail}
		class="rail relative md:bar-pill md:rounded-full md:p-1"
		class:has-blob={ready}
		onpointerleave={() => light(current())}
		onfocusout={(event) => {
			if (!rail.contains(event.relatedTarget as Node)) light(current());
		}}
	>
		<i bind:this={blob} class="blob max-md:hidden" aria-hidden="true"></i>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
		<ul
			id="site-menu"
			popover="auto"
			bind:this={menu}
			onclick={closeOnNavigate}
			class="bar-pill fixed inset-auto top-[4.75rem] right-4 m-0 hidden flex-col gap-1 overflow-visible rounded-2xl p-1.5 open:flex md:static md:flex md:flex-row md:gap-0 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none"
		>
			{#each items as item, i (item.href)}
				<li>
					<a
						bind:this={links[i]}
						href={item.href}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
						class="link relative z-10 inline-flex min-h-[30px] items-center rounded-full px-3.5 font-mono text-xs no-underline"
						class:is-lit={lit === links[i]}
						onpointerenter={(event) => {
							if (event.pointerType !== 'touch') light(links[i]);
						}}
						onfocus={() => light(links[i])}
					>
						{item.label}
					</a>
				</li>
			{/each}
		</ul>
	</div>
</nav>

<style>
	.link {
		color: inherit;
		transition: color 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	/* Text on the blob. */
	.link.is-lit {
		color: var(--bar-blob-text, var(--color-on-brand));
	}

	.link[aria-current='page'] {
		font-weight: 700;
	}

	/* Sliding fill behind the lit link. */
	.blob {
		position: absolute;
		top: 4px;
		bottom: 4px;
		left: 0;
		width: var(--w, 0);
		translate: var(--x, 0) 0;
		border-radius: 999px;
		background: var(--bar-blob, var(--color-brand));
		opacity: 0;
		transition:
			translate 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
			width 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
			opacity 0.3s;
	}

	.blob:global(.is-on) {
		opacity: 1;
	}

	.blob:global(.is-snap) {
		transition: opacity 0.2s;
	}

	/* Phones (popover menu) and the no-script fallback mark the current page
	   with a fill. */
	@media (width < 48rem) {
		.link[aria-current='page'] {
			background: var(--bar-blob, var(--color-brand));
			color: var(--bar-blob-text, var(--color-on-brand));
		}
	}

	@media (width >= 48rem) {
		.rail:not(.has-blob) .link[aria-current='page'] {
			background: var(--bar-blob, var(--color-brand));
			color: var(--bar-blob-text, var(--color-on-brand));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.link,
		.blob {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.blob {
			display: none;
		}

		.link[aria-current='page'],
		.link.is-lit {
			outline: 2px solid CanvasText;
		}
	}
</style>
