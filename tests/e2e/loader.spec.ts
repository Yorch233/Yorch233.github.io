import type { Page } from '@playwright/test';
import { expect, instrumentLoader, seenWelcome, test } from './helpers';

const seenBoot = (page: Page) => page.addInitScript(() => sessionStorage.setItem('home-loader-seen', '1'));

for (const path of ['/', '/RSB/', '/CoF/']) {
	const home = path === '/';

	test(`${path} opens with its own loader and fades into the page in place`, async ({ page }) => {
		await instrumentLoader(page);
		if (home) await seenBoot(page);
		await page.goto(path, { waitUntil: 'domcontentloaded' });
		const loader = page.locator('.page-loader');
		const surface = page.locator(home ? '.layout' : 'main');
		const centered = loader.locator(home ? '.page-loader-content' : '.page-loader-spinner');
		await expect(loader).toBeVisible();
		await expect(surface).toHaveCSS('visibility', 'hidden');

		const initial = await centered.evaluate(element => {
			const center = element.getBoundingClientRect();
			const bounds = element.closest('.page-loader')!.getBoundingClientRect();
			return {
				centerX: center.left + center.width / 2 - (bounds.left + bounds.width / 2),
				centerY: center.top + center.height / 2 - (bounds.top + bounds.height / 2),
				backdrop: getComputedStyle(element.closest('.page-loader')!).backdropFilter,
				overlay: getComputedStyle(element.closest('.page-loader')!, '::before').content
			};
		});
		expect(Math.abs(initial.centerX)).toBeLessThan(1);
		expect(Math.abs(initial.centerY)).toBeLessThan(1);
		expect(initial.overlay).toBe('none');
		if (home) {
			expect(initial.backdrop).toContain('blur(');
			const clouds = page.locator('html.is-loading .home-clouds-mist');
			await expect(clouds).toHaveCSS('opacity', '1');
			await expect(clouds.locator('.home-clouds-mist-track')).toHaveCSS('animation-name', 'foreground-cloud-drift');
			await expect(loader).toHaveCSS('backdrop-filter', 'blur(8px) saturate(1.08)');
			await expect(loader).toHaveCSS('background-color', 'rgba(32, 50, 78, 0.16)');
			await expect(page.locator('.home-clouds-track')).toHaveCSS('animation-name', 'sky-drift');
			await expect(loader.locator('.page-loader-boot')).toBeHidden();
			await expect(loader.locator('.page-loader-avatar img')).toHaveCount(1);
			await expect(loader.locator('.page-loader-name')).toHaveText('Qing Yao');
			await expect(loader.locator('.page-loader-progress')).toHaveCount(1);
			// The bar follows the files that have settled and never completes before readiness.
			const bar = loader.locator('.page-loader-progress > span');
			await expect(bar).toHaveCSS('animation-name', 'none');
			const early = await page.evaluate(() => {
				const span = document.querySelector<HTMLElement>('.page-loader-progress > span')!;
				return {
					loading: !document.documentElement.classList.contains('is-ready'),
					scale: Number(/matrix\(([-.\d]+)/.exec(getComputedStyle(span).transform)?.[1] ?? NaN),
					progress: Number(span.closest<HTMLElement>('.page-loader')!.style.getPropertyValue('--loader-progress'))
				};
			});
			expect(early.scale).toBeGreaterThanOrEqual(.12);
			expect(early.progress).toBeLessThanOrEqual(.92);
			if (early.loading) expect(early.scale).toBeLessThan(.95);
		} else {
			expect(initial.backdrop).toBe('none');
			await expect(loader).toHaveCSS('background-color', 'rgb(255, 255, 255)');
			await expect(centered).toHaveCSS('border-radius', '50%');
			await expect(centered).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
			await expect(centered).toHaveCSS('border-right-color', 'rgb(47, 104, 196)');
			await expect(centered).toHaveCSS('animation-name', 'loader-spin');
			await expect(loader.locator('img, .page-loader-progress')).toHaveCount(0);
			await expect(page.locator('link[rel="preload"][href*="panorama"]')).toHaveCount(0);
		}

		await expect(loader).toBeHidden();
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		await expect(surface).toHaveCSS('opacity', '1');
		await expect(surface).toHaveCSS('transform', 'none');
		const visible = await page.evaluate(() => window.__loaderVisibleDuration ?? 0);
		expect(visible).toBeGreaterThanOrEqual(777);
		// The homepage no longer holds a fixed 1500 ms; it leaves once loaded.
		if (home) expect(visible).toBeLessThan(1400);
		// The fade-out lasts its full handoff. A minified ".52s" once parsed as
		// 0.52 ms and cut the fade to a frame.
		const fade = await page.evaluate(() => (window.__loaderHiddenAt ?? 0) - (window.__loaderReadyAt ?? 0));
		expect(fade, 'the loader fade was cut short').toBeGreaterThanOrEqual(350);
	});

	test(`${path} keeps the loader static with reduced motion`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto(path, { waitUntil: 'domcontentloaded' });
		const indicator = page.locator('.page-loader-spinner');
		await expect(indicator).toHaveCSS('animation-name', 'none');
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		await expect(page.locator('.page-loader')).toBeHidden();
	});
}

