import { expect, test } from '@playwright/test';

for (const [name, width, height] of [['desktop', 1280, 800], ['phone', 320, 568], ['short landscape', 667, 375]] as const) {
	test(`slides page opens the Slidev example at ${name}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await page.goto('/slide/');
		await expect(page.getByRole('heading', { name: 'Building' })).toBeVisible();
		await expect(page.locator('.slides-page')).toHaveAttribute('inert', '');
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		await page.goto('/slide/hello/index.html');
		await expect(page.getByRole('heading', { name: 'Hello.' })).toBeVisible();
		await expect(page.locator('meta[property="slidev:version"]')).toHaveCount(1);
		await page.reload();
		await expect(page.getByRole('heading', { name: 'Hello.' })).toBeVisible();
	});
}

test('the Hello deck advances through its four pages and reveals each step', async ({ page }) => {
	await page.goto('/slide/hello/index.html');
	await expect(page.getByRole('heading', { name: 'Hello.' })).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('heading', { name: 'A place for ideas.' })).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('heading', { name: 'One step at a time.' })).toBeVisible();
	for (const line of ['First, find a question.', 'Then, explore the possibilities.', 'Finally, share what you learn.']) {
		await page.keyboard.press('ArrowRight');
		await expect(page.getByText(line)).toBeVisible();
	}
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('heading', { name: 'See you soon.' })).toBeVisible();
});
