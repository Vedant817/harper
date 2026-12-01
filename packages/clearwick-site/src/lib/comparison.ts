export const asOf = '2026-11-26';
const lt = 'https://languagetool.org/premium';
const grammarly = 'https://www.grammarly.com/plans';
type Cell = { label: string; url: string };
type Row = { dimension: string; clearwick: string; harper: Cell; lt: Cell; grammarly?: Cell };
export const comparison: Row[] = [
	{
		dimension: 'Is a browser extension available?',
		clearwick: 'Free ZIP, manual installation; Firefox testing only',
		harper: { label: 'Yes', url: 'https://writewithharper.com/docs/integrations/chrome-extension' },
		lt: { label: 'Yes', url: lt },
		grammarly: { label: 'Yes', url: 'https://www.grammarly.com/browser' },
	},
	{
		dimension: 'What does it cost?',
		clearwick: 'Free download and source code',
		harper: { label: 'Free', url: 'https://writewithharper.com' },
		lt: { label: 'Free and Premium', url: lt },
		grammarly: { label: 'Free and Plus (India)', url: grammarly },
	},
	{
		dimension: 'Can my writing be sent to a server?',
		clearwick: 'Only optional AI rewriting and submitted feedback',
		harper: {
			label: 'User-submitted feedback',
			url: 'https://raw.githubusercontent.com/Automattic/harper/master/packages/chrome-plugin/src/popup/DomainReview.svelte',
		},
		lt: {
			label: 'Normally sent to their server; running your own server is possible',
			url: 'https://dev.languagetool.org/http-server',
		},
		grammarly: { label: 'Yes', url: 'https://www.grammarly.com/privacy-policy' },
	},
	{
		dimension: 'Can I inspect and change the code?',
		clearwick: 'Apache-2.0 fork',
		harper: {
			label: 'Apache-2.0',
			url: 'https://raw.githubusercontent.com/Automattic/harper/master/LICENSE',
		},
		lt: {
			label: 'Core: LGPL-2.1-or-later',
			url: 'https://raw.githubusercontent.com/languagetool-org/languagetool/master/README.md',
		},
	},
	{
		dimension: 'Does normal grammar checking stay on my device?',
		clearwick: 'Yes; optional AI rewriting is separate',
		harper: {
			label: 'Yes, offline grammar',
			url: 'https://writewithharper.com/docs/integrations/chrome-extension',
		},
		lt: {
			label: 'No, their normal service checks on a server',
			url: 'https://dev.languagetool.org/http-server',
		},
	},
	{
		dimension: 'Can I run the service myself?',
		clearwick: 'Yes, static website and local grammar engine',
		harper: {
			label: 'Local development server',
			url: 'https://writewithharper.com/docs/contributors/environment',
		},
		lt: {
			label: 'Own server',
			url: 'https://raw.githubusercontent.com/languagetool-org/languagetool/master/README.md',
		},
	},
];
