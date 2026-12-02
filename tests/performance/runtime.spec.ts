import { expect, seenWelcome, test } from '../e2e/helpers';
import { longTasks, observeLongTasks, switchTo, topics } from './helpers';
import { runtime } from '../../performance.budgets.mjs';

test('repeated topic changes leave no nodes or listeners behind', async ({ playwright, baseURL }) => {
	// A browser of its own: Chromium's counters cover every document in the
	// renderer process, and the tests before this one leave theirs behind.
	const browser = await playwright.chromium.launch();
	try {
		const page = await browser.newPage({ baseURL });
		const errors: string[] = [];
		page.on('pageerror', error => errors.push(String(error)));
		await seenWelcome(page);
		await page.goto('/');
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		// The counters include detached nodes, so collect garbage before reading.
		const cdp = await page.context().newCDPSession(page);
		const counters = async () => {
			await cdp.send('HeapProfiler.collectGarbage');
			return cdp.send('Memory.getDOMCounters');
		};
		// One reading cycle warms up: the first reading card leaves a lens registered.
		for (const topic of topics) await switchTo(page, topic);
		const start = await counters();
		const readings = [`start: ${start.nodes} nodes, ${start.jsEventListeners} listeners`];
		for (let cycle = 1; cycle <= runtime.stability.cycles; cycle++) {
			for (const topic of topics) await switchTo(page, topic);
			const { nodes, jsEventListeners } = await counters();
			readings.push(`cycle ${cycle}: ${nodes} nodes, ${jsEventListeners} listeners`);
			expect(nodes, `DOM nodes grew across cycles\n${readings.join('\n')}`).toBeLessThanOrEqual(start.nodes + runtime.stability.nodes);
			expect(jsEventListeners, `event listeners grew across cycles\n${readings.join('\n')}`).toBeLessThanOrEqual(start.jsEventListeners + runtime.stability.listeners);
		}
		expect(errors, 'Runtime exceptions were reported').toEqual([]);
	} finally {
		await browser.close();
	}
});

test('the main thread stays responsive at rest and while topics change', async ({ page }) => {
	await seenWelcome(page);
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	await observeLongTasks(page);
	await page.waitForTimeout(3000);
	const idle = await longTasks(page);
	expect(idle.filter(ms => ms > runtime.longTaskMs.idle), `long tasks while idle: ${idle.join(', ')} ms`).toEqual([]);
	for (const topic of topics) await switchTo(page, topic);
	const switching = (await longTasks(page)).slice(idle.length);
	expect(switching.filter(ms => ms > runtime.longTaskMs.switching), `long tasks while switching: ${switching.join(', ')} ms`).toEqual([]);
});
