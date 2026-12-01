import evidence from '../../../../eval/reports/clearwick-evidence.json';
import extension from '../../../../eval/reports/extension-summary.json';
import gec from '../../../../eval/reports/gec.json';
import personal from '../../../../eval/reports/personal.json';

function required(value: unknown, path: string): unknown {
	let cursor: unknown = value;
	for (const key of path.split('.')) {
		if (cursor === null || typeof cursor !== 'object' || !(key in cursor)) {
			throw new Error(`Missing measurement key: ${path}`);
		}
		cursor = (cursor as Record<string, unknown>)[key];
	}
	return cursor;
}
function numberAt(value: unknown, path: string): number {
	const result = required(value, path);
	if (typeof result !== 'number' || !Number.isFinite(result)) {
		throw new Error(`Invalid measurement: ${path}`);
	}
	return result;
}
export const loadKeys = ['gmailLoadMs', 'gmailUnfocusedMs', 'linkedinUnfocusedMs'] as const;
for (const entry of [
	...evidence.loadRuns,
	...evidence.launchAttempts,
	evidence.tests,
	evidence.personalRun,
	evidence.bundle,
	evidence.recordedChecks,
	evidence.machine,
]) {
	for (const key of ['value', 'sourceLog', 'sourceLogSha256', 'measuredAt', 'command'])
		required(entry, key);
}
for (const run of evidence.loadRuns) {
	for (const key of loadKeys) numberAt(run, `value.medians.${key}`);
	for (const sample of run.value.samples) {
		for (const key of loadKeys) numberAt(sample, key);
	}
}
for (const path of ['value.defaultPassed', 'value.defaultSkipped']) numberAt(evidence.tests, path);
for (const path of ['value.passed', 'value.total']) numberAt(evidence.personalRun, path);
for (const path of ['value.bytes', 'value.dataUris']) numberAt(evidence.bundle, path);
for (const index of [7, 8, 9]) required(extension, `checks.${index}.check`);
required(personal, 'generatedAt');
required(personal, 'cases');
required(gec, 'generatedAt');
const quality = {
	precision: numberAt(gec, 'corpora.cweb-s-dev.precision'),
	recall: numberAt(gec, 'corpora.cweb-s-dev.recall'),
	f05: numberAt(gec, 'corpora.cweb-s-dev.f05'),
	date: gec.generatedAt,
};
export const metrics = {
	evidence: {
		loadRuns: evidence.loadRuns,
		tests: evidence.tests,
		bundle: evidence.bundle,
		recordedChecks: evidence.recordedChecks,
		machine: evidence.machine,
		launchAttempts: evidence.launchAttempts,
		personalRun: evidence.personalRun,
	},
	loadKeys,
	labels: extension.checks.slice(7, 10).map((check) => check.check),
	budget: numberAt(extension, 'checks.0.limit'),
	gates: {
		passed: extension.checks.filter((check) => check.pass).length,
		total: extension.checks.length,
	},
	personal: {
		passed: personal.cases.filter((test) => test.pass).length,
		total: personal.cases.length,
		date: personal.generatedAt,
	},
	quality,
};
export type Metrics = typeof metrics;
