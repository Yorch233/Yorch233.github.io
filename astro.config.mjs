import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { siteConfig } from './src/config/site';

export default defineConfig({
	site: siteConfig.url,
	output: 'static',
	devToolbar: {
		enabled: false
	},
	integrations: [preact()],
	build: {
		format: 'directory'
	},
	vite: {
		plugins: [{
			name: 'separate-dev-build-cache',
			config: (_config, { command }) => ({
				cacheDir: fileURLToPath(new URL(`./node_modules/.vite/${command}/`, import.meta.url))
			})
		}],
		optimizeDeps: {
			// Both load on demand; naming them here keeps an open dev page from
			// asking for a bundle that a later optimizer run has dropped.
			include: ['preact/compat', '@ui-sdk/web/tabs']
		},
		worker: {
			format: 'es'
		}
	}
});
