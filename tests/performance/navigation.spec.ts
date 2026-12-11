import { expect, seenWelcome, test } from '../e2e/helpers';
import { loaderHiddenAt, restore, switchTo, topics } from './helpers';
import { runtime } from '../../performance.budgets.mjs';

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

test('a header link shows its topic within the budget', async ({ page }) => {
	await seenWelcome(page);
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	for (const topic of topics) {
		const ms = await switchTo(page, topic);
		expect(ms, `/${topic} took ${ms === Infinity ? 'over 5 s' : `${ms} ms`} from click to card`).toBeLessThanOrEqual(runtime.topicSwitchMs.gate);
	}
});

test('Back and Forward restore a topic within the budget', async ({ page }) => {
	await seenWelcome(page);
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	await switchTo(page, 'publications');
	await switchTo(page, 'experience');
	const back = await restore(page, 'back');
	expect(back, `Back took ${back} ms`).toBeLessThanOrEqual(runtime.historyRestoreMs.gate);
	await expect(page).toHaveURL(/\/publications/);
	const forward = await restore(page, 'forward');
	expect(forward, `Forward took ${forward} ms`).toBeLessThanOrEqual(runtime.historyRestoreMs.gate);
	await expect(page).toHaveURL(/\/experience/);
});

test('a cold visit shows the homepage within the budget', async ({ page }) => {
	await seenWelcome(page);
	const runs = [];
	for (let load = 0; load < 3; load++) runs.push(await loaderHiddenAt(page, '/'));
	const ms = median(runs);
	expect(ms, `Homepage loader covered the content for ${runs.join('/')} ms`).toBeLessThanOrEqual(runtime.revealMs.home.gate);
});

for (const url of ['/RSB/', '/CoF/']) {
	test(`a cold visit shows ${url} within the budget`, async ({ page }) => {
		const runs = [];
		for (let load = 0; load < 3; load++) runs.push(await loaderHiddenAt(page, url));
		const ms = median(runs);
		expect(ms, `${url} loader covered the content for ${runs.join('/')} ms`).toBeLessThanOrEqual(runtime.revealMs.demo.gate);
	});
}
