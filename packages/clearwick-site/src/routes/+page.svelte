<script lang="ts">
import { onMount } from 'svelte';
import Changes from '$lib/components/Changes.svelte';
import Community from '$lib/components/Community.svelte';
import Comparison from '$lib/components/Comparison.svelte';
import Faq from '$lib/components/Faq.svelte';
import Footer from '$lib/components/Footer.svelte';
import Hero from '$lib/components/Hero.svelte';
import Install from '$lib/components/Install.svelte';
import Measurements from '$lib/components/Measurements.svelte';

let { data } = $props();
let dark = $state(false);
onMount(() => {
	dark = document.documentElement.dataset.theme === 'dark';
});
function toggle() {
	dark = !dark;
	document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
</script>

<svelte:head>
 <title>Sentencekeep, local grammar checking</title>
 <meta name="description" content="Local English grammar checking for personal writing and community projects. Try Sentencekeep in your browser, build the extension, or host the website yourself." />
 <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
 <meta property="og:title" content="Sentencekeep, local grammar checking" />
 <meta property="og:description" content="A fork of Harper with local grammar checking and recorded evaluation results." />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>
<header>
 <a class="wordmark" href="#hero">Sentencekeep<span aria-hidden="true"> |</span></a>
 <nav aria-label="Main">
  <a href="#demo">Demo</a>
  <a href="#community">For communities</a>
  <a href="#install">Install</a>
  <a href="/deploy">Self-host</a>
  <a href="/privacy">Privacy</a>
  <a href="#comparison">Compare tools</a>
  <a href="#faq">FAQ</a>
  <button class="text-button" onclick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>{dark ? 'Light theme' : 'Dark theme'}</button>
 </nav>
</header>
<main id="main">
 <Hero engineBytes={data.engineBytes} />
 <Community />
 <Install downloads={data.downloads} />
 <Comparison />
 <Faq />
 <details id="evidence" class="evidence">
  <summary>Recorded measurements and changes from Harper</summary>
  <p>These are recorded development checks. They are not a guarantee for every browser, website or organization.</p>
  <Changes checkout={data.checkout} />
  <Measurements metrics={data.metrics} />
 </details>
</main>
<Footer />
