import { expect, test } from '@playwright/test';
import { siteConfig } from '@/config/site';

// Crawlers and agents read responses without running scripts, so these checks
// use plain requests.
const canonical = (html: string) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];

test('robots.txt, sitemap.xml and llms.txt answer at the site root', async ({ request }) => {
	for (const [path, type] of [['/robots.txt', 'text/plain'], ['/sitemap.xml', 'xml'], ['/llms.txt', 'text/plain']]) {
		const response = await request.get(path);
		expect(response.status(), path).toBe(200);
		expect(response.headers()['content-type'], path).toContain(type);
	}
});

test('every sitemap address is a page that names itself as canonical', async ({ request }) => {
	const addresses = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
	expect(addresses.length).toBeGreaterThan(8);
	for (const address of addresses) {
		const response = await request.get(new URL(address).pathname, { maxRedirects: 0 });
		expect(response.status(), address).toBe(200);
		const html = await response.text();
		expect(canonical(html), address).toBe(address);
		expect(html, address).toContain('<link rel="describedby" href="/llms.txt"');
		expect(html, address).not.toMatch(/<meta[^>]+name="robots"/);
	}
});

test('every address llms.txt lists on this site answers', async ({ request }) => {
	const text = await (await request.get('/llms.txt')).text();
	const paths = [...text.matchAll(/\]\((https:[^)]+)\)/g)].map(match => new URL(match[1])).filter(url => url.origin === siteConfig.url).map(url => url.pathname);
	expect(paths).toContain('/CoF/results.csv');
	for (const path of paths) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(200);
});

test('fetched pages name llms.txt in the main content while people never meet it', async ({ page, request }) => {
	await page.addInitScript(() => localStorage.setItem('yo-welcome.v1', 'seen'));
	for (const path of ['/', '/publications/', '/CoF/', '/RSB/', '/slide/', '/no-such-page/']) {
		const html = await (await request.get(path)).text();
		const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
		const note = main.match(/<p class="agent-note"[^>]*>.*?<\/p>/s)?.[0] ?? '';
		expect(note, path).toContain(`<a href="${siteConfig.url}/llms.txt"`);
		// Readers without a stylesheet drop text that the markup itself hides.
		expect(note, path).not.toMatch(/hidden|style=/);
		await page.goto(path);
		await expect(page.locator('.agent-note'), path).toHaveCount(1);
		await expect(page.locator('.agent-note'), path).toBeHidden();
		await expect(page.getByRole('link', { name: /llms\.txt/ }), path).toHaveCount(0);
	}
});

test('each demo shows its installation guide', async ({ page }) => {
	for (const paper of ['CoF', 'RSB']) {
		await page.goto(`/${paper}/`);
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		const guide = page.getByRole('main').getByRole('link', { name: 'docs/installation.md' });
		await expect(guide).toBeVisible();
		await expect(guide).toHaveAttribute('href', `https://raw.githubusercontent.com/Yorch233/${paper}/refs/heads/main/docs/installation.md`);
	}
});
