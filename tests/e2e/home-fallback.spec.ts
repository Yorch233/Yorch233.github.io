import { expect, test } from './helpers';
import { publications } from '../../src/data/publications.js';

test.describe('Homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every navigation destination and publication remains readable', async ({ page }) => {
    await page.goto('/#publications');
    await expect(page.locator('.toplink[aria-current]')).toHaveCount(0);
    for (const id of ['about', 'news', 'publications', 'awards', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
      await expect(page.locator(`.toplink[href="#${id}"]`)).toHaveAttribute('href', `#${id}`);
    }
    for (const paper of publications) await expect(page.locator('#publications').getByText(paper.title, { exact: true })).toBeVisible();
    const abstract = page.locator('#publications details').first();
    await abstract.locator('summary').click();
    await expect(abstract.locator('p')).toBeVisible();
    await page.locator('.toplink[href="#contact"]').click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('.toplink[aria-current]')).toHaveCount(0);
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
  });
});

test('a failed homepage island leaves the static sections available', async ({ page }) => {
  await page.route(/HomePage(?:\.jsx|\.)/, route => route.abort());
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/is-loading/);
  await expect(page.locator('html')).not.toHaveClass(/home-hydrated/);
  await expect(page.locator('#publications')).toBeVisible();
  await page.locator('.toplink[href="#awards"]').click();
  await expect(page).toHaveURL(/#awards$/);
  await expect(page.locator('.toplink[aria-current]')).toHaveAttribute('href', '#awards');
  await expect(page.locator('#awards')).toBeVisible();
});
