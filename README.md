# Sentencekeep

Grammar checking that runs on your device. Sentencekeep is an independent fork of Harper.

## Relationship to Harper / Credits

Sentencekeep is an independent fork of [Harper by Automattic](https://github.com/Automattic/harper), licensed under [Apache-2.0](LICENSE). Not affiliated with or endorsed by Automattic. See [NOTICE](NOTICE). Upstream contributors built the grammar engine and integrations this fork depends on.

Internal crate, npm package, binary and environment-variable names remain unchanged to keep upstream merges clean: `harper.js`, `harper-core`, `HARPER_PERSONAL`, and `HARPER_PERSONAL_EVAL` still apply. VS Code, Obsidian, WordPress and the upstream `packages/web` site retain their names.

## Names that still say Harper

The controls `Turn Harper on`, `Turn Harper off`, and `Enjoying Harper? A quick review helps a lot.` retain their names. `review_banner.spec.ts` asserts those strings. Tests were not changed to match the rebrand.

## What's different

- Opt-in direct-question punctuation with heading exclusions: `harper-core/src/linting/personal_direct_question.rs`.
- Editor discovery, shadow-root handling, focus handoff, pasted text and unfocused Gmail/LinkedIn drafts: `packages/chrome-plugin/src/contentScript/{editorHost,index,lintPage}.ts`.
- Search fields are deliberately excluded from highlights, covered by `search_inputs.html` and `personal_acceptance.spec.ts`.
- The personal regression suite runs in a Node Vitest project; opt in with `HARPER_PERSONAL_EVAL=1`.
- Reproducible local evaluation: `eval/run_extension.py`, `eval/run_personal.py`, `eval/run_gec.py`.

Grammar checking runs locally. Selection polish and idle polish can send text to a user-configured model endpoint; both default to off and the endpoint defaults to empty (`personalPolish.ts:56-64`). User-submitted domain feedback and problematic-lint reports send the entered fields to Harper's service (`DomainReview.svelte:27-34`, `ReportProblematicLint.svelte:22-30`).

## Benchmarks

See the [site instructions](packages/clearwick-site/README.md) and [machine-readable reports](eval/reports/). The site imports report data at build time and shows all recorded load runs. The [known failures](eval/reports/round10_known_failures.md) disclose Windows layout failures reproduced on pristine upstream. These figures do not establish superiority over commercial products.

Recorded checks include 16/16 extension gates and 31/31 personal cases. The default browser suite ran 212 tests and skipped 31 opt-in cases. All load-run samples, including the newer runs, are recorded in [clearwick-evidence.json](eval/reports/clearwick-evidence.json). The CWEB-S scores are unchanged from upstream Harper.

The maintained fork source is on the `personal/harper-extension` branch. The hosted product website is https://sentencekeep.vercel.app.

## Run the website locally

Install workspace dependencies with pnpm, then:

```sh
pnpm --filter clearwick-site dev
pnpm --filter clearwick-site build
pnpm --filter clearwick-site preview
```

The independent static SvelteKit package in `packages/clearwick-site` needs no database or analytics service. Build `harper.js` first if its generated output is absent. Repository naming is handled separately; this checkout keeps the existing remotes.

## Build the Chrome extension

Use the existing Rust, wasm-pack and pnpm toolchain. In PowerShell:

```powershell
$env:TARGET_BROWSER = 'chrome'
$env:HARPER_PERSONAL = '1'
pnpm install --frozen-lockfile
Push-Location harper-wasm
wasm-pack build --target web --out-name harper_wasm --out-dir pkg -- --locked
wasm-pack build --target web --out-name harper_wasm_slim --out-dir pkg --no-default-features -- --locked
Pop-Location
pnpm --filter harper.js exec vite build
pnpm --filter lint-framework build
pnpm --filter harper.js build
pnpm --filter components build
pnpm --filter chrome-plugin build
```

Enable Developer mode in `chrome://extensions`, choose **Load unpacked**, and select `packages/chrome-plugin/build`. No Sentencekeep Web Store listing exists. The upstream contributor documentation below covers toolchain setup and development.

## Language Support

Harper currently only supports English, but the core is extensible to support other languages, so we welcome contributions that allow for other language support.

## Performance Issues

We consider long lint times bugs.
If you encounter any significant performance issues, please create an issue on the topic.

If you find a fix to any performance issue, we would appreciate the contribution.
Just please make sure to read [our contribution guidelines first.](https://writewithharper.com/docs/contributors/introduction)

## Links

- [Frequently Asked Questions](https://writewithharper.com/#faqs)
- [Obsidian Documentation](https://writewithharper.com/docs/integrations/obsidian)
- [`harper-ls` Documentation](https://writewithharper.com/docs/integrations/language-server)
- Supported Editors' Documentation
  - [Visual Studio Code](https://writewithharper.com/docs/integrations/visual-studio-code)
  - [Neovim](https://writewithharper.com/docs/integrations/neovim)
  - [Helix](https://writewithharper.com/docs/integrations/helix)
  - [Emacs](https://writewithharper.com/docs/integrations/emacs)
  - [Zed](https://writewithharper.com/docs/integrations/zed)
- [`harper.js` Documentation](https://writewithharper.com/docs/harperjs/introduction)
- [Official Discord Server](https://discord.com/invite/JBqcAaKrzQ)

## Huge Thanks

This project would not be possible without the hard work from those who [contribute](https://writewithharper.com/docs/contributors/introduction).

<a href="https://github.com/automattic/harper/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=automattic/harper" />
</a>

Harper's logo was designed by [Lukas Werner](https://lukaswerner.com/).
