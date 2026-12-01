<script lang="ts">
import LegalPage from "#lib/components/LegalPage.svelte";
import { company, site } from "#lib/site.ts";

const sections = [
	{ id: "provider", title: "Provider" },
	{ id: "register", title: "Commercial register" },
	{ id: "liability", title: "Liability for content" },
	{ id: "links", title: "Links to other websites" },
	{ id: "copyright", title: "Copyright" },
];
</script>

<LegalPage
	title="Imprint."
	eyebrow="Legal notice"
	intro="Who is responsible for this website, and how to reach us."
	{sections}
>
	<section id="provider">
		<h2>Provider</h2>
		<address>
			{company.legalName}<br />
			{company.street}<br />
			{company.city}
		</address>
		<dl>
			<dt>Email</dt>
			<dd><a href="mailto:{site.email}">{site.email}</a></dd>
			{#if site.phone}
				<dt>Phone</dt>
				<dd><a href="tel:{site.phone.replaceAll(' ', '')}">{site.phone}</a></dd>
			{/if}
			<dt>Represented by</dt>
			<dd>{company.representatives}</dd>
		</dl>
	</section>

	<section id="register">
		<h2>Commercial register</h2>
		<dl>
			<dt>UID</dt>
			<dd>{company.uid}</dd>
			<dt>Register</dt>
			<dd>{company.register}</dd>
		</dl>
	</section>

	<section id="liability">
		<h2>Liability for content</h2>
		<p>
			We write the content of this website with care, but we cannot guarantee that it is always
			complete, correct and up to date. Liability claims for damage caused by using or not using
			the information here are excluded as far as the law allows.
		</p>
		<p>
			We may change, extend or remove parts of the website, or the whole website, at any time
			without notice.
		</p>
	</section>

	<section id="links">
		<h2>Links to other websites</h2>
		<p>
			This website links to websites of third parties, for example our clients’ live sites. We have
			no influence on their content and accept no responsibility for it. The operators of those
			websites are responsible for them.
		</p>
	</section>

	<section id="copyright">
		<h2>Copyright</h2>
		<p>
			All text, designs, graphics, code and images on this website belong to {company.legalName}
			or the respective rights holders. Project screenshots are shown with our clients’ permission.
			Copying or using any of it requires our written consent.
		</p>
	</section>
</LegalPage>
