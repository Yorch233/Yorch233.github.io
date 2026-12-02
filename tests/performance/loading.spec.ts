import { expect, seenWelcome, test, trackRequests } from '../e2e/helpers';

// Audio, paper figures and narration load after a listener acts, never with the page.
const onDemand = /\.(?:opus|wav|mp3|flac|m4a)(?:$|\?)/;

for (const url of ['/', '/RSB/', '/CoF/']) {
	test(`no audio downloads with ${url}`, async ({ page }) => {
		await seenWelcome(page);
		const requests = trackRequests(page);
		await page.goto(url);
		await expect(page.locator('html')).toHaveClass(/is-revealed/);
		await page.waitForTimeout(1500);
		const audio = requests.map(url => new URL(url).pathname).filter(pathname => onDemand.test(pathname));
		expect(audio, 'audio requested before a listener acted').toEqual([]);
	});
}
