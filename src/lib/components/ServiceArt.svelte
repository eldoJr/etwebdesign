<script lang="ts">
import type { ServiceArtKind } from "#lib/site.ts";

/**
 * Card illustration: a white artboard with a wireframe for the pillar, one
 * accent element (which one depends on `variant`) and a collaborator
 * cursor that moves when the card is hovered.
 */
interface Props {
	kind: ServiceArtKind;
	variant: number;
}

let { kind, variant }: Props = $props();

const cursors = [
	{ x: 214, y: 128, dx: -26, dy: -18 },
	{ x: 96, y: 62, dx: 24, dy: 20 },
	{ x: 236, y: 58, dx: -30, dy: 26 },
	{ x: 70, y: 140, dx: 30, dy: -22 },
	{ x: 166, y: 96, dx: 28, dy: 16 },
];

const cursor = $derived(cursors[variant % cursors.length]);
const eldo = $derived(variant % 2 === 0);
/** Index of the element that gets the accent colour. */
const hot = $derived(variant % 5);
const fill = (i: number) =>
	i === hot ? "var(--color-accent)" : "var(--color-ink)";
const soft = (i: number) =>
	i === hot ? "var(--color-accent)" : "var(--color-line)";
</script>

<svg viewBox="0 0 320 200" class="size-full overflow-visible" aria-hidden="true">
	<g class="art-frame">
		<rect x="36" y="22" width="248" height="156" rx="10" fill="#fff" class="board" />

		{#if kind === 'website'}
			<circle cx="50" cy="35" r="3" fill="var(--color-line)" />
			<circle cx="60" cy="35" r="3" fill="var(--color-line)" />
			<circle cx="70" cy="35" r="3" fill="var(--color-line)" />
			<rect x="36" y="46" width="248" height="1" fill="var(--color-line)" />
			<rect x="50" y="58" width="34" height="6" rx="3" fill="var(--color-ink)" />
			<rect x="196" y="59" width="16" height="4" rx="2" fill="var(--color-line)" />
			<rect x="218" y="59" width="16" height="4" rx="2" fill="var(--color-line)" />
			<rect x="240" y="59" width="30" height="4" rx="2" fill={soft(4)} />
			<rect x="50" y="82" width="116" height="14" rx="3" fill={fill(0)} />
			<rect x="50" y="101" width="86" height="14" rx="3" fill="var(--color-ink)" />
			<rect x="50" y="124" width="104" height="5" rx="2.5" fill="var(--color-line)" />
			<rect x="50" y="134" width="80" height="5" rx="2.5" fill="var(--color-line)" />
			<rect x="50" y="150" width="46" height="14" rx="7" fill={fill(2)} />
			<rect x="182" y="80" width="88" height="84" rx="6" fill={soft(1)} />
			<circle cx="226" cy="122" r="14" fill="#fff" fill-opacity="0.7" />
		{:else if kind === 'brand'}
			<circle cx="100" cy="88" r="36" fill={fill(0)} />
			<path d="M100 52a36 36 0 0 1 36 36h-36z" fill={hot === 0 ? 'var(--color-ink)' : 'var(--color-accent)'} />
			<text x="168" y="104" font-family="Archivo Black, sans-serif" font-size="50" letter-spacing="-3" fill="var(--color-ink)"
				>Aa</text
			>
			<rect x="170" y="116" width="76" height="4" rx="2" fill="var(--color-line)" />
			{#each [0, 1, 2, 3] as i (i)}
				<rect
					x={56 + i * 36}
					y="142"
					width="28"
					height="22"
					rx="5"
					fill={i === 0 ? 'var(--color-ink)' : i === 1 ? 'var(--color-accent)' : i === 2 ? 'var(--color-muted)' : 'var(--color-bg)'}
					stroke={i + 1 === hot ? 'var(--color-accent)' : 'none'}
					stroke-width="2"
				/>
			{/each}
			<rect x="208" y="142" width="62" height="22" rx="11" fill={fill(4)} fill-opacity={hot === 4 ? 1 : 0.1} />
		{:else if kind === 'shop'}
			{#each [0, 1, 2] as i (i)}
				<rect x={50 + i * 76} y="40" width="66" height="70" rx="6" fill={soft(i)} fill-opacity={i === hot ? 0.85 : 1} />
				<rect x={50 + i * 76} y="118" width="46" height="5" rx="2.5" fill="var(--color-ink)" />
				<rect x={50 + i * 76} y="128" width="28" height="5" rx="2.5" fill="var(--color-muted)" />
			{/each}
			<rect x="50" y="148" width="90" height="18" rx="9" fill={fill(3)} />
			<rect x="196" y="148" width="74" height="18" rx="9" fill="none" stroke={hot === 4 ? 'var(--color-accent)' : 'var(--color-ink)'} stroke-width="1.5" />
			<circle cx="212" cy="157" r="4" fill={hot === 4 ? 'var(--color-accent)' : 'var(--color-ink)'} />
			<rect x="222" y="155" width="36" height="4" rx="2" fill="var(--color-ink)" />
		{:else if kind === 'app'}
			<rect x="36" y="22" width="58" height="156" rx="10" fill="var(--color-ink)" class="sidebar" />
			<rect x="86" y="22" width="8" height="156" fill="var(--color-ink)" />
			{#each [0, 1, 2, 3] as i (i)}
				<rect x="48" y={42 + i * 18} width={i === 1 ? 34 : 26} height="5" rx="2.5" fill={i === 1 ? 'var(--color-accent)' : '#fff'} fill-opacity={i === 1 ? 1 : 0.35} />
			{/each}
			<rect x="108" y="38" width="64" height="7" rx="3.5" fill="var(--color-ink)" />
			<rect x="236" y="36" width="34" height="11" rx="5.5" fill="var(--color-line)" />
			{#each [38, 58, 30, 70, 50] as h, i (i)}
				<rect x={110 + i * 18} y={124 - h} width="11" height={h} rx="2" fill={fill(i)} fill-opacity={i === hot ? 1 : 0.85} />
			{/each}
			<rect x="208" y="60" width="62" height="64" rx="6" fill="var(--color-bg)" />
			<circle cx="239" cy="86" r="14" fill="none" stroke="var(--color-line)" stroke-width="6" />
			<path d="M239 72a14 14 0 0 1 13.3 18.3" fill="none" stroke="var(--color-accent)" stroke-width="6" stroke-linecap="round" />
			<rect x="222" y="108" width="34" height="4" rx="2" fill="var(--color-muted)" />
			{#each [0, 1] as i (i)}
				<rect x="108" y={138 + i * 14} width="162" height="9" rx="3" fill="var(--color-bg)" />
			{/each}
		{:else}
			<path d="M52 150 L52 54" stroke="var(--color-line)" stroke-width="1" />
			<path d="M52 150 L270 150" stroke="var(--color-line)" stroke-width="1" />
			<path
				d="M60 140 C 90 132, 104 118, 128 116 S 168 98, 186 86 S 228 58, 262 50"
				fill="none"
				stroke="var(--color-ink)"
				stroke-width="3"
				stroke-linecap="round"
			/>
			<path
				d="M60 140 C 90 132, 104 118, 128 116 S 168 98, 186 86 S 228 58, 262 50 L 262 150 L 60 150 Z"
				fill="var(--color-ink)"
				fill-opacity="0.05"
			/>
			{#each [[128, 116], [186, 86], [262, 50]] as [x, y], i (i)}
				<circle cx={x} cy={y} r={i + 2 === hot || (hot < 2 && i === 2) ? 6 : 4} fill={i + 2 === hot || (hot < 2 && i === 2) ? 'var(--color-accent)' : '#fff'} stroke="var(--color-ink)" stroke-width="2" />
			{/each}
			<rect x="66" y="40" width="54" height="22" rx="11" fill={hot === 0 ? 'var(--color-accent)' : 'var(--color-ink)'} />
			<text x="93" y="55" text-anchor="middle" font-family="Space Mono, monospace" font-size="10" fill={hot === 0 ? 'var(--color-on-accent)' : '#fff'}>98 / 100</text>
			<rect x="66" y="68" width="40" height="4" rx="2" fill={soft(1)} />
		{/if}
	</g>

	<g class="art-cursor" style="--dx: {cursor.dx}px; --dy: {cursor.dy}px" transform="translate({cursor.x} {cursor.y})">
		<path
			d="M0 0 L0 17 L4.6 12.6 L8 20 L11 18.6 L7.7 11.4 L14 11.4 Z"
			fill={eldo ? 'var(--color-accent)' : 'var(--color-ink)'}
			stroke="#fff"
			stroke-width="1.5"
			stroke-linejoin="round"
		/>
		<rect x="12" y="18" width={eldo ? 34 : 40} height="16" rx="4" fill={eldo ? 'var(--color-accent)' : 'var(--color-ink)'} />
		<text
			x={eldo ? 29 : 32}
			y="29.5"
			text-anchor="middle"
			font-family="Space Mono, monospace"
			font-size="9"
			fill={eldo ? 'var(--color-on-accent)' : '#fff'}>{eldo ? 'Eldo' : 'Taibo'}</text
		>
	</g>
</svg>

<style>
	.board {
		filter: drop-shadow(0 12px 18px rgb(18 18 18 / 0.1)) drop-shadow(0 1px 1px rgb(18 18 18 / 0.06));
	}

	.art-frame,
	.art-cursor {
		transition: translate 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	:global(.service-card:hover) .art-frame,
	:global(.service-card:focus-within) .art-frame {
		translate: 0 -4px;
	}

	:global(.service-card:hover) .art-cursor,
	:global(.service-card:focus-within) .art-cursor {
		translate: var(--dx) var(--dy);
	}

	@media (prefers-reduced-motion: reduce) {
		.art-frame,
		.art-cursor {
			transition: none;
		}
	}
</style>
