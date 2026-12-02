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
			include: ['preact/compat']
		},
		worker: {
			format: 'es'
		}
	}
});
