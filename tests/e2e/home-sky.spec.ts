import { expect, seenWelcome, test } from './helpers';

test('appearance controls the sky and the additional clouds follow the page', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/about');
  const root = page.locator('html');
  const mist = page.locator('.home-clouds-mist');
  await expect(root).toHaveClass(/is-revealed/);
  await expect(mist).toHaveCSS('opacity', '1');

  await page.getByRole('link', { name: 'News', exact: true }).first().click();
  await expect(mist).toHaveCSS('opacity', '0');
  await expect(page.locator('.home-clouds')).toBeVisible();

  await page.locator('.theme-toggle').click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => mist.locator('.home-clouds-mist-track span').first().evaluate(element => getComputedStyle(element).backgroundImage)).toContain('cloud-dusk-v1.webp');
});

test('the phone theme switch updates the contact sky', async ({ page }) => {
  await seenWelcome(page);
  await page.setViewportSize({ width: 320, height: 667 });
  await page.goto('/contact');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);

  const theme = page.locator('.theme-toggle');
  await expect(theme).toHaveAttribute('aria-pressed', 'false');
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme-transition', 'running');
  const sky = await page.locator('.home-clouds').evaluate(node =>
    getComputedStyle(node).getPropertyValue('--sky-image')
  );
  expect(sky).toContain('sky-night-panorama-v1.webp');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('upper clouds repeat with a soft joint and loop without a jump', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/about');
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

test('returning to About Me brings the drifting upper clouds in gradually', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/about');
  const mist = page.locator('.home-clouds-mist');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(mist).toHaveCSS('opacity', '1');

  await page.getByRole('link', { name: 'News', exact: true }).first().click();
  await expect(mist).toHaveCSS('opacity', '0');
  const hiddenOffset = await mist.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42);
  expect(hiddenOffset).toBeGreaterThan(0);

  await page.getByRole('link', { name: 'About Me', exact: true }).first().click();
  // Pause the live transitions as soon as they start so the intermediate
  // frame can be checked reliably even on a busy test runner.
  await page.waitForFunction(() => {
    const mist = document.querySelector('.home-clouds-mist');
    const sky = document.querySelector('.home-clouds');
    const hero = document.querySelector('.home-hero');
    const transitions = (mist?.getAnimations() ?? []).filter(animation => 'transitionProperty' in animation && ['opacity', 'transform'].includes(String(animation.transitionProperty)));
    const lowerCloud = (sky?.getAnimations({ subtree: true }) ?? []).find(animation => 'transitionProperty' in animation && animation.transitionProperty === 'opacity' && animation.effect instanceof KeyframeEffect && animation.effect.pseudoElement === '::after');
    const glass = (hero?.getAnimations({ subtree: true }) ?? []).find(animation => 'animationName' in animation && animation.animationName === 'home-hero-glass-arrive');
    if (transitions.length !== 2 || !lowerCloud || !glass) return false;
    [...transitions, lowerCloud, glass].forEach(animation => animation.pause());
    return true;
  });
  const halfway = await page.evaluate(async () => {
    const mist = document.querySelector('.home-clouds-mist')!;
    const sky = document.querySelector('.home-clouds')!;
    const hero = document.querySelector('.home-hero')!;
    const transitions = mist.getAnimations().filter(animation => 'transitionProperty' in animation && ['opacity', 'transform'].includes(String(animation.transitionProperty)));
    const lowerCloud = sky.getAnimations({ subtree: true }).find(animation => 'transitionProperty' in animation && animation.transitionProperty === 'opacity' && animation.effect instanceof KeyframeEffect && animation.effect.pseudoElement === '::after')!;
    const glass = hero.getAnimations({ subtree: true }).find(animation => 'animationName' in animation && animation.animationName === 'home-hero-glass-arrive')!;
    const arrivals = [...transitions, lowerCloud, glass];
    for (const animation of arrivals) {
      const duration = animation.effect?.getTiming().duration;
      if (typeof duration !== 'number') throw new Error('Cloud transition has no fixed duration');
      animation.currentTime = duration / 2;
    }
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const style = getComputedStyle(mist);
    const frame = {
      opacity: Number(style.opacity),
      offset: new DOMMatrixReadOnly(style.transform).m42,
      lowerCloud: Number(getComputedStyle(sky, '::after').opacity),
      glass: Number(getComputedStyle(hero, '::before').opacity)
    };
    arrivals.forEach(animation => animation.play());
    return frame;
  });
  expect(halfway.opacity).toBeGreaterThan(0);
  expect(halfway.opacity).toBeLessThan(1);
  expect(halfway.offset).toBeGreaterThan(0);
  expect(halfway.offset).toBeLessThan(hiddenOffset);
  expect(halfway.lowerCloud).toBeGreaterThan(0);
  expect(halfway.lowerCloud).toBeLessThan(0.62);
  expect(halfway.glass).toBeGreaterThan(0);
  expect(halfway.glass).toBeLessThan(1);
  await expect(mist).toHaveCSS('opacity', '1');
  await expect(mist).toHaveCSS('transform', 'none');
});

test('returning to About Me skips cloud transitions with reduced motion', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/news');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const mist = page.locator('.home-clouds-mist');
  await expect(mist).toHaveCSS('opacity', '0');
  await page.getByRole('link', { name: 'About Me', exact: true }).first().click();
  await expect(mist).toHaveCSS('opacity', '1');
  await expect(mist).toHaveCSS('transform', 'none');
  expect(await mist.evaluate(element => element.getAnimations().length)).toBe(0);
  await expect.poll(() => page.locator('.home-hero').evaluate(element => getComputedStyle(element, '::before').opacity)).toBe('1');
});
