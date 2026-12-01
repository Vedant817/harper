<script lang="ts">
import type { Download } from '$lib/downloads.server';
import { SOURCE_URL } from '$lib/site';

let { downloads }: { downloads: Download[] } = $props();
let browser = $state('chrome');
let copyStatus = $state('');
const browsers: Record<string, { name: string; address: string; family: 'chrome' | 'firefox' }> = {
	chrome: { name: 'Chrome', address: 'chrome://extensions', family: 'chrome' },
	edge: { name: 'Edge', address: 'edge://extensions', family: 'chrome' },
	brave: { name: 'Brave', address: 'brave://extensions', family: 'chrome' },
	zen: { name: 'Zen', address: 'about:debugging#/runtime/this-firefox', family: 'firefox' },
	firefox: { name: 'Firefox', address: 'about:debugging#/runtime/this-firefox', family: 'firefox' },
};
const choice = $derived(browsers[browser]);
async function copyAddress() {
	try {
		await navigator.clipboard.writeText(choice.address);
		copyStatus = 'Address copied. Paste it into your browser address bar.';
	} catch {
		copyStatus = 'Select the address below, copy it, then paste it into your browser address bar.';
	}
}
const extension = `$env:TARGET_BROWSER = 'chrome'
$env:HARPER_PERSONAL = '1'
pnpm install --frozen-lockfile
Push-Location harper-wasm
wasm-pack build --target web --out-name harper_wasm --out-dir pkg -- --locked
wasm-pack build --target web --out-name harper_wasm_slim --out-dir pkg --no-default-features -- --locked
Pop-Location
pnpm --filter harper.js exec vite build
pnpm --filter lint-framework build
pnpm --filter harper.js build
pnpm --filter components build
pnpm --filter chrome-plugin build`;
const library = `import { WorkerLinter } from 'harper.js';
import { slimBinary } from 'harper.js/slimBinary';
const linter = new WorkerLinter({ binary: slimBinary });
const issues = await linter.lint('This is an useful draft.');`;
</script>
<section id="install" aria-labelledby="install-title">
 <h2 id="install-title">Add Sentencekeep to your browser</h2>
 <p>Free to download. No account needed for local grammar checking. Installation takes a few manual steps because this extension is not in a browser store.</p>
 <div class="install-guide">
  <label for="browser-choice">Which browser do you use?</label>
  <select id="browser-choice" bind:value={browser} onchange={() => copyStatus = ''}>
   {#each Object.entries(browsers) as [id, item]}<option value={id}>{item.name}</option>{/each}
  </select>
  {#if choice.family === 'firefox'}<p class="notice"><strong>Testing only in {choice.name}.</strong> This unsigned add-on is removed when you restart the browser. A regular Firefox release needs Mozilla signing before it can stay installed.</p>{/if}
  {#if browser === 'edge' || browser === 'brave'}<p class="notice">These are installation instructions for {choice.name}. This browser has not yet been separately tested.</p>{/if}
  <ol class="install-steps">
   <li><h3>Download the file for {choice.name}</h3><p>A ZIP is a folder packed into one downloadable file.</p>
    {#each downloads.filter(item => item.browser === choice.family) as release}
     <a class="primary-link" href={`/downloads/${release.file}`} download={release.file}>Download {choice.family === 'chrome' ? 'Chrome extension' : 'Firefox testing extension'} (ZIP)</a>
     <p class="note">Works with the {choice.family === 'chrome' ? 'Chrome-family' : 'Firefox-family'} instructions below. Download size: {(release.bytes / 1_000_000).toFixed(1)} MB.</p>
    {:else}<p>Downloads are not available in this build. See the source-build instructions below.</p>{/each}
   </li>
   <li><h3>Open your browser's extension page</h3><p>Copy this address and paste it into the address bar at the top of {choice.name}. Browser settings pages cannot be opened from a website link.</p>
    <div class="copy-address"><code>{choice.address}</code><button onclick={copyAddress}>Copy address</button></div><p class="note" role="status">{copyStatus}</p>
   </li>
   <li><h3>{choice.family === 'chrome' ? 'Unpack the ZIP and load the folder' : 'Load the temporary add-on'}</h3>
    {#if choice.family === 'chrome'}<p>In your Downloads folder, right-click the ZIP and choose <strong>Extract all</strong> (or your computer's unzip command). On the browser page, turn on <strong>Developer mode</strong>, choose <strong>Load unpacked</strong>, then select the extracted folder containing <code>manifest.json</code>.</p>
    {:else}<p>Choose <strong>Load Temporary Add-on</strong> and select the downloaded ZIP. Do not disable your browser's signature protections.</p>{/if}
   </li>
   <li><h3>Try it where you write</h3><p>Open a normal webpage with a text box and type a sentence. Click an underline to review a suggestion. Browser settings pages and some protected pages cannot be checked.</p></li>
  </ol>
  <p class="note">{choice.family === 'chrome' ? 'Keep the extracted folder. To update, download a new ZIP, replace its contents and press Reload on the browser extensions page.' : 'You must load this testing add-on again after restarting. Signing is required for a permanent Firefox installation.'} Your organization may block manual installation.</p>
 </div>
 <p><a href="https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/">Why Firefox signing is required</a></p>
 <details class="technical-details"><summary>Download versions and file checks</summary><p>File checks help confirm a download is complete. You do not need these values for the installation steps above.</p>
  {#each downloads as release}<p><strong>{release.browser === 'chrome' ? 'Chrome' : 'Firefox testing'}, version {release.version}</strong>, {release.bytes.toLocaleString('en-US')} bytes. SHA256: <code>{release.sha256}</code></p>{/each}
 </details>
 <details class="technical-details"><summary>For developers: build from source and JavaScript API</summary>
  <h3>Build the Chrome extension</h3><p>Install Rust, wasm-pack, Node and pnpm. Run these PowerShell commands from the repository root. The first Vite pass creates the types needed by the shared packages; the final build runs the full type check.</p><pre><code>{extension}</code></pre>
  <p>Load <code>packages/chrome-plugin/build</code> as an unpacked extension. <a href={SOURCE_URL}>View source</a>.</p>
  <h3>Use the grammar engine in your own application</h3><pre><code>{library}</code></pre><a href="https://writewithharper.com/docs/harperjs/introduction">Harper API documentation</a>
 </details>
</section>
