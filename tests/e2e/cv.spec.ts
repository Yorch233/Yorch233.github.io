import { homeHref } from '../../src/lib/home-history.js';
import { expect, seenWelcome, test } from './helpers';

test('CV entry points are absent while appearance controls remain usable', async ({ page }) => {
  await seenWelcome(page);
  for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 667 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/about');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    for (const section of ['about', 'news', 'publications', 'awards', 'contact']) {
      if (section !== 'about') await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${homeHref(section)}$`));
      await expect(page.locator('[data-cv-open], .cv-btn, #cv-dialog')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /^(CV|Curriculum Vitae)$/i })).toHaveCount(0);
      await expect(page.getByRole('link', { name: /^(CV|Curriculum Vitae)$/i })).toHaveCount(0);
    }
    const theme = page.locator('.theme-toggle');
    const pressed = await theme.getAttribute('aria-pressed');
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', pressed === 'true' ? 'false' : 'true');
    const nextTheme = pressed === 'true' ? 'light' : 'dark';
    await expect(page.locator('html')).toHaveAttribute('data-theme', nextTheme);
    await expect(page.locator('html')).not.toHaveAttribute('data-theme-transition', 'running');
    await expect(page.getByRole('button', { name: 'Sky background' })).toHaveCount(0);
    const sky = await page.locator('.home-clouds').evaluate(node => getComputedStyle(node).getPropertyValue('--sky-image'));
    expect(sky).toContain(nextTheme === 'dark' ? 'sky-night-panorama-v1.webp' : 'sky-day-panorama-v1.webp');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
