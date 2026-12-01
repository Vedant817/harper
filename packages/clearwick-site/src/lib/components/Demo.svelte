<script lang="ts">
import type { Lint, Linter } from 'harper.js';
import { onMount } from 'svelte';

let { engineBytes }: { engineBytes: number } = $props();
const engineLabel = $derived(`Load engine now (about ${Math.ceil(engineBytes / 1_000_000)} MB)`);

let text = $state(
	'Our small team has an idea worth sharing. This is an useful place to begin.\nCan we make this clearer',
);
let lints = $state<Lint[]>([]);
let selected = $state<number | null>(null);
let status = $state('Engine not loaded. Start typing or use the load button.');
let personal = $state(false);
let ready = $state(false);
let external = $state(0);
let linter: Linter | undefined;
let engineUrl: string | undefined;
let loading = $state<Promise<void> | undefined>();
let timer: ReturnType<typeof setTimeout>;
let revision = 0;
let baseline = Number.POSITIVE_INFINITY;
let editor: HTMLTextAreaElement;
let mirror: HTMLDivElement;
let stopped = false;
const parts = $derived.by(() => {
	const output: { text: string; problem: boolean }[] = [];
	let end = 0;
	for (const lint of [...lints].sort((a, b) => a.span().start - b.span().start)) {
		const span = lint.span();
		if (span.start < end) continue;
		output.push({ text: text.slice(end, span.start), problem: false });
		output.push({ text: text.slice(span.start, span.end), problem: true });
		end = span.end;
	}
	output.push({ text: `${text.slice(end)}\n`, problem: false });
	return output;
});
function countResources() {
	external = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter(
		(entry) => entry.startTime >= baseline && new URL(entry.name).origin !== location.origin,
	).length;
}
async function check() {
	if (!linter) return;
	const version = ++revision;
	try {
		const result = await linter.lint(text);
		if (stopped || version !== revision) return;
		lints = result;
		selected = null;
		status = `Issues found: ${result.length}`;
		countResources();
	} catch (error) {
		status = `Checking failed: ${String(error)}`;
	}
}
function start() {
	if (ready || stopped) return Promise.resolve();
	if (loading) return loading;
	loading = (async () => {
		status = 'Loading the grammar engine';
		try {
			const [{ WorkerLinter, createBinaryModuleFromUrl }, { slimBinary }] = await Promise.all([
				import('harper.js'),
				import('harper.js/slimBinary'),
			]);
			// Fetch once so the main thread and worker share bytes without concurrent HTTP cache writes.
			const response = await fetch(slimBinary.url, { cache: 'no-store' });
			if (!response.ok) throw new Error(`Engine download failed (${response.status})`);
			const binary = await response.blob();
			if (stopped) return;
			engineUrl = URL.createObjectURL(binary);
			linter = new WorkerLinter({ binary: createBinaryModuleFromUrl(engineUrl, 'slim') });
			await linter.setup();
			if (stopped) {
				await linter.dispose();
				return;
			}
			const config = await linter.getLintConfig();
			personal = 'PersonalDirectQuestion' in config;
			if (personal) await linter.setLintConfig({ ...config, PersonalDirectQuestion: true });
			baseline = performance.now();
			ready = true;
			await check();
		} catch (error) {
			status =
				'The grammar checker could not load. Check your connection, then press the load button to try again.';
			console.error('Grammar engine load failed', error);
			await linter?.dispose().catch(() => {});
			linter = undefined;
			if (engineUrl) URL.revokeObjectURL(engineUrl);
			engineUrl = undefined;
			loading = undefined;
		}
	})();
	return loading;
}
function edited() {
	clearTimeout(timer);
	revision++;
	lints = [];
	selected = null;
	timer = setTimeout(() => void check(), 180);
}
async function apply(lint: Lint, index: number) {
	if (!linter) return;
	const version = revision;
	const draft = text;
	const replacement = await linter.applySuggestion(draft, lint, lint.suggestions()[index]);
	if (stopped || version !== revision || text !== draft) return;
	revision++;
	text = replacement;
	lints = [];
	selected = null;
	await check();
	editor.focus();
}
onMount(() => {
	const resources = new PerformanceObserver(countResources);
	resources.observe({ type: 'resource', buffered: true });
	return () => {
		stopped = true;
		resources.disconnect();
		clearTimeout(timer);
		void Promise.resolve(linter?.dispose()).finally(() => {
			if (engineUrl) URL.revokeObjectURL(engineUrl);
		});
	};
});
</script>

<div id="demo" class="demo" role="region" aria-labelledby="demo-title">
 <h2 id="demo-title">Demo</h2>
 <label for="draft">Edit the sample text</label>
 <div class="editor">
  <div class="mirror" aria-hidden="true" bind:this={mirror}>
   {#each parts as part}{#if part.problem}<span class="problem">{part.text}</span>{:else}{part.text}{/if}{/each}
  </div>
  <textarea id="draft" bind:this={editor} bind:value={text} oninput={edited} onfocus={() => void start()} onclick={() => void start()} onkeydown={() => void start()} onpaste={() => void start()} onscroll={() => { mirror.scrollTop = editor.scrollTop; mirror.scrollLeft = editor.scrollLeft; }} spellcheck="false" wrap="soft" aria-describedby="editor-status"></textarea>
 </div>
 <p id="editor-status" role="status">{status}</p>
 {#if !loading && !ready}<button class="suggestion" onclick={() => void start()}>{engineLabel}</button>{/if}
 {#if ready}<p class="note">External requests after load: {external} (Resource Timing). This counts recorded resource entries after engine setup. It does not measure request bodies, WebSocket frames or beacons and is not a privacy audit.</p>{/if}
 {#if ready && !personal}<p>The direct-question rule is unavailable in this build.</p>{/if}
 {#if lints.length > 0}
  <h3>Issues</h3>
  <ol class="issues">
   {#each lints as lint, i}
    <li>
     <button class="text-button" aria-expanded={selected === i} aria-controls={`suggestions-${i}`} onclick={() => selected = selected === i ? null : i}>{lint.message()}</button>
     <div id={`suggestions-${i}`} hidden={selected !== i}>
      {#each lint.suggestions() as suggestion, index}<button class="suggestion" onclick={() => void apply(lint, index)}>Replace with "{suggestion.get_replacement_text()}"</button>{/each}
     </div>
    </li>
   {/each}
  </ol>
 {/if}
</div>
