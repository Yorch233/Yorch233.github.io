import { homeHref } from '@/features/home/home-history.js';
import { expect, seenWelcome, test } from './helpers';
import profile from '@/data/profile';

test('awards group scholarships and competition prizes with their correct years', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/awards');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);

  const groups = page.locator('.home-reading-card .award-group');
  await expect(page.locator('.home-reading-card h2')).toHaveText('Awards');
  await expect(groups.locator('h3')).toHaveText(['Scholarships', 'Competitions', 'Honors']);
  const scholarships = groups.nth(0).locator('.awards > li');
  const competitions = groups.nth(1).locator('.awards > li');
  const honors = groups.nth(2).locator('.awards > li');
  await expect(scholarships.locator('.date')).toHaveText([
    '2026', '2025–2026', '2024–2025', '2023–2024'
  ]);
  await expect(scholarships.locator('.award-title')).toHaveText([
    'National Scholarship for Doctoral Students Top 3% nationwide', 'First-Class Scholarship for Doctoral Students',
    'Second-Class Scholarship for Doctoral Students', 'First-Class Scholarship for Doctoral Students'
  ]);
  await expect(competitions.locator('.date')).toHaveText(['2025', '2023']);
  await expect(competitions.locator('.award-title')).toHaveText(['National First Prize', 'National First Prize']);
  await expect(honors.locator('.date')).toHaveText(['2023–2026']);
  await expect(honors.locator('.award-title')).toHaveText(['Outstanding Graduate Student Cadre']);
  await expect(honors.locator('.honor-issuer')).toHaveText(['Awarded multiple times · Jiangsu University']);
  await expect(honors.locator('.honor-level')).toHaveCount(0);
  await expect(scholarships.locator('.award-role, .award-event, .award-tags')).toHaveCount(0);
  await expect(honors.locator('.award-role, .award-event, .award-tags')).toHaveCount(0);
  await expect(competitions.locator('.award-topic')).toHaveCount(2);
  await expect(competitions.locator('.award-tags .award-role')).toHaveText(['Team leader', 'Team leader']);

  for (const size of [{ width: 1280, height: 800 }, { width: 404, height: 844 }, { width: 320, height: 667 }, { width: 667, height: 375 }, { width: 640, height: 400 }]) {
    await page.setViewportSize(size);
    for (const award of await page.locator('.awards > li').all()) {
      await award.scrollIntoViewIfNeeded();
      await expect(award.locator('.award-title')).toBeVisible();
    }
    const [date, title] = await Promise.all([
      scholarships.first().locator('.date').boundingBox(), scholarships.first().locator('.award-title').boundingBox()
    ]);
    if (size.width > 720) expect(date!.x + date!.width).toBeLessThanOrEqual(title!.x);
    else expect(date!.y + date!.height).toBeLessThanOrEqual(title!.y + 1);
    for (const competition of await competitions.all()) {
      const prize = (await competition.locator('.competition-prize').boundingBox())!;
      if (size.width > 720) {
        const event = (await competition.locator('.award-event').boundingBox())!;
        expect(event.x + event.width).toBeLessThanOrEqual(prize.x);
      } else {
        const [year, role, event] = await Promise.all(
          ['time', '.award-role', '.award-event'].map(selector => competition.locator(selector).boundingBox())
        );
        expect(year!.x + year!.width).toBeLessThanOrEqual(role!.x);
        expect(role!.x + role!.width).toBeLessThanOrEqual(prize.x);
        for (const item of [year!, role!]) {
          expect(Math.abs(item.y + item.height / 2 - (prize.y + prize.height / 2))).toBeLessThanOrEqual(1);
        }
        expect(prize.y + prize.height).toBeLessThanOrEqual(event!.y);
        expect(prize.x + prize.width).toBeCloseTo(event!.x + event!.width, 0);
        if (size.width === 404) {
          const lineCount = await competition.locator('.award-title-artwork > span').evaluate(label => {
            const range = document.createRange();
            range.selectNodeContents(label);
            return range.getClientRects().length;
          });
          expect(lineCount).toBe(1);
        }
      }
    }
    for (const honor of await honors.all()) {
      const [year, title, issuer] = await Promise.all(
        ['.date', '.award-title', '.honor-issuer'].map(selector => honor.locator(selector).boundingBox())
      );
      if (size.width > 720) {
        expect(year!.x + year!.width).toBeLessThanOrEqual(title!.x);
        expect(title!.y + title!.height).toBeLessThanOrEqual(issuer!.y + 1);
        expect(issuer!.x).toBeCloseTo(title!.x, 0);
      } else {
        expect(year!.y + year!.height).toBeLessThanOrEqual(title!.y + 1);
        expect(title!.y + title!.height).toBeLessThanOrEqual(issuer!.y + 1);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('tapping sections leaves headings unfocused while keyboard navigation focuses them', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/about');
    await expect(page.locator('html')).toHaveClass(/home-hydrated/);
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const heading = page.locator('.hero-name, #section-heading');

    for (const section of ['news', 'publications', 'experience', 'awards', 'about']) {
      const destination = page.locator(`.toplink[href="/${section}"]`);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await destination.tap();
      await expect(page).toHaveURL(new RegExp(`/${section}$`));
      await expect(destination).toHaveAttribute('aria-current', 'location');
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(heading).not.toBeFocused();
    }

    await page.goBack();
    await expect(page).toHaveURL(/\/awards$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/about$/);
    await expect(heading).not.toBeFocused();

    await page.locator('.toplink[href="/news"]').press('Enter');
    await expect(page.locator('#section-heading')).toBeFocused();
    await page.locator('.toplink[href="/about"]').press('Enter');
    await expect(page.locator('.hero-name')).toBeFocused();
  });
});

test('the hero introduces Qing, preserves the full biography, and restores focus', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const intro = page.locator('.about-profile');
  const biography = page.locator('.about-biography');
  await expect(intro.getByRole('heading', { name: 'Qing Yao', exact: true })).toBeVisible();
  await expect(intro.locator('.about-biography')).toHaveCount(1);
  await expect(biography.getByRole('heading')).toHaveCount(0);
  await expect(intro.locator('.about-role')).toHaveText(profile.heroRole);
  const fullBiography = biography.locator('.about-bio-full p');
  await expect(fullBiography).toHaveText(profile.bio.map(paragraph => paragraph.replaceAll('**', '')));
  for (const paragraph of await fullBiography.all()) await expect(paragraph).toBeVisible();
  await expect(biography.locator('details')).toHaveCount(0);
  const links = intro.locator('.about-links a');
  await expect(links).toHaveText([profile.contact.email, '@Yorch233', '@Yorch233', profile.contact.orcid]);
  await expect(links.nth(1)).toHaveAccessibleName('GitHub @Yorch233');
  await expect(links.nth(2)).toHaveAccessibleName('Hugging Face @Yorch233');
  const viewport = page.viewportSize()!;
  for (const size of [viewport, { width: 320, height: 667 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(size);
    await expect(page.locator('.toplink[href="/about"]')).toBeVisible();
    const [portrait, name, role, contact] = await Promise.all([
      intro.locator('.about-portrait'), intro.locator('.hero-name'), intro.locator('.about-role'), intro.locator('.about-links')
    ].map(item => item.boundingBox()));
    const linkBoxes = await Promise.all((await links.all()).map(link => link.boundingBox()));
    for (const box of linkBoxes) expect(box!.height).toBeGreaterThanOrEqual(44);
    const bioBox = (await biography.boundingBox())!;
    if (size.width > 960) {
      expect(name!.x).toBeGreaterThanOrEqual(portrait!.x + portrait!.width);
      for (const box of [name!, role!, contact!]) {
        expect(box.x).toBe(name!.x);
      }
      expect(portrait!.y).toBeGreaterThanOrEqual(name!.y);
      expect(portrait!.y + portrait!.height).toBeLessThanOrEqual(bioBox.y + bioBox.height);
      const [nameSize, bodySize] = await Promise.all([
        intro.locator('.hero-name').evaluate(element => parseFloat(getComputedStyle(element).fontSize)),
        biography.locator('.about-bio-full p').nth(1).evaluate(element => parseFloat(getComputedStyle(element).fontSize))
      ]);
      expect(nameSize / bodySize).toBeGreaterThanOrEqual(3);
      for (let index = 1; index < linkBoxes.length; index++) {
        expect(Math.abs(linkBoxes[index]!.y - linkBoxes[0]!.y)).toBeLessThan(1);
        expect(linkBoxes[index]!.x).toBeGreaterThanOrEqual(linkBoxes[index - 1]!.x + linkBoxes[index - 1]!.width);
      }
      expect(bioBox.y).toBeGreaterThanOrEqual(contact!.y + contact!.height - 1);
      expect(bioBox.x).toBeCloseTo(name!.x, 0);
      const headerBox = (await page.locator('.topbar').boundingBox())!;
      expect(portrait!.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height);
    } else if (size.height > 420) {
      const rows = [portrait!, name!, role!, contact!];
      for (let row = 1; row < rows.length; row++) {
        expect(rows[row]!.y).toBeGreaterThanOrEqual(rows[row - 1]!.y + rows[row - 1]!.height - 1);
      }
      for (let index = 1; index < linkBoxes.length; index++) {
        const previous = linkBoxes[index - 1]!, current = linkBoxes[index]!;
        expect(current.y).toBeGreaterThanOrEqual(previous.y - 1);
        if (Math.abs(current.y - previous.y) < 1) expect(current.x).toBeGreaterThanOrEqual(previous.x + previous.width - 1);
      }
    } else {
      expect(bioBox.x).toBeGreaterThanOrEqual(portrait!.x + portrait!.width);
      expect(name!.y).toBeGreaterThanOrEqual(portrait!.y);
      expect(contact!.y).toBeGreaterThanOrEqual(role!.y + role!.height);
    }
    expect(bioBox.y).toBeGreaterThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize(viewport);
  await expect(intro.getByRole('link', { name: /Demo/i })).toHaveCount(0);
  await expect(page.locator('.home-preview, .about-research-panel')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Research interests' })).toHaveCount(0);
  const heroPublications = page.locator('.toplink[href="/publications"]');
  await heroPublications.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/publications$/);
  await expect(page.locator('.toplink[href="/about"]')).toBeVisible();
  await expect(page.locator('.home-nav-indicator')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/about$/);
  await expect(page.locator('.toplink[aria-current]')).toHaveAttribute('href', '/about');
});

test('the footer ends the page without excessive space or bottom navigation overlap', async ({ page }) => {
  await seenWelcome(page);
  await page.goto('/about');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  for (const size of [{ width: 1209, height: 926 }, { width: 390, height: 844 }, { width: 320, height: 667 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(size);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY + innerHeight - document.documentElement.scrollHeight))).toBeLessThan(2);
    const footer = (await page.locator('.home-footer').boundingBox())!;
    const footerBottom = footer.y + footer.height;
    if (size.width > 960) {
      expect(size.height - footerBottom).toBeLessThanOrEqual(32);
    } else {
      const nav = (await page.locator('.topbar .actions-pill').boundingBox())!;
      expect(footerBottom).toBeLessThanOrEqual(nav.y);
      expect(size.height - footerBottom).toBeLessThanOrEqual(110);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('the homepage footer stays readable in both themes', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [theme, color] of [['light', 'rgb(19, 47, 75)'], ['dark', 'rgb(215, 229, 245)']]) {
    await page.goto('/about');
    await page.evaluate(value => localStorage.setItem('home-theme.v1', value), theme);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('.home-footer')).toHaveCSS('color', color);
    await expect(page.locator('.home-footer')).toContainText(`© ${new Date().getFullYear()} Qing Yao`);
  }
});

test('the top controls stay sticky with reduced motion and restore on Back', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1162, height: 1025 });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const header = page.locator('.topbar');
  const brand = header.getByRole('link', { name: 'Qing Yao, home' });
  const hero = page.locator('.home-hero');
  const heroEnd = await hero.evaluate(element => element.getBoundingClientRect().bottom);
  expect(heroEnd).toBeLessThanOrEqual(1025);
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(brand).toBeVisible();
  const card = (await hero.boundingBox())!;
  const controls = (await header.boundingBox())!;
  expect(card.x).toBe(0);
  expect(card.y).toBe(0);
  expect(card.width).toBe(await page.evaluate(() => document.body.clientWidth));
  await expect(hero).toHaveCSS('border-radius', '0px');
  expect(controls.x).toBeGreaterThanOrEqual(card.x);
  expect(controls.x + controls.width).toBeLessThanOrEqual(card.x + card.width);
  expect(controls.y).toBeGreaterThan(card.y);
  expect(controls.y + controls.height).toBeLessThan(card.y + card.height);
  await page.evaluate(() => window.scrollTo(0, 160));
  await expect.poll(() => header.evaluate(element => element.getBoundingClientRect().top)).toBe(12);
  await expect(hero).not.toHaveAttribute('data-hero-morphing');
  await expect(brand).toBeVisible();
  await page.evaluate(bottom => window.scrollTo(0, bottom + 32), heroEnd);
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(brand).toBeVisible();
  await expect.poll(() => header.evaluate(element => element.getBoundingClientRect().top)).toBe(12);
  await header.getByRole('link', { name: 'Experience' }).click();
  await expect(page).toHaveURL(/\/experience$/);
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(brand).toBeVisible();
  await page.goBack();
  await page.mouse.wheel(0, -1600);
  await expect(brand).toBeVisible();
  await expect(header).toHaveCSS('position', 'sticky');
});