test('a first visit waits for the sky and sharp portrait behind the white spinner, then skips it on reload', async ({ page }) => {
	await seenWelcome(page);
	let releaseSky!: () => void;
	let releasePortrait!: () => void;
	const skyMayLoad = new Promise<void>(resolve => { releaseSky = resolve; });
	const portraitMayLoad = new Promise<void>(resolve => { releasePortrait = resolve; });
	await page.route('**/backgrounds/*.webp', async route => {
		await skyMayLoad;
		await route.continue();
	});
	await page.route('**/about-reference-portrait-384.webp', async route => {
		await portraitMayLoad;
		await route.continue();
	});
	const html = page.locator('html');
	const boot = page.locator('.page-loader-boot');
	const portrait = page.locator('.page-loader-avatar img');
	try {
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await expect(boot).toBeVisible();
		await expect(boot).toHaveCSS('background-color', 'rgb(255, 255, 255)');
		await expect(boot.locator('.page-loader-spinner')).toHaveCSS('animation-name', 'loader-spin');
		await expect(boot.locator('.page-loader-spinner')).toHaveCSS('border-right-color', 'rgb(47, 104, 196)');
		releaseSky();
		await expect(html).toHaveClass(/is-loader-boot/);
		await expect(portrait).toHaveJSProperty('naturalWidth', 0);
		releasePortrait();
		await expect(html).not.toHaveClass(/is-loader-boot/);
		await expect(portrait).toHaveJSProperty('naturalWidth', 384);
		await expect(page.locator('.page-loader--home')).toBeVisible();
		await expect(html).toHaveClass(/is-revealed/);
		await page.reload({ waitUntil: 'domcontentloaded' });
		await expect(boot).toBeHidden();
		await expect(portrait).toHaveJSProperty('naturalWidth', 160);
		await expect(html).toHaveClass(/is-revealed/);
	} finally {
		releaseSky();
		releasePortrait();
	}
});

test('the homepage loader follows loading instead of a timer', async ({ page }) => {
	await instrumentLoader(page);
	// Hold the sky back: the loader waits for it, past its 777 ms minimum.
	await page.route('**/backgrounds/**', async route => {
		await new Promise(resolve => setTimeout(resolve, 1200));
		await route.continue();
	});
	await page.goto('/', { waitUntil: 'load' });
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	expect(await page.evaluate(() => window.__loaderVisibleDuration ?? 0)).toBeGreaterThanOrEqual(1100);
});

test('the returning homepage loader shows its portrait before other images arrive', async ({ page }) => {
	await seenWelcome(page);
	await seenBoot(page);
	let releaseImages!: () => void;
	const imagesMayLoad = new Promise<void>(resolve => { releaseImages = resolve; });
	await page.route(/\/(?:backgrounds\/[^/]+|profile\/about-reference-portrait-\d+)\.webp$/, async route => {
		await imagesMayLoad;
		await route.continue();
	});

	try {
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		const loader = page.locator('.page-loader');
		const avatar = loader.locator('.page-loader-avatar img');
		await expect(loader.locator('.page-loader-progress')).toBeVisible();
		await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(168, 197, 221)');
		await expect(avatar).toBeVisible();
		await expect(avatar).toHaveJSProperty('complete', true);
		expect(await avatar.evaluate((image: HTMLImageElement) => image.currentSrc.startsWith('data:image/avif;') && image.naturalWidth > 0)).toBe(true);
	} finally {
		releaseImages();
	}
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
});

