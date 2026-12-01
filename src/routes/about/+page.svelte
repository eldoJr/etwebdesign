<script lang="ts">
import { onMount } from "svelte";
import Outro from "#lib/components/Outro.svelte";
import { deck, desk, lift, readAlong, toolbox } from "#lib/fx/about.ts";
import { createPortraitField } from "#lib/fx/portrait-field.ts";
import { setupRibbon } from "#lib/fx/ribbon.ts";
import { projects, site, team, tools, values } from "#lib/site.ts";

/** Splits copy into words; words wrapped in *stars* are emphasised. */
const words = (text: string) =>
	text.split(" ").map((raw) => ({
		word: raw.replaceAll("*", ""),
		key: raw.startsWith("*"),
	}));

const manifesto = words(
	`We are ${team[0].name} and ${team[1].name}, a two-person studio in the Basel region. What we make should *stay *in *people’s *heads: brands, websites and apps with *character, thought through to the *last *detail.`,
);
const story = [
	words(
		"It started with two friends rebuilding each other’s side projects late at night. One cared about *every *pixel, the other about *every *millisecond. Sooner or later, local businesses started asking us to build theirs.",
	),
	words(
		"Today we design and build brands, websites, online shops and web apps for companies across the Basel region. We stay *small *on *purpose: no account managers, no hand-offs, just the *two *people *who *do *the *work.",
	),
];

let fieldCanvas: HTMLCanvasElement;
let manifestoBlock: HTMLElement;
let manifestoWords: HTMLElement[] = $state([]);
let liftPin: HTMLElement;
let liftLines: HTMLElement[] = $state([]);
let liftCard: HTMLElement;
let liftRibbon: SVGPathElement;
let storyBlock: HTMLElement;
let storyWords: HTMLElement[] = $state([]);
let deckRoot: HTMLElement;
let cards: HTMLElement[] = $state([]);
let deckControl: ReturnType<typeof deck> | null = null;
let currentValue = $state(0);
let valuesRibbon: SVGPathElement;
let valuesSection: HTMLElement;
let table: HTMLElement;
let prints: HTMLElement[] = $state([]);
let field: HTMLElement;
let pills: HTMLElement[] = $state([]);

onMount(() => {
	const theme = getComputedStyle(document.documentElement);
	const cleanups = [
		createPortraitField({
			canvas: fieldCanvas,
			sources: team.map((member) => member.photo),
			colors: {
				dim: theme.getPropertyValue("--color-accent").trim() || "#ff3d00",
				bright: theme.getPropertyValue("--color-bg").trim() || "#f5f4f0",
			},
		}),
		readAlong(manifestoBlock, manifestoWords.filter(Boolean)),
		lift(liftPin, liftLines.filter(Boolean), liftCard),
		setupRibbon(liftRibbon, { trigger: liftPin }),
		readAlong(storyBlock, storyWords.filter(Boolean)),
		setupRibbon(valuesRibbon, { trigger: valuesSection }),
		desk(table, prints.filter(Boolean)),
		toolbox(field, pills.filter(Boolean)),
	];
	deckControl = deck(deckRoot, cards.filter(Boolean), (index) => {
		currentValue = index;
	});
	return () => {
		deckControl?.destroy();
		for (const cleanup of cleanups) cleanup();
	};
});

const storyOffset = (paragraph: number) =>
	story.slice(0, paragraph).reduce((sum, p) => sum + p.length, 0);
</script>

<svelte:head>
	<title>About us | etwebdesign</title>
	<meta
		name="description"
		content="Meet {team[0].name} and {team[1].name}, the two people behind etwebdesign, a brand, web and digital product studio in the Basel region."
	/>
</svelte:head>

<!-- 1. Who: portraits as a character field -->
<section
	data-header-theme="dark"
	aria-labelledby="about-title"
	class="who relative -mt-[76px] h-svh min-h-[37.5rem] overflow-hidden bg-ink text-bg sm:-mt-[92px]"
