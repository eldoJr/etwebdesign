/**
 * Site content in one place. Entries marked PLACEHOLDER need real data
 * before launch.
 */

export const site = {
	name: "etwebdesign",
	/** PLACEHOLDER: replace with the real inbox. */
	email: "hello@etwebdesign.ch",
	place: "Basel region, Switzerland",
	/** PLACEHOLDER: add profile URLs; entries without a URL are not shown. */
	socials: [
		{ name: "Instagram", url: "" },
		{ name: "LinkedIn", url: "" },
		{ name: "GitHub", url: "" },
	],
};

export const navigation = [
	{ label: "Home", href: "/" },
	{ label: "Work", href: "/work" },
	{ label: "About us", href: "/about" },
	{ label: "Pricing", href: "/pricing" },
	{ label: "Contact", href: "/contact" },
];

export const legal = [
	{ label: "Imprint", href: "/imprint" },
	{ label: "Privacy", href: "/privacy" },
	{ label: "Terms", href: "/terms" },
];

export interface Project {
	slug: string;
	title: string;
	tools: string[];
	year: string;
	/** 2:1 preview image shown while hovering the row. */
	image: string;
}

/** PLACEHOLDER: fictional projects and preview images. */
export const projects: Project[] = [
	{
		slug: "alpenblick-hotel",
		title: "Alpenblick Hotel",
		tools: ["SvelteKit", "Booking"],
		year: "2026",
		image: "/work/alpenblick.svg",
	},
	{
		slug: "rhein-freight",
		title: "Rhein Freight",
		tools: ["TypeScript", "Dashboard"],
		year: "2026",
		image: "/work/rhein.svg",
	},
	{
		slug: "atelier-nord",
		title: "Atelier Nord",
		tools: ["Brand", "Astro"],
		year: "2025",
		image: "/work/atelier.svg",
	},
	{
		slug: "baeckerei-merian",
		title: "Bäckerei Merian",
		tools: ["Shopify", "Photography"],
		year: "2025",
		image: "/work/merian.svg",
	},
	{
		slug: "kita-sonnenhof",
		title: "Kita Sonnenhof",
		tools: ["HTML", "CSS", "JavaScript"],
		year: "2025",
		image: "/work/sonnenhof.svg",
	},
];

export interface ProcessStep {
	title: string;
	text: string;
	duration: string;
}

export const processSteps: ProcessStep[] = [
	{
		title: "Briefing",
		text: "We start by listening: your goals, your audience and what success looks like.",
		duration: "1 day",
	},
	{
		title: "Concept",
		text: "One clear idea for the site, so it gets remembered, not just visited.",
		duration: "3–5 days",
	},
	{
		title: "Design",
		text: "A detailed design you approve before we write a single line of code.",
		duration: "1–2 weeks",
	},
	{
		title: "Build",
		text: "Hand-written code: fast, accessible and solid on every screen.",
		duration: "2–4 weeks",
	},
	{
		title: "Launch",
		text: "We go live, check the numbers and stay reachable afterwards.",
		duration: "1 day",
	},
];
