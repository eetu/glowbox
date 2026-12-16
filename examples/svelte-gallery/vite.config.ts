import { resolve } from 'node:path';
import process from 'node:process';

import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';

// Dev-only: the nixie glyph sources (packages/nixie/glyphs/*.svg) are inlined into
// @glowbox/nixie via `import.meta.glob(..., '?raw', { eager: true })`, and editing a
// raw-imported asset doesn't propagate through the glob aggregator on its own — so a glyph
// tweak wouldn't show without restarting the dev server. Invalidate the changed SVG and
// full-reload, so editing a glyph updates the demo live.
const reloadOnGlyphEdit: Plugin = {
	name: 'glowbox:reload-on-glyph-edit',
	handleHotUpdate({ file, server, modules }) {
		if (file.replace(/\\/g, '/').includes('/packages/nixie/glyphs/') && file.endsWith('.svg')) {
			for (const m of modules) server.moduleGraph.invalidateModule(m);
			server.ws.send({ type: 'full-reload' });
			return [];
		}
	}
};

const packages = resolve(import.meta.dirname, '../../packages');

// Pure client-side demo — no backend, no proxy.
export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			compilerOptions: {
				// Force runes mode (Svelte 5), skipping node_modules. Removable in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Pure SPA: no server runtime. The known routes prerender to static shell pages
			// (see +layout.ts) so / and /nixie load with a real 200; the fallback must be
			// 404.html because GitHub Pages has no rewrites — an unknown path (or a hard
			// refresh on a client-only URL) serves 404.html, which boots the SPA router.
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				fallback: '404.html',
				precompress: false,
				strict: true
			}),
			// GitHub Pages serves this under /<repo> — the deploy workflow sets BASE_PATH.
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
			serviceWorker: { register: false }
		}),
		reloadOnGlyphEdit
	],
	// Resolve the workspace library from source, so dev/build need no prior package
	// build; tsconfig.json `paths` mirrors this for svelte-check. Published, the app
	// would depend on @glowbox/* proper.
	resolve: {
		alias: {
			'@glowbox/led-grid': `${packages}/led-grid/src/index.ts`,
			'@glowbox/svelte': `${packages}/svelte/src/lib/index.ts`,
			'@glowbox/extras': `${packages}/extras/src/index.ts`,
			'@glowbox/nixie': `${packages}/nixie/src/index.ts`,
			'@glowbox/seven-segment': `${packages}/seven-segment/src/index.ts`,
			'@glowbox/flip-dot': `${packages}/flip-dot/src/index.ts`,
			'@glowbox/split-flap': `${packages}/split-flap/src/index.ts`,
			'@glowbox/neon': `${packages}/neon/src/index.ts`,
			'@glowbox/vfd': `${packages}/vfd/src/index.ts`,
			'@glowbox/lcd': `${packages}/lcd/src/index.ts`,
			'@glowbox/crt': `${packages}/crt/src/index.ts`
		}
	}
});
