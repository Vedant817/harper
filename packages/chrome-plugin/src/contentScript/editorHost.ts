/** True for search fields, controls inside `role="search"`, or Gmail's search box. */
export function isSearchInput(element: Element): boolean {
	if (element instanceof HTMLInputElement) {
		const type = (element.getAttribute('type') ?? 'text').toLowerCase();
		if (type === 'search') {
			return true;
		}
	}

	let current: Node | null = element;
	while (current) {
		if (current instanceof Element) {
			const role = current.getAttribute('role')?.toLowerCase();
			if (role === 'search' || role === 'searchbox') {
				return true;
			}
		}

		if (current instanceof ShadowRoot) {
			current = current.host;
			continue;
		}

		current = current.parentNode;
	}

	if (window.location.hostname === 'mail.google.com' && element instanceof HTMLInputElement) {
		if (
			element.id === 'search' ||
			element.name === 'q' ||
			element.closest('#aso_search_form_anchor') != null
		) {
			return true;
		}

		const labels = [
			element.getAttribute('aria-label'),
			element.getAttribute('placeholder'),
			...Array.from(element.labels ?? []).map((label) => label.textContent),
		];
		if (labels.some((value) => value != null && /\bsearch\b/i.test(value))) {
			return true;
		}
	}

	return false;
}

/** A real editor. `spellcheck="false"` does not disqualify it. */
export function isEditorHost(element: Element): element is HTMLElement {
	if (!(element instanceof HTMLElement)) {
		return false;
	}

	if (element.getAttribute('data-enable-grammarly') === 'false' || isSearchInput(element)) {
		return false;
	}

	if (element instanceof HTMLTextAreaElement) {
		return !element.disabled && !element.readOnly;
	}

	if (element instanceof HTMLInputElement) {
		const type = (element.getAttribute('type') ?? 'text').toLowerCase();
		if (type !== 'text' && type !== '') {
			return false;
		}

		return !element.disabled && !element.readOnly;
	}

	const editable = element.getAttribute('contenteditable');
	return editable === '' || editable === 'true' || editable === 'plaintext-only';
}

/**
 * The editing host that owns the document's active element.
 * Open shadow roots are followed. A closed shadow root stops the walk.
 */
export function focusedEditor(): HTMLElement | null {
	let current: Element | null = document.activeElement;
	const seen = new Set<Element>();

	while (current && !seen.has(current)) {
		seen.add(current);
		const inner = current.shadowRoot?.activeElement;
		if (!inner) {
			break;
		}

		current = inner;
	}

	return editorHostFromNode(current);
}

/** Walk up through open shadow roots to the editing host that contains `node`. */
export function editorHostFromNode(node: Node | null): HTMLElement | null {
	let current: Node | null = node;

	while (current) {
		if (current instanceof HTMLElement && isEditorHost(current)) {
			return current;
		}

		if (current instanceof ShadowRoot) {
			current = current.host;
			continue;
		}

		current = current.parentNode;
	}

	return null;
}

/** Light DOM plus every open shadow root. Closed roots are unreachable. */
export function querySelectorAllDeep<T extends Element>(root: ParentNode, selector: string): T[] {
	const found: T[] = [];

	const visit = (parent: ParentNode) => {
		parent.querySelectorAll<T>(selector).forEach((element) => {
			found.push(element);
		});

		parent.querySelectorAll<Element>('*').forEach((element) => {
			if (element.shadowRoot) {
				visit(element.shadowRoot);
			}
		});
	};

	visit(root);
	return found;
}
