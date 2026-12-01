import { defineManifest } from '@crxjs/vite-plugin';
import packageData from '../package.json';
import { personalConnectSources, personalOptionalOrigins } from './personalPolish';

const isDev = process.env.NODE_ENV == 'development';

/**
 * Builds a CSP string that:
 *   • always meets the MV3 minimum (`'self' 'wasm-unsafe-eval'`)
 *   • whitelists the Vite HMR server only when `isDev` is true
 *
 * NOTE: `'unsafe-eval'` is *omitted* because Chrome blocks it outright.
 */
export function makeExtensionCSP(isDev: boolean, personal = false): string {
	const scriptSrc = ["'self'", "'wasm-unsafe-eval'"]; // minimum, cannot add more
	const objectSrc = ["'self'"]; // standard
	const connectSrc = ["'self'"]; // WebSocket goes here
	const styleSrc = ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'];
	const fontSrc = ["'self'", 'https://fonts.gstatic.com', 'data:'];

	if (isDev) {
		// `ws://` and `http://` use the same host:port → list both
		connectSrc.push('http://localhost:5173', 'ws://localhost:5173');
		// include the 127.0.0.1 loopback in case you switch hosts
		connectSrc.push('http://127.0.0.1:*', 'ws://127.0.0.1:*');
		styleSrc.push('http://localhost:5173', 'http://127.0.0.1:*');
	}

	connectSrc.push('https://writewithharper.com');
	if (personal) {
		connectSrc.push(...personalConnectSources());
	}

	// Assemble the semicolon-delimited CSP
	return `${[
		`script-src ${scriptSrc.join(' ')}`,
		`object-src ${objectSrc.join(' ')}`,
		`connect-src ${connectSrc.join(' ')}`,
		`style-src ${styleSrc.join(' ')}`,
		`font-src ${fontSrc.join(' ')}`,
	].join('; ')};`;
}

/** Personal builds may call a model the user names. Public builds stay on the store host. */
export function createManifest(personal: boolean) {
	return defineManifest({
		name: `Sentencekeep${isDev ? ' Dev' : ''}`,
		short_name: 'Sentencekeep',
		description: 'Grammar checking that runs on your device. A fork of Harper.',
		version: packageData.version,
		manifest_version: 3,
		action: {
			default_popup: 'popup.html',
		},
		options_page: 'options.html',
		browser_specific_settings: {
			gecko: {
				id: '{91696439-95cf-4b78-81e5-29ff7fa9846d}',
				strict_min_version: '146.0',
			},
		},
		background: {
			service_worker: 'src/background/index.ts',
			scripts: ['src/background/index.ts'],
			type: 'module',
		},
		content_scripts: [
			{
				matches: ['https://docs.google.com/document/*'],
				all_frames: false,
				js: ['src/contentScript/googleDocsBootstrap.js'],
				run_at: 'document_start',
				world: 'MAIN',
			},
			{
				matches: ['<all_urls>'],
				all_frames: true,
				match_about_blank: true,
				// CRXJS's manifest types do not include this Chromium manifest option.
				// @ts-expect-error Valid for Manifest V3 content scripts.
				match_origin_as_fallback: true,
				js: ['src/contentScript/index.ts'],
				run_at: 'document_idle',
			},
		],
		web_accessible_resources: [
			{
				matches: ['<all_urls>'],
				resources: [
					'wasm/harper_wasm_bg.wasm',
					'wasm/harper_wasm_slim_bg.wasm',
					'google-docs-bridge.js',
					'google-docs-protocol.js',
					'google-docs-bridge-request-handler.js',
				],
			},
		],
		icons: {
			'512': 'logo.png',
		},
		permissions: ['storage', 'tabs'],
		content_security_policy: {
			extension_pages: makeExtensionCSP(isDev, personal),
		},
		host_permissions: ['https://writewithharper.com/*'],
		...(personal ? { optional_host_permissions: personalOptionalOrigins() } : {}),
	});
}
