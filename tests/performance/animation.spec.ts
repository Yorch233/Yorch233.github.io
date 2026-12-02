import type { Page } from '@playwright/test';
import { expect, seenWelcome, test } from '../e2e/helpers';
import { switchTo } from './helpers';

const running = (page: Page) => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').length);
// Animations that never end. The sky crossfade when a topic opens is a
// transition, so it is not counted.
const runningForever = (page: Page) => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running' && animation.effect?.getTiming().iterations === Infinity).length);

test('reduced motion leaves nothing animating', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await seenWelcome(page);
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	await page.waitForTimeout(500);
	expect(await running(page), 'animations still running under reduced motion').toBe(0);
});

test('the cloud drift pauses behind a reading topic and resumes on About Me', async ({ page }) => {
	await seenWelcome(page);
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	expect(await runningForever(page), 'the clouds should drift on About Me').toBeGreaterThan(0);
	await switchTo(page, 'news');
	await page.waitForTimeout(1600);
	expect(await runningForever(page), 'continuous animations still run behind /news').toBe(0);
	await switchTo(page, 'about');
	expect(await runningForever(page), 'the clouds did not resume on About Me').toBeGreaterThan(0);
});
