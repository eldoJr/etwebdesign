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
	{ label: "Services", href: "/services" },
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
		image: "/projects/alpenblick.svg",
	},
	{
		slug: "rhein-freight",
		title: "Rhein Freight",
		tools: ["TypeScript", "Dashboard"],
		year: "2026",
		image: "/projects/rhein.svg",
	},
	{
		slug: "atelier-nord",
		title: "Atelier Nord",
		tools: ["Brand", "Astro"],
		year: "2025",
		image: "/projects/atelier.svg",
	},
	{
		slug: "baeckerei-merian",
		title: "Bäckerei Merian",
		tools: ["Shopify", "Photography"],
		year: "2025",
		image: "/projects/merian.svg",
	},
	{
		slug: "kita-sonnenhof",
		title: "Kita Sonnenhof",
		tools: ["HTML", "CSS", "JavaScript"],
		year: "2025",
		image: "/projects/sonnenhof.svg",
	},
	{
		slug: "weingut-rebhalde",
		title: "Weingut Rebhalde",
		tools: ["Brand", "Shopify"],
		year: "2024",
		image: "/projects/rebhalde.svg",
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

export type ServiceArtKind = "website" | "brand" | "shop" | "app" | "care";

export interface Service {
	slug: string;
	title: string;
	text: string;
}

export interface ServicePillar {
	slug: string;
	label: string;
	/** Short label for the tab rail on small screens. */
	short: string;
	art: ServiceArtKind;
	services: Service[];
}

export const servicePillars: ServicePillar[] = [
	{
		slug: "websites",
		label: "Websites",
		short: "Websites",
		art: "website",
		services: [
			{
				slug: "website-design-development",
				title: "Website Design & Development",
				text: "Custom websites designed and hand-coded for clarity, speed and enquiries.",
			},
			{
				slug: "landing-pages",
				title: "Landing Pages",
				text: "Focused pages for one offer, one campaign and one clear next step.",
			},
			{
				slug: "multilingual-websites",
				title: "Multilingual Websites",
				text: "German, French, Italian and English, built in from day one, not bolted on.",
			},
			{
				slug: "cms-editing",
				title: "CMS & Self-Editing",
				text: "An editor your team actually enjoys, so updates never need a ticket.",
			},
			{
				slug: "accessibility",
				title: "Accessibility",
				text: "WCAG-minded builds that work with keyboards, screen readers and zoom.",
			},
		],
	},
	{
		slug: "brand",
		label: "Brand & Identity",
		short: "Brand",
		art: "brand",
		services: [
			{
				slug: "brand-strategy",
				title: "Brand Strategy & Positioning",
				text: "Who you are for, what you promise and why people should pick you.",
			},
			{
				slug: "logo-identity",
				title: "Logo & Visual Identity",
				text: "A mark, colours and type that hold up on a sign, a screen and a sticker.",
			},
			{
				slug: "design-systems",
				title: "Design Systems",
				text: "Tokens, components and rules that keep every new page on brand.",
			},
			{
				slug: "copywriting",
				title: "Copy & Tone of Voice",
				text: "Clear words that sound like you and help visitors decide faster.",
			},
			{
				slug: "art-direction",
				title: "Art Direction & Photography",
				text: "Shoots and image direction, so your site shows the real place and people.",
			},
		],
	},
	{
		slug: "ecommerce",
		label: "E-Commerce",
		short: "Shop",
		art: "shop",
		services: [
			{
				slug: "shopify-stores",
				title: "Shopify Stores",
				text: "Online shops that are easy to run and built to sell, not just to look good.",
			},
			{
				slug: "product-pages",
				title: "Product Pages",
				text: "Product pages with the details, images and trust that close the sale.",
			},
			{
				slug: "swiss-payments",
				title: "Swiss Payments",
				text: "TWINT, PostFinance and cards, set up cleanly with VAT handled right.",
			},
			{
				slug: "checkout-optimisation",
				title: "Checkout Optimisation",
				text: "Fewer steps and fewer surprises, so more carts turn into orders.",
			},
			{
				slug: "shop-migration",
				title: "Shop Migration",
				text: "Move platforms without losing products, customers or search rankings.",
			},
		],
	},
	{
		slug: "web-apps",
		label: "Web Apps",
		short: "Apps",
		art: "app",
		services: [
			{
				slug: "web-applications",
				title: "Web Applications",
				text: "Custom tools for the work your off-the-shelf software can’t handle.",
			},
			{
				slug: "customer-portals",
				title: "Customer Portals",
				text: "Secure logins where clients see orders, documents and status at a glance.",
			},
			{
				slug: "booking-forms",
				title: "Booking & Forms",
				text: "Bookings, quotes and applications that land straight in your inbox or CRM.",
			},
			{
				slug: "integrations",
				title: "Integrations & APIs",
				text: "Connect your site to the tools you already use, from CRM to accounting.",
			},
			{
				slug: "prototypes",
				title: "Prototypes & MVPs",
				text: "Clickable prototypes and first versions to test an idea before you scale.",
			},
		],
	},
	{
		slug: "care",
		label: "Care & Growth",
		short: "Care",
		art: "care",
		services: [
			{
				slug: "seo",
				title: "SEO & Local Search",
				text: "Technical SEO and local visibility, so people nearby find you first.",
			},
			{
				slug: "performance",
				title: "Performance Tuning",
				text: "Faster pages and better Core Web Vitals, measured before and after.",
			},
			{
				slug: "hosting-maintenance",
				title: "Hosting & Maintenance",
				text: "Swiss-hosted, updated and backed up, with one number to call.",
			},
			{
				slug: "analytics",
				title: "Privacy-First Analytics",
				text: "Clear numbers without cookie walls, in line with the revised Swiss FADP.",
			},
			{
				slug: "content-care",
				title: "Content Care",
				text: "Regular updates, new pages and small fixes, handled on a simple plan.",
			},
		],
	},
];
