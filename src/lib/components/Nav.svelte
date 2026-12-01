<script lang="ts">
import { onMount } from "svelte";
import { createLiquidLens } from "#lib/fx/liquid-lens.ts";
import { page } from "$app/state";

const items = [
	{ label: "Home", href: "/" },
	{ label: "Work", href: "/work" },
	{ label: "About us", href: "/about" },
	{ label: "Pricing", href: "/pricing" },
	{ label: "Contact", href: "/contact" },
];

let menu: HTMLUListElement;
let container: HTMLElement;
let rail: HTMLElement;
let lensEl: HTMLElement;
let refract: HTMLElement;
let mapImage: SVGFEImageElement;
let mapRed: SVGFEDisplacementMapElement;
let mapGreen: SVGFEDisplacementMapElement;
let mapBlue: SVGFEDisplacementMapElement;
let links: HTMLAnchorElement[] = $state([]);
let lens: ReturnType<typeof createLiquidLens> | null = null;
let hasLens = $state(false);

function isCurrent(href: string) {
	return href === "/"
		? page.url.pathname === "/"
		: page.url.pathname.startsWith(href);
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
	lens = createLiquidLens({
		rail,
		container,
		lens: lensEl,
		refract,
		links,
		activeIndex: () => items.findIndex((item) => isCurrent(item.href)),
		filter: { image: mapImage, red: mapRed, green: mapGreen, blue: mapBlue },
	});
	hasLens = true;
	return () => lens?.destroy();
});

$effect(() => {
	// Move the lens when the current page changes.
	void page.url.pathname;
	lens?.update();
});
</script>

