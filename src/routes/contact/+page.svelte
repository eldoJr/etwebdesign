<script lang="ts">
import gsap from "gsap";
import { onMount, tick } from "svelte";
import { setupRibbon } from "#lib/fx/ribbon.ts";
import { budgets, projectTypes, site } from "#lib/site.ts";

const socials = site.socials.filter((social) => social.url);

type Status = "idle" | "sending" | "sent" | "mail" | "error";
let status: Status = $state("idle");
let errors: Record<string, string> = $state({});

let form: HTMLFormElement | undefined = $state();
let head: HTMLElement;
let words: HTMLElement[] = $state([]);
let reach: HTMLElement;
let ribbon: SVGPathElement;
let statusBox: HTMLElement | undefined = $state();

const messages: Record<string, string> = {
	name: "Please tell us your name.",
	email: "Please enter an email address like name@example.ch.",
};

/** Checks one field and records its error; returns whether it is valid. */
function check(input: HTMLInputElement) {
	const valid = input.checkValidity();
	if (valid) delete errors[input.name];
	else errors[input.name] = messages[input.name] ?? "Please check this field.";
	return valid;
}

// Validate when leaving an edited field, clear once fixed while typing.
const onBlur = (event: FocusEvent) => {
	const input = event.currentTarget as HTMLInputElement;
	if (input.value) check(input);
};
const onInput = (event: Event) => {
	const input = event.currentTarget as HTMLInputElement;
	if (errors[input.name] && input.checkValidity()) delete errors[input.name];
};

function mailto(data: FormData) {
	const get = (key: string) => String(data.get(key) ?? "").trim();
	const lines = [
		`Name: ${get("name")}`,
		get("company") && `Company: ${get("company")}`,
		get("type") && `Project: ${get("type")}`,
		get("budget") && `Budget: ${get("budget")}`,
		get("when") && `Ideally done by: ${get("when")}`,
		`Email: ${get("email")}`,
		get("message") && `\n${get("message")}`,
	].filter(Boolean);
	const subject = `Project enquiry from ${get("name")}${get("company") ? `, ${get("company")}` : ""}`;
	return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

async function submit(event: SubmitEvent) {
	event.preventDefault();
	if (status === "sending" || !form) return;

	const required = [
		...form.querySelectorAll<HTMLInputElement>("input[required]"),
	];
	const invalid = required.filter((input) => !check(input));
	if (invalid.length) {
		invalid[0].focus();
		return;
	}

	const data = new FormData(form);
	// Bots fill the hidden field; quietly pretend it worked.
	if (data.get("website")) {
		status = "sent";
		return;
	}

	if (!site.formEndpoint) {
		window.location.href = mailto(data);
		status = "mail";
		await tick();
		statusBox?.focus();
		return;
	}

	status = "sending";
	try {
		const response = await fetch(site.formEndpoint, {
			method: "POST",
			body: data,
			headers: { Accept: "application/json" },
		});
		if (!response.ok) throw new Error(String(response.status));
		status = "sent";
		form.reset();
	} catch {
		status = "error";
	}
	await tick();
	statusBox?.focus();
}

onMount(() => {
	const cleanups = [setupRibbon(ribbon, { trigger: head })];
	if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
		const intro = gsap
			.timeline()
			.from(words.filter(Boolean), {
				yPercent: 110,
				duration: 1.1,
				ease: "expo.out",
				stagger: 0.08,
			})
			.from(
				[...reach.children],
				{ y: 24, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 },
				0.4,
			)
			.from(
				form ?? [],
				{ y: 30, opacity: 0, duration: 0.9, ease: "power3.out" },
				0.6,
			);
		cleanups.push(() => intro.kill());
	}
	return () => {
		for (const cleanup of cleanups) cleanup();
	};
});
</script>

<svelte:head>
	<title>Contact | etwebdesign</title>
	<meta
		name="description"
		content="Start a project with etwebdesign. Tell us about your brand, website, shop or web app and we’ll reply within one working day."
	/>
</svelte:head>

<section
	bind:this={head}
	aria-labelledby="contact-title"
	class="relative overflow-hidden px-4 pt-30 pb-16 sm:px-8 [&>:not(svg)]:relative [&>:not(svg)]:z-10"