test('the desktop header holds one place while the first screen scrolls', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1162, height: 600 });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const header = page.locator('.topbar');
  const brand = header.locator('.brand');
  const nav = header.locator('.actions-pill');
  const about = header.locator('.toplink[href="/about"]');
  await expect(brand).toBeVisible();
  await expect(about).toBeVisible();
  await expect(about).toHaveAttribute('aria-current', 'location');
  await expect(nav.locator('.toplink:visible')).toHaveText(['About Me', 'News', 'Publications', 'Experience', 'Awards']);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(1);
  const start = (await nav.boundingBox())!;
  const inPlace = async () => {
    const box = (await nav.boundingBox())!;
    expect(Math.abs(box.x - start.x)).toBeLessThan(1);
    expect(Math.abs(box.y - start.y)).toBeLessThan(1);
    await expect(brand).toBeVisible();
    await expect.poll(() => header.evaluate(element => element.getBoundingClientRect().top)).toBe(12);
  };
  await inPlace();
  const scrollTarget = await page.evaluate(() => Math.min(180, document.documentElement.scrollHeight - innerHeight));
  expect(scrollTarget).toBeGreaterThan(0);
  await page.mouse.wheel(0, scrollTarget);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollTarget);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollTarget);
  await expect(page.locator('.home-hero')).not.toHaveAttribute('data-hero-morphing');
  await inPlace();
  await header.getByRole('link', { name: 'Experience' }).click();
  await expect(page).toHaveURL(/\/experience$/);
  await expect(about).not.toHaveAttribute('aria-current');
  await expect(header.locator('.toplink[aria-current]')).toHaveAttribute('href', '/experience');
  await inPlace();
  await page.goBack();
  await expect(page).toHaveURL(/about$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollTarget);
  await expect(about).toHaveAttribute('aria-current', 'location');
  await inPlace();
});