>
	<canvas bind:this={fieldCanvas} aria-hidden="true" class="absolute inset-0 size-full"></canvas>
	<div
		class="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-[auto_1fr_auto] px-4 pt-24 pb-7 sm:px-8 max-md:grid-rows-[auto_auto_1fr_auto]"
	>
		<p class="col-span-2 m-0 font-mono text-xs text-[#a6a39a] uppercase">Who’s behind {site.name}</p>
		{#each team as member, i (member.name)}
			<p class="m-0 grid gap-1 self-center max-md:mt-5 max-md:self-start {i === 1 ? 'justify-self-end text-right' : ''}">
				<b class="text-[clamp(1.25rem,2vw,1.875rem)] tracking-[-0.02em]">{member.name}</b>
				<span class="font-mono text-xs text-[#a6a39a]">{member.role}</span>
			</p>
		{/each}
		<h1
			id="about-title"
			class="m-0 self-end font-display text-[clamp(3.5rem,9vw,10.625rem)] leading-[0.82] tracking-[-0.06em] max-md:col-span-2"
		>
			About us.
		</h1>
		<p class="m-0 place-self-end font-mono text-xs text-[#a6a39a] max-md:hidden" aria-hidden="true">
			Move your cursor through us
		</p>
	</div>
</section>

<!-- 2. Manifesto -->
<section aria-labelledby="manifesto-title" class="px-4 pt-40 pb-44 sm:px-8 max-md:py-24">
	<h2 id="manifesto-title" class="m-0 mb-10 font-mono text-xs font-normal text-muted uppercase">Who we are</h2>
	<p
		bind:this={manifestoBlock}
		class="m-0 ml-auto max-w-[20em] text-[clamp(2rem,4.2vw,4.75rem)] leading-[1.16] font-light tracking-[-0.03em]"
	>
		{#each manifesto as { word, key }, i (i)}<span bind:this={manifestoWords[i]} class="m-word" class:font-extrabold={key}
				>{word}</span
			>{' '}{/each}
	</p>
</section>

<!-- 3. Lift: we make ideas visible -->
<section aria-labelledby="lift-title" class="lift">
	<div
		bind:this={liftPin}
		class="relative grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-8 overflow-hidden px-4 pt-24 pb-10 sm:px-8 md:h-svh md:grid-cols-2 md:grid-rows-[auto_1fr]"
	>
		<svg
			class="ribbon pointer-events-none absolute inset-0 z-20 size-full overflow-visible"
			viewBox="0 0 1440 900"
			preserveAspectRatio="none"
			fill="none"
			aria-hidden="true"
		>
			<path bind:this={liftRibbon} d="M-120 760C260 820 420 620 640 640S1040 860 1560 700" />
		</svg>
		<h2
			id="lift-title"
			class="relative z-30 m-0 grid text-[clamp(3.5rem,9vw,10.625rem)] leading-[0.95] font-medium tracking-[-0.05em] md:col-span-2"
		>
			<span bind:this={liftLines[0]} class="block">We make ideas</span>
			<span bind:this={liftLines[1]} class="block pl-[0.6em] font-extrabold">visible.</span>
		</h2>
		<div
			bind:this={liftCard}
			class="relative z-10 grid min-h-72 grid-cols-2 overflow-hidden rounded-[18px] bg-ink max-md:aspect-[4/3]"
		>
			{#each team as member (member.name)}
				<img
					src={member.photo}
					alt="Placeholder portrait of {member.name}"
					width="800"
					height="1000"
					loading="lazy"
					class="size-full object-cover object-[50%_30%] grayscale"
				/>
			{/each}
		</div>
		<p class="relative z-30 m-0 max-w-[40ch] self-center text-[clamp(1.125rem,1.6vw,1.625rem)] leading-[1.4] text-pretty max-md:row-start-2">
			Strategy, design, code and motion in one place. From the first sketch to the last line of code,
			the two people you meet are the two people who build it.
		</p>
	</div>
</section>

<!-- 4. Story -->
<section
	aria-labelledby="story-title"
	class="grid gap-x-8 gap-y-6 border-b border-line px-4 py-36 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] max-md:py-24"
>
	<p class="m-0 font-mono text-xs text-muted uppercase">Our story</p>
	<div>
		<h2
			id="story-title"
			class="m-0 mb-8 text-[clamp(2.25rem,4.4vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.045em]"
		>
			How it started.
		</h2>
		<div bind:this={storyBlock} class="grid max-w-[60ch] gap-[1.1em]">
			{#each story as paragraph, p (p)}
				<p class="m-0 text-[clamp(1.25rem,2vw,1.875rem)] leading-[1.4] tracking-[-0.01em]">
					{#each paragraph as { word, key }, i (i)}<span
							bind:this={storyWords[storyOffset(p) + i]}
							class="s-word"
							class:is-key={key}>{word}</span
						>{' '}{/each}
				</p>
			{/each}
		</div>
	</div>
</section>

<!-- 5. Values deck -->
<section
	bind:this={valuesSection}
	aria-labelledby="values-title"
	class="relative grid min-h-svh items-center gap-[clamp(1.5rem,5vw,5rem)] overflow-hidden px-4 py-30 sm:px-8 min-[900px]:grid-cols-2 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
>
	<svg
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={valuesRibbon} d="M-120 300C300 260 420 760 760 820S1260 560 1560 600" />
	</svg>
	<div>
		<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">What we believe</p>
		<h2
			id="values-title"
			class="m-0 mb-6 font-display text-[clamp(3rem,7vw,8.125rem)] leading-[0.88] tracking-[-0.055em]"
		>
			Five sentences.<br />No mission statement.
		</h2>
		<p class="m-0 flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
			<span class="max-md:hidden">Drag a card away ·</span>
			<button type="button" onclick={() => deckControl?.next()} class="next-card rounded-full border border-ink px-3 py-1 text-ink">
				Next <span aria-hidden="true">→</span>
			</button>
			<span aria-live="polite" class="sr-only">Card {currentValue + 1} of {values.length}: {values[currentValue].title}</span>
		</p>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={deckRoot}
		tabindex="0"
		role="group"
		aria-roledescription="card deck"
		aria-label="Our values. Use the left and right arrow keys for the next card."
		class="deck relative h-[min(70svh,35rem)] touch-pan-y"
	>
		{#each values as value, i (value.title)}
			<article bind:this={cards[i]} class="card card--{value.tone}">
				<p class="m-0 font-mono text-xs opacity-70">
					{String(i + 1).padStart(2, '0')} / {String(values.length).padStart(2, '0')}
				</p>
				<h3 class="m-0 font-display text-[clamp(2.5rem,5.4vw,5.75rem)] leading-[0.9] tracking-[-0.05em]">
					{value.title}
				</h3>
				<p class="m-0 max-w-[34ch] text-[clamp(1rem,1.4vw,1.25rem)] leading-snug">{value.text}</p>
			</article>
		{/each}
	</div>
</section>

<!-- 6. Desk: behind the scenes -->
<section aria-labelledby="desk-title" class="desk bg-[#ebe9e2]">
	<div class="relative grid min-h-svh grid-rows-[auto_1fr] overflow-hidden px-4 pt-24 pb-10 sm:px-8">
		<div>
			<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">Behind the scenes</p>
			<h2
				id="desk-title"
				class="m-0 font-display text-[clamp(3rem,7vw,8.125rem)] leading-[0.88] tracking-[-0.055em]"
			>
				Every one<br />by hand.
			</h2>
		</div>
		<ul bind:this={table} class="relative m-0 mt-5 min-h-[30rem] list-none p-0">
			{#each projects as project, i (project.slug)}
				<li bind:this={prints[i]} class="print absolute top-0 left-0">
					<a href="/work/{project.slug}" draggable="false" class="block text-ink no-underline">
						<img src={project.image} alt="" width="1200" height="600" draggable="false" loading="lazy" />
						<span class="flex justify-between px-0.5 pt-2 pb-2 font-mono text-[11px] text-muted">
							<span class="text-ink">{project.title}</span><span>{project.year}</span>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<!-- 7. Toolbox -->
<section aria-labelledby="tools-title" class="px-4 pt-30 pb-20 sm:px-8">
	<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">Toolbox</p>
	<h2 id="tools-title" class="m-0 font-display text-[clamp(3rem,7vw,8.125rem)] leading-[0.88] tracking-[-0.055em]">
		What we build with.
	</h2>
	<ul
		bind:this={field}
		aria-label="Tools we use"
		class="field relative m-0 mt-10 h-[min(60svh,32.5rem)] list-none overflow-hidden p-0"
	>
		{#each tools as tool, i (tool.name)}
			<li bind:this={pills[i]} class="pill pill--{tool.style}">{tool.name}</li>
		{/each}
	</ul>
</section>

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

	.who canvas {
		cursor: crosshair;
	}

	/* Read-along words. */
	.m-word {
		color: color-mix(in oklab, var(--color-ink) 22%, transparent);
		transition: color 0.4s;
	}

	.m-word:global(.is-read) {
		color: var(--color-ink);
	}

	.s-word {
		color: var(--color-muted);
		transition:
			color 0.4s,
			font-weight 0.4s;
	}

	.s-word:global(.is-read) {
		color: var(--color-ink);
	}

	.s-word.is-key:global(.is-read) {
		color: var(--color-accent);
		font-weight: 600;
	}

	/* Values deck. */
	.deck:focus-visible {
		outline: 2px solid var(--color-ink);
		outline-offset: 8px;
		border-radius: 24px;
	}

	.card {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: clamp(1.5rem, 3vw, 2.75rem);
		border-radius: 24px;
		box-shadow: 0 30px 60px rgb(0 0 0 / 0.18);
		user-select: none;
	}

	.card:global(.is-top) {
		cursor: grab;
	}

	.card:global(.is-dragging) {
		cursor: grabbing;
	}

	.card--ink {
		background: var(--color-ink);
		color: var(--color-bg);
	}

	.card--accent {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.card--paper {
		background: var(--color-surface);
		color: var(--color-ink);
	}

	.next-card {
		transition:
			background-color 0.2s,
			color 0.2s;
	}

	.next-card:hover,
	.next-card:focus-visible {
		background: var(--color-ink);
		color: var(--color-bg);
	}

	/* Desk prints. */
	.print {
		width: clamp(12.5rem, 21vw, 21.25rem);
		padding: 8px 8px 0;
		border-radius: 6px;
		background: #fff;
		box-shadow: 0 18px 40px rgb(0 0 0 / 0.18);
		transition: box-shadow 0.3s;
	}

	@media (hover: hover) and (pointer: fine) {
		.print {
			cursor: grab;
			touch-action: none;
		}
	}

	.print:hover,
	.print:focus-within {
		box-shadow: 0 40px 80px rgb(0 0 0 / 0.3);
	}

	.print:global(.is-held) {
		cursor: grabbing;
	}

	.print img {
		display: block;
		width: 100%;
		aspect-ratio: 2 / 1;
		object-fit: cover;
		object-position: top;
		border-radius: 3px;
	}

	@media (width < 59rem) {
		.print {
			width: 36vw;
		}
	}

	@media (width < 48rem) {
		.print {
			width: 46vw;
		}
	}

	/* Toolbox pills. */
	.pill {
		position: absolute;
		top: 0;
		left: 0;
		padding: 0.25em 0.7em;
		border-radius: 999px;
		font-size: clamp(1.375rem, 2.8vw, 2.875rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		white-space: nowrap;
		user-select: none;
		will-change: transform;
	}

	@media (hover: hover) and (pointer: fine) {
		.field {
			touch-action: none;
		}

		.pill {
			cursor: grab;
		}

		.pill:global(.is-held) {
			cursor: grabbing;
		}
	}

	.pill--ink {
		background: var(--color-ink);
		color: var(--color-bg);
	}

	.pill--accent {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.pill--outline {
		border: 2px solid var(--color-ink);
	}

	.pill--plain {
		font-weight: 300;
	}

	/* Reduced motion: a plain wrapped list instead of physics. */
	.field:global(.is-static) {
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		gap: 0.75rem;
		height: auto;
	}

	.field:global(.is-static) .pill {
		position: static;
	}

	@media (prefers-reduced-motion: reduce) {
		.m-word,
		.s-word,
		.print,
		.next-card {
			transition: none;
		}
	}
</style>
