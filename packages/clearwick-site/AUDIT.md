# Sentencekeep verification notes

The product website uses a real harper.js worker. The engine starts on editor interaction or its explicit load button, never on initial page load. WASM ships as a file. The site fetches it once without HTTP caching and shares its bytes with the worker to avoid concurrent cache-write failures observed in production Chromium.

Chrome and Firefox ZIP downloads have build-time integrity checks. Browser downloads are checked against the published SHA256 metadata. Firefox is labelled as unsigned temporary testing; Zen runtime smoke coverage is distinct from the unavailable Playwright Firefox suite.

The homepage retains the original report dates, raw load samples, upstream quality attribution and known layout limitations. Optional model and upstream feedback connections are disclosed. No paid plan, store listing or enterprise administration feature is claimed.

The site passed svelte-check, the production build and scoped Biome. Browser checks cover responsive widths, both themes, axe, real suggestion application, network requests and archive integrity. TestSprite and CodeRabbit are run separately; their limitations and findings are reported rather than counted as a universal certification.

Source is published on the personal/harper-extension branch. The static website was deployed to the owner's dedicated Vercel project. Root LICENSE and NOTICE remain byte-identical.
