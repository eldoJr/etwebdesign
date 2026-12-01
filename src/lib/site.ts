/**
 * Site content in one place. Entries marked PLACEHOLDER need real data
 * before launch.
 */

export const site = {
	name: "etwebdesign",
	/** PLACEHOLDER: replace with the real inbox. */
	email: "hello@etwebdesign.ch",
	place: "Vadodara, Gujarat, India",
	/** PLACEHOLDER: shown on the contact page once filled in, e.g. "061 000 00 00". */
	phone: "",
	/**
	 * Where the contact form posts. Use any form service that accepts a POST
	 * with form data and answers with JSON (Formspree, Basin, Web3Forms, or
	 * your own endpoint). Empty: the form opens the visitor's email app with
	 * the message filled in instead.
	 */
	formEndpoint: "",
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

export interface StoryStep {
	title: string;
	text: string;
}

export interface Project {
	slug: string;
	title: string;
	tools: string[];
	year: string;
	/** Which service area the project mostly belongs to. */
	service: string;
	/** 2:1 preview image, used on tiles and as the case-study hero shot. */
	image: string;
	/** Extra screens for the gallery: 16:10 desktop views and 1:2 phone views. */
	gallery: { src: string; kind: "desktop" | "mobile"; alt: string }[];
	/** Live site. PLACEHOLDER projects have none. */
	url?: string;
	intro: string;
	/** Challenge, idea, solution, result. */
	story: [StoryStep, StoryStep, StoryStep, StoryStep];
}

const views = (file: string, title: string): Project["gallery"] => [
	{
		src: `/projects/${file}-detail.svg`,
		kind: "desktop",
		alt: `Detail page of the ${title} website`,
	},
	{
		src: `/projects/${file}-mobile.svg`,
		kind: "mobile",
		alt: `${title} website on a phone`,
	},
	{
		src: `/projects/${file}.svg`,
		kind: "desktop",
		alt: `Home page of the ${title} website`,
	},
];

/** PLACEHOLDER: fictional projects, copy and images. */
export const projects: Project[] = [
	{
		slug: "alpenblick-hotel",
		title: "Alpenblick Hotel",
		tools: ["SvelteKit", "Booking"],
		year: "2026",
		service: "Websites",
		image: "/projects/alpenblick.svg",
		gallery: views("alpenblick", "Alpenblick Hotel"),
		intro:
			"A family-run mountain hotel with forty rooms and a view guests talk about for years. The new site lets that view sell the stay, and takes the booking in the same visit.",
		story: [
			{
				title: "Challenge",
				text: "Bookings ran through comparison portals with high commissions, while the hotel’s own site looked older than the building and broke on phones.",
			},
			{
				title: "Idea",
				text: "Lead with the view, then answer the three questions every guest has: which room, what it costs, and is it free on my dates.",
			},
			{
				title: "Solution",
				text: "A hand-built SvelteKit site in four languages, room pages with real photography, and direct booking connected to the hotel’s channel manager.",
			},
			{
				title: "Result",
				text: "Booking takes three steps on a phone, and guests who book direct get the best price without a portal in between.",
			},
		],
	},
	{
		slug: "rhein-freight",
		title: "Rhein Freight",
		tools: ["TypeScript", "Dashboard"],
		year: "2026",
		service: "Web Apps",
		image: "/projects/rhein.svg",
		gallery: views("rhein", "Rhein Freight"),
		intro:
			"A Basel freight forwarder moving containers along the Rhine. We built the customer portal where shippers see every load, document and delay in one place.",
		story: [
			{
				title: "Challenge",
				text: "Customers phoned or emailed for every status update, and the team spent hours a day copying data between spreadsheets.",
			},
			{
				title: "Idea",
				text: "Give each customer one screen with their shipments, the next milestone and the documents they need, before they think to ask.",
			},
			{
				title: "Solution",
				text: "A TypeScript web app with secure logins, live status from the existing transport system and downloads for customs papers.",
			},
			{
				title: "Result",
				text: "Status calls became the exception, and customers find papers themselves at any hour.",
			},
		],
	},
	{
		slug: "atelier-nord",
		title: "Atelier Nord",
		tools: ["Brand", "Astro"],
		year: "2025",
		service: "Brand & Identity",
		image: "/projects/atelier.svg",
		gallery: views("atelier", "Atelier Nord"),
		intro:
			"A small architecture practice with big ideas and no visual identity to match. We created the brand and a portfolio site that lets the buildings speak.",
		story: [
			{
				title: "Challenge",
				text: "Strong projects, but a logo made in a word processor and a portfolio sent as a forty-page PDF.",
			},
			{
				title: "Idea",
				text: "An identity as calm and precise as their drawings: one typeface, one accent colour, and a grid taken from their floor plans.",
			},
			{
				title: "Solution",
				text: "Logo, colours, type and templates, then a fast Astro site where each project reads like a short, illustrated story.",
			},
			{
				title: "Result",
				text: "Competition entries, business cards and the website now look like they come from the same studio.",
			},
		],
	},
	{
		slug: "baeckerei-merian",
		title: "Bäckerei Merian",
		tools: ["Shopify", "Photography"],
		year: "2025",
		service: "E-Commerce",
		image: "/projects/merian.svg",
		gallery: views("merian", "Bäckerei Merian"),
		intro:
			"A third-generation bakery with two shops in Basel. Now regulars can order their weekend bread and celebration cakes online and pick them up warm.",
		story: [
			{
				title: "Challenge",
				text: "Orders came in by phone during the morning rush, and cake orders lived on paper slips by the till.",
			},
			{
				title: "Idea",
				text: "Make ordering as easy as walking in: choose a shop, a pickup time and the bread, then pay with TWINT.",
			},
			{
				title: "Solution",
				text: "A Shopify store with pickup slots per shop, a cake configurator and our own photography of the real counter.",
			},
			{
				title: "Result",
				text: "Phone orders moved online, and the team plans the morning bake from one clear list.",
			},
		],
	},
	{
		slug: "kita-sonnenhof",
		title: "Kita Sonnenhof",
		tools: ["HTML", "CSS", "JavaScript"],
		year: "2025",
		service: "Websites",
		image: "/projects/sonnenhof.svg",
		gallery: views("sonnenhof", "Kita Sonnenhof"),
		intro:
			"A day-care centre for children from three months to school age. The site answers parents’ questions openly, from daily routines to fees.",
		story: [
			{
				title: "Challenge",
				text: "Parents looking for a place have many questions, and the old site answered almost none of them.",
			},
			{
				title: "Idea",
				text: "Show the place instead of describing it: real rooms, the team, the garden, and the fees on the page, not on request.",
			},
			{
				title: "Solution",
				text: "Hand-built in HTML, CSS and JavaScript: groups, fees with a sibling discount, a photo page and a simple enquiry form.",
			},
			{
				title: "Result",
				text: "Parents arrive at the first visit already informed, and enquiries come with the details the team needs.",
			},
		],
	},
	{
		slug: "weingut-rebhalde",
		title: "Weingut Rebhalde",
		tools: ["Brand", "Shopify"],
		year: "2024",
		service: "E-Commerce",
		image: "/projects/rebhalde.svg",
		gallery: views("rebhalde", "Weingut Rebhalde"),
		intro:
			"A small vineyard above the Rhine. We refreshed the label design and built a shop where wine lovers order cases straight from the slope.",
		story: [
			{
				title: "Challenge",
				text: "The wines won awards, but sales depended on a yearly open day and a price list sent by email.",
			},
			{
				title: "Idea",
				text: "Bring the open day online: the slope, the family and the vintage story next to each bottle.",
			},
			{
				title: "Solution",
				text: "Refreshed labels, then a Shopify shop with age checks, case pricing and delivery across Switzerland.",
			},
			{
				title: "Result",
				text: "The vineyard sells all year, and returning customers reorder their favourite case in a few clicks.",
			},
		],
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
	/** One-word verb used on the Services page, e.g. "Build". */
	verb: string;
	intro: string;
	/** What every project in this area includes. */
	includes: string[];
	services: Service[];
}

export const servicePillars: ServicePillar[] = [
	{
		slug: "websites",
		label: "Websites",
		short: "Websites",
		art: "website",
		verb: "Build",
		intro:
			"Fast, hand-coded websites that explain what you do in seconds and turn visitors into enquiries.",
		includes: [
			"Content and page structure",
			"Custom design for every page",
			"Hand-written, accessible code",
			"SEO basics and analytics set up",
			"Launch, training and handover",
		],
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
		verb: "Brand",
		intro:
			"A clear position and an identity people recognise on a sign, a screen or a sticker.",
		includes: [
			"Workshop and positioning",
			"Logo and visual identity",
			"Colours, type and tokens",
			"Templates and brand guide",
			"Copy and tone of voice",
		],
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
		verb: "Sell",
		intro:
			"Online shops that are easy to run day to day and built to turn browsers into orders.",
		includes: [
			"Shop setup and theme design",
			"Product and category structure",
			"Swiss payments and VAT",
			"Shipping and pickup options",
			"Training for your team",
		],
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
		verb: "Automate",
		intro:
			"Custom tools, portals and integrations for the work your off-the-shelf software can’t handle.",
		includes: [
			"Discovery and user flows",
			"Clickable prototype",
			"Secure, tested build",
			"Integrations with your tools",
			"Hosting, monitoring and support",
		],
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
		verb: "Grow",
		intro:
			"Ongoing care that keeps your site fast, found and up to date after launch.",
		includes: [
			"Swiss hosting and backups",
			"Updates and security fixes",
			"Speed and SEO monitoring",
			"Privacy-first analytics",
			"Monthly content hours",
		],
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

/** PLACEHOLDER: names, roles and portraits until the real ones are ready. */
export const team = [
	{ name: "Eldo", role: "Design & Brand", photo: "/team/eldo.svg" },
	{ name: "Taibo", role: "Code & Systems", photo: "/team/taibo.svg" },
];

export interface Value {
	title: string;
	text: string;
	tone: "ink" | "accent" | "paper";
}

export const values: Value[] = [
	{
		title: "No templates.",
		text: "Every project starts with a blank page. Your brand isn’t off the shelf, so your website isn’t either.",
		tone: "ink",
	},
	{
		title: "Fast is beautiful.",
		text: "A page still loading after three seconds has already lost. We build light, and we measure it.",
		tone: "accent",
	},
	{
		title: "You talk to us.",
		text: "No account manager, no ticket number. The two people building your site are the two who answer.",
		tone: "paper",
	},
	{
		title: "Details are design.",
		text: "The spacing, the hover, the last pixel. That is where a site starts to feel right.",
		tone: "ink",
	},
	{
		title: "Built to last.",
		text: "Clean code, honest hosting and a proper handover, so your site keeps working long after launch.",
		tone: "accent",
	},
];

export const tools: {
	name: string;
	style: "ink" | "accent" | "outline" | "plain";
}[] = [
	{ name: "Figma", style: "ink" },
	{ name: "SvelteKit", style: "accent" },
	{ name: "TypeScript", style: "outline" },
	{ name: "GSAP", style: "plain" },
	{ name: "WebGL", style: "ink" },
	{ name: "Tailwind", style: "outline" },
	{ name: "Astro", style: "plain" },
	{ name: "Shopify", style: "accent" },
	{ name: "Vite", style: "outline" },
	{ name: "Git", style: "plain" },
	{ name: "HTML", style: "ink" },
	{ name: "CSS", style: "outline" },
	{ name: "Node.js", style: "plain" },
	{ name: "Cloudflare", style: "accent" },
	{ name: "Stripe", style: "outline" },
	{ name: "Plausible", style: "ink" },
];

/** Questions shown on the Services page. */
export const faqs = [
	{
		q: "Can we book just one service?",
		a: "Yes. Plenty of clients start with a website or a brand refresh. The services are designed to work alone and fit together later.",
	},
	{
		q: "How long does a project take?",
		a: "A landing page takes about two weeks, a full website four to eight weeks, and shops or web apps a little longer. You get a timeline in the first proposal.",
	},
	{
		q: "What does a website cost?",
		a: "It depends on scope, so we quote a fixed price after a short call. No hourly surprises: the price in the proposal is the price you pay.",
	},
	{
		q: "Do you use templates or page builders?",
		a: "No. We design every project from scratch and write the code by hand, which keeps sites fast and easy to change later.",
	},
	{
		q: "Can we edit the site ourselves?",
		a: "Yes. We set up an editor that fits your team, from a simple CMS to Shopify, and show you how to use it at handover.",
	},
	{
		q: "Do you look after the site after launch?",
		a: "If you want us to. Our care plans cover Swiss hosting, updates, backups and small changes, all with one person to call.",
	},
];

export const projectTypes = [
	"One-page site",
	"Website",
	"Online shop",
	"Web app",
	"Brand",
	"Something else",
];
export const budgets = [
	"Under $3k",
	"$3–6k",
	"$6–12k",
	"Over $12k",
	"Not sure yet",
];

/**
 * PLACEHOLDER: legal details for the imprint and privacy policy. Replace every
 * value in [brackets] before launch.
 */
export const company = {
	legalName: "[Company name and legal form, e.g. etwebdesign GmbH]",
	street: "[Street and number]",
	city: "[Postcode and town], Switzerland",
	uid: "[UID number, e.g. CHE-123.456.789]",
	register: "[Commercial register office, e.g. Basel-Stadt]",
	representatives: "[Names of the people authorised to represent the company]",
	hosting: "[Hosting provider, e.g. Infomaniak Network SA, Geneva]",
	/** ISO date the legal pages were last reviewed. */
	updated: "2026-12-01",
};
