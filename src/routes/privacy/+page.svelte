<script lang="ts">
import LegalPage from "#lib/components/LegalPage.svelte";
import { company, site } from "#lib/site.ts";

const sections = [
	{ id: "controller", title: "Who is responsible" },
	{ id: "visit", title: "Visiting this website" },
	{ id: "cookies", title: "Cookies and tracking" },
	{ id: "fonts", title: "Fonts" },
	{ id: "contact", title: "Contacting us" },
	{ id: "clients", title: "Client projects" },
	{ id: "transfers", title: "Sharing and transfers abroad" },
	{ id: "retention", title: "How long we keep data" },
	{ id: "rights", title: "Your rights" },
	{ id: "changes", title: "Changes" },
];
</script>

<LegalPage
	title="Privacy."
	eyebrow="Privacy policy"
	intro="What personal data this website processes, why, and what rights you have. We collect as little as we can."
	{sections}
>
	<section id="controller">
		<h2>Who is responsible</h2>
		<p>
			This policy is based on the Swiss Federal Act on Data Protection (FADP) and, where it applies,
			the EU General Data Protection Regulation (GDPR). The controller is:
		</p>
		<address>
			{company.legalName}<br />
			{company.street}<br />
			{company.city}<br />
			<a href="mailto:{site.email}">{site.email}</a>
		</address>
	</section>

	<section id="visit">
		<h2>Visiting this website</h2>
		<p>
			When you open a page, your browser sends technical data to our hosting provider,
			{company.hosting}. This includes your IP address, the date and time, the page requested, the
			referring page and your browser and operating system.
		</p>
		<p>
			This data is needed to deliver the website securely and to detect misuse. It is kept in
			server logs for a short time and is not combined with other data.
		</p>
	</section>

	<section id="cookies">
		<h2>Cookies and tracking</h2>
		<p>
			This website does not set cookies and does not use analytics, advertising or social media
			tracking. That is why there is no cookie banner.
		</p>
		<p>
			If we add privacy-friendly analytics in the future, we will update this policy before we do.
		</p>
	</section>

	<section id="fonts">
		<h2>Fonts</h2>
		<p>
			All fonts are stored on our own server. Your browser does not connect to Google Fonts or any
			other font service when you visit this website.
		</p>
	</section>

	<section id="contact">
		<h2>Contacting us</h2>
		<p>
			When you write to us by email or through the contact form, we process the details you give
			us, such as your name, company, email address, project details and message, to answer your
			enquiry and, if you wish, to prepare a proposal.
		</p>
		<p>
			{#if site.formEndpoint}
				The contact form is delivered through a form service that forwards your message to our
				inbox. [Name the form service and where it stores data.]
			{:else}
				The contact form does not send anything by itself: it opens your own email app with your
				message filled in, and you decide whether to send it.
			{/if}
		</p>
	</section>

	<section id="clients">
		<h2>Client projects</h2>
		<p>
			For clients, we process contact and billing details to carry out and invoice the project.
			Where we build or host websites that process personal data, we do so on the client’s behalf
			and according to their instructions.
		</p>
	</section>

	<section id="transfers">
		<h2>Sharing and transfers abroad</h2>
		<p>
			We do not sell personal data. We only share it with service providers we need to run our
			business, such as our hosting provider, email provider and accounting software, and with
			authorities where the law requires it.
		</p>
		<p>
			Where a provider processes data outside Switzerland, we make sure the country offers adequate
			protection or that appropriate safeguards, such as standard contractual clauses, are in
			place.
		</p>
	</section>

	<section id="retention">
		<h2>How long we keep data</h2>
		<p>
			We keep enquiries as long as needed to answer them and for a reasonable follow-up period.
			Business records, such as contracts and invoices, are kept for the 10 years required by Swiss
			law.
		</p>
	</section>

	<section id="rights">
		<h2>Your rights</h2>
		<p>Within the limits of the law, you can:</p>
		<ul>
			<li>ask what personal data we hold about you,</li>
			<li>have incorrect data corrected,</li>
			<li>have your data deleted or its processing restricted,</li>
			<li>receive your data in a common format,</li>
			<li>object to processing and withdraw consent you have given.</li>
		</ul>
		<p>
			Write to <a href="mailto:{site.email}">{site.email}</a>. You can also complain to the Swiss
			Federal Data Protection and Information Commissioner (FDPIC) or, in the EU, to your local
			supervisory authority.
		</p>
	</section>

	<section id="changes">
		<h2>Changes</h2>
		<p>
			We update this policy when the website or our services change. The current version is always
			the one published here.
		</p>
	</section>
</LegalPage>