test('a short touch scroll reveals the compact identity with reduced motion', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce'
  });
  try {
    const page = await context.newPage();
    await seenWelcome(page);
    await page.goto('/about');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const header = page.locator('.topbar');
    const touch = await context.newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 380 }] });
    for (const y of [370, 360, 350, 340, 330, 320, 310]) {
      await page.waitForTimeout(80);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y }] });
    }
    await page.waitForTimeout(180);
    await expect(header).not.toHaveAttribute('data-hero-brand-full');
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(header).toHaveAttribute('data-hero-brand-full', '');
    await expect(page.locator('.home-hero')).not.toHaveAttribute('data-hero-morphing');
    const headerBottom = (await header.boundingBox())!.y + (await header.boundingBox())!.height;
    const biographyTop = (await page.locator('.about-biography').boundingBox())!.y;
    expect(biographyTop).toBeGreaterThan(headerBottom);
    expect(biographyTop - headerBottom).toBeLessThan(16);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 320 }] });
    for (const y of [330, 340, 350, 360, 370, 380, 390]) {
      await page.waitForTimeout(80);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y }] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(header).not.toHaveAttribute('data-hero-brand-full');
  } finally {
    await context.close();
  }
});

test('contact offers the address, mail action and named research profiles', async ({ page }) => {
  await seenWelcome(page);
  await page.setViewportSize({ width: 667, height: 375 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page).toHaveTitle('Contact | Qing Yao');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://yorch233.me/contact/');
  const panel = page.locator('.contact-primary');
  await expect(panel.locator('.contact-location')).toHaveCount(0);
  const mail = panel.getByRole('link', { name: 'Email Qing' });
  await expect(panel.locator('.contact-copy')).toHaveCount(0);
  await expect(mail).toHaveAttribute('href', 'mailto:' + profile.contact.email);
  const mascotMail = panel.getByRole('link', { name: 'Email Mr. Yo', exact: true });
  await expect(mascotMail).toHaveAttribute('href', 'mailto:mryo@dotmail.com');
  const mailBox = (await mail.boundingBox())!;
  const navBox = (await page.locator('.actions-pill').boundingBox())!;
  expect(mailBox.y).toBeGreaterThanOrEqual(0);
  expect(mailBox.y + mailBox.height).toBeLessThan(navBox.y);
  await page.locator('.home-reading-close').focus();
  await page.keyboard.press('Tab');
  await expect(mail).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(mascotMail).toBeFocused();
  const rows = page.locator('.contact-profile');
  await expect(rows).toHaveCount(3);
  await expect(rows.locator('strong')).toHaveText(['GitHub', 'Hugging Face', 'ORCID']);
  await expect(rows.locator('.contact-profile-copy > span')).toHaveText(['@Yorch233', '@Yorch233']);
  const orcid = rows.nth(2);
  await expect(orcid).toHaveAttribute('href', `https://orcid.org/${profile.contact.orcid}`);
  await expect(orcid).not.toContainText(profile.contact.orcid);
  for (const width of [1280, 768, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const heights = await rows.evaluateAll(items => items.map(item => item.getBoundingClientRect().height));
    expect(Math.max(...heights) - Math.min(...heights), `Contact rows differ in height at ${width}`).toBeLessThan(1);
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('contact reacts to mouse movement and respects reduced motion', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/contact');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await page.locator('.home-reading-card').evaluate(async element => {
    await Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {})));
  });
  const panel = page.locator('.contact-primary');
  const bounds = (await panel.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .2, bounds.y + bounds.height * .3);
  await expect(panel).toHaveAttribute('data-pointer-active', 'true');
  const shift = () => panel.evaluate(element => parseFloat(element.style.getPropertyValue('--contact-shift-x')));
  await expect.poll(shift).toBeCloseTo(-3.6, 0);
  const portrait = panel.locator('.contact-portrait');
  const backgroundTransform = () => panel.locator('.contact-water').evaluate(element => getComputedStyle(element, '::after').transform);
  await expect.poll(backgroundTransform).not.toBe('none');
  await expect(portrait).toHaveCSS('transform', 'none');
  await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .7);
  await expect.poll(shift).toBeCloseTo(3.6, 0);
  await page.mouse.move(0, 0);
  await expect(panel).not.toHaveAttribute('data-pointer-active');
  await expect.poll(backgroundTransform).toBe('none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(bounds.x + bounds.width * .5, bounds.y + bounds.height * .5);
  await expect(panel).not.toHaveAttribute('data-pointer-active');
  await expect(portrait).toHaveCSS('transform', 'none');
  await expect.poll(backgroundTransform).toBe('none');
});

