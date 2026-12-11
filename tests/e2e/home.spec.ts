import { homeHref } from '@/features/home/home-history.js';
import { check, expect, seenWelcome, test, trackRequests, waitForExpr } from './helpers';
import profile from '@/data/profile';
import { publications } from '@/data/publications';


const homeViewports: Array<[number, number]> = [[1280, 800], [849, 927], [768, 1024], [390, 844], [375, 667], [320, 568], [667, 375], [844, 390]];

test.describe('Homepage layout, glass, theme & contact', () => {
	test('desktop glass follows the fixed theme strengths', async ({ page }) => {
		await seenWelcome(page);
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto('/contact');
		const strength = () => page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--desktop-glass-strength').trim());
		await expect.poll(strength).toBe('1');
		await page.locator('.theme-toggle').click();
		await expect.poll(strength).toBe('0');
		await page.reload();
		await expect.poll(strength).toBe('0');
		await page.locator('.theme-toggle').click();
		await expect.poll(strength).toBe('1');
		await page.goto('/about');
		await page.setViewportSize({ width: 320, height: 720 });
		await expect(page.locator('.home-about')).toHaveCSS('backdrop-filter', 'none');
	});
	test('navigation icons switch between monochrome and two-tone states directly', async ({ page }) => {
		await seenWelcome(page);
		await page.goto('/about');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed')", 'The homepage never finished loading.');
		const icons = page.locator('.topbar .toplink .ui-icon');
		await expect(icons).toHaveCount(5);
		expect(await icons.evaluateAll(nodes => nodes.map(icon => icon.getAttribute('data-icon'))))
			.toEqual(['user', 'news', 'file', 'cap', 'trophy']);
		await expect(page.locator('.topbar .ui-icon clipPath, .topbar .ui-icon mask')).toHaveCount(0);
  const about = page.locator('.toplink[href="/about"]');
  const news = page.locator('.toplink[href="/news"]');
  /* The welcome page keeps the persistent header, with About Me current. */
  await expect(about).toBeVisible();
  await expect(about).toHaveAttribute('aria-current', 'location');
  await expect(about.locator('.ui-icon__filled')).toBeVisible();
  await expect(about.locator('.ui-icon__line')).toBeHidden();
  await expect(news.locator('.ui-icon__line')).toBeVisible();
		await expect(news.locator('.ui-icon__filled')).toBeHidden();
		await news.click();
		await expect(news).toHaveAttribute('aria-current', 'location');
		await expect(news.locator('.ui-icon__line')).toBeHidden();
		await expect(news.locator('.ui-icon__filled')).toBeVisible();
		await expect(about.locator('.ui-icon__line')).toBeVisible();
		await expect(about.locator('.ui-icon__filled')).toBeHidden();

		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setViewportSize({ width: 320, height: 568 });
		await expect(about).toBeVisible();
		const publication = page.locator('.toplink[href="/publications"]');
		await publication.click();
		await expect(publication).toHaveAttribute('aria-current', 'location');
		await expect(publication.locator('.ui-icon__filled')).toBeVisible();
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	});

	test('section changes animate once while navigation and reduced motion stay immediate', async ({ page }) => {
		await seenWelcome(page);
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/about');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed')", 'The homepage never finished loading.');
		await page.evaluate(() => {
			document.documentElement.dataset.sectionMotionCount = '0';
			document.addEventListener('animationstart', event => {
				const target = event.target;
				if (!(target instanceof HTMLElement) || !target.matches('.home-reading-card, .home-about .about-portrait')) return;
				const count = Number(document.documentElement.dataset.sectionMotionCount);
				document.documentElement.dataset.sectionMotionCount = String(count + 1);
			});
		});
		const sections = ['news', 'publications', 'experience', 'awards', 'about'];
		for (const [index, section] of sections.entries()) {
			await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
			await waitForExpr(page, `location.pathname + location.hash === '${homeHref(section)}' && document.querySelector('.toplink[aria-current]')?.getAttribute('href') === '${homeHref(section)}' && !!document.querySelector('${section === 'about' ? '.home-about' : '.home-reading-card'}')`, `The ${section} section did not become available immediately.`);
			await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.sectionMotionCount)), { message: `The ${section} card did not animate once.` }).toBe(index + 1);
		}
		await page.goBack();
		await waitForExpr(page, "location.pathname + location.hash === '/awards' && document.querySelector('#section-heading')?.textContent === 'Awards'", 'Back did not restore Awards.');
		await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.sectionMotionCount))).toBe(6);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate(() => document.querySelector<HTMLAnchorElement>('.toplink[href="/news"]')!.click());
		await waitForExpr(page, "location.pathname === '/news' && document.querySelector('#section-heading')?.textContent === 'News'", 'Reduced motion delayed the News section.');
		await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
		expect(await page.evaluate(() => Number(document.documentElement.dataset.sectionMotionCount)), 'Section motion ran under reduced motion.').toBe(6);
	});

	test('section cards and About Me content rise and fade in without moving the sky', async ({ page }) => {
		await seenWelcome(page);
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/about');
		await expect(page.locator('html')).toHaveClass(/is-revealed/);

		const inspectEntrance = async (selector: string, count: number) => {
			const elements = page.locator(selector);
			await expect(elements).toHaveCount(count);
			await expect.poll(() => elements.evaluateAll(nodes => nodes.filter(node => node.getAnimations().some(animation => 'animationName' in animation && animation.animationName === 'home-content-arrive')).length)).toBe(count);
			const frames = await elements.evaluateAll(async nodes => {
				const entries = nodes.map(node => ({ node, animation: node.getAnimations().find(animation => 'animationName' in animation && animation.animationName === 'home-content-arrive')! }));
				for (const { animation } of entries) {
					animation.pause();
					const { delay, duration } = animation.effect!.getTiming();
					if (typeof duration !== 'number') throw new Error('Content entrance has no fixed duration');
					animation.currentTime = (delay ?? 0) + duration / 4;
				}
				await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
				const frames = entries.map(({ node }) => {
					const style = getComputedStyle(node);
					return { opacity: Number(style.opacity), offset: new DOMMatrixReadOnly(style.transform).m42 };
				});
				entries.forEach(({ animation }) => animation.finish());
				return frames;
			});
			for (const frame of frames) {
				expect(frame.opacity).toBeGreaterThan(0);
				expect(frame.opacity).toBeLessThan(1);
				expect(frame.offset).toBeGreaterThan(0);
			}
		};

		for (const section of ['news', 'publications', 'experience', 'awards']) {
			await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
			await inspectEntrance('.home-reading-card', 1);
		}
		await page.locator('.toplink[href="/about"]').click();
		await inspectEntrance('.home-about :is(.about-portrait, .hero-name, .about-role, .about-links, .about-bio-full)', 5);
		await expect(page.locator('.home-hero')).toHaveCSS('transform', 'none');
		await expect(page.locator('.home-clouds')).toHaveCSS('transform', 'none');

		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.locator('.toplink[href="/news"]').click();
		await expect(page.locator('.home-reading-card')).toHaveCSS('animation-name', 'none');
		await page.locator('.toplink[href="/about"]').click();
		const content = page.locator('.home-about :is(.about-portrait, .hero-name, .about-role, .about-links, .about-bio-full)');
		for (const element of await content.all()) {
			await expect(element).toHaveCSS('animation-name', 'none');
			await expect(element).toHaveCSS('opacity', '1');
		}
	});

	test('the floating header and footer hold one position across sections', async ({ page }) => {
		await seenWelcome(page);
		/* The floating controls keep the same position across the reading pages
		   and after the About Me hero has scrolled away. */
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/news');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed')", 'The homepage never finished loading.');
		const chrome = () => page.evaluate(() => ['.topbar', '.topbar .brand', '.header-tools', '.home-footer'].flatMap(selector => {
			const rect = document.querySelector(selector)!.getBoundingClientRect();
			return [rect.left, rect.width];
		}));
		const floating = await chrome();
		for (const section of ['publications', 'experience', 'awards']) {
			await page.locator(`.toplink[href="${homeHref(section)}"]`).click();
			await waitForExpr(page, `location.pathname + location.hash === '${homeHref(section)}' && document.querySelector('.toplink[aria-current]')?.getAttribute('href') === '${homeHref(section)}' && !!document.querySelector('.home-reading-card')`, `The ${section} section never opened.`);
			const drift = Math.max(...(await chrome()).map((value, index) => Math.abs(value - floating[index])));
			expect(drift, `The sticky header or footer moved ${drift}px when ${section} opened.`).toBeLessThan(0.75);
		}
		await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About Me' }).click();
		await expect(page.locator('.hero-name')).toBeFocused();
		await page.evaluate(() => window.scrollTo(0, document.querySelector('.home-hero')!.getBoundingClientRect().bottom + window.scrollY + 24));
		await expect.poll(async () => Math.max(...(await chrome()).map((value, index) => Math.abs(value - floating[index])))).toBeLessThan(0.75);
		await check(page, 'document.documentElement.scrollWidth <= innerWidth', 'Section switching introduced horizontal overflow.');
	});

	test('cloud photo edges stay outside the viewport during resizing and motion', async ({ page }) => {
		await seenWelcome(page);
		await page.goto('/');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed')", 'The homepage never finished loading.');
		for (const theme of ['light', 'dark']) {
			if (theme === 'dark') {
				await page.locator('.theme-toggle').click();
				await waitForExpr(page, "document.documentElement.dataset.theme === 'dark' && !document.documentElement.dataset.themeTransition", 'Dark mode did not settle.');
			}
			for (const [width, height] of [[1600, 927], [1039, 1215], [802, 927], [768, 1024], [720, 320], [390, 844], [320, 568], [844, 390], [1280, 800]]) {
				await page.setViewportSize({ width, height });
				const exposed = await page.evaluate(async () => {
					const track = document.querySelector('.home-clouds-track')!;
					const tiles = [...track.querySelectorAll('span')];
					const image = new Image();
					image.src = getComputedStyle(tiles[0]).backgroundImage.match(/url\(["']?(.*?)["']?\)/)![1];
					await image.decode();
					const animation = track.getAnimations()[0];
					const previousTime = animation.currentTime;
					const duration = Number(animation.effect!.getTiming().duration);
					const failures: string[] = [];
					animation.pause();
					for (const phase of [0, .05, .25, .5, .75, .95, .999]) {
						animation.currentTime = duration * phase;
						let coveredThrough = 0;
						for (const tile of tiles) {
							const box = tile.getBoundingClientRect();
							if (box.right <= 0 || box.left >= innerWidth) continue;
							if (!getComputedStyle(tile).backgroundSize.split(',').every(size => size.trim() === 'cover') || box.left > coveredThrough + 1 ||
								box.top > 1 || box.bottom < innerHeight - 1) {
								failures.push(`Tile leaves an opening at phase ${phase}`);
								break;
							}
							coveredThrough = box.right;
						}
						if (coveredThrough < innerWidth - 1) failures.push(`Panorama does not reach the far edge at phase ${phase}`);
					}
					animation.currentTime = previousTime;
					animation.play();
					return failures;
				});
				expect(exposed, `Cloud photo edges become visible at ${width}×${height} in ${theme} mode.`).toEqual([]);
			}
		}
	});
	test('clouds, theme switch and reduced motion', async ({ page }) => {
		test.setTimeout(240_000);
		const requests = trackRequests(page);
		await seenWelcome(page);
		await page.addInitScript(() => { Date.prototype.getHours = () => 13; });
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto('/publications');
		await waitForExpr(page, "location.pathname === '/publications' && !!document.querySelector('.home-reading-card') && !document.documentElement.classList.contains('is-loading')", 'The homepage never finished loading.');
		expect(requests.filter(url => /\/backgrounds\/sky-.*-panorama-v1\.webp$/.test(url)).every(url => url.endsWith('/sky-day-panorama-v1.webp'))).toBe(true);
		expect(requests.some(url => url.endsWith('/sky-day-panorama-v1.webp')), 'Homepage did not load the current panorama.').toBe(true);
		await check(page, "document.querySelector('.home-clouds').getAttribute('aria-hidden') === 'true' && getComputedStyle(document.querySelector('.home-clouds')).pointerEvents === 'none' && getComputedStyle(document.querySelector('.home-clouds')).position === 'fixed'", 'Decorative clouds block content or scroll with the page.');
		const trackX = () => page.locator('.home-clouds-track').evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
		// A reading topic holds the backdrop still; it drifts again on About Me.
		await expect(page.locator('.home-clouds-track')).toHaveCSS('animation-play-state', 'paused');
		const cloudX = await trackX();
		await page.waitForTimeout(400);
		expect(await trackX()).toBe(cloudX);
		// Record the actual animation request before clicking: a 420ms animation
		// can finish between round trips, making live-animation polling flaky.
		await page.evaluate("window.__nativeThemeAnimate = Element.prototype.animate; window.__themeCircleAnimated = false; Element.prototype.animate = function(frames, options) { if (options?.pseudoElement === '::view-transition-new(root)' && Array.isArray(frames?.clipPath) && String(frames.clipPath[0]).startsWith('circle(0px at ')) window.__themeCircleAnimated = true; return window.__nativeThemeAnimate.call(this, frames, options); }; true");
		await page.evaluate("document.querySelector('.theme-toggle').click(); true");
		await waitForExpr(page, "document.documentElement.dataset.theme === 'dark'", 'Theme never switched to dark.');
		await check(page, "location.pathname === '/publications' && document.querySelector('.theme-toggle').getAttribute('aria-pressed') === 'true' && localStorage.getItem('home-theme.v1') === 'dark'", 'Theme switching changed the section or failed to save its choice.');
		if (await page.evaluate<boolean>('!!document.startViewTransition')) {
			await waitForExpr(page, 'window.__themeCircleAnimated', 'Dark mode did not run its circular reveal.');
		}
		await waitForExpr(page, '!document.documentElement.dataset.themeTransition', 'Theme transition never settled.');
		await page.evaluate("Element.prototype.animate = window.__nativeThemeAnimate; delete window.__nativeThemeAnimate; delete window.__themeCircleAnimated; true");
		await check(page, "getComputedStyle(document.body).backgroundColor === 'rgb(17, 27, 43)'", 'Dark mode did not paint the homepage.');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await expect(page.locator('.home-clouds-track')).toHaveCSS('animation-name', 'none');
		await expect(page.locator('.page-loader-progress > span')).toHaveCSS('animation-name', 'none');
		await page.evaluate("document.querySelector('.theme-toggle').click(); true");
		await check(page, "document.documentElement.dataset.theme === 'light' && !document.documentElement.dataset.themeTransition", 'Reduced motion did not switch themes immediately.');
		await page.emulateMedia({ reducedMotion: 'no-preference' });
	});

	test('reading layout holds on every screen', async ({ page }) => {
		test.setTimeout(300_000);
		await seenWelcome(page);
		await page.goto('/publications');
		await waitForExpr(page, "location.pathname === '/publications' && !!document.querySelector('.home-reading-card') && !document.documentElement.classList.contains('is-loading')", 'The homepage never finished loading.');
		for (const [width, height] of homeViewports) {
			await page.setViewportSize({ width, height });
			await page.waitForTimeout(550);
			await page.evaluate('window.scrollTo(0, 0); true');
			const layout = await page.evaluate<Record<string, number>>(`(() => {
				const card = document.querySelector('.home-reading-card').getBoundingClientRect();
				const more = document.querySelector('.home-footer').getBoundingClientRect();
				const bubble = document.querySelector('.yo-companion-bubble').getBoundingClientRect();
				const body = document.querySelector('.card-body');
				return { cardTop: card.top, cardBottom: card.bottom, moreBottom: more.bottom,
					bubbleLeft: bubble.left, bubbleRight: bubble.right,
					bodyHeight: body.clientHeight, bodyWidth: body.clientWidth, bodyScrollWidth: body.scrollWidth,
					height: innerHeight, width: innerWidth,
					pageWidth: document.documentElement.scrollWidth };
			})()`);
			expect(layout.cardBottom > layout.cardTop && layout.moreBottom >= layout.cardBottom, `Homepage card or replies are clipped at ${width}x${height}: ${JSON.stringify(layout)}`).toBe(true);
			expect(layout.bodyHeight, `Homepage reading area is too small at ${width}x${height}.`).toBeGreaterThanOrEqual(80);
			expect(layout.bodyScrollWidth <= layout.bodyWidth, `Homepage text overflows its reading pane at ${width}x${height}.`).toBe(true);
			expect(layout.pageWidth <= layout.width, `Homepage overflows horizontally at ${width}x${height}.`).toBe(true);
			/* The quick-actions capsule holds two round controls: contact trigger and theme toggle. */
			const utilityButton = width > 960 ? 52 : 44;
			const utilityInset = width > 960 ? 6 : 4;
			const utilityCapsule = (await page.locator('.home-utilities').boundingBox())!;
			expect(await page.locator('.home-utilities > :is(a, button)').evaluateAll(controls => controls.map(control => {
				const { width, height } = control.getBoundingClientRect();
				return { width, height, radius: getComputedStyle(control).borderRadius };
			})), `The utility controls should remain round at ${width}x${height}.`).toEqual([
				{ width: utilityButton, height: utilityButton, radius: '50%' },
				{ width: utilityButton, height: utilityButton, radius: '50%' }
			]);
			expect(utilityCapsule.width, `The quick-actions capsule should wrap its buttons at ${width}x${height}.`).toBe(2 * utilityButton + 4 + 2 * utilityInset);
			expect(utilityCapsule.height).toBe(2 * utilityInset + utilityButton);
			await check(page, "(() => { const frame = document.querySelector('.home-stage:has(.home-main[data-view=section])').getBoundingClientRect(); const card = document.querySelector('.home-reading-card').getBoundingClientRect(); return Math.abs(frame.width - card.width) < 1; })()", `Homepage reading card leaves an unused column at ${width}x${height}.`);
			await check(page, `(() => {
				const left = document.querySelector('.topbar .brand').getBoundingClientRect(), shell = document.querySelector('.actions-pill').getBoundingClientRect();
				const tools = document.querySelector('.home-utilities').getBoundingClientRect(), sel = document.querySelector('.home-nav-indicator').getBoundingClientRect();
				const active = document.querySelector('.toplink[aria-current]').getBoundingClientRect();
				/* Compact cells share the bar evenly; the white selection leaves
				   at most 6px on each side and stays centered on its clickable cell. */
				const inset = (active.width - sel.width) / 2;
				const sizeOk = innerWidth > 960
					? Math.abs(sel.height - shell.height - 12) < 1
					: Math.abs(sel.height - 50) < 1 && inset >= -1 && inset <= 6.5 && Math.abs((active.left + active.right - sel.left - sel.right) / 2) < 1;
				const vCentered = Math.abs((sel.top + sel.bottom) / 2 - (shell.top + shell.bottom) / 2) < (innerWidth > 960 ? 1 : 2);
				const inside = left.left >= 0 && tools.right <= innerWidth && sizeOk && vCentered &&
					(innerWidth > 960 || (sel.top >= shell.top && sel.bottom <= shell.bottom));
				if (innerWidth > 960) return inside && shell.left - left.right >= 7 && tools.left - shell.right >= 5 && Math.abs(shell.top - tools.top) <= 1;
				return inside && tools.left - left.right >= 7 && shell.left >= 0 && shell.right <= innerWidth && shell.top > tools.bottom &&
					document.querySelector('.yo-companion-avatar').getBoundingClientRect().bottom < shell.top &&
					[...document.querySelectorAll('.toplink')].every(link => link.getBoundingClientRect().height >= 44 && link.querySelector('.nav-label').getBoundingClientRect().width <= link.clientWidth + 24);
			})()`, `Navigation overlaps, overflows or loses its selection relationship at ${width}x${height}.`);
			expect(layout.bubbleLeft >= 0 && layout.bubbleRight <= layout.width, `Yo's speech is clipped at ${width}x${height}.`).toBe(true);
			await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight); true');
			await check(page, "(() => { const body = document.querySelector('.card-body'); return body.scrollHeight <= body.clientHeight + 1 && document.querySelector('.home-footer').getBoundingClientRect().bottom <= innerHeight + 1; })()", `Homepage overflowing content cannot scroll at ${width}x${height}.`);
			await check(page, "[...document.querySelectorAll('.topbar .floating-capsule')].every(node => { const rect = node.getBoundingClientRect(); return rect.top >= 0 && rect.bottom < innerHeight; })", `Header capsules do not remain reachable after scrolling at ${width}x${height}.`);
		}
		await page.evaluate("document.querySelector('.home-reading-close').click(); true");
		await waitForExpr(page, "!!document.querySelector('.home-overview') && location.hash === ''", 'Closing the reading card failed.');
		await check(page, `(() => {
			const about = document.querySelector('.home-about');
			if (!about) return false;
			const text = about.textContent;
			const bio = ${JSON.stringify(profile.bio)}.map(paragraph => paragraph.replace(/\\*\\*/g, ''));
			return bio.every(paragraph => text.includes(paragraph.slice(0, 60))) &&
				!text.includes('Advisor') && !text.includes('Location') &&
				!text.includes('Research Areas') &&
				/* The biography itself names every research direction. */
				['speech enhancement', 'diffusion generative modeling', 'neural audio codec'].every(label => text.toLowerCase().includes(label));
		})()`, 'Welcome page is missing complete About Me content.');
		/* Every term the profile marks is one unit: whole, in the term color, with bolder heads inside. */
		const markedTerms = (profile.bio as string[]).flatMap(paragraph => [...paragraph.matchAll(/\*\*([^*]+)\*\*/g)].map(match => match[1]));
		await check(page, `(() => {
			const terms = [...document.querySelectorAll('.about-biography strong.research-term')];
			return JSON.stringify(terms.map(term => term.textContent)) === ${JSON.stringify(JSON.stringify(markedTerms))} &&
				terms.every(term => {
					const heads = [...term.querySelectorAll('.research-term-head')];
					const termWeight = Number(getComputedStyle(term).fontWeight);
					return heads.length >= 1 && heads.every(head => Number(getComputedStyle(head).fontWeight) > termWeight) &&
						getComputedStyle(term).color !== getComputedStyle(term.parentElement).color;
				});
		})()`, 'Biography research terms should stay whole, in the term color, with bolder heads.');
		await check(page, `(() => {
			const links = [...document.querySelectorAll('.about-links a')].map(link => link.href);
			const identifiers = document.querySelector('.home-about .about-links');
			const biography = document.querySelector('.home-about .about-biography');
			return identifiers && biography && !!(identifiers.compareDocumentPosition(biography) & Node.DOCUMENT_POSITION_FOLLOWING) && links.length === 4 &&
				links.some(href => href.startsWith('mailto:')) &&
				links.some(href => href.includes('github.com')) &&
				links.some(href => href.includes('huggingface.co')) &&
				links.some(href => href.includes('orcid.org'));
		})()`, 'About Me is missing an email, GitHub, Hugging Face or ORCID link.');
		for (const [width, height] of homeViewports.slice(1)) {
			await page.setViewportSize({ width, height });
			await page.waitForTimeout(550);
			await check(page, `(() => {
				const greeting = document.querySelector('.home-overview');
				const last = greeting.querySelector('.about-bio-full > p:last-child');
				last.scrollIntoView({block: 'center', behavior: 'instant'});
				const rect = last.getBoundingClientRect();
				return rect.top >= 0 && rect.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth;
			})()`, `Homepage greeting topics are unreachable at ${width}x${height}.`);
		}
	});

	test('Demo links animate once per hover and navigate directly', async ({ page }) => {
		await seenWelcome(page);
		await page.goto('/publications');
		const link = page.locator('.pub-demo-link').first();
		await expect(link.locator('.ui-icon__line [data-sparkle]')).toHaveCount(2);
		const states = () => link.locator('[data-sparkle]').evaluateAll(stars => stars.flatMap(star => star.getAnimations().map(animation => animation.playState)));
		const bounds = () => link.locator('.ui-icon__line [data-sparkle]').evaluateAll(stars => stars.map(star => {
			const { x, y, width, height } = star.getBoundingClientRect();
			const origin = star.closest('svg')!.getBoundingClientRect();
			return { x: x - origin.x, y: y - origin.y, width, height };
		}));
		const initialBounds = await bounds();
		await link.hover();
		expect(new URL(page.url()).pathname).toBe('/publications');
		await expect.poll(states).toContain('finished');
		const finalBounds = await bounds();
		for (const [index, box] of finalBounds.entries()) {
			const opposite = initialBounds[1 - index];
			for (const key of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(box[key] - opposite[key])).toBeLessThan(1);
		}
		await link.locator('.ui-icon').hover();
		expect(await states()).not.toContain('running');
		await page.locator('.pub-title').first().hover();
		await expect.poll(states).toEqual([]);
		await link.hover();
		expect(await states()).toContain('running');
		await link.click();
		await page.waitForURL('**/CoF/');
		await page.goBack();
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/publications');
		await page.locator('.pub-demo-link').first().hover();
		expect(await states()).toEqual([]);
		await page.locator('.pub-demo-link').first().click();
		await page.waitForURL('**/CoF/');
	});

	test('publication abstracts stay hidden until expanded', async ({ page }) => {
		await seenWelcome(page);
		await page.goto('/publications');
		await page.locator('.pub-abstract-toggle').first().waitFor();
		const cards = page.locator('.pub');
		await expect(cards).toHaveCount(publications.length);
		for (const width of [1280, 320]) {
			await page.setViewportSize({ width, height: 800 });
			for (const [index, paper] of publications.entries()) {
				const card = cards.nth(index);
				const abstractBlock = card.locator('.pub-abstract');
				const toggle = card.locator('.pub-abstract-toggle');
				await expect(card.locator('.pub-tldr')).toContainText(paper.tldr);
				await expect(abstractBlock).toBeHidden();
				await expect(toggle).toHaveAttribute('aria-controls', (await abstractBlock.getAttribute('id'))!);
				await expect(toggle).toHaveAttribute('aria-expanded', 'false');
				await expect(toggle).toHaveText('Expand');
				await toggle.press('Enter');
				await expect(abstractBlock).toBeVisible();
				await expect(abstractBlock.locator('.pub-summary')).toHaveText('Abstract' + paper.abstract);
				await expect(toggle).toHaveAttribute('aria-expanded', 'true');
				await expect(toggle).toHaveText('Collapse');
				for (let other = 0; other < publications.length; other++) {
					if (other !== index) await expect(cards.nth(other).locator('.pub-abstract')).toBeHidden();
				}
				await toggle.press('Space');
				await expect(abstractBlock).toBeHidden();
				await expect(toggle).toBeFocused();
			}
			await check(page, 'document.documentElement.scrollWidth <= innerWidth', `Publication abstracts overflow at ${width}px.`);
		}
	});

	for (const theme of ['light', 'dark']) {
	test(`${theme}: header lens bounds follow live window resizing before the next paint`, async ({ page }) => {
		await seenWelcome(page);
		await page.addInitScript(value => localStorage.setItem('home-theme.v1', value), theme);
		await page.setViewportSize({ width: 1600, height: 900 });
		await page.goto('/publications');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed')", 'Homepage reveal never settled.');
		await page.evaluate(`(() => {
			window.__headerLensFrames = [];
			window.__headerLensObserver = new ResizeObserver(entries => {
				if (innerWidth <= 960) return;
				for (const { target } of entries) {
					const id = target.style.getPropertyValue('--glass-refraction').match(/#([^)]*)/);
					const filter = id && document.getElementById(id[1]);
					if (!filter) continue;
					window.__headerLensFrames.push({ viewport: innerWidth, control: target.className,
						width: target.offsetWidth, height: target.offsetHeight,
						filterWidth: Number(filter.querySelector('feImage')?.getAttribute('width')), filterHeight: Number(filter.querySelector('feImage')?.getAttribute('height')) });
				}
			});
			document.querySelectorAll('.topbar .floating-capsule').forEach(el => window.__headerLensObserver.observe(el));
		})()`);
		for (const width of [1440, 1115, 1039, 961, 960, 390, 1280]) {
			await page.setViewportSize({ width, height: 900 });
			await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
		}
		const frames = await page.evaluate<Array<{ viewport: number; control: string; width: number; height: number; filterWidth: number; filterHeight: number }>>('window.__headerLensFrames');
		expect(frames.some(frame => frame.viewport === 1039)).toBe(true);
		expect(frames.filter(frame => frame.width !== frame.filterWidth || frame.height !== frame.filterHeight), 'No resized header may paint through a stale rectangular lens.').toEqual([]);
		await page.evaluate('window.__headerLensObserver.disconnect()');
	});
	}

	test('glass tiers, lenses and navigation geometry', async ({ page }) => {
		test.setTimeout(240_000);
		await seenWelcome(page);
		await page.goto('/publications');
		await waitForExpr(page, "location.pathname === '/publications' && !!document.querySelector('.home-reading-card') && !document.documentElement.classList.contains('is-loading')", 'The homepage never finished loading.');
		await page.evaluate('window.scrollTo(0, 0); true');
		/* The compact-lens assertion mirrors the harness: it runs while the
		   viewport loop has just ended on the compact 844x390 screen. */
		await page.setViewportSize({ width: 844, height: 390 });
		await page.waitForTimeout(550);
		await check(page, "[...document.querySelectorAll('.topbar .floating-capsule')].every(node => node.style.getPropertyValue('--glass-refraction').includes('url(#home-lens-') && getComputedStyle(node, '::before').transform === 'none' && getComputedStyle(node, '::after').display === 'block') && document.querySelectorAll('.glass-defs filter').length === 2 && [...document.querySelectorAll('.glass-defs filter')].every(filter => filter.querySelectorAll('feDisplacementMap').length === 1) && getComputedStyle(document.querySelector('.identity-nav')).backdropFilter === 'none' && getComputedStyle(document.querySelector('.identity-nav'), '::before').backdropFilter.includes('blur(12px)') && getComputedStyle(document.querySelector('.actions-pill'), '::before').backdropFilter.includes('blur(12px)')", 'Compact header and bottom navigation should use frosted glass without changing the navigation containing block.');
		await page.setViewportSize({ width: 1280, height: 800 });
		await waitForExpr(page, "[...document.querySelectorAll('.topbar .floating-capsule')].every(node => node.style.getPropertyValue('--glass-refraction').includes('url(#home-lens-'))", 'Header lens references never attached.');
		await waitForExpr(page, "[...document.querySelectorAll('.topbar .floating-capsule')].every(node => { const id = node.style.getPropertyValue('--glass-refraction').match(/#([^)]*)/)?.[1]; const filter = id && document.getElementById(id); return !!filter && Number(filter.querySelector('feImage')?.getAttribute('width')) === node.offsetWidth && Number(filter.querySelector('feImage')?.getAttribute('height')) === node.offsetHeight; })", 'Header lenses never matched their capsule size.');
		await check(page, `(() => {
			const compact = innerWidth <= 960;
			const capsules = [...document.querySelectorAll('.topbar .floating-capsule')];
			const filters = [...document.querySelectorAll('.glass-defs filter')];
			const sized = capsules.every(node => { const id = node.style.getPropertyValue('--glass-refraction').match(/#([^)]*)/)?.[1]; const filter = id && document.getElementById(id); return !!filter && Number(filter.querySelector('feImage')?.getAttribute('width')) === node.offsetWidth; });
			const regions = capsules.every(node => { const id = node.style.getPropertyValue('--glass-refraction').match(/#([^)]*)/)[1]; const filter = document.getElementById(id); const width = filter.getAttribute('width'); return node.matches('.identity-nav') ? Number(width) === node.offsetWidth : width === '160%'; });
			const channels = filters.every(filter => filter.querySelectorAll('feDisplacementMap').length === (compact ? 1 : 3) && filter.querySelectorAll('feColorMatrix').length === (compact ? 0 : 3));
			return sized && regions && channels;
		})()`, 'Header glass lenses lost their size, region or color separation after viewport changes.');
		await check(page, "[...document.querySelectorAll('.topic-pill, .link-pill')].every(node => !node.style.getPropertyValue('--glass-refraction') && getComputedStyle(node).backdropFilter === 'none' && (node.matches('.topic-pill--primary, .link-pill--primary') ? getComputedStyle(node, '::before').backdropFilter === 'none' && !['none', 'normal'].includes(getComputedStyle(node, '::after').content) : getComputedStyle(node, '::after').display === 'none'))", 'Primary buttons retain glass edges; secondary navigation and resource links remain flat without reflected edges.');
		await check(page, "[...document.querySelectorAll('.home-clouds span')].every(node => !getComputedStyle(node).filter.includes('blur('))", 'Cloud textures should remain unblurred.');
		const glassScale = "(() => { const id = document.querySelector('.identity-nav').style.getPropertyValue('--glass-refraction').match(/#([^)]*)/)[1]; const filter = document.getElementById(id); return Number(filter.querySelector('feDisplacementMap').getAttribute('scale')) / Number(filter.getAttribute('data-rest-scale')); })()";
		await check(page, "getComputedStyle(document.querySelector('.topbar')).backdropFilter === 'none'", 'Legacy header blur hides the glass rim refraction.');
		await check(page, `(() => {
			const button = document.createElement('button');
			button.className = 'topic-pill--primary'; button.dataset.glassTier = '2'; button.dataset.glassColor = 'green';
			document.body.append(button);
			const green = getComputedStyle(button).getPropertyValue('--glass-tint').trim();
			button.dataset.glassColor = 'white'; const whiteInk = getComputedStyle(button).color;
			button.dataset.glassColor = 'blue'; const blueInk = getComputedStyle(button).color;
			button.removeAttribute('data-glass-color'); button.style.setProperty('--glass-tint', '#9557c5');
			const custom = getComputedStyle(button).getPropertyValue('--glass-tint').trim();
			const filter = getComputedStyle(button, '::before').backdropFilter;
			button.remove();
			const ok = green.toLowerCase() === '#31d73f' && custom === '#9557c5' && filter === 'none' && whiteInk === 'rgb(37, 59, 88)' && blueInk === 'rgb(255, 255, 255)'; if (!ok) console.error('Glass tint diagnostic', {green, custom, filter}); return ok;
		})()`, 'The shared body glass must accept the green preset and arbitrary custom tints.');

		await page.evaluate("document.querySelector('.topbar .brand').dispatchEvent(new PointerEvent('pointerdown', {pointerType: 'touch', bubbles: true})); true");
		await waitForExpr(page, `${glassScale} > 1.15`, 'Glass did not develop a liquid press response.');
		expect(await page.evaluate<number>(glassScale), 'Glass does not develop a liquid press response.').toBeGreaterThan(1.15);
		await page.evaluate("document.querySelector('.topbar .brand').dispatchEvent(new PointerEvent('pointercancel', {bubbles: true})); true");
		await waitForExpr(page, `Math.abs(${glassScale} - 1) < .01`, 'Glass did not settle after cancelled touch.');
		expect(Math.abs(await page.evaluate<number>(glassScale) - 1), 'Glass does not settle after cancelled touch.').toBeLessThan(.01);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await waitForExpr(page, `matchMedia('(prefers-reduced-motion: reduce)').matches && ${glassScale} === 1`, 'Glass scale never settled under reduced motion.');
		await page.evaluate("document.querySelector('.topbar .brand').dispatchEvent(new PointerEvent('pointerdown', {pointerType: 'touch', bubbles: true})); true");
		await page.waitForTimeout(100);
		expect(await page.evaluate<number>(glassScale), 'Glass keeps flowing under reduced motion.').toBe(1);
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		/* The mascot must work with keyboard and reduced motion. */
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.waitForTimeout(150);
		for (const selector of ['.actions-pill .toplink', '.home-utilities .theme-toggle']) {
			await page.evaluate(`document.querySelector(${JSON.stringify(selector)}).focus(); true`);
			await page.waitForTimeout(250);
			const groupScale = `(() => { const group = document.querySelector(${JSON.stringify(selector)}).closest('.floating-capsule'); const id = group.style.getPropertyValue('--glass-refraction').match(/#([^)]*)/)[1]; const lens = document.getElementById(id); return Number(lens.querySelector('feDisplacementMap').getAttribute('scale')) / Number(lens.getAttribute('data-rest-scale')); })()`;
			expect(await page.evaluate<number>(groupScale), `Nested keyboard focus does not activate the glass group: ${selector}.`).toBeGreaterThan(1.04);
			await page.evaluate('document.activeElement.blur(); true');
			await page.waitForTimeout(700);
			expect(Math.abs(await page.evaluate<number>(groupScale) - 1), `Glass group did not settle after focus left: ${selector}.`).toBeLessThan(.01);
		}
		for (const section of ['news', 'awards', 'about']) {
			await page.evaluate(`document.querySelector('.toplink[href="${homeHref(section)}"]').click(); true`);
			await page.waitForTimeout(90);
		}
		await page.waitForTimeout(1000);
		await check(page, `(() => {
			const selected = document.querySelector('.toplink[aria-current]');
			const pill = document.querySelector('.home-nav-indicator');
			const a = selected.getBoundingClientRect(), b = pill.getBoundingClientRect();
			const shell = document.querySelector('.actions-pill').getBoundingClientRect();
			const glass = document.querySelector('.home-nav-glass');
			return selected.getAttribute('href') === '/about' && Math.abs(a.left - b.left - 8) < 1 && Math.abs(b.width - a.width - 16) < 1 &&
				Math.abs(b.height - shell.height - 12) < 1 && Math.abs(shell.top - b.top - 6) < 1 && Math.abs(b.bottom - shell.bottom - 6) < 1 &&
				getComputedStyle(pill).backgroundColor === 'rgba(0, 0, 0, 0)' && !getComputedStyle(glass).backdropFilter.includes('blur(') &&
				!glass.style.getPropertyValue('--glass-refraction') &&
				document.querySelector('.identity-nav').contains(document.querySelector('.actions-pill')) &&
				getComputedStyle(document.querySelector('.identity-nav'), '::before').backdropFilter.includes('blur(4px)');
		})()`, 'Desktop glass selection lost its 12px overhang or settled geometry.');
		await page.evaluate('history.back(); true');
		await waitForExpr(page, "document.querySelector('.toplink[aria-current]').getAttribute('href') === '/awards'", 'Back navigation lost the awards selection.');
		await page.evaluate('history.forward(); true');
		await waitForExpr(page, "document.querySelector('.toplink[aria-current]').getAttribute('href') === '/about'", 'Forward navigation lost the about selection.');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate("document.querySelector('.toplink[href=\"/news\"]').click(); true");
		await page.waitForTimeout(50);
		await check(page, "(() => {const a=document.querySelector('.toplink[aria-current]').getBoundingClientRect(),b=document.querySelector('.home-nav-indicator').getBoundingClientRect();return Math.abs(a.left-b.left-8)<1;})()", 'Navigation animates its selection under reduced motion.');
		await page.evaluate("document.querySelector('.toplink[href=\"/about\"]').click(); true");
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await waitForExpr(page, "document.querySelectorAll('.yo-companion-avatar [data-yo-eye=\"dots\"]').length === 2", 'Dots eyes never rendered.');
		await check(page, "[...document.querySelectorAll('.yo-companion-avatar [data-yo-eye=\"dots\"]')].every(eye => eye.querySelector('ellipse[rx=\"4.5\"][ry=\"6.5\"]') && !eye.querySelector('circle'))", 'Dots eyes no longer match the black-bean reference.');
	});

	test('floating mascot, gaze, contact and history agreement', async ({ page }) => {
		test.setTimeout(240_000);
		const requests = trackRequests(page);
		await seenWelcome(page);
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto('/');
		await waitForExpr(page, "!!document.querySelector('.home-overview') && !document.documentElement.classList.contains('is-loading')", 'The homepage never finished loading.');
		await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud').click(); true");
		await waitForExpr(page, "document.querySelector('.yo-companion').dataset.peeking === 'false'", 'Yo never came fully into view.');
		await waitForExpr(page, "document.querySelector('.yo-companion-avatar .yo-cloud').dataset.mood === 'idle'", 'Yo never settled to idle after activation.');
		await page.evaluate("document.querySelector('.yo-companion-avatar').scrollIntoView({block: 'center', behavior: 'instant'}); true");
		await page.waitForTimeout(200);
		const restingGaze = await page.evaluate("document.querySelector('.yo-companion-avatar [data-yo-eye]').getAttribute('transform')");
		const gazePoint = await page.evaluate<{ x: number; y: number }>("(() => { const rect = document.querySelector('.yo-companion-avatar').getBoundingClientRect(); return { x: Math.max(8, rect.left - 40), y: rect.top + rect.height / 3 }; })()");
		await page.mouse.move(gazePoint.x, gazePoint.y);
		await waitForExpr(page, `document.querySelector('.yo-companion-avatar [data-yo-eye]').getAttribute('transform') !== ${JSON.stringify(restingGaze)}`, 'Yo did not follow the pointer with his eyes.');
		await waitForExpr(page, "[...document.querySelectorAll('.yo-companion-avatar .yo-cloud-paw')].every(hand => Number(hand.getAttribute('opacity')) < .01)", 'Idle hands stayed visible.');
		const flowingPuff = await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud-body').getAttribute('transform')");
		await waitForExpr(page, `document.querySelector('.yo-companion-avatar .yo-cloud-body').getAttribute('transform') !== ${JSON.stringify(flowingPuff)}`, 'Yo has no idle motion.');
		// Activation already plays happy. Its five-second cooldown begins when
		// that reaction settles; a second pet should be checked after it expires.
		await page.waitForTimeout(5100);
		await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud').click(); true");
		await waitForExpr(page, "[...document.querySelectorAll('.yo-companion-avatar .yo-cloud-paw')].every(hand => Number(hand.getAttribute('opacity')) > .9)", 'Petting did not reveal his hands.');
		await waitForExpr(page, "[...document.querySelectorAll('.yo-companion-avatar .yo-cloud-paw')].every(hand => Number(hand.getAttribute('opacity')) < .01)", 'Petting hands never settled again.');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate("document.querySelector('.yo-cloud').focus(); true");
		await page.keyboard.press('Enter');
		await waitForExpr(page, "document.querySelector('.yo-companion-bubble').textContent.includes('Hehe.')", 'Petting Yo under reduced motion did not answer.');
		await waitForExpr(page, "document.querySelector('.yo-cloud-stage')?.dataset.motion === 'static'", 'Reduced motion stage never went static.');
		const stillPose = await page.evaluate("document.querySelector('.yo-cloud-body').getAttribute('transform')");
		const stillPuffs = await page.evaluate("[...document.querySelectorAll('.yo-companion-avatar [data-fluffy-surface]')].map(puff => puff.getAttribute('transform')).join('|')");
		await page.waitForTimeout(250);
		expect(stillPose).toBe(await page.evaluate("document.querySelector('.yo-cloud-body').getAttribute('transform')"));
		expect(stillPuffs).toBe(await page.evaluate("[...document.querySelectorAll('.yo-companion-avatar [data-fluffy-surface]')].map(puff => puff.getAttribute('transform')).join('|')"));
		await page.evaluate("document.querySelector('.toplink[href=\"/about\"]').click(); true");
		await waitForExpr(page, "location.pathname === '/about' && !!document.querySelector('.home-about')", 'The about destination did not open.');
		await page.evaluate("document.querySelector('.toplink[href=\"/news\"]').click(); true");
		await waitForExpr(page, "location.pathname === '/news' && document.querySelector('.home-reading-card-head h2')?.textContent === 'News'", 'The news navigation failed.');
		await page.evaluate('history.back(); true');
		await waitForExpr(page, "location.pathname === '/about' && !!document.querySelector('.home-about')", 'Back from news lost the about page.');
		await expect(page.locator('.hero-name')).toBeFocused();
		await page.evaluate("document.querySelector('.brand').click(); true");
		await waitForExpr(page, "!!document.querySelector('.home-overview') && location.hash === ''", 'Returning home failed.');
		await expect(page.locator('.hero-name')).toBeFocused();

		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.evaluate("document.querySelector('.yo-companion-avatar').scrollIntoView({block: 'center', behavior: 'instant'}); true");
		await expect(page.locator('.yo-companion')).toHaveCSS('position', 'fixed');
		const floatingBefore = await page.evaluate<number>("document.querySelector('.yo-companion-avatar').getBoundingClientRect().bottom");
		await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight); true');
		expect(Math.abs(floatingBefore - await page.evaluate<number>("document.querySelector('.yo-companion-avatar').getBoundingClientRect().bottom")), 'Yo moves with the document instead of staying in the viewport.').toBeLessThan(1);
		await page.evaluate('window.scrollTo(0, 0); true');
		await page.locator('.contact-trigger').click();
		await waitForExpr(page, "!!document.querySelector('dialog.contact-dialog[open]')", 'The Contact modal never opened from the quick-actions button.');
		await expect(page.locator('.contact-dialog .contact-dialog-close')).toBeVisible();
		await expect(page.locator('.contact-dialog .contact-copy')).toHaveCount(0);
		await expect(page.locator('.contact-dialog .contact-address')).toHaveText(/Email Qing/);
		await page.locator('.contact-dialog .contact-dialog-close').click();
		await waitForExpr(page, "!document.querySelector('dialog.contact-dialog')", 'The Contact modal never closed.');
		await expect(page.locator('.contact-trigger')).toBeFocused();

		await page.goto('/contact');
		await waitForExpr(page, "document.documentElement.classList.contains('is-revealed') && location.pathname + location.hash === '/contact' && document.querySelector('#section-heading')?.textContent === 'Get in touch'", 'Standalone Contact permalink did not load.');
		for (const [width, height] of [[1280, 800], [390, 844], [320, 568], [667, 375], [640, 400]]) {
			await page.setViewportSize({ width, height });
			const contact = await page.evaluate<Record<string, unknown>>(`(() => {
				const primary = document.querySelector('.contact-primary').getBoundingClientRect();
				const profiles = document.querySelector('.contact-social').getBoundingClientRect();
				const rows = [...document.querySelectorAll('.contact-profile')].map(link => link.getBoundingClientRect());
				const card = document.querySelector('.home-reading-card').getBoundingClientRect();
				const body = document.querySelector('.card-body');
				const action = document.querySelector('.contact-address');
				return {
					layout: (innerWidth > 720 ? rows[1].left >= rows[0].right - 1 && rows[2].left >= rows[1].right - 1 : rows[1].top >= rows[0].bottom - 1 && rows[2].top >= rows[1].bottom - 1) && profiles.top >= primary.bottom - 1,
					enclosed: primary.left >= card.left && profiles.right <= card.right && profiles.bottom <= card.bottom,
					naturalFlow: body.scrollHeight <= body.clientHeight + 1 && document.documentElement.scrollWidth <= innerWidth,
					noHardRim: !getComputedStyle(document.querySelector('.home-reading-card')).boxShadow.includes('0px 4px 0px'),
					mail: action.getAttribute('href'), actionHeight: action.getBoundingClientRect().height,
					address: document.querySelector('.contact-email').textContent,
					icons: [...document.querySelectorAll('.contact-profile')].map(link => link.querySelector('.icon').dataset.icon),
					rowHeights: rows.map(row => row.height)
				};
			})()`);
			expect(contact.layout && contact.enclosed && contact.naturalFlow && contact.noHardRim, `Contact layout clips content, loses its reading order or shows a hard rim at ${width}x${height}: ${JSON.stringify(contact)}`).toBe(true);
			expect(contact.mail === 'mailto:' + contact.address && (contact.actionHeight as number) >= 43.99 && (contact.rowHeights as number[]).every(value => value >= 43.99), `Contact email or touch targets are unusable at ${width}x${height}.`).toBe(true);
			expect((contact.icons as string[]).join(','), 'Contact profile rows lost their brand icons.').toBe('github,huggingface,orcid');
		}
		await page.setViewportSize({ width: 667, height: 375 });
		await page.locator('.home-reading-close').focus();
		await page.keyboard.press('Tab');
		await expect(page.locator('.contact-address')).toBeFocused();
		await expect.poll(() => page.evaluate(() => {
			const action = document.querySelector('.contact-address')!.getBoundingClientRect();
			const navigation = document.querySelector('.actions-pill')!.getBoundingClientRect();
			return action.bottom <= navigation.top;
		}), { message: 'The focused email action is hidden behind the bottom navigation in short landscape.' }).toBe(true);
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.locator('#section-heading').focus();
		await page.evaluate("document.querySelector('.brand').click(); true");
		await waitForExpr(page, "location.hash === '' && !!document.querySelector('.home-overview')", 'The brand click never returned home.');
		await page.evaluate('history.back(); true');
		await waitForExpr(page, "location.pathname + location.hash === '/contact' && document.activeElement?.tagName === 'H2'", 'Back did not restore the contact section.');
		await page.evaluate('history.forward(); true');
		await waitForExpr(page, "location.hash === '' && !!document.querySelector('.home-overview')", 'Forward did not restore the home page.');
		await page.evaluate("document.querySelector('.toplink[href=\"/publications\"]').click(); true");
		await waitForExpr(page, "!!document.querySelector('.card-body .pub')", 'Publications content never appeared.', 3000);
		await check(page, "!document.querySelector('.card-skel') && [...document.querySelectorAll('.pub-links .link-pill--primary')].every(a => a.textContent.trim() === 'View Demo')", 'Local content is delayed or the CoF destination is misleading.');
		await page.evaluate("document.querySelector('.brand').click(); true");
		await waitForExpr(page, "!!document.querySelector('.home-overview')", 'The brand click never returned home.');
		expect(requests.some(url => url.includes('/fonts/MiSans-Latin-VF.woff2')), 'The bundled MiSans Latin font never loaded.').toBe(true);
	});
});
