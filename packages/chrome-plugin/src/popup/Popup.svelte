<script lang="ts">
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { Button, Link } from 'components';
import Fa from 'svelte-fa';
import logo from '/logo.png';
import { main, type PopupState } from '../PopupState';
import { HARPER_PERSONAL } from '../personal';
import DomainReview from './DomainReview.svelte';
import Main from './Main.svelte';
import Onboarding from './Onboarding.svelte';
import ReportProblematicLint from './ReportProblematicLint.svelte';

let popupState: PopupState = $state({ page: 'main' });

let version = `v${chrome.runtime.getManifest().version}`;
const REPO_URL = 'https://github.com/Vedant817/harper';

$effect(() => {
	chrome.storage.local.get({ popupState: { page: 'onboarding' } }).then((result) => {
		const stored = result.popupState as PopupState;
		popupState = HARPER_PERSONAL && stored.page === 'domain-review' ? main() : stored;
	});
});

$effect(() => {
	chrome.storage.local.set({ popupState: $state.snapshot(popupState) });
});

function openSettings() {
	chrome.runtime?.openOptionsPage?.();
}

// Per-page heights: compact for the main view, taller for forms.
const PAGE_HEIGHTS: Record<string, number> = {
	main: HARPER_PERSONAL ? 470 : 410,
	'report-error': 580,
};
let heightPx = $derived(PAGE_HEIGHTS[popupState.page] ?? 500);
const WIDTH_PX = 340;

// Browser popups size themselves to the document, and stale CSS (e.g. #app min-h-screen) can keep
// them at the larger size. Setting the size explicitly forces the popup to resize.
$effect(() => {
	const app = document.getElementById('app'); // global CSS gives #app min-h-screen
	for (const el of [document.documentElement, document.body, app]) {
		if (!el) continue;
		el.style.width = `${WIDTH_PX}px`;
		el.style.height = `${heightPx}px`;
		el.style.minHeight = '0';
		el.style.margin = '0';
		el.style.overflow = 'hidden';
	}
});
</script>

<div
    id="harper-build"
    data-personal={HARPER_PERSONAL ? 'true' : 'false'}
    style="width: {WIDTH_PX}px; height: {heightPx}px;"
    class="font-sans flex flex-col select-none overflow-hidden rounded-xl border border-gray-200 dark:border-slate-800 dark:text-slate-100"
>
    <header
        class="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 dark:border-slate-800"
    >
        <div class="flex flex-row items-center gap-2.5">
            <img src={logo} alt="Sentencekeep, a fork of Harper" class="h-6 w-6 rounded-md" />
            <span class="text-sm font-semibold tracking-tight">Sentencekeep</span>
        </div>

        {#if popupState.page != 'main'}
            <Button
                aria-label="Back to checking status"
                class="bg-primary! text-black! hover:bg-primary/85!"
                on:click={() => {
                    popupState = main();
                }}
            >
                <Fa icon={faArrowLeft} />
            </Button>
        {:else}
            <span class="text-xs font-mono" title="Installed version">{version}</span>
        {/if}
    </header>

    <!-- Flex container ensuring children take up full available height -->
    <div class="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {#if popupState.page == 'onboarding'}
            <div class="flex h-full flex-col">
                <Onboarding
                    onConfirm={() => {
                        popupState = main();
                    }}
                />
            </div>
        {:else if popupState.page == 'main'}
            <div class="flex h-full flex-col">
                <Main
                    onReviewDomain={(works, domain) => {
                        popupState = { page: 'domain-review', works, domain, feedback: '' };
                    }}
                />
            </div>
        {:else if popupState.page == 'report-error'}
            <div class="flex h-full flex-col">
                <ReportProblematicLint
                    example={popupState.example}
                    rule_id={popupState.rule_id}
                    feedback={popupState.feedback}
                    onSubmit={() => {
                        popupState = main();
                    }}
                />
            </div>
        {:else if popupState.page == 'domain-review'}
            <div class="flex h-full flex-col">
                <DomainReview
                    works={popupState.works}
                    domain={popupState.domain}
                    feedback={popupState.feedback}
                    onSubmit={() => {
                        popupState = main();
                    }}
                />
            </div>
        {/if}
    </div>

    <footer class="flex items-center justify-center gap-6 px-3 py-2 text-sm border-t border-gray-100 rounded-b-lg bg-white/60 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100">
        <Link href={REPO_URL} target="_blank" rel="noopener" class="text-primary">GitHub</Link>
        <Link href="https://discord.com/invite/JBqcAaKrzQ" target="_blank" rel="noopener" class="text-primary">Harper Discord</Link>
        <Link href="https://writewithharper.com" target="_blank" rel="noopener" class="text-primary">Upstream</Link>
        <button type="button" class="settings-link" onclick={openSettings}>Settings</button>
    </footer>
</div>
<style>
 .settings-link { color: #0645ad; background: transparent; border: 0; cursor: pointer; padding: 4px; text-decoration: underline; }
 @media (prefers-color-scheme: dark) { .settings-link { color: #8ab4f8; } }
 #harper-build { color: #171717; background: #fafafa; font-family: "Segoe UI", system-ui, sans-serif; border-radius: 4px; }
 #harper-build :global(h1), #harper-build :global(h2), #harper-build :global(h3), #harper-build :global(button), #harper-build :global(select) { font-family: inherit; }
 #harper-build :global(a) { color: #0645ad !important; text-underline-offset: 3px; }
 #harper-build :global(.checking-action) { background: #0645ad !important; color: #fafafa !important; border-color: #0645ad !important; border-radius: 4px !important; }
 #harper-build :global(:focus-visible) { outline: 2px solid #0645ad; outline-offset: 3px; }
 @media (prefers-color-scheme: dark) {
  #harper-build { color: #fafafa; background: #171717; }
  #harper-build :global(a) { color: #8ab4f8 !important; }
  #harper-build :global(.checking-action) { color: #171717 !important; background: #8ab4f8 !important; border-color: #8ab4f8 !important; }
  #harper-build :global(:focus-visible) { outline-color: #8ab4f8; }
 }
</style>
