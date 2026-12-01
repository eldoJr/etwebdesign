<script lang="ts">
import CaseStudy from "#lib/components/CaseStudy.svelte";
import Outro from "#lib/components/Outro.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<!-- Re-create the page per project, so each one gets fresh scroll animations. -->
{#key data.project.slug}
	<CaseStudy project={data.project} index={data.index} total={data.total} next={data.next} />
	<Outro />
{/key}
