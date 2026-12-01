<script lang="ts">
import LegalPage from "#lib/components/LegalPage.svelte";
import { company, site } from "#lib/site.ts";

const sections = [
	{ id: "scope", title: "Scope" },
	{ id: "contract", title: "Offers and contract" },
	{ id: "cooperation", title: "Working together" },
	{ id: "prices", title: "Prices and payment" },
	{ id: "changes", title: "Changes to scope" },
	{ id: "acceptance", title: "Approval and launch" },
	{ id: "rights", title: "Rights of use" },
	{ id: "warranty", title: "Warranty" },
	{ id: "liability", title: "Liability" },
	{ id: "care", title: "Care plans" },
	{ id: "termination", title: "Ending a project" },
	{ id: "law", title: "Applicable law" },
];
</script>

<LegalPage
	title="Terms."
	eyebrow="Terms and conditions"
	intro="How we work with clients, written as plainly as we could. The proposal for your project takes priority where it says something different."
	{sections}
>
	<section id="scope">
		<h2>Scope</h2>
		<p>
			These terms apply to all services of {company.legalName} (“we”), including strategy, brand
			design, websites, online shops, web applications, hosting and care plans. Different terms
			from clients only apply if we have agreed to them in writing.
		</p>
	</section>

	<section id="contract">
		<h2>Offers and contract</h2>
		<p>
			Our proposals describe the scope, timeline and price of a project and are valid for 30 days.
			A contract is formed when you accept the proposal in writing; email counts.
		</p>
	</section>

	<section id="cooperation">
		<h2>Working together</h2>
		<p>
			Good results need input from both sides. You provide content, access, feedback and approvals
			on time. If material arrives late or a decision is delayed, the timeline moves accordingly.
		</p>
		<p>
			You confirm that you hold the rights to any material you give us, such as texts, photos and
			logos, and that we may use it for the project.
		</p>
	</section>

	<section id="prices">
		<h2>Prices and payment</h2>
		<p>
			Prices are in Swiss francs (CHF) and exclude VAT unless stated otherwise. Unless the proposal
			says something different, we invoice as follows:
		</p>
		<ul>
			<li>50% when the project starts,</li>
			<li>50% at launch, or when the work is ready for launch.</li>
		</ul>
		<p>
			Invoices are due within 30 days. Care plans and hosting are billed in advance for the agreed
			period.
		</p>
	</section>

	<section id="changes">
		<h2>Changes to scope</h2>
		<p>
			Each design phase includes two rounds of revisions. Requests beyond the agreed scope are
			welcome; we confirm the extra cost and time before we start them.
		</p>
	</section>

	<section id="acceptance">
		<h2>Approval and launch</h2>
		<p>
			We hand over each phase for your approval. If we receive no feedback within 10 working days,
			the phase counts as approved. Launching the site also counts as approval.
		</p>
	</section>

	<section id="rights">
		<h2>Rights of use</h2>
		<p>
			Once paid in full, you receive the right to use the final work for its agreed purpose without
			time limit. Unused concepts and drafts stay with us. Third-party parts, such as fonts,
			plugins or stock images, follow their own licences.
		</p>
		<p>
			Unless you object, we may show the finished project in our portfolio and mention you as a
			client.
		</p>
	</section>

	<section id="warranty">
		<h2>Warranty</h2>
		<p>
			We fix errors in our own work free of charge for 30 days after launch. This does not cover
			changes made by you or third parties, or problems caused by updates to browsers, platforms
			or services outside our control.
		</p>
	</section>

	<section id="liability">
		<h2>Liability</h2>
		<p>
			We are liable for damage we cause intentionally or through gross negligence. Liability for
			slight negligence, indirect damage and lost profit is excluded as far as the law allows.
			Overall liability is limited to the fees paid for the project concerned.
		</p>
	</section>

	<section id="care">
		<h2>Care plans</h2>
		<p>
			Care plans run for the period stated in the plan and renew automatically unless cancelled
			with 30 days’ notice before the end of the period. They include the services listed in the
			plan; anything beyond them is billed separately.
		</p>
	</section>

	<section id="termination">
		<h2>Ending a project</h2>
		<p>
			Either side can end a project in writing. Work done up to that point is billed, and you
			receive the results for the parts that have been paid.
		</p>
	</section>

	<section id="law">
		<h2>Applicable law</h2>
		<p>
			Swiss law applies. The place of jurisdiction is the registered office of {company.legalName}.
			Questions about these terms: <a href="mailto:{site.email}">{site.email}</a>.
		</p>
	</section>
</LegalPage>
