

<script lang="ts">
import { ISSUES_URL, SOURCE_URL } from '$lib/site';
</script>

<section id="faq" aria-labelledby="faq-title">
	<h2 id="faq-title">FAQ</h2>
	<h3>Which features can send text?</h3>
	<p>Grammar checking runs locally. In the personal extension, selection polish and idle polish can send text to a configured model endpoint. Both default to off and the endpoint defaults to empty. A remote endpoint can receive the selected text or idle editor text.</p>
	<p class="note">
		<code>packages/chrome-plugin/src/personalPolish.ts:56-64</code>, <code>packages/chrome-plugin/src/background/index.ts:974-994</code>
	</p>
	<p>Submitting domain feedback or a problematic-lint report sends the entered fields to Harper's service. These are user-submitted forms, not automatic grammar checks. Installation and uninstallation also open Harper service pages.</p>
	<p class="note">
		<code>packages/chrome-plugin/src/popup/DomainReview.svelte:22-35</code>, <code>ReportProblematicLint.svelte:16-31</code>, <code>background/index.ts:97-99</code>
	</p>
	<h3>Does checking work offline?</h3>
	<p>The installed extension checks locally. The demo works after its engine has loaded. This site does not install a service worker or promise that a fresh page load will work offline.</p>
	<h3>Where are the sources and results?</h3>
	<p>Browse the <a href={SOURCE_URL}>fork source and its recorded reports</a>. Measurements include dates and limitations. They describe the recorded tests, not every website or computer.</p>
	<h3>How do I report an issue?</h3>
	<p>If you have a GitHub account, <a href={ISSUES_URL}>report an issue with Sentencekeep</a>. Include your browser, the website where it happened and a short example without private information.</p>
</section>