test('the contact dialog leans toward the mouse and lies flat with reduced motion', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/awards');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const flight = page.locator('.contact-dialog-flight');
  const card = page.locator('.contact-dialog-card');
  const close = page.locator('.contact-dialog-close');
  const ringed = () => close.evaluate(element => element.matches(':focus-visible'));
  await page.locator('.contact-trigger:visible').first().click();
  await expect(card).toBeVisible();
  // A click hands the focus over quietly; the keyboard brings its ring along.
  await expect(close).toBeFocused();
  expect(await ringed()).toBe(false);
  await flight.evaluate(async element => {
    await Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {})));
  });
  const tilt = () => card.evaluate(element => ['--tilt-x', '--tilt-y'].map(name => parseFloat(getComputedStyle(element).getPropertyValue(name))));
  const bounds = (await flight.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .3);
  await expect.poll(tilt).toEqual([expect.closeTo(-2.4, 1), expect.closeTo(-3.6, 1)]);
  // The motes must not inherit pointer values: restyling them drops frames.
  const mote = page.locator('.contact-dialog .contact-specks > i').first();
  await expect(page.locator('.contact-dialog .contact-primary')).toHaveAttribute('data-pointer-active', 'true');
  expect(await mote.evaluate(element => getComputedStyle(element).getPropertyValue('--contact-shift-x'))).toBe('0px');
  await page.mouse.move(2, 2);
  await expect.poll(tilt).toEqual([0, 0]);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .3);
  await expect(card).toHaveCSS('transform', 'none');
  expect(await tilt()).toEqual([0, 0]);
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  expect(await ringed()).toBe(true);
});

