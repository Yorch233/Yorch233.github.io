import { expect, test } from './helpers';
import { homeNavigation } from '@/config/navigation';
import { publications } from '@/data/publications';

const MISSING = '/this-page-does-not-exist/';
const destinations = [
  ...homeNavigation.destinations.map(({ path, label }) => ({ path, label })),
  ...publications.map(({ demo, slug }) => ({ path: demo, label: `${slug} Demo` }))
];

test('an unknown address serves the not-found page with a 404 status and every destination', async ({ page, baseURL }) => {
  const response = await page.goto(MISSING);
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(page).toHaveTitle('Page not found | Qing Yao');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found', exact: true })).toBeVisible();
  // The page is served at countless addresses, so it names no canonical URL.
  await expect(page.locator('link[rel=canonical], meta[property="og:url"]')).toHaveCount(0);
  const home = page.getByRole('link', { name: 'Back to the homepage', exact: true });
  await expect(home).toHaveAttribute('href', homeNavigation.path);
  const links = page.getByRole('navigation', { name: 'Site destinations' }).getByRole('link');
  await expect(links).toHaveCount(destinations.length);
  for (const { path, label } of destinations) {
    await expect(page.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', path);
  }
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
  test(`not-found page keeps every link reachable at ${label}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const response = await page.goto(MISSING);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'No horizontal overflow').toBeLessThanOrEqual(0);
    const links = page.locator('main a');
    await expect(links).toHaveCount(destinations.length + 1);
    const heights = await links.evaluateAll(items => items.map(item => item.getBoundingClientRect().height));
    expect(Math.min(...heights), '44px touch targets').toBeGreaterThanOrEqual(44);
    for (const link of await links.all()) {
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeInViewport();
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press('Tab');
    const home = page.getByRole('link', { name: 'Back to the homepage', exact: true });
    await expect(home).toBeFocused();
    await expect.poll(() => home.evaluate(item => getComputedStyle(item).outlineStyle)).toBe('solid');
  });
}
