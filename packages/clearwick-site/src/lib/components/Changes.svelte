<script lang="ts">
let { checkout }: { checkout: { head: string; base: string; builtAt: string; dirty: boolean } } =
	$props();
const changes = [
	[
		'Direct-question punctuation',
		'harper-core/src/linting/personal_direct_question.rs',
		'Rust tests cover questions and heading exclusions. The rule is opt-in.',
	],
	[
		'Editor discovery and focus handoff',
		'packages/chrome-plugin/src/contentScript/editorHost.ts, index.ts, lintPage.ts',
		'personal_acceptance.spec.ts covers paste, shadow roots and unfocused Gmail/LinkedIn draft fixtures.',
	],
	[
		'Search fields excluded from linting',
		'packages/chrome-plugin/src/contentScript/editorHost.ts',
		'search_inputs.html and personal_acceptance.spec.ts check focused search fields and draft highlights.',
	],
	[
		'Personal regression project',
		'packages/harper.js/vite.config.ts',
		'personalCases.test.ts runs in Node when HARPER_PERSONAL_EVAL=1.',
	],
	[
		'Reproducible evaluation',
		'eval/run_extension.py, eval/run_personal.py, eval/run_gec.py',
		'Scripts record extension timings, personal cases and CWEB-S edit scores.',
	],
];
</script>

<section id="changes" aria-labelledby="changes-title">
	<h2 id="changes-title">What changed from Harper</h2>
	<p>The fork retains Harper's engine. These changes cover editor handling, optional rules and evaluation.</p>
	<div class="table-container">
		<table>
			<colgroup>
				<col style="width: 24%" />
				<col style="width: 43%" />
				<col style="width: 33%" />
			</colgroup>
			<caption>Changes built from {checkout.head}{checkout.dirty ? ", with local changes" : ""}, compared with {checkout.base}. Built {checkout.builtAt}. Implementation paths are shown below.</caption>
			<thead>
				<tr>
					<th scope="col">Change</th>
					<th scope="col">Where it lives</th>
					<th scope="col">How it is tested</th>
				</tr>
			</thead>
			<tbody>
				{#each changes as [change, path, test]}
					<tr>
						<th scope="row" data-label="Change">{change}</th>
						<td data-label="Where it lives">
							<code>{path}</code>
						</td>
						<td data-label="How it is tested">{test}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>
