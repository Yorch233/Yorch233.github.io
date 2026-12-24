import { check, expect, seenWelcome, test, trackRequests, waitForExpr } from './helpers';
import { CITATION_FORMATS, formatCitation } from '@/features/home/citations.js';
import { publications } from '@/data/publications';

const citationCount = publications.length;

test.describe('Homepage welcome & citations', () => {
	test('first visit shows a brief, nonblocking greeting and remembers it', async ({ page }) => {
		await page.goto('/');
		const welcome = page.locator('.yo-welcome');
		await expect(welcome).toBeVisible();
		const overlay = page.locator('.yo-welcome-overlay:popover-open');
		await expect(overlay).toHaveCSS('pointer-events', 'none');
		await expect(welcome).toHaveText('Hi, I’m Mr. Yo. Welcome to Qing’s academic home.');
		await expect(page.locator('.yo-welcome-region')).toHaveAttribute('role', 'status');
		await expect(page.locator('.yo-welcome-cloud')).toHaveAttribute('inert', '');
		await expect(page.locator('dialog[open]')).toHaveCount(0);
		await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
		await page.locator('.toplink[href="/publications"]').focus();
		await expect(welcome).toHaveCount(0, { timeout: 6000 });
		await expect(page.locator('.toplink[href="/publications"]')).toBeFocused();
		expect(await page.evaluate(() => localStorage.getItem('yo-welcome.v1'))).toBe('seen');
		await page.reload();
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		await expect(welcome).toHaveCount(0);
	});

	for (const [name, width, height] of [['phone', 320, 568], ['short landscape', 667, 375]] as const) {
		test(`first visit skips greeting on ${name} and keeps navigation usable`, async ({ page }) => {
			await page.setViewportSize({ width, height });
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto('/publications');
			await expect(page.locator('html')).toHaveClass(/is-revealed/);
			await expect(page.locator('.yo-welcome')).toHaveCount(0);
			expect(await page.evaluate(() => localStorage.getItem('yo-welcome.v1'))).toBeNull();
			await page.locator('.toplink[href="/awards"]').click();
			await expect(page).toHaveURL(/\/awards\/?$/);
			await expect(page.locator('.yo-welcome')).toHaveCount(0);
		});
	}

	test('Yo remains available as an independent companion', async ({ page }) => {
		const requests = trackRequests(page);
		await seenWelcome(page);
		await page.goto('/');
		await waitForExpr(page, "!!document.querySelector('.home-overview') && !document.documentElement.classList.contains('is-loading')", 'Homepage never finished loading.');
		await check(page, "document.querySelector('.yo-companion').dataset.peeking === 'true' && document.querySelector('.yo-companion-hi').textContent === 'Hi' && document.querySelector('.yo-companion-avatar .yo-cloud').dataset.peek === 'true' && getComputedStyle(document.querySelector('.yo-companion-bubble')).visibility === 'hidden' && getComputedStyle(document.querySelector('.yo-companion')).right === '0px'",
			'Homepage Yo should greet quietly from the edge until invited.');
		await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud').focus(); true");
		await page.keyboard.press('Enter');
		await waitForExpr(page, "document.querySelector('.yo-companion').dataset.peeking === 'false' && !document.querySelector('.yo-companion-hi')", 'Activating Yo did not bring him fully into view.');
		await page.evaluate("document.querySelector('.yo-companion .yo-dialogue-close').click(); true");
		await waitForExpr(page, "document.querySelector('.yo-companion').dataset.peeking === 'true' && document.activeElement === document.querySelector('.yo-companion-avatar .yo-cloud')", 'Closing his dialogue did not return Yo to the edge.');
		await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud').click(); true");
		await page.evaluate("document.querySelector('.toplink[href=\"/publications\"]').click(); true");
		await waitForExpr(page, "location.pathname === '/publications' && !!document.querySelector('.home-reading-card')", 'The publications section never opened.');
		const readingPose = await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud-body').getAttribute('transform') + '|' + [...document.querySelectorAll('.yo-companion-avatar [data-fluffy-surface]')].map(puff => puff.getAttribute('transform')).join('|')");
		await page.waitForTimeout(250);
		expect(readingPose).toBe(await page.evaluate("document.querySelector('.yo-companion-avatar .yo-cloud-body').getAttribute('transform') + '|' + [...document.querySelectorAll('.yo-companion-avatar [data-fluffy-surface]')].map(puff => puff.getAttribute('transform')).join('|')"));
		expect(requests.some(url => url.includes('/fonts/MiSans-Latin-VF.woff2')), 'The bundled MiSans Latin font never loaded.').toBe(true);
		expect(requests.some(url => /fonts\.(googleapis|gstatic)\.com/.test(url)), 'A render-blocking remote font dependency remains.').toBe(false);
	});

	test('citations copy every paper in every format', async ({ page }) => {
		test.setTimeout(300_000);
		await seenWelcome(page);
		await page.setViewportSize({ width: 1280, height: 800 });
		const requests = trackRequests(page);
		await page.goto('/publications');
		await waitForExpr(page, "location.pathname === '/publications' && !!document.querySelector('.home-reading-card')", 'The publications card never opened.');
		// Content behind the loader cannot take focus; cite from the revealed page.
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		await page.locator('.link-pill-copy').first().hover();
		await page.locator('.link-pill-copy').first().focus();
		expect(requests.filter(url => /\/(CitationDialog|tabs|@ui-sdk_web_tabs)[.]/.test(url))).toEqual([]);
		expect(await page.evaluate(() => !!customElements.get('ui-tabs'))).toBe(false);
		for (let index = 0; index < publications.length; index++) {
			await page.evaluate(`document.querySelectorAll('.link-pill-copy')[${index}].click(); true`);
			await waitForExpr(page, "document.querySelector('.citation-dialog')?.open", `Citation dialog did not open for paper ${index}.`);
			await check(page, "document.querySelector('.citation-dialog').contains(document.activeElement)", 'Citation dialog did not receive focus.');
			await waitForExpr(page, "document.querySelector('.citation-flight').getAnimations().every(animation => animation.playState !== 'running')", 'Citation flight animation never settled.');
			const corner = await page.evaluate<{ x: number; y: number }>("(() => { const r = document.querySelector('.citation-flight').getBoundingClientRect(); return {x:r.right-32, y:r.top+32}; })()");
			await page.mouse.move(corner.x, corner.y);
			await waitForExpr(page, "parseFloat(document.querySelector('.citation-card').style.getPropertyValue('--tilt-x')) < 0", 'Citation card did not tilt toward the pointer.');
			await page.mouse.move(0, 0);
			await waitForExpr(page, "document.querySelector('.citation-card').style.getPropertyValue('--tilt-x') === '0deg'", 'Citation card did not settle flat.');
			for (const format of CITATION_FORMATS) {
				await page.evaluate(`document.querySelector('#cite-tab-${format.id}').click(); true`);
				await page.evaluate("document.querySelector('.citation-copy').click(); true");
				await waitForExpr(page, "document.querySelector('.citation-status').textContent === 'Copied!'", `Citation copy did not confirm for ${format.id}.`);
				const copiedCitation = await page.evaluate('navigator.clipboard.readText()');
				expect(copiedCitation, 'Citation copy used the wrong paper or format.').toBe(formatCitation(publications[index]!, format.id));
			}
			await expect(page.getByRole('tabpanel')).toHaveCount(1);
			await page.getByRole('tab', { name: 'GB/T' }).press('ArrowRight');
			await expect(page.getByRole('tab', { name: 'BibTeX' })).toBeFocused();
			await page.keyboard.press('End');
			await expect(page.getByRole('tab', { name: 'GB/T' })).toBeFocused();
			await page.keyboard.press('ArrowLeft');
			await waitForExpr(page, "document.querySelector('#cite-tab-apa').getAttribute('aria-selected') === 'true' && document.activeElement.id === 'cite-tab-apa'", 'Citation tabs lost their roving focus.');
			await page.waitForTimeout(500);
			if (index === 0 && process.env.SCREENSHOT_DIR) {
				await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/citation-desktop.png` });
			}
			await page.keyboard.press('Escape');
			await waitForExpr(page, "!document.querySelector('.citation-dialog')", 'Citation dialog never closed.');
			await check(page, `document.activeElement === document.querySelectorAll('.link-pill-copy')[${index}]`, 'Citation close did not restore its article button focus.');
		}
		await page.setViewportSize({ width: 320, height: 568 });
		await page.evaluate("document.querySelector('.link-pill-copy').click(); true");
		await waitForExpr(page, "document.querySelector('.citation-dialog')?.open", 'Citation dialog did not open on a narrow phone.');
		await page.waitForTimeout(600);
		await check(page, "document.querySelector('.citation-card').getBoundingClientRect().right <= innerWidth && document.querySelector('.citation-dialog').scrollWidth <= innerWidth", 'Citation card overflows a narrow phone.');
		await check(page, "document.querySelector('.citation-copy').getBoundingClientRect().bottom <= innerHeight", 'Citation copy action falls below the phone viewport.');
		await check(page, "(() => { const button = document.querySelector('.citation-copy'); const paint = getComputedStyle(button); return paint.color === 'rgb(255, 255, 255)' && paint.getPropertyValue('--glass-tint').trim() !== '#fff' && paint.getPropertyValue('--glass-opacity').trim() === '94%'; })()",
			'Citation copy must retain a readable primary fill, rather than white text on white glass.');
		if (process.env.SCREENSHOT_DIR) {
			await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/citation-phone.png` });
		}
		await page.setViewportSize({ width: 568, height: 320 });
		await expect(page.locator('.citation-copy')).toBeInViewport({ ratio: 1 });
		await expect(page.getByRole('tabpanel')).toBeInViewport();
		await page.evaluate("document.querySelector('.citation-close').click(); true");
		await waitForExpr(page, "!document.querySelector('.citation-dialog')", 'Citation dialog never closed on the phone.');
		expect(citationCount).toBeGreaterThan(0);
	});
});
