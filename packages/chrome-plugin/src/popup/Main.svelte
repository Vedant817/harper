<script lang="ts">
import { faThumbsDown, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import { Button } from 'components';
import Fa from 'svelte-fa';
import ProtocolClient from '../ProtocolClient';
import { HARPER_PERSONAL } from '../personal';
import { parsePersonalPreset } from '../personalPreset';
import type { PersonalPresetId } from '../protocol';

let { onReviewDomain }: { onReviewDomain: (works: boolean, domain: string) => void } = $props();

// UI State Flags
let loaded = $state(false);
let saving = $state(false);
let saveError = $state('');

let enabled = $state(true);
let domain = $state('');
let site = $derived(domain || 'this page');

let installDate: Date | null = $state(null);
let hasBeenReviewed: boolean | null = $state(null);
let personalPreset = $state<PersonalPresetId>('off');
let presetSaving = $state(false);
let presetStatus = $state('');
const REVIEW_URL =
	'https://chromewebstore.google.com/detail/private-grammar-checker-h/lodbfhdipoipcjmlebjbgmmgekckhpfb/reviews';

const isFirefox = isFirefoxExtension();

// Fetch all initial data concurrently before showing the UI to prevent layout flashing
Promise.all([
	getCurrentTabDomain().then(async (d) => {
		domain = d ?? '';
		enabled = await ProtocolClient.getDomainEnabled(domain);
	}),
	!isFirefox
		? ProtocolClient.getInstalledOn().then((d) => {
				if (d != null) installDate = new Date(d);
			})
		: Promise.resolve(),
	!isFirefox
		? ProtocolClient.getReviewed().then((r) => {
				hasBeenReviewed = r;
			})
		: Promise.resolve(),
	HARPER_PERSONAL
		? ProtocolClient.getPersonalPreset().then((preset) => {
				personalPreset = preset;
			})
		: Promise.resolve(),
]).then(() => {
	loaded = true;
});

/**
 * Returns the registrable domain (e.g.  "example.com") of the
 * tab that the user had open when they clicked the extension icon.
 * If the URL is unavailable (about:blank, chrome://…) it resolves to undefined.
 */
export async function getCurrentTabDomain(): Promise<string | undefined> {
	const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

	if (!tab?.url) return undefined;

	try {
		const { hostname } = new URL(tab.url);
		return hostname.replace(/^www\./, '');
	} catch {
		return undefined;
	}
}

async function toggleDomainEnabled() {
	if (saving) return;
	const previous = enabled;
	enabled = !enabled;
	saving = true;
	saveError = '';
	try {
		await ProtocolClient.setDomainEnabled(domain, enabled);
	} catch {
		enabled = previous;
		saveError = 'The setting was not saved. Try again.';
	} finally {
		saving = false;
	}
}

function openReviewPage() {
	ProtocolClient.setReviewed(true);
	chrome.tabs.create({ url: REVIEW_URL });
}

async function reviewDomain(works: boolean) {
	onReviewDomain(works, (await getCurrentTabDomain()) ?? 'unknown');
}

async function choosePreset(event: Event) {
	if (presetSaving) return;
	const previous = personalPreset;
	const next = parsePersonalPreset((event.currentTarget as HTMLSelectElement).value);
	personalPreset = next;
	presetSaving = true;
	presetStatus = 'Updating writing guidance';
	let writeCompleted = false;
	try {
		await ProtocolClient.setPersonalPreset(next);
		writeCompleted = true;
		const stored = await ProtocolClient.getPersonalPreset();
		personalPreset = stored;
		presetStatus =
			stored === next
				? 'Writing preset saved.'
				: 'Another preset is active. Review the selection above before continuing.';
	} catch {
		if (!writeCompleted) personalPreset = previous;
		presetStatus = 'Could not confirm the saved preset. Reopen settings to check, then try again.';
	} finally {
		presetSaving = false;
	}
}

function isFirefoxExtension(): boolean {
	try {
		return new URL(chrome.runtime.getURL('')).protocol === 'moz-extension:';
	} catch {
		return false;
	}
}

/** Get the number of days since a given Date. */
function daysSince(date: Date): number {
	let now = Date.now();
	let then = date.getTime();

	let msDiff = now - then;
	return msDiff / 86400000;
}
</script>

<main class="flex h-full flex-col justify-between">
    {#if loaded}
        <section class="flex flex-1 flex-col justify-center gap-3 px-5 py-5" aria-labelledby="checking-status">
            <h2 id="checking-status" class="text-lg font-semibold dark:text-white">{enabled ? 'Checking is on' : 'Checking is paused'}</h2>
            <p class="text-sm text-gray-700 dark:text-slate-200">For <strong class="[overflow-wrap:anywhere]">{site}</strong></p>
            <p class="text-sm text-gray-600 dark:text-slate-300">{enabled ? 'Write in a text box. Click an underline to review a suggestion.' : 'Your writing will not be checked on this site until you resume.'}</p>
            <Button class="checking-action min-h-11 rounded! border! border-slate-500! px-4! py-2! text-sm!" color={enabled ? 'light' : 'primary'} on:click={toggleDomainEnabled} disabled={saving} aria-pressed={enabled} aria-label={enabled ? `Turn Harper off on ${site}` : `Turn Harper on for ${site}`}>
                {saving ? 'Saving setting' : enabled ? 'Pause on this site' : 'Resume checking'}
            </Button>
            <p class="text-xs text-gray-600 dark:text-slate-300" role="status">{saveError || 'Grammar checking runs on your device.'}</p>
        </section>

        {#if HARPER_PERSONAL}
            <section class="flex shrink-0 flex-col gap-1.5 border-t border-gray-100 px-5 py-3 dark:border-slate-800">
                <label class="text-xs font-semibold text-gray-500 dark:text-slate-300" for="harper-preset">
                    Writing preset
                </label>
                <select
                    id="harper-preset"
                    disabled={presetSaving}
                    class="h-9 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    value={personalPreset}
                    onchange={choosePreset}
                >
                    <option value="off">Standard grammar</option>
                    <option value="casual">Casual</option>
                    <option value="linkedin">LinkedIn DM</option>
                    <option value="email">Email</option>
                </select>
                <p class="text-xs leading-snug text-gray-500 dark:text-slate-400">
                    Choose extra writing guidance. Standard grammar stays on. Saved only in this browser.
                </p>
                <p class="text-xs text-gray-600 dark:text-slate-300" role="status">{presetStatus}</p>
            </section>
        {:else if !isFirefox && installDate != null && daysSince(installDate) > 14 && hasBeenReviewed === false}
            <section class="flex shrink-0 flex-row items-center justify-between gap-3 bg-primary px-5 py-3 text-black">
                <div class="text-sm font-semibold leading-snug">
                    Enjoying Harper? A quick review helps a lot.
                </div>
                <Button on:click={openReviewPage}>Review</Button>
            </section>
        {:else if !HARPER_PERSONAL}
            <!-- Review Section pinned at bottom -->
            <section
                class="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-gray-100 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/50"
            >
                <p class="whitespace-nowrap text-sm font-medium dark:text-slate-200">
                    Does Harper work well here?
                </p>

                <div class="flex w-24 shrink-0 flex-row rounded-md border border-gray-200 p-0.5 dark:border-slate-700 dark:bg-slate-900">
                    <button
                        type="button"
                        aria-label="Harper works well on this site"
                        title="Works well"
                        class="flex flex-1 cursor-pointer items-center justify-center rounded-sm py-1.5 text-sm text-gray-600 transition-colors hover:bg-primary hover:text-black dark:text-gray-300 dark:hover:text-black"
                        onclick={() => reviewDomain(true)}
                    >
                        <Fa icon={faThumbsUp} />
                    </button>
                    <button
                        type="button"
                        aria-label="Harper has problems on this site"
                        title="Has problems"
                        class="flex flex-1 cursor-pointer items-center justify-center rounded-sm py-1.5 text-sm text-gray-600 transition-colors hover:bg-primary hover:text-black dark:text-gray-300 dark:hover:text-black"
                        onclick={() => reviewDomain(false)}
                    >
                        <Fa icon={faThumbsDown} />
                    </button>
                </div>
            </section>
        {/if}
    {/if}
</main>
