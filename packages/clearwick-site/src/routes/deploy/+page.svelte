<svelte:head><title>Self-host Sentencekeep</title><meta name="description" content="Build and serve Sentencekeep as a static website on infrastructure you control." /></svelte:head>
<main>
	<p><a href="/">Back to Sentencekeep</a></p>
	<section>
		<h1>Self-host Sentencekeep</h1>
		<p>The website builds to static files. It needs no database, application server or analytics account. The grammar demo runs in the visitor's browser.</p>
		<h2>Build from this repository</h2>
		<p>Use the pinned pnpm version, Rust and wasm-pack. If the generated Harper packages are absent, build them first using the repository's two-step WASM build.</p>
		<pre><code>{`pnpm install --frozen-lockfile
Push-Location harper-wasm
wasm-pack build --target web --out-name harper_wasm --out-dir pkg -- --locked
wasm-pack build --target web --out-name harper_wasm_slim --out-dir pkg --no-default-features -- --locked
Pop-Location
pnpm --filter harper.js exec vite build
pnpm --filter lint-framework build
pnpm --filter harper.js build
pnpm --filter clearwick-site check
pnpm --filter clearwick-site build`}</code></pre>
		<p>The output is <code>packages/clearwick-site/build</code>. Keep the entire directory, including <code>_app</code>, the WASM asset, <code>privacy.html</code>, <code>deploy.html</code> and <code>notice.txt</code>.</p>
		<h2>Serve the output</h2>
		<p>Serve the directory over HTTPS. Use <code>application/wasm</code> for WASM files. Enable compression if your server supports it. Keep HTML revalidated so it points to the current assets; hashed files under <code>_app/immutable</code> can have long cache lifetimes.</p>
		<p>The repository includes a Caddy configuration in <code>packages/clearwick-site/deploy/Caddyfile</code>. Set <code>CLEARWICK_SITE_ADDRESS</code> to your hostname and <code>CLEARWICK_SITE_ROOT</code> to the absolute build directory. Configure DNS and firewall access on your own server before starting it.</p>
		<h2>Verify before sharing</h2>
		<ol>
			<li>Open the homepage, privacy page and this guide directly, including after a reload.</li>
			<li>Load the editor engine, check the sample and apply a real suggestion.</li>
			<li>Confirm engine requests stay on your hostname and WASM is served as a file.</li>
			<li>Review your server's access logs, retention and published privacy contact.</li>
			<li>Keep the license and attribution notice with redistributed builds.</li>
		</ol>
		<h2>Website hosting and extension distribution</h2>
		<p>Hosting this website does not install the extension. A managed browser rollout or a Chrome Web Store listing is a separate release. No store listing is available from this site yet.</p>
		<p><a href="/privacy">Read the data-handling details</a></p>
	</section>
</main>
