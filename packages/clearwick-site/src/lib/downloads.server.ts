import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type Download = {
	browser: 'chrome' | 'firefox';
	version: string;
	file: string;
	bytes: number;
	sha256: string;
};

export function loadDownloads(): Download[] {
	const folder = resolve('static/downloads');
	const manifest = resolve(folder, 'releases.json');
	if (!existsSync(manifest)) {
		if (process.env.REQUIRE_EXTENSION_DOWNLOADS === '1') {
			throw new Error('Build and package both extension downloads before deploying.');
		}
		return [];
	}
	const records: unknown = JSON.parse(readFileSync(manifest, 'utf8'));
	if (!Array.isArray(records) || records.length !== 2)
		throw new Error('Expected two download records.');
	const browsers = new Set<string>();
	for (const record of records) {
		if (
			!record ||
			!['chrome', 'firefox'].includes(record.browser) ||
			browsers.has(record.browser)
		) {
			throw new Error('Invalid or duplicate download browser.');
		}
		browsers.add(record.browser);
		if (typeof record.version !== 'string' || !/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(record.version)) {
			throw new Error('Invalid download version.');
		}
		if (record.file !== `sentencekeep-${record.browser}-${record.version}.zip`) {
			throw new Error('Invalid download filename.');
		}
		const archive = readFileSync(resolve(folder, record.file));
		if (
			archive.length !== record.bytes ||
			createHash('sha256').update(archive).digest('hex') !== record.sha256
		) {
			throw new Error(`Download integrity check failed: ${record.file}`);
		}
	}
	return records;
}
