import type { Page } from '@playwright/test';

export const topics = ['news', 'publications', 'experience', 'awards', 'about'];

/** Open a topic from the header and resolve with the milliseconds from the click to the committed card. */
export function switchTo(page: Page, id: string): Promise<number> {
	return page.evaluate(id => new Promise<number>(resolve => {
		const link = document.querySelector<HTMLAnchorElement>(`.toplink[href="/${id}"]`)!;
		let start = 0;
		const observer = new MutationObserver(() => {
			if (link.getAttribute('aria-current') !== 'location') return;
			observer.disconnect();
			resolve(Math.round(performance.now() - start));
		});
		observer.observe(document, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
		start = performance.now();
		link.click();
		setTimeout(() => { observer.disconnect(); resolve(Infinity); }, 5000);
	}), id);
}

/** Walk history and resolve with the milliseconds until the header shows the address again. */
export function restore(page: Page, direction: 'back' | 'forward'): Promise<number> {
	return page.evaluate(direction => new Promise<number>(resolve => {
		let start = 0;
		const observer = new MutationObserver(() => {
			const current = document.querySelector<HTMLAnchorElement>('.toplink[aria-current="location"]');
			if (!current || current.getAttribute('href') !== location.pathname.replace(/\/$/, '')) return;
			observer.disconnect();
			resolve(Math.round(performance.now() - start));
		});
		observer.observe(document, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
		start = performance.now();
		history[direction]();
		setTimeout(() => { observer.disconnect(); resolve(Infinity); }, 5000);
	}), direction);
}

declare global {
	interface Window {
		__loaderHiddenAt?: number;
		__longTasks?: number[];
	}
}

/** Load a page and resolve with the milliseconds from navigation start until the loader stops covering the content. */
export async function loaderHiddenAt(page: Page, url: string): Promise<number> {
	await page.addInitScript(() => {
		new MutationObserver((_, observer) => {
			if (document.querySelector<HTMLElement>('.page-loader')?.hidden) {
				window.__loaderHiddenAt = performance.now();
				observer.disconnect();
			}
		}).observe(document, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
	});
	await page.goto(url, { waitUntil: 'load' });
	await page.waitForFunction(() => (window.__loaderHiddenAt ?? 0) > 0, undefined, { timeout: 30_000 });
	return page.evaluate(() => window.__loaderHiddenAt ?? 0);
}

/** Record every long task from now on. */
export function observeLongTasks(page: Page): Promise<void> {
	return page.evaluate(() => {
		window.__longTasks = [];
		new PerformanceObserver(list => list.getEntries().forEach(entry => window.__longTasks!.push(Math.round(entry.duration)))).observe({ entryTypes: ['longtask'] });
	});
}

export function longTasks(page: Page): Promise<number[]> {
	return page.evaluate(() => window.__longTasks ?? []);
}
