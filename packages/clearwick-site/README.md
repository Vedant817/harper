# Sentencekeep website

A static SvelteKit site with a local WebAssembly demo.

Run from the repository root:

```sh
pnpm --filter clearwick-site dev
pnpm --filter clearwick-site check
pnpm --filter clearwick-site build
pnpm --filter clearwick-site preview
```

Build harper.js first if its generated output is missing. Measurements are loaded from eval/reports at build time. No site domain is configured, so canonical and absolute social URL tags are omitted. Social image metadata is also omitted.

Sentencekeep is the new working product name for Clearwick. The package name and source paths remain unchanged. The site is product-focused and the community extension is free; there is no paid Plus plan in this implementation.

## Deploy the static output on Vercel

First restore the pinned toolchain. Use the explicit full-then-slim wasm-pack commands on the Install page, build harper.js, then run the site check and build above. Both glue files must share the same pkg directory, with slim built last. Do not deploy this workspace as an ordinary Svelte-only project: it depends on generated Rust/WASM artifacts.

After the production build passes:

```powershell
Copy-Item packages/clearwick-site/deploy/vercel.json packages/clearwick-site/build/vercel.json
vercel link --cwd packages/clearwick-site/build
vercel deploy --cwd packages/clearwick-site/build
```

Choose the intended Vercel account and a dedicated project while linking. Deploy the existing static output with the Other framework preset and no install/build command. This avoids a hosted Rust compilation and does not require pushing this dirty worktree. Inspect the preview's privacy, deploy and NOTICE routes, WASM MIME type, editor interaction and network log before promoting that verified deployment to production.

Keep source maps, credentials, personal configuration, node_modules and evaluation datasets out of the deployment. Only the generated build directory should be uploaded. Review `RELEASE.md` before publishing the extension; a website deployment does not publish it.

## Verified extension downloads

Build Chrome and Firefox separately and keep both output directories. Then run:

```powershell
pnpm --filter chrome-plugin... licenses list --prod --json | Set-Content -Encoding utf8 licenses.json
pnpm --filter chrome-plugin... licenses list --json | Set-Content -Encoding utf8 bundled-licenses.json
cargo metadata --offline --locked --format-version 1 --filter-platform wasm32-unknown-unknown | Set-Content -Encoding utf8 cargo-metadata.json
cargo tree -p harper-wasm --target wasm32-unknown-unknown --edges normal,build --prefix none --format '{p}' --no-dedupe | Set-Content -Encoding utf8 cargo-tree.txt
python packages/clearwick-site/scripts/package-extensions.py --chrome-build <chrome-directory> --firefox-build <firefox-directory> --license-inventory licenses.json --bundled-inventory bundled-licenses.json --cargo-metadata cargo-metadata.json --cargo-tree cargo-tree.txt
$env:REQUIRE_EXTENSION_DOWNLOADS = "1"
pnpm --filter clearwick-site build
```

The packager validates the real manifests, WASM, resources and ZIP integrity, includes LICENSE and NOTICE, and generates SHA256 metadata. The site build rechecks the archives. Chrome installs from an extracted folder. Firefox downloads are unsigned temporary testing builds until Mozilla signs them. Generated ZIPs are ignored by git.

## Source and implementation history

The website, evaluation evidence and extension changes live on the `personal/harper-extension` branch. Clone that branch, not the upstream default branch, to reproduce this fork. Include `eval/reports/clearwick-evidence.json`; the metrics loader intentionally fails instead of inventing missing measurements. Download archives and build outputs are generated, not checked into git.

Historical fixes recovered from the dirty checkout have reconstructed author dates based on preserved file timestamps and the dated audit reports. Committer dates record when they were committed. New interface work is dated 2026-12-01. See the individual commit messages for provenance. Earlier audit statements saying nothing was committed describe those earlier rounds.

The packager supplements production notices with p-lazy, p-memoize and their runtime dependencies from the complete inventory because harper.js bundles them despite their development-dependency declarations.
