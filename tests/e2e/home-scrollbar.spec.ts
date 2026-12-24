import { expect, test } from '@playwright/test';

// Playwright hides scrollbars by default. Show the classic kind, which takes
// its width from the page, as on desktops with a mouse.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

for (const width of [485, 768, 1440]) {
	test(`keeps the header and navigation still between short and long sections at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 1168 });
		await page.goto('/news');
		await expect(page.locator('html')).toHaveClass(/home-hydrated/);
		// Awards outgrows the window at every width here, and News never does.
		const measure = () => page.evaluate(() => ({
			scrollbar: innerWidth - document.documentElement.clientWidth,
			boxes: ['.actions-pill', '.home-utilities', '.brand', '.home-reading-card'].map(selector => {
				const box = document.querySelector(selector)!.getBoundingClientRect();
				return [box.x, box.width];
			}),
			sky: document.querySelector('.home-clouds')!.getBoundingClientRect().width
		}));
		const short = await measure();
		await page.locator('.toplink[href="/awards"]').click();
		await expect(page.locator('.home-reading-card .award-role').first()).toBeVisible();
		const long = await measure();
		expect(short.scrollbar).toBe(0);
		expect(long.scrollbar).toBeGreaterThan(0);
		expect(long.boxes).toEqual(short.boxes);
		expect([short.sky, long.sky]).toEqual([width, width]);
	});
}
