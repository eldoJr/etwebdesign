<script lang="ts">
import { onMount } from "svelte";
import { setupTeam } from "#lib/fx/team.ts";

// Placeholder roles and photos until the real ones are ready.
const members = [
	{ name: "Eldo", role: "Design & Brand", photo: "/team/eldo.svg" },
	{ name: "Taibo", role: "Code & Systems", photo: "/team/taibo.svg" },
];

let pin: HTMLElement;
let design: HTMLElement;
let times: HTMLElement;
let code: HTMLElement;
let body: HTMLElement;
let ribbon: SVGPathElement;

onMount(() => setupTeam({ pin, design, times, code, body, ribbon }));
</script>

<section id="team" aria-labelledby="team-title" class="relative pb-30">
	<div
		bind:this={pin}
		class="words flex h-svh items-center justify-center overflow-hidden whitespace-nowrap max-md:h-[80svh] max-md:flex-col"
		aria-hidden="true"
	>
		<p bind:this={design} class="m-0 font-display text-brand">Design</p>
		<p bind:this={times} class="times m-0 px-[0.1em]">×</p>
		<p bind:this={code} class="code m-0 font-mono text-accent">Code</p>
	</div>

	<div
		bind:this={body}
		class="relative grid gap-x-8 gap-y-8 px-4 sm:px-8 md:grid-cols-2 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
	>
		<svg
			class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible"
			viewBox="0 0 1440 900"
			preserveAspectRatio="none"
			fill="none"
			aria-hidden="true"
		>
			<path bind:this={ribbon} d="M1560 150C1250 80 1080 330 820 480S330 610 -120 790" />
		</svg>

		<h2
			id="team-title"
			class="m-0 text-[clamp(2.5rem,5.4vw,5.75rem)] leading-[0.92] font-bold tracking-[-0.045em] text-balance"
		>
			Two minds.<br />One signature.
		</h2>
		<p class="m-0 max-w-[44ch] text-[clamp(1.0625rem,1.5vw,1.375rem)] leading-snug text-pretty text-ink">
			One of us thinks in pixels, the other in functions, and most days we swap. You talk
			directly to the people who build your site. No agency in between.
		</p>

		<ul
			data-header-theme="dark"
			class="m-0 mt-12 grid list-none gap-8 p-0 md:col-span-2 md:grid-cols-2"
		>
			{#each members as member (member.name)}
				<li
					class="member relative isolate grid aspect-[4/5] content-end overflow-hidden rounded-2xl bg-[#1a1a1a] p-5 text-white"
				>
					<div class="photo absolute inset-0 -z-10">
						<img
							src={member.photo}
							alt="Placeholder portrait of {member.name}"
							width="800"
							height="1000"
							loading="lazy"
							decoding="async"
							class="size-full object-cover object-[50%_30%]"
						/>
					</div>
					<div class="flex items-end justify-between gap-4">
						<p class="m-0 text-[clamp(1.75rem,3vw,3rem)] font-bold tracking-[-0.03em]">
							{member.name}
						</p>
						<p class="m-0 font-mono text-xs text-white/80">{member.role}</p>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.words {
		font-size: clamp(2.125rem, 12vw, 16.25rem);
		line-height: 1;
		letter-spacing: -0.06em;
	}

	.times {
		font-family: var(--font-body);
		font-weight: 200;
	}

	.code {
		font-weight: 700;
		letter-spacing: -0.08em;
	}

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

	.photo img {
		filter: grayscale(1) contrast(1.05);
		transition: scale 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	/* Darken the bottom so the name stays readable on any photo. */
	.photo::before {
		content: '';
		position: absolute;
		inset: 55% 0 0;
		z-index: 1;
		background: linear-gradient(transparent, rgb(0 0 0 / 0.55));
	}

	.member:hover .photo img {
		scale: 1.04;
	}

	@media (prefers-reduced-motion: reduce) {
		.photo img {
			transition: none;
		}
	}
</style>
