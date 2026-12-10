import { expect, test } from '@playwright/test';

test('portraits keep a placeholder during loading and after a failed request', async ({ page }) => {
	let releaseImage: () => void = () => {};
	const imageGate = new Promise<void>(resolve => { releaseImage = resolve; });
	await page.addInitScript(() => localStorage.setItem('yo-welcome.v1', 'seen'));
	await page.route('**/profile/about-reference-portrait-*.webp', async route => {
		await imageGate;
		await route.abort();
	});
	await page.goto('/contact', { waitUntil: 'domcontentloaded' });
	const portrait = page.locator('.contact-portrait img');
	await expect(portrait).toBeAttached();
	await expect(portrait).toBeHidden();
	await expect(page.locator('.contact-portrait')).toHaveCSS('position', 'relative');
	releaseImage();
	await expect(portrait).toHaveAttribute('data-image-state', 'error');
	await expect(portrait).toBeHidden();
	await expect(page.getByRole('link', { name: 'Email Qing' })).toBeVisible();
	await page.goto('/about');
	await expect(page.locator('.about-portrait img').first()).toHaveAttribute('data-image-state', 'error');
});

test('failed research figures show a readable fallback in the carousel and modal', async ({ page }) => {
	await page.route('**/images/RSB/*.png', route => route.abort());
	await page.goto('/RSB/');
	const figure = page.locator('.rsb-figure-open').first();
	await figure.scrollIntoViewIfNeeded();
	await expect(figure.locator('img')).toHaveAttribute('data-image-state', 'error');
	await expect(figure.getByText('Figure unavailable')).toBeVisible();
	await figure.click();
	await expect(page.locator('.rsb-figure-modal-media').getByText('Figure unavailable')).toBeVisible();
});
