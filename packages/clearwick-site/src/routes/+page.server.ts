import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadDownloads } from '$lib/downloads.server';
import { metrics } from '$lib/metrics';

export function load() {
	return {
		metrics,
		engineBytes: statSync(resolve('../harper.js/dist/harper_wasm_slim_bg.wasm')).size,
		downloads: loadDownloads(),
		checkout: {
			head: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
			base: 'c6cb79fd',
			dirty: execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim().length > 0,
			builtAt: new Date().toISOString(),
		},
	};
}
