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
	<title>etwebdesign | Websites people never forget</title>
	<meta
		name="description"
		content="etwebdesign is a studio for web design and development in the Basel region, Switzerland."
	/>
</svelte:head>

<Hero />
<Decisions />
<Services />
<Team />
<Work />
<Process />
<Outro />
