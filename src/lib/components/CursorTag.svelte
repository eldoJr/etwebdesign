<script lang="ts">
interface Props {
	name: string;
	tone?: "accent" | "brand";
	class?: string;
	/** Root element, moved around by the hero choreography. */
	el?: HTMLElement;
	/** Speech bubble text element. */
	say?: HTMLElement;
	/** Name tag element. */
	tag?: HTMLElement;
}

let {
	name,
	tone = "accent",
	class: className = "",
	el = $bindable(),
	say = $bindable(),
	tag = $bindable(),
}: Props = $props();

const tones = {
	// Text on the accent uses on-accent: white would fail contrast.
	accent: { icon: "text-accent", fill: "bg-accent text-on-accent" },
	brand: { icon: "text-brand", fill: "bg-brand text-on-brand" },
};
</script>

<span
	bind:this={el}
	aria-hidden="true"
	data-hero-hide
	class="ghost pointer-events-none absolute z-20 block h-10 w-20 select-none will-change-transform {className}"
>
	<svg
		class="absolute top-0 left-0 size-4 overflow-visible {tones[tone].icon}"
		viewBox="0 0 24 24"
		fill="currentColor"
		stroke="#fff"
		stroke-width="3.5"
		paint-order="stroke"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path
			d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"
		/>
	</svg>
	<span
		bind:this={tag}
		class="absolute top-3.5 left-3.5 rounded-sm px-2 py-[3px] font-mono text-[11px] whitespace-nowrap {tones[tone].fill}"
	>
		{name}
	</span>
	<span
		bind:this={say}
		class="say absolute top-10 left-3.5 w-max max-w-[min(15rem,70vw)] px-3 py-2 text-[13px] leading-snug font-semibold {tones[tone].fill}"
	></span>
</span>

<style>
	.say {
		border-radius: 4px 14px 14px 14px;
		opacity: 0;
		scale: 0.85;
		transform-origin: top left;
		transition:
			opacity 0.25s,
			scale 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	:global(.is-saying) > .say {
		opacity: 1;
		scale: 1;
	}

	:global(.is-left) > .say {
		left: auto;
		right: calc(100% - 1rem);
		border-radius: 14px 4px 14px 14px;
		transform-origin: top right;
	}

	:global(.is-up) > .say {
		top: auto;
		bottom: calc(100% - 0.25rem);
		border-radius: 14px 14px 14px 4px;
		transform-origin: bottom left;
	}

	:global(.is-up.is-left) > .say {
		border-radius: 14px 14px 4px 14px;
		transform-origin: bottom right;
	}

	@media (prefers-reduced-motion: reduce) {
		.say {
			transition: none;
		}
	}
</style>