test.describe('high-density phone loader', () => {
	test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });

	test('shows an embedded portrait while the sharper image loads on a return visit', async ({ page }) => {
		await seenBoot(page);
		let releasePortrait!: () => void;
		const portraitMayLoad = new Promise<void>(resolve => { releasePortrait = resolve; });
		await page.route('**/about-reference-portrait-384.webp', async route => {
			await portraitMayLoad;
			await route.continue();
		});

		const picture = page.locator('.page-loader-avatar');
		const avatar = picture.locator('img');
		try {
			await page.goto('/contact', { waitUntil: 'domcontentloaded' });
			await expect(picture).toBeVisible();
			await expect(picture).toHaveCSS('width', '128px');
			await expect(picture).toHaveCSS('background-image', /data:image\/avif/);
		} finally {
			releasePortrait();
		}
		await expect(avatar).toHaveJSProperty('naturalWidth', 384);
		await expect(picture).not.toHaveCSS('background-image', /data:image\/avif/);
	});
});

test('the homepage sky stays fixed through the loader handoff', async ({ page }) => {
	await seenWelcome(page);
	await page.addInitScript(() => {
		const samples: Array<{ top: number; height: number; tileTop: number; tileHeight: number; viewportHeight: number; scrollWidth: number; viewportWidth: number; heroLeft: number; heroRight: number }> = [];
		Object.assign(window, { skyLoaderSamples: samples });
		const sample = () => {
			const sky = document.querySelector('.home-clouds');
			const tile = document.querySelector('.home-clouds-track span');
			const hero = document.querySelector('.home-about');
			if (sky && tile && hero) {
				const skyRect = sky.getBoundingClientRect();
				const tileRect = tile.getBoundingClientRect();
				const heroRect = hero.getBoundingClientRect();
				samples.push({ top: skyRect.top, height: skyRect.height, tileTop: tileRect.top, tileHeight: tileRect.height,
					viewportHeight: innerHeight, scrollWidth: document.documentElement.scrollWidth, viewportWidth: document.documentElement.clientWidth,
					heroLeft: heroRect.left, heroRight: heroRect.right });
			}
			if (!document.documentElement.classList.contains('is-revealed')) requestAnimationFrame(sample);
		};
		requestAnimationFrame(sample);
	});
	await page.goto('/about');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	const samples = await page.evaluate(() => (window as unknown as { skyLoaderSamples: Array<{ top: number; height: number; tileTop: number; tileHeight: number; viewportHeight: number; scrollWidth: number; viewportWidth: number; heroLeft: number; heroRight: number }> }).skyLoaderSamples);
	expect(samples.length).toBeGreaterThan(5);
	for (const sample of samples) {
		expect(sample.top).toBe(0);
		expect(sample.tileTop).toBe(0);
		expect(sample.height).toBe(sample.viewportHeight);
		expect(sample.tileHeight).toBe(sample.viewportHeight);
		expect(sample.scrollWidth).toBeLessThanOrEqual(sample.viewportWidth);
		expect(sample.heroLeft).toBeGreaterThanOrEqual(-.5);
		expect(sample.heroRight).toBeLessThanOrEqual(sample.viewportWidth + .5);
	}
});

for (const { path, width, height } of [
	{ path: '/about', width: 390, height: 844 },
	{ path: '/publications', width: 1440, height: 900 }
]) {
	test(`${path} crossfades the entire layout during loader dismissal`, async ({ page }) => {
		await seenWelcome(page);
		await page.setViewportSize({ width, height });
		await page.addInitScript(() => {
			const samples: { loader: number; layout: number }[] = [];
			Object.assign(window, { crossfadeSamples: samples });
			const sample = () => {
				const root = document.documentElement;
				if (root?.classList.contains('is-revealing')) {
					const opacity = (selector: string) => Number(getComputedStyle(document.querySelector(selector)!).opacity);
					samples.push({ loader: opacity('.page-loader'), layout: opacity('.layout') });
				}
				if (!root?.classList.contains('is-revealed')) requestAnimationFrame(sample);
			};
			requestAnimationFrame(sample);
		});
		await page.goto(path);
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		const frames = await page.evaluate(() => (window as unknown as {
			crossfadeSamples: { loader: number; layout: number }[]
		}).crossfadeSamples);
		const overlap = frames.filter(frame => frame.loader > .1 && frame.loader < .9);
		expect(overlap.length).toBeGreaterThan(1);
		for (const frame of overlap) expect(frame.layout).toBeCloseTo(1 - frame.loader, 1);
		await expect(page.locator('.layout')).toHaveCSS('opacity', '1');
	});
}
