import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';

let commitDate = 'Unavailable';
try {
	const timestamp = execFileSync('git', ['log', '-1', '--format=%cI'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	commitDate = new Date(new Date(timestamp).getTime() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10) + ' AOE';
} catch { /* A source archive may not include Git history. */ }

test('footer information opens after a hold and closes accessibly', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('yo-welcome.v1', 'seen'));
	await page.goto('/');
	await expect(page.locator('html')).toHaveClass(/is-revealed/);
	await page.clock.install();
	const trigger = page.locator('.site-footer-trigger');
	const panel = page.getByRole('dialog', { name: 'Site information' });
	await trigger.scrollIntoViewIfNeeded();
	await expect(trigger).toHaveCSS('cursor', 'pointer');
	await trigger.dispatchEvent('pointerdown', { button: 0, pointerType: 'touch' });
	await expect(trigger).toHaveCSS('animation-name', 'footer-hold-shake');
	await page.clock.fastForward(4000);
	await expect(panel).toBeHidden();
	await trigger.dispatchEvent('pointerup', { button: 0, pointerType: 'touch' });
	await expect(trigger).toHaveCSS('animation-name', 'none');
	await page.clock.fastForward(1000);
	await expect(panel).toBeHidden();
	await trigger.dispatchEvent('pointerdown', { button: 0, pointerType: 'touch' });
	await trigger.dispatchEvent('contextmenu');
	await page.clock.fastForward(5000);
	await expect(panel).toBeVisible();
	await expect(panel.getByRole('link', { name: 'Yorch233.github.io' })).toHaveAttribute('href', 'https://github.com/Yorch233/Yorch233.github.io');
	await expect(panel).toContainText('Version');
	await expect(panel).toContainText('Last commit');
	await expect(panel.locator('[data-date]')).toHaveText(commitDate);
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(trigger).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(panel).toBeVisible();
});
