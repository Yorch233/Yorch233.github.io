import { expect, test } from './helpers';
import { homeNavigation } from '@/config/navigation';

const MISSING = '/this-page-does-not-exist/';

test('an unknown address serves the not-found page with a 404 status and only Home navigation', async ({ page, baseURL }) => {
  const response = await page.goto(MISSING);
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(page).toHaveTitle('Page not found | Qing Yao');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found', exact: true })).toBeVisible();
  // The page is served at countless addresses, so it names no canonical URL.
  await expect(page.locator('link[rel=canonical], meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('.not-found-sky')).toBeVisible();
  // Count by role: the note for fetching agents is hidden from people.
  const mainLinks = page.getByRole('main').getByRole('link');
  await expect(mainLinks).toHaveCount(1);
  const home = page.getByRole('link', { name: 'Home', exact: true });
  await expect(home).toHaveAttribute('href', homeNavigation.path);
  await home.click();
  await expect(page).toHaveURL(new URL(homeNavigation.path, baseURL).href);
  await page.goBack();
  await expect(page).toHaveURL(/this-page-does-not-exist/);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found', exact: true })).toBeVisible();
});

const layouts = [
  [1280, 720, 'desktop'],
  [390, 844, 'portrait phone'],
  [320, 568, 'narrow phone'],
  [667, 375, 'short landscape'],
  [640, 320, '200% zoom']
] as const;

for (const [width, height, label] of layouts) {
  test(`not-found page keeps Home reachable without overflow at ${label}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const response = await page.goto(MISSING);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'No horizontal overflow').toBeLessThanOrEqual(0);
    const links = page.getByRole('main').getByRole('link');
    await expect(links).toHaveCount(1);
    const home = page.getByRole('link', { name: 'Home', exact: true });
    expect((await home.boundingBox())!.height, '44px touch target').toBeGreaterThanOrEqual(44);
    await home.scrollIntoViewIfNeeded();
    await expect(home).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press('Tab');
    await expect(home).toBeFocused();
    await expect.poll(() => home.evaluate(item => getComputedStyle(item).outlineStyle)).toBe('solid');
  });
}
