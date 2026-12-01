# Sentencekeep distribution

Sentencekeep is a free community fork of Harper. The working public name was checked for obvious writing-product collisions, not legally cleared as a trademark. Internal packages keep their upstream names.

Website: https://sentencekeep.vercel.app
Source: https://github.com/Vedant817/harper

## Downloads

Chrome and Firefox ZIP archives contain real production builds, separate full/slim WASM files, LICENSE, NOTICE, a fork-change notice and third-party notices. The packaging script checks resources and ZIP integrity. The site verifies archive sizes and SHA256 hashes during prerendering. Generated downloads are gitignored and must be rebuilt for a new release.

Chrome requires extraction, Developer mode and Load unpacked. Updates are manual. Edge and Brave have installation instructions but have not been separately tested.

The Firefox archive is unsigned and intended for temporary testing. The archive was loaded in an isolated Zen 1.24.3b profile and produced a real underline for a typed grammar error. This is a smoke check, not the full Firefox Playwright suite. Persistent installation in regular Firefox requires Mozilla signing even for self-distribution. No signature protections were disabled.

There is no Chrome Web Store listing. The owner chose manual distribution rather than registration.

## Retained upstream behavior

The install/uninstall pages and user-submitted feedback forms still connect to Harper services. The site privacy page discloses this. The fork no longer compares its version with Harper's automatic update endpoint. Optional selection and idle polish default off; configured model requests have separate data handling.

Tested controls that still say Harper are documented in the root README. Protected tests were not changed to match the brand.

## Verification limits

The Chromium harper.js project passed its tests and the personal Node project passed its opt-in cases. The combined default browser command is blocked by the absent Playwright Firefox binary. Zen uses WebDriver BiDi rather than Playwright's patched Firefox protocol, so its smoke check is reported separately.

TestSprite passed editor, privacy and navigation flows. Its original archive test was blocked during transfer; independent public-browser download checks verify both ZIP hashes. Consult the current TestSprite run result before describing that archive test as passed.

The existing Windows layout-spec limitations remain in eval/reports/round10_known_failures.md. Recorded site measurements retain their measurement dates and do not establish superiority over upstream or commercial products.

## License

Preserve LICENSE, attribution, applicable third-party notices and modification notices when redistributing. Apache-2.0 permits free and commercial derivatives subject to its conditions and does not grant upstream trademark rights. Root NOTICE retains the earlier Clearwick attribution. No upstream endorsement is claimed.
