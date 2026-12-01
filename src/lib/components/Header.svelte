<script lang="ts">
import { onMount } from "svelte";
import { afterNavigate } from "$app/navigation";
import Logo from "./Logo.svelte";
import Nav from "./Nav.svelte";

let header: HTMLElement;
let onDark = $state(false);
let rescan: (() => void) | null = null;

// A new page brings new sections, so look for dark ones again.
afterNavigate(() => rescan?.());

// Switch to dark glass while a section marked data-header-theme="dark" is
// behind the middle of the header.
onMount(() => {
	let observer: IntersectionObserver | null = null;
	const dark = new Set<Element>();

	const observe = () => {
		observer?.disconnect();
		dark.clear();
		const line = header.offsetHeight / 2;
		observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) dark.add(entry.target);
					else dark.delete(entry.target);
				}
				onDark = dark.size > 0;
			},
			{
				rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px`,
			},
		);
		for (const section of document.querySelectorAll(
			'[data-header-theme="dark"]',
		)) {
			observer.observe(section);
		}
	};

	observe();
	rescan = observe;
	window.addEventListener("resize", observe);
	return () => {
		rescan = null;
		observer?.disconnect();
		window.removeEventListener("resize", observe);
	};
});
</script>

<header
	bind:this={header}
	id="top"
	class="pointer-events-none sticky top-0 z-50 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6 [&>*]:pointer-events-auto"
	class:header-on-dark={onDark}
>
	<Logo />
	<Nav />
</header>
