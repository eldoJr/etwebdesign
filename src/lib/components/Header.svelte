<script lang="ts">
import Logo from "./Logo.svelte";
import Nav from "./Nav.svelte";
</script>

<header
	class="pointer-events-none sticky top-0 z-50 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6 [&>*]:pointer-events-auto"
>
	<Logo />
	<Nav />
</header>
