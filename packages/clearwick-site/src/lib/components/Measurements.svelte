<script lang="ts">
import type { Metrics } from '$lib/metrics';

let { metrics: m }: { metrics: Metrics } = $props();
const date = (value: string) => value.slice(0, 10);
const percent = (value: number) => (value * 100).toFixed(2);
</script>

<section id="measurements" aria-labelledby="measurements-title">
	<h2 id="measurements-title">Measurements</h2>
	<p>All recorded load runs are shown below. Each row includes the raw samples and median. The fixtures simulate drafts. Live Gmail and LinkedIn were not tested.</p>
	<div class="table-container">
		<table>
			<caption>Raw samples and median in milliseconds. The budget for every sample is {m.budget} ms.</caption>
			<thead>
				<tr>
					<th scope="col">Run and date</th>
					<th scope="col">Gate</th>
					<th scope="col">Samples</th>
					<th scope="col">Median</th>
					<th scope="col">Source</th>
				</tr>
			</thead>
			<tbody>
				{#each m.evidence.loadRuns as run}
					{#each m.loadKeys as key, i}
						<tr>
							<th scope="row" data-label="Run and date">{run.name}<br />{date(run.measuredAt)}</th>
							<td data-label="Gate">{m.labels[i]}</td>
							<td data-label="Samples" class="number">{run.value.samples.map(sample => sample[key]).join(', ')}</td>
							<td data-label="Median" class="number">{run.value.medians[key]}</td>
							<td data-label="Source">
								<code>eval/reports/clearwick-evidence.json</code>
							</td>
						</tr>
					{/each}
				{/each}
			</tbody>
		</table>
	</div>
	<table>
		<caption>Other recorded checks</caption>
		<thead>
			<tr>
				<th scope="col">Metric</th>
				<th scope="col">Value</th>
				<th scope="col">Source</th>
				<th scope="col">Date</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<th scope="row" data-label="Metric">Extension gates</th>
				<td data-label="Value">{m.gates.passed}/{m.gates.total} passing</td>
				<td data-label="Source">
					<code>eval/reports/extension-summary.json</code>
				</td>
				<td data-label="Date">{m.evidence.recordedChecks.measuredAt}</td>
			</tr>
			<tr>
				<th scope="row" data-label="Metric">Default browser suite</th>
				<td data-label="Value">{m.evidence.tests.value.defaultPassed} passed, {m.evidence.tests.value.defaultSkipped} opt-in cases skipped</td>
				<td data-label="Source">
					<code>eval/reports/clearwick-evidence.json</code>
				</td>
				<td data-label="Date">{m.evidence.tests.measuredAt}</td>
			</tr>
			<tr>
				<th scope="row" data-label="Metric">Opt-in personal cases, separate run</th>
				<td data-label="Value">{m.personal.passed}/{m.personal.total} passed</td>
				<td data-label="Source">
					<code>eval/reports/personal.json</code>
				</td>
				<td data-label="Date">{date(m.personal.date)}</td>
			</tr>
			<tr>
				<th scope="row" data-label="Metric">CWEB-S precision / recall / F0.5</th>
				<td data-label="Value" class="number">{percent(m.quality.precision)} / {percent(m.quality.recall)} / {percent(m.quality.f05)}</td>
				<td data-label="Source">
					<code>eval/reports/gec.json</code>
				</td>
				<td data-label="Date">{date(m.quality.date)}</td>
			</tr>
			<tr>
				<th scope="row" data-label="Metric">Largest extension JS file</th>
				<td data-label="Value" class="number">{m.evidence.bundle.value.bytes.toLocaleString('en-US')} B, {m.evidence.bundle.value.dataUris} WASM data URIs</td>
				<td data-label="Source">
					<code>eval/reports/clearwick-evidence.json</code>
				</td>
				<td data-label="Date">{m.evidence.bundle.measuredAt}</td>
			</tr>
		</tbody>
	</table>
	<p>CWEB-S results are identical to upstream Harper on the recorded evaluation. No improvement is claimed.</p>
	<p>The oversized bundle was a bug introduced on this branch and fixed. The separate WASM files match upstream's build approach.</p>
	<p>Five Windows layout specs remain PRE-EXISTING-ENV: github:25, github:45, hn:19, nested_elements:6 and simple_textarea:93. They failed identically on pristine upstream. See <code>eval/reports/round10_known_failures.md</code>.</p>
	<p class="note">{m.evidence.machine.value}. Dates identify the recorded runs, not a current performance guarantee.</p>
</section>