>
	<svg
		class="ribbon pointer-events-none absolute inset-0 size-full overflow-visible max-md:hidden"
		viewBox="0 0 1440 900"
		preserveAspectRatio="none"
		fill="none"
		aria-hidden="true"
	>
		<path bind:this={ribbon} d="M1560 40C1300 30 1170 130 1210 240S1470 330 1560 350" />
	</svg>

	<p class="m-0 mb-4 font-mono text-xs text-muted uppercase">Contact</p>
	<h1
		id="contact-title"
		class="m-0 mb-14 font-display text-[clamp(4.5rem,13vw,15rem)] leading-[0.86] tracking-[-0.06em]"
	>
		<span class="inline-block overflow-hidden pb-[0.08em] align-top"
			><span bind:this={words[0]} class="inline-block">Say</span></span
		>
		<span class="inline-block overflow-hidden pb-[0.08em] align-top"
			><span bind:this={words[1]} class="inline-block text-accent">hello.</span></span
		>
	</h1>

	<dl
		bind:this={reach}
		class="m-0 grid gap-x-10 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:flex lg:justify-between"
	>
		<div>
			<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Email</dt>
			<dd class="m-0"><a href="mailto:{site.email}" class="reach-link">{site.email}</a></dd>
		</div>
		{#if site.phone}
			<div>
				<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Phone</dt>
				<dd class="m-0">
					<a href="tel:{site.phone.replaceAll(' ', '')}" class="reach-link">{site.phone}</a>
				</dd>
			</div>
		{/if}
		{#if socials.length}
			<div>
				<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Social</dt>
				<dd class="m-0 flex flex-wrap gap-x-4 gap-y-1">
					{#each socials as social (social.name)}
						<a href={social.url} target="_blank" rel="noopener" class="reach-link">{social.name}</a>
					{/each}
				</dd>
			</div>
		{/if}
		<div>
			<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Response time</dt>
			<dd class="reach-text m-0">Within one working day</dd>
		</div>
		<div>
			<dt class="mb-1.5 font-mono text-xs text-muted uppercase">Studio</dt>
			<dd class="reach-text m-0">{site.place}</dd>
		</div>
	</dl>
</section>

<section aria-labelledby="form-title" class="px-4 pb-30 sm:px-8">
	<h2 id="form-title" class="sr-only">Project enquiry</h2>

	{#if status === 'sent' || status === 'mail'}
		<div
			bind:this={statusBox}
			tabindex="-1"
			role="status"
			class="rounded-3xl bg-ink px-[clamp(1.5rem,4vw,4rem)] py-20 text-bg outline-none"
		>
			<p class="m-0 mb-4 font-mono text-xs text-[#a6a39a] uppercase">
				{status === 'sent' ? 'Message sent' : 'Almost there'}
			</p>
			<p class="m-0 max-w-[22ch] text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.045em]">
				{status === 'sent' ? 'Thanks. We’ll get back to you within one working day.' : 'Your email app should open with everything filled in.'}
			</p>
			{#if status === 'mail'}
				<p class="m-0 mt-6 max-w-[48ch] text-white/75">
					Just press send there. If nothing opened, write to us directly at
					<a href="mailto:{site.email}" class="text-accent">{site.email}</a>.
				</p>
			{/if}
			<button type="button" onclick={() => (status = 'idle')} class="again mt-10 rounded-full border border-white/30 px-5 py-3 font-mono text-xs">
				Write another message
			</button>
		</div>
	{:else}
		<form bind:this={form} method="POST" action={site.formEndpoint || undefined} novalidate onsubmit={submit}>
			<!-- The enquiry reads as one sentence; every blank keeps a real, visually hidden label. -->
			<div class="sentence text-[clamp(1.75rem,4.2vw,4.25rem)] leading-[1.55] font-medium tracking-[-0.035em]">
				Hi, I’m
				<label for="name" class="sr-only">Your name (required)</label><input
					id="name"
					name="name"
					required
					autocomplete="name"
					enterkeyhint="next"
					placeholder="your name"
					aria-invalid={errors.name ? 'true' : undefined}
					aria-describedby={errors.name ? 'name-error' : undefined}
					onblur={onBlur}
					oninput={onInput}
					class="blank w-[7.5em]"
				/>
				from
				<label for="company" class="sr-only">Your company (optional)</label><input
					id="company"
					name="company"
					autocomplete="organization"
					enterkeyhint="next"
					placeholder="your company"
					class="blank w-[8.5em]"
				/>. I need

				<fieldset class="inline">
					<legend class="sr-only">What do you need?</legend>
					{#each projectTypes as type (type)}
						<label class="chip"><input type="radio" name="type" value={type} class="sr-only" /><span>{type}</span></label>
					{/each}
				</fieldset>, my budget is

				<fieldset class="inline">
					<legend class="sr-only">Budget</legend>
					{#each budgets as budget (budget)}
						<label class="chip"><input type="radio" name="budget" value={budget} class="sr-only" /><span>{budget}</span></label>
					{/each}
				</fieldset>
				and ideally it’s done by
				<label for="when" class="sr-only">Ideal launch date (optional)</label><input
					id="when"
					name="when"
					enterkeyhint="next"
					placeholder="when?"
					class="blank w-[5em]"
				/>. You can reach me at
				<label for="email" class="sr-only">Your email (required)</label><input
					id="email"
					name="email"
					type="email"
					required
					autocomplete="email"
					autocapitalize="none"
					autocorrect="off"
					spellcheck="false"
					enterkeyhint="next"
					placeholder="you@company.ch"
					aria-invalid={errors.email ? 'true' : undefined}
					aria-describedby={errors.email ? 'email-error' : undefined}
					onblur={onBlur}
					oninput={onInput}
					class="blank w-[9.5em]"
				/>.
			</div>

			<div aria-live="polite" class="mt-4 min-h-6 font-mono text-xs text-accent">
				{#if errors.name}<p id="name-error" class="m-0">⚠ {errors.name}</p>{/if}
				{#if errors.email}<p id="email-error" class="m-0">⚠ {errors.email}</p>{/if}
			</div>

			<div class="mt-12 max-w-4xl">
				<label for="message" class="mb-3 block font-mono text-xs text-muted uppercase">Anything else? (optional)</label>
				<textarea
					id="message"
					name="message"
					rows="4"
					placeholder="Tell us about your project, your idea, or the problem you want solved…"
					class="message w-full resize-y border-b border-line bg-transparent pb-4 text-[clamp(1.125rem,1.6vw,1.5rem)] leading-snug outline-none placeholder:text-muted"
				></textarea>
			</div>

			<!-- Honeypot: hidden from people and assistive tech, tempting for bots. -->
			<div class="absolute -left-[9999px]" aria-hidden="true">
				<label for="website">Leave this empty</label>
				<input id="website" name="website" tabindex="-1" autocomplete="off" />
			</div>

			<div class="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
				<button
					type="submit"
					disabled={status === 'sending'}
					class="send inline-flex min-h-16 items-center gap-4 rounded-full bg-ink px-10 text-[clamp(1.25rem,2vw,1.875rem)] font-semibold text-bg"
				>
					{status === 'sending' ? 'Sending…' : 'Send enquiry'} <span aria-hidden="true" class="arrow">→</span>
				</button>
				<p class="m-0 max-w-[48ch] text-sm text-muted">
					We only use your details to reply. More in our
					<a href="/privacy" class="text-ink underline decoration-line underline-offset-4">privacy policy</a>.
				</p>
			</div>

			{#if status === 'error'}
				<p bind:this={statusBox} tabindex="-1" role="alert" class="m-0 mt-8 rounded-2xl border border-accent px-6 py-5 outline-none">
					Sorry, that didn’t go through. Please try again, or write to
					<a href="mailto:{site.email}" class="text-accent">{site.email}</a>.
				</p>
			{/if}
		</form>
	{/if}
</section>

<style>
	.ribbon path {
		stroke: var(--color-accent);
		stroke-width: 46;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		opacity: 0.92;
	}

	.reach-link,
	.reach-text {
		font-size: clamp(1.0625rem, 1.4vw, 1.375rem);
		font-weight: 600;
	}

	.reach-link {
		color: var(--color-ink);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 5px;
		transition:
			color 0.2s,
			text-decoration-color 0.2s;
	}

	.reach-link:hover,
	.reach-link:focus-visible {
		color: var(--color-accent);
	}

	/* Blanks in the sentence. */
	.blank {
		max-width: 100%;
		margin: 0 0 0 0.12em;
		padding: 0 0.1em;
		border: 0;
		border-bottom: 2px solid var(--color-line);
		background: transparent;
		font: inherit;
		color: var(--color-ink);
		outline: none;
		transition: border-color 0.2s;
	}

	/* Grow with the text (or the placeholder while empty), so punctuation sits
	   right after the answer. Browsers without field-sizing keep the widths. */
	@supports (field-sizing: content) {
		.blank {
			field-sizing: content;
			width: auto;
			min-width: 2ch;
		}
	}

	.blank::placeholder {
		color: color-mix(in oklab, var(--color-muted) 55%, transparent);
	}

	.blank:focus-visible {
		border-bottom-color: var(--color-ink);
	}

	.blank[aria-invalid='true'] {
		border-bottom-color: var(--color-accent);
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	/* Radio options as pills inside the sentence. */
	.chip {
		display: inline-block;
		margin: 0 0 0 0.24em;
		vertical-align: 0.12em;
		cursor: pointer;
	}

	.chip span {
		display: inline-block;
		padding: 0.08em 0.5em 0.12em;
		border: 2px solid var(--color-ink);
		border-radius: 999px;
		font-size: 0.5em;
		line-height: 1.3;
		letter-spacing: -0.02em;
		transition:
			background-color 0.2s,
			color 0.2s,
			scale 0.15s;
	}

	.chip:hover span {
		background: var(--color-surface);
	}

	.chip input:checked + span {
		background: var(--color-ink);
		color: var(--color-bg);
	}

	.chip input:focus-visible + span {
		outline: 2px solid var(--color-accent);
		outline-offset: 3px;
	}

	.chip:active span {
		scale: 0.96;
	}

	.message:focus-visible {
		border-bottom-color: var(--color-ink);
	}

	.send {
		transition:
			background-color 0.25s,
			color 0.25s,
			scale 0.15s;
	}

	.send:hover:not(:disabled),
	.send:focus-visible {
		background: var(--color-accent);
		color: var(--color-on-accent);
	}

	.send:active:not(:disabled) {
		scale: 0.98;
	}

	.send:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	.arrow {
		display: inline-block;
		transition: translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.send:hover .arrow {
		translate: 6px 0;
	}

	.again {
		transition: border-color 0.2s;
	}

	.again:hover {
		border-color: var(--color-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.reach-link,
		.blank,
		.chip span,
		.send,
		.arrow,
		.again {
			transition: none;
		}
	}
</style>
