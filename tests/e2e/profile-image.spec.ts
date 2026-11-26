import { expect, test } from './helpers';

for (const [width, dpr, expected] of [[1280, 1, '384'], [1280, 2, '768'], [375, 2, '384']] as const) {
  test(`homepage portrait selects a responsive image at ${width}px and ${dpr}x`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 800 }, deviceScaleFactor: dpr });
    const page = await context.newPage();
    const requests: string[] = [];
    page.on('request', request => { if (request.url().includes('/profile/about-reference-portrait')) requests.push(request.url()); });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const portrait = page.locator('.about-portrait img');
    await expect.poll(() => portrait.evaluate(image => (image as HTMLImageElement).currentSrc)).toContain(`-${expected}.webp`);
    const preload = page.locator('link[rel=preload][imagesrcset]');
    await expect(preload).toHaveAttribute('imagesrcset', await portrait.getAttribute('srcset') ?? '');
    await expect(preload).toHaveAttribute('imagesizes', await portrait.getAttribute('sizes') ?? '');
    const fetched = requests.map(url => new URL(url).pathname);
    expect(fetched.every(path => path !== '/profile/about-reference-portrait.webp')).toBe(true);
    expect(new Set(fetched).size).toBe(fetched.length);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /about-reference-portrait\.webp$/);
    await context.close();
  });
}
