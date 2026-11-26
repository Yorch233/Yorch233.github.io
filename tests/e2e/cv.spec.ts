import { expect, seenWelcome, test } from './helpers';

test('CV entry points are absent while appearance controls remain usable', async ({ page }) => {
  await seenWelcome(page);
  for (const viewport of [{ width: 1280, height: 800 }, { width: 320, height: 667 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/#about');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    for (const section of ['about', 'news', 'publications', 'awards', 'contact']) {
      if (section !== 'about') await page.locator(`.toplink[href="#${section}"]`).click();
      await expect(page).toHaveURL(new RegExp(`#${section}$`));
      await expect(page.locator('[data-cv-open], .cv-btn, #cv-dialog')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /^(CV|Curriculum Vitae)$/i })).toHaveCount(0);
      await expect(page.getByRole('link', { name: /^(CV|Curriculum Vitae)$/i })).toHaveCount(0);
    }
    const theme = page.locator('.theme-toggle');
    const pressed = await theme.getAttribute('aria-pressed');
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', pressed === 'true' ? 'false' : 'true');
    const sky = page.getByRole('button', { name: 'Sky background' });
    await sky.click();
    await expect(sky).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(sky).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