<nav bind:this={container} aria-label="Primary" class="relative">
	<button
		type="button"
		popovertarget="site-menu"
		class="glass inline-flex min-h-10 items-center rounded-full px-4 font-mono text-xs transition-[scale] duration-150 active:scale-95 md:hidden"
	>
		Menu
	</button>

	<div bind:this={rail} class="rail relative md:glass md:rounded-full md:p-[5px]" class:has-lens={hasLens}>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
		<ul
			id="site-menu"
			popover="auto"
			bind:this={menu}
			onclick={closeOnNavigate}
			class="glass fixed inset-auto top-[4.75rem] right-4 m-0 hidden flex-col gap-1 overflow-visible rounded-2xl p-1.5 text-ink open:flex md:static md:flex md:flex-row md:gap-1 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-filter-none"
		>
			{#each items as item, i (item.href)}
				<li>
					<a
						bind:this={links[i]}
						href={item.href}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
						class="link relative inline-flex min-h-[30px] items-center rounded-full px-3.5 font-mono text-xs"
					>
						<span class="label">{item.label}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>

	<span bind:this={lensEl} aria-hidden="true" class="lens hidden md:block">
		<span bind:this={refract} class="lens-refract"></span>
	</span>

	<!-- Refraction filter driven by the lens (Chromium only, ignored elsewhere). -->
	<svg aria-hidden="true" width="0" height="0" class="absolute -left-[9999px]">
		<filter
			id="nav-lens-filter"
			x="0%"
			y="0%"
			width="100%"
			height="100%"
			color-interpolation-filters="sRGB"
		>
			<feImage
				bind:this={mapImage}
				x="0"
				y="0"
				width="0"
				height="0"
				preserveAspectRatio="none"
				result="map"
			/>
			<feDisplacementMap
				bind:this={mapRed}
				in="SourceGraphic"
				in2="map"
				xChannelSelector="R"
				yChannelSelector="G"
				scale="0"
				result="shiftR"
			/>
			<feColorMatrix
				in="shiftR"
				type="matrix"
				values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
				result="red"
			/>
			<feDisplacementMap
				bind:this={mapGreen}
				in="SourceGraphic"
				in2="map"
				xChannelSelector="R"
				yChannelSelector="G"
				scale="0"
				result="shiftG"
			/>
			<feColorMatrix
				in="shiftG"
				type="matrix"
				values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
				result="green"
			/>
			<feDisplacementMap
				bind:this={mapBlue}
				in="SourceGraphic"
				in2="map"
				xChannelSelector="R"
				yChannelSelector="G"
				scale="0"
				result="shiftB"
			/>
			<feColorMatrix
				in="shiftB"
				type="matrix"
				values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
				result="blue"
			/>
			<feComposite in="red" in2="green" operator="arithmetic" k2="1" k3="1" result="rg" />
			<feComposite in="rg" in2="blue" operator="arithmetic" k2="1" k3="1" result="rgb" />
			<feColorMatrix in="rgb" type="saturate" values="1.4" />
		</filter>
	</svg>
</nav>

<style>
	.link {
		color: var(--nav-muted, var(--color-muted));
		transition: color 0.2s;
	}

	.link:hover,
	.link:focus-visible {
		color: var(--nav-strong, var(--color-ink));
	}

	/* Brand and ink are the same colour, so the current page is marked by
	   weight (Space Mono keeps its width when bold) and by the lens. */
	.link[aria-current='page'] {
		color: var(--nav-strong, var(--color-brand));
		font-weight: 700;
	}

	/* Mobile menu and the no-script fallback mark the current page with a fill. */
	@media (width < 48rem) {
		.link[aria-current='page'] {
			background: var(--nav-active-bg, var(--color-brand));
			color: var(--nav-active-text, var(--color-on-brand));
		}
	}

	@media (width >= 48rem) {
		.rail:not(.has-lens) .link[aria-current='page'] {
			background: rgb(255 255 255 / 0.75);
		}
	}

	/* The label leans toward the pointer (set by the lens script). */
	.label {
		display: inline-block;
		translate: var(--magnet-x, 0) var(--magnet-y, 0);
		transition: translate 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.lens {
		position: absolute;
		top: 50%;
		left: 0;
		z-index: 2;
		opacity: 0;
		border-radius: 999px;
		pointer-events: none;
		will-change: transform;
		transition: opacity 0.3s;
		background: rgb(255 255 255 / 0.12);
		box-shadow:
			0 1px 2px rgb(18 18 18 / 0.08),
			0 6px 14px -6px rgb(18 18 18 / 0.22),
			0 14px 28px -14px rgb(255 61 0 / 0.28);
	}

	.lens-refract {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		overflow: hidden;
		-webkit-backdrop-filter: saturate(1.5) brightness(1.04);
		backdrop-filter: saturate(1.5) brightness(1.04);
	}

	.lens-refract:global(.has-map) {
		backdrop-filter: url(#nav-lens-filter);
	}

	/* Specular light: a bright top edge, a soft sheen and lit inner rims. */
	.lens::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background:
			linear-gradient(
				178deg,
				rgb(255 255 255 / 0.5) 0%,
				rgb(255 255 255 / 0.08) 38%,
				rgb(255 255 255 / 0) 60%,
				rgb(255 255 255 / 0.2) 94%
			),
			radial-gradient(110% 150% at 24% -20%, rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 48%);
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 0.5),
			inset 0 1.5px 2px rgb(255 255 255 / 0.9),
			inset 0 -1.5px 2.5px rgb(255 255 255 / 0.55),
			inset 2px 0 3px -1.5px rgb(255 255 255 / 0.6),
			inset -2px 0 3px -1.5px rgb(255 255 255 / 0.6);
	}

	/* Iridescent rim, masked to a thin ring. */
	.lens::after {
		content: '';
		position: absolute;
		inset: -0.5px;
		padding: 1.5px;
		border-radius: inherit;
		background: conic-gradient(
			from 220deg,
			rgb(255 255 255 / 0) 0deg,
			rgb(255 61 0 / 0.55) 40deg,
			rgb(255 200 90 / 0.45) 70deg,
			rgb(120 220 160 / 0.4) 100deg,
			rgb(90 130 255 / 0.45) 135deg,
			rgb(170 110 255 / 0.4) 165deg,
			rgb(255 255 255 / 0) 205deg,
			rgb(90 130 255 / 0.25) 285deg,
			rgb(255 120 190 / 0.25) 320deg,
			rgb(255 255 255 / 0) 360deg
		);
		mask:
			linear-gradient(#000 0 0) content-box exclude,
			linear-gradient(#000 0 0);
		filter: blur(0.6px) saturate(1.4);
		opacity: 0.55;
	}

	@media (prefers-reduced-motion: reduce) {
		.label,
		.lens {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.lens {
			display: none;
		}

		.link[aria-current='page'] {
			outline: 2px solid CanvasText;
		}
	}
</style>
