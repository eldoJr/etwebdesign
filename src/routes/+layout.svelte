<script lang="ts">
import "./layout.css";
import favicon from "#lib/assets/favicon.svg";
import Footer from "#lib/components/Footer.svelte";
import Header from "#lib/components/Header.svelte";
import Loader from "#lib/components/Loader.svelte";
import type { LayoutProps } from "./$types";

let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Loader />
<Header />
<!-- Opaque and above the footer, so the page scrolls up off the footer. -->
<main class="relative z-10 bg-bg rounded-b-3xl">
	{@render children()}
</main>
<Footer />
