import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		// The `@/*` alias mirrors tsconfig.json. Vitest does not read tsconfig paths.
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
	},
	test: {
		include: ['tests/unit/**/*.test.ts'],
		environment: 'node'
	}
});
