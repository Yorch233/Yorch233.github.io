import { expect, seenWelcome, test } from './helpers';

test('appearance controls the sky and the additional clouds follow the page', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/#about');
  const root = page.locator('html');
  const mist = page.locator('.home-clouds-mist');
  await expect(root).toHaveClass(/is-revealed/);
  await expect(mist).toHaveCSS('opacity', '1');
  await expect(page.locator('#home-sky-settings')).toHaveCount(0);

  await page.getByRole('link', { name: 'News', exact: true }).first().click();
  await expect(mist).toHaveCSS('opacity', '0');
  await expect(page.locator('.home-clouds')).toBeVisible();

  await page.locator('.theme-toggle').click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => mist.locator('.home-clouds-mist-track span').first().evaluate(element => getComputedStyle(element).backgroundImage)).toContain('cloud-dusk-v1.webp');
});

test('upper clouds repeat with a soft joint and loop without a jump', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/#about');
  const track = page.locator('.home-clouds-mist-track');
  await expect(track).toHaveCSS('animation-name', 'foreground-cloud-drift');
  await expect(track).toHaveCSS('animation-duration', '15s');
  const layout = await track.evaluate(element => [...element.children].map(tile => {
    const box = tile.getBoundingClientRect();
    const style = getComputedStyle(tile);
    return { left: box.left, right: box.right, mask: style.maskImage, mode: style.maskMode };
  }));
  expect(layout).toHaveLength(4);
  for (const tile of layout) {
    expect(tile.mask).toContain('linear-gradient');
    expect(tile.mode).toContain('luminance');
  }
  // The track starts one joint ahead of the screen and travels exactly one tile.
  const travel = await track.evaluate(async element => {
    const animation = element.getAnimations().find(item => 'animationName' in item && item.animationName === 'foreground-cloud-drift');
    if (!animation?.effect) throw new Error('Foreground cloud animation is missing');
    const duration = animation.effect.getTiming().duration;
    if (typeof duration !== 'number') throw new Error('Foreground cloud animation has no fixed duration');
    const settle = () => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    animation.pause();
    animation.currentTime = 0;
    await settle();
    const start = element.getBoundingClientRect().left;
    animation.currentTime = duration * 0.9999;
    await settle();
    const end = element.getBoundingClientRect().left;
    animation.currentTime = 0;
    animation.play();
    return (start - end) / 0.9999;
  });
  for (let index = 0; index < layout.length; index++) {
    if (index) expect(layout[index].left - layout[index - 1].left).toBeCloseTo(travel, 0);
    // Each tile begins inside the one before it, so no tile edge can show as a cut.
    expect(layout[index].left).toBeLessThan(layout[index - 1]?.right ?? 0);
  }
  await page.evaluate(() => { document.documentElement.dataset.cloudsPaused = 'true'; });
  await expect(track).toHaveCSS('animation-play-state', 'paused');
});

test('returning to About Me fades the drifting upper clouds in', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/#about');
  const mist = page.locator('.home-clouds-mist');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(mist).toHaveCSS('opacity', '1');

  await page.getByRole('link', { name: 'News', exact: true }).first().click();
  await expect(mist).toHaveCSS('opacity', '0');
  await expect(mist).toHaveCSS('transition-duration', '1.4s');
  await expect(mist).toHaveCSS('transition-timing-function', 'ease');

  await page.getByRole('link', { name: 'About Me', exact: true }).first().click();
  await expect.poll(() => mist.evaluate(element => {
    const opacity = element.getAnimations().find(animation => 'transitionProperty' in animation && animation.transitionProperty === 'opacity');
    return opacity?.effect?.getTiming().easing;
  })).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
  await expect(mist).toHaveCSS('transition-duration', '2s');
  await expect(mist).toHaveCSS('opacity', '1');
  await expect(mist).toHaveCSS('transform', 'none');
});
