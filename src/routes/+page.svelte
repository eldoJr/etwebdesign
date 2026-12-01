<script lang="ts">
import Decisions from "#lib/components/Decisions.svelte";
import Hero from "#lib/components/Hero.svelte";
import Outro from "#lib/components/Outro.svelte";
import Process from "#lib/components/Process.svelte";
import Services from "#lib/components/Services.svelte";
import Team from "#lib/components/Team.svelte";
import Work from "#lib/components/Work.svelte";
</script>

<svelte:head>
	<title>etwebdesign | Brand, web & digital product studio in Basel</title>
	<meta
		name="description"
		content="etwebdesign designs and builds brands, websites, online shops and web apps in the Basel region, Switzerland, and keeps them fast, found and up to date."
	/>
</svelte:head>

<Hero />
<Decisions />
<Services />
<Team />
<Work />
<Process />
<Outro />
