import { defineConfig } from '@playwright/test';
import base from './playwright.config';

const port = Number(process.env.E2E_PORT || 4322);

// Runtime budgets in tests/performance/ run against the production preview, like
// the functional suite. `npm run test:performance` builds first and the server
// only serves dist/, so the build is not repeated here.
export default defineConfig({
	...base,
	testDir: './tests/performance',
	// Keep runtime and main-thread budget measurements serial on a quiet machine.
	workers: 1,
	projects: undefined,
	webServer: {
		command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
		url: `http://127.0.0.1:${port}/`,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
