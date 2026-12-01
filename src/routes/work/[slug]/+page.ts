import { error } from "@sveltejs/kit";
import { projects } from "#lib/site.ts";
import type { EntryGenerator, PageLoad } from "./$types";

/** Prerender one page per project. */
export const entries: EntryGenerator = () =>
	projects.map((project) => ({ slug: project.slug }));

export const load: PageLoad = ({ params }) => {
	const index = projects.findIndex((project) => project.slug === params.slug);
	if (index < 0) error(404, "Project not found");
	return {
		project: projects[index],
		index,
		total: projects.length,
		next: projects[(index + 1) % projects.length],
	};
};
