<script lang="ts">
import { ISSUES_URL } from '$lib/site';
</script>
<svelte:head><title>Privacy | Sentencekeep</title><meta name="description" content="How Sentencekeep handles writing, optional model requests, feedback and website requests." /></svelte:head>
<main>
	<p><a href="/">Back to Sentencekeep</a></p>
	<section>
		<h1>Privacy</h1>
		<p>This describes the current source build. A store release must identify its publisher and support contact before submission.</p>
		<h2>Grammar checking</h2>
		<p>The browser demo and the extension use Harper's WebAssembly grammar engine on your device. Grammar checking does not require an account. The demo downloads its engine when you interact with the editor or press its load button.</p>
		<h2>Optional model features</h2>
		<p>The personal extension build includes selection polish and idle polish. Both default to off. If you enable a mode and configure a model endpoint, the selected text or editor text can be sent to that endpoint. The endpoint's operator controls its processing and retention. Only use a provider approved for the writing you send.</p>
		<h2>Feedback and upstream services</h2>
		<p>The current extension's domain feedback and problematic-lint forms send submitted fields to writewithharper.com. Installation and removal open pages on that service. These are Harper integrations retained by this fork, not a Sentencekeep-operated feedback service. Do not include confidential writing in a report.</p>
		<h2>Local settings</h2>
		<p>The extension stores preferences and user configuration in browser storage. Review configured model credentials before sharing a browser profile. Removing the extension removes its extension-local storage; it does not delete information already submitted to an external service.</p>
		<h2>This website</h2>
		<p>The site includes no analytics, advertising, external fonts or tracking cookies. Page and engine files are fetched from the website host. The host receives ordinary network requests, including an IP address, and may keep access logs. If you self-host, you control that server's log configuration and retention.</p>
		<p>The demo's Resource Timing counter reports observed external resource requests. It does not measure all possible data transfers and is not a privacy audit.</p>
		<h2>Questions and reports</h2>
		<p>Use the <a href={ISSUES_URL}>Sentencekeep issue tracker</a> for a non-sensitive report. This is a manual community release, not a browser-store listing. The retained upstream service connections are described above.</p>
		<p><a href="/notice.txt">Attribution notice</a></p>
	</section>
</main>
