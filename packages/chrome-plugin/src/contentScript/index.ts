import { editorHostFromNode, focusedEditor } from './editorHost';

/**
 * Silent scout. This file is injected in every frame and must not construct the
 * linter, observe the document, or message the extension until this frame is in use.
 */
function isGoogleDocsDocument(): boolean {
	return (
		window.location.hostname === 'docs.google.com' &&
		window.location.pathname.startsWith('/document/')
	);
}

/** Mail and LinkedIn drafts stay visible without the caret being in the body. */
const UNFOCUSED_DRAFT_HOSTS = new Set(['mail.google.com', 'www.linkedin.com', 'linkedin.com']);

function allowsUnfocusedDraft(): boolean {
	return UNFOCUSED_DRAFT_HOSTS.has(window.location.hostname);
}

let arming = false;
let armed = false;
const pendingEditors = new Set<HTMLElement>();

function recordPendingEditor(target?: EventTarget | null) {
	const host = (target instanceof Node ? editorHostFromNode(target) : null) ?? focusedEditor();
	if (host) {
		pendingEditors.add(host);
	}
}

function frameShouldLint(): boolean {
	if (document.hidden || !document.hasFocus()) {
		return false;
	}

	if (isGoogleDocsDocument() || allowsUnfocusedDraft()) {
		return true;
	}

	return focusedEditor() != null;
}

function arm(target?: EventTarget | null) {
	if (armed) {
		return;
	}
	recordPendingEditor(target);
	if (arming || !frameShouldLint()) {
		return;
	}

	arming = true;
	void import('./lintPage')
		.then((mod) => {
			mod.startLintPage(Array.from(pendingEditors));
			pendingEditors.clear();
			armed = true;
			arming = false;
		})
		.catch((error: unknown) => {
			arming = false;
			console.error('Harper failed to start on this page', error);
		});
}

document.addEventListener('focusin', (event) => arm(event.composedPath()[0] ?? event.target), true);
window.addEventListener('focus', () => arm());
document.addEventListener('visibilitychange', () => {
	if (!document.hidden) {
		arm();
	}
});
arm();
