import { error } from "@sveltejs/kit";
import { projects, servicePillars } from "#lib/site.ts";
import type { EntryGenerator, PageLoad } from "./$types";

const all = servicePillars.flatMap((pillar, p) =>
	pillar.services.map((service, s) => ({ pillar, p, service, s })),
);

/** Prerender one page per service. */
export const entries: EntryGenerator = () =>
	all.map(({ service }) => ({ slug: service.slug }));

export const load: PageLoad = ({ params }) => {
	const match = all.find(({ service }) => service.slug === params.slug);
	if (!match) error(404, "Service not found");
	const { pillar, p, service, s } = match;
	return {
		service,
		pillar,
		pillarIndex: p,
		serviceIndex: s,
		related: pillar.services.filter((other) => other.slug !== service.slug),
		work: projects
			.filter((project) => project.service === pillar.label)
			.slice(0, 2),
	};
};
