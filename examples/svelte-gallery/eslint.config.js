import svelte from '@anarkisti/eslint-config/svelte';

export default [
	// Runes mode mirrors vite.config.ts.
	...svelte({ compilerOptions: { runes: true } }),
	{ ignores: ['dist/', 'build/', '.svelte-kit/', 'playwright-report/', 'test-results/'] }
];
