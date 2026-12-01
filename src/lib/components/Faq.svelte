<script lang="ts">
import { faqs } from "#lib/site.ts";

interface Props {
	title?: string;
}

let { title = "Questions we hear before every project." }: Props = $props();
</script>

<section aria-labelledby="faq-title" class="grid gap-x-8 gap-y-10 border-t border-line px-4 py-30 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
	<div>
		<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">FAQ</p>
		<h2
			id="faq-title"
			class="m-0 text-[clamp(2.25rem,4.4vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance"
		>
			{title}
		</h2>
		<p class="m-0 mt-6 max-w-[36ch] text-muted">
			Didn’t find yours? Write to us and we’ll answer within a working day.
		</p>
	</div>

	<div class="accordion border-b border-line">
		{#each faqs as item (item.q)}
			<details class="border-t border-line">
				<summary
					class="flex cursor-pointer items-center gap-4 py-6 text-[clamp(1.125rem,1.6vw,1.5rem)] font-semibold tracking-[-0.02em]"
				>
					{item.q}
				</summary>
				<p class="m-0 max-w-[60ch] pb-7 pl-9 text-[1.0625rem] leading-relaxed text-pretty text-muted">
					{item.a}
				</p>
			</details>
		{/each}
	</div>
</section>

<style>
	summary {
		list-style: none;
		transition: color 0.2s;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	/* A plus that turns into a minus, right before the label. */
	summary::before {
		content: '';
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		background:
			linear-gradient(currentColor 0 0) center / 100% 2px no-repeat,
			linear-gradient(currentColor 0 0) center / 2px 100% no-repeat;
		color: var(--color-accent);
	}

	details[open] > summary::before {
		rotate: 90deg;
		background:
			linear-gradient(currentColor 0 0) center / 100% 2px no-repeat,
			linear-gradient(currentColor 0 0) center / 2px 0 no-repeat;
	}

	summary:hover {
		color: var(--color-accent);
	}

	details::details-content {
		interpolate-size: allow-keywords;
		overflow: clip;
		contain: layout;
	}

	details:not([open])::details-content {
		block-size: 0;
	}

	@media (prefers-reduced-motion: no-preference) {
		summary::before {
			transition:
				rotate 0.3s,
				background-size 0.3s;
		}

		details::details-content {
			transition:
				block-size 0.3s ease-in-out,
				content-visibility 0.3s ease-in-out;
			transition-behavior: allow-discrete;
		}
	}
</style>
