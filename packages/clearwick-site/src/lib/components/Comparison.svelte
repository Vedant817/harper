<script lang="ts">
import { asOf, comparison } from '$lib/comparison';
</script>

<section id="comparison" aria-labelledby="comparison-title">
	<h2 id="comparison-title">Which writing tool fits your needs?</h2>
	<p>Start with where your writing is checked, how you install the tool and what it costs. We have not compared how accurately or quickly these tools check grammar.</p><p><strong>Sentencekeep uses Harper's grammar engine.</strong> This fork adds editor-handling changes and community development. Recorded grammar-quality results match Harper.</p>
	<table>
		<caption>Sentencekeep entries describe this checkout. Vendor cells link their sources. “Not verified” means we do not have a source for that answer. It does not mean “No”. Vendor sources were checked {asOf}.</caption>
		<thead>
			<tr>
				<th scope="col">Your question</th>
				<th scope="col">Sentencekeep</th>
				<th scope="col">Harper</th>
				<th scope="col">LanguageTool</th>
				<th scope="col">Grammarly</th>
			</tr>
		</thead>
		<tbody>
			{#each comparison as row}
				<tr>
					<th scope="row" data-label="Your question">{row.dimension}</th>
					<td data-label="Sentencekeep">{row.clearwick}</td>
					{#each [row.harper, row.lt, row.grammarly] as cell, i}
						{#if cell}
						<td data-label={['Harper','LanguageTool','Grammarly'][i]}>
							<a href={cell.url}>{cell.label}</a>
							<span class="checked-date">Checked {asOf}</span>
						</td>
						{:else}<td data-label={['Harper','LanguageTool','Grammarly'][i]}>Not verified</td>{/if}
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
<p class="note">Open source means you can inspect and modify the source code under its licence. Self-hosting means running a website or service on a computer you control. A paid plan does not by itself establish better grammar accuracy.</p>
</section>
