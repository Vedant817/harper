<script lang="ts">
import { SOURCE_URL } from '$lib/site';

let { engineBytes }: { engineBytes: number } = $props();

import Demo from './Demo.svelte';
</script>

<section id="hero" aria-labelledby="hero-title">
	<div class="hero-grid">
		<div>
			<h1 id="hero-title">Check your writing on your device</h1>
			<p>Sentencekeep checks English grammar in your browser. The grammar engine runs locally, so a draft does not need a trip to a checking server.</p>
			<p>A community fork of Harper, available to build and use for free.</p>
			<nav aria-label="Get started">
				<a class="primary-link" href="#install">Download the extension</a>
				<a href="#demo">Try the editor</a>
				<a href={SOURCE_URL}>View source</a>
			</nav>
			<p class="note">Manual installation, without a store account. Optional model features and feedback forms have separate data flows. <a href="/privacy">Read the privacy details</a>.</p>
		</div>
		<Demo {engineBytes} />
	</div>
</section>