test('homepage sky and loader respect reduced motion', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  await expect(page.locator('.home-clouds-track')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.home-clouds-mist-track')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.page-loader')).toBeHidden();
});

test('Yo is hidden at phone widths even on a section page', async ({ page }) => {
  await seenWelcome(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/publications');
  await expect(page.locator('html')).toHaveClass(/is-revealed/);
  const companion = page.locator('.yo-companion');
  await expect(companion).toBeVisible();
  await page.setViewportSize({ width: 320, height: 667 });
  await expect(companion).toBeHidden();
  await page.setViewportSize({ width: 667, height: 320 });
  await expect(companion).toBeHidden();
});

test('all homepage destinations share the same reading width', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/about');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    const stage = (await page.locator('.home-stage').boundingBox())!;
    const biography = await page.locator('.about-biography').boundingBox();
    expect(biography!.width).toBeLessThanOrEqual(stage.width);
    let readingWidth = 0;
    for (const section of ['news', 'publications', 'experience', 'awards']) {
      await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${homeHref(section)}$`));
      const card = page.locator('.home-main[data-view="section"] .home-reading-card');
      await expect.poll(async () => {
        const box = await card.boundingBox();
        readingWidth ||= box?.width ?? 0;
        return box ? Math.abs(box.width - readingWidth) : Infinity;
      }).toBeLessThan(1);
      expect(readingWidth).toBeLessThanOrEqual(960);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('reading cards keep text legible over light and dark skies', async ({ page }) => {
  await seenWelcome(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['light', 'dark']) {
    await page.addInitScript(value => localStorage.setItem('home-theme.v1', value), theme);
    await page.goto('/about');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const glassSkies = theme === 'light' ? [160, 240] : [180, 240];
    const checkCard = async (cardSelector: string, textSelectors: string[], minAlpha = 0.8, skies = glassSkies) => {
      const readings = await page.locator(cardSelector).first().evaluate((card, { selectors, skies }) => {
        const color = (value: string) => value.match(/[\d.]+/g)!.map(Number);
        const luminance = (rgb: number[]) => rgb.map(value => value / 255).map(value =>
          value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
        ).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const background = color(getComputedStyle(card, '::before').backgroundColor);
        const alpha = background[3] ?? 1;
        const backdrops = skies.map(sky => background.slice(0, 3).map(value => value * alpha + sky * (1 - alpha)));
        return {
          alpha,
          text: selectors.map(selector => {
            const element = card.querySelector(selector);
            if (!element) throw new Error(`Missing reading text: ${selector}`);
            const foreground = luminance(color(getComputedStyle(element).color));
            return { selector, contrast: Math.min(...backdrops.map(backdrop => {
              const surface = luminance(backdrop);
              return (Math.max(foreground, surface) + 0.05) / (Math.min(foreground, surface) + 0.05);
            })) };
          })
        };
      }, { selectors: textSelectors, skies });
      expect(readings.alpha).toBeGreaterThanOrEqual(minAlpha);
      for (const text of readings.text) expect(text.contrast, `${theme}: ${text.selector}`).toBeGreaterThanOrEqual(text.selector === '.hero-name' ? 3 : 4.5);
    };
    // Use the dusk palette for the open hero. Reading cards still face the
    // brighter backdrop stress test below.
    await checkCard('.about-profile', [
      '.hero-name', '.about-role', '.about-links a:first-child', '.about-links a:nth-child(2)', '.about-biography p'
    ], theme === 'light' ? 0.05 : 0.38, theme === 'light' ? glassSkies : [80, 140]);
    for (const [section, selectors] of Object.entries({
      news: ['.timeline-content p', '.timeline-date'],
      publications: ['.pub-tldr', '.pub-authors', '.pub-links .link-pill:not(.link-pill--primary)'],
      experience: ['.project-index', '.project-title', '.project-program', '.teaching-course', '.teaching-meta'],
      awards: ['.award-title--honored', '.award-event', '.honor-award .award-title', '.honor-issuer']
    })) {
      await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${homeHref(section)}$`));
      await checkCard('.home-main[data-view="section"] .home-reading-card', selectors);
    }
    await page.goto('/contact');
    await expect(page.locator('html')).toHaveClass(/is-revealed/);
    await checkCard('.home-main[data-view="section"] .home-reading-card', ['.contact-profile-copy > span']);
  }
});
