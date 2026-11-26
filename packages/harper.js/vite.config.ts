import { playwright } from '@vitest/browser-playwright';
import type { Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import { defineConfig } from 'vitest/config';
import apiExtractorConfig from './api-extractor.json' with { type: 'json' };

/** Remove duplicate worker WASM assets; the public binary entries own these files. */
function removeAssetsPlugin(options: { test: RegExp }): Plugin {
	return {
		name: 'remove-wasm',
		generateBundle(_, bundle) {
			for (const file in bundle) {
				if (options.test.test(file)) {
					delete bundle[file];
				}
			}
		},
	};
}

/** Prevent Vite from inlining the fallback WASM URL inside wasm-bindgen glue; BinaryModule always passes the URL explicitly. */
function ignoreWasmGlueAssetUrlPlugin(): Plugin {
	const glueBinaries = [
		['/harper-wasm/pkg/harper_wasm.js', 'harper_wasm_bg.wasm'],
		['/harper-wasm/pkg/harper_wasm_slim.js', 'harper_wasm_slim_bg.wasm'],
	];
	return {
		name: 'ignore-wasm-glue-asset-url',
		enforce: 'pre',
		transform(code, id) {
			const entry = glueBinaries.find(([glue]) => id.replace(/\\/g, '/').endsWith(glue));
			if (!entry) {
				return null;
			}
			const target = `new URL('${entry[1]}', import.meta.url)`;
			const replacement = `new URL(/* @vite-ignore */ '${entry[1]}', import.meta.url)`;
			if (!code.includes(target)) {
				return null;
			}
			return {
				code: code.split(target).join(replacement),
				map: null,
			};
		},
	};
}

export default defineConfig({
	build: {
		lib: {
			entry: {
				index: './src/main.ts',
				binary: './src/binaries/binary.ts',
				slimBinary: './src/binaries/slimBinary.ts',
				binaryInlined: './src/binaries/binaryInlined.ts',
				slimBinaryInlined: './src/binaries/slimBinaryInlined.ts',
			},
			formats: ['es'],
		},
		minify: false,
		assetsInlineLimit: 0,
		rolldownOptions: {
			external: [/^node:/, 'fs'],
			output: {
				minifyInternalExports: false,
			},
			treeshake: {
				moduleSideEffects: false,
				propertyReadSideEffects: false,
			},
		},
	},
	base: './',
	plugins: [
		ignoreWasmGlueAssetUrlPlugin(),
		dts({
			...apiExtractorConfig,
			rollupTypes: true,
			tsconfigPath: './tsconfig.json',
			include: ['src'],
		}),
	],
	worker: {
		format: 'es',
		plugins: () => [ignoreWasmGlueAssetUrlPlugin(), removeAssetsPlugin({ test: /\.wasm$/ })],
		rolldownOptions: {
			output: {
				codeSplitting: false,
			},
		},
	},
	server: {
		fs: {
			allow: ['../../harper-wasm/pkg'],
		},
	},
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'browser',
					retry: process.env.CI ? 5 : 0,
					exclude: ['**/node_modules/**', '**/.git/**', 'src/personalCases.test.ts'],
					browser: {
						provider: playwright(),
						enabled: true,
						headless: true,
						screenshotFailures: false,
						instances: [{ browser: 'chromium' }, { browser: 'firefox' }],
					},
				},
			},
			{
				extends: true,
				test: {
					name: 'personal-node',
					environment: 'node',
					browser: { enabled: false },
					include: ['src/personalCases.test.ts'],
					retry: process.env.CI ? 5 : 0,
				},
			},
		],
	},
	assetsInclude: ['**/*.wasm'],
});
