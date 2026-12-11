import { defineConfig } from '@playwright/test';

const devServer = process.env.E2E_SERVER === 'dev';
const skipBuild = process.env.E2E_SKIP_BUILD === '1';
const port = Number(process.env.E2E_PORT || 4322);
const baseURL = `http://127.0.0.1:${port}`;
const envWorkers = Number(process.env.E2E_WORKERS);
const workers = Number.isInteger(envWorkers) && envWorkers > 0 ? envWorkers : process.env.CI ? 2 : 4;
const timingSpecs = ['**/loader.spec.ts', '**/home.spec.ts', '**/mascot.spec.ts', '**/welcome.spec.ts'];

export default defineConfig({
	testDir: './tests/e2e',
	timeout: 120_000,
	expect: { timeout: 10_000 },
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	workers,
	projects: [
		{
			name: 'functional',
			testIgnore: timingSpecs,
			fullyParallel: true
		},
		{
			name: 'timing',
			testMatch: timingSpecs,
			// Keep timing-sensitive specs serial within each file while allowing
			// independent specs to run concurrently across workers.
			fullyParallel: false
		}
	],
	use: {
		baseURL,
		trace: 'retain-on-failure',
		permissions: ['clipboard-read', 'clipboard-write'],
		launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] }
	},
	webServer: devServer
		? {
				command: `npm run dev -- --host 127.0.0.1 --port ${port}`,
				url: `${baseURL}/`,
				reuseExistingServer: !process.env.CI,
				timeout: 120_000
			}
		: {
				command: skipBuild
					? `npm run preview -- --host 127.0.0.1 --port ${port}`
					: `npm run build && npm run preview -- --host 127.0.0.1 --port ${port}`,
				url: `${baseURL}/`,
				reuseExistingServer: !process.env.CI,
				timeout: 300_000
			}
});
