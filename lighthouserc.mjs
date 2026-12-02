// Lighthouse CI. Budgets come from performance.budgets.mjs. Each page runs
// `runs` times, and the median run is asserted against that page's gates.
import { lighthouse } from './performance.budgets.mjs';

const median = { aggregationMethod: 'median-run' };
// Lighthouse CI matches these patterns against the URLs it collected. The
// static server's port changes, so only the path is matched.
const pages = Object.values(lighthouse.pages).map(page => {
	const pattern = page.path === '/' ? '^https?://[^/]+/$' : `${page.path}$`;
	const assertions = {
		'categories:performance': ['error', { ...median, minScore: page.performance.gate / 100 }],
		'largest-contentful-paint': ['error', { ...median, maxNumericValue: page.lcp.gate }],
		'total-blocking-time': ['error', { ...median, maxNumericValue: page.tbt.gate }],
		'cumulative-layout-shift': ['error', { ...median, maxNumericValue: page.cls.gate / 1000 }]
	};
	return { matchingUrlPattern: pattern, assertions };
});
pages.push({
	assertions: { 'resource-summary:total:size': ['error', { ...median, maxNumericValue: lighthouse.transfer.gate }] }
});

export default {
	ci: {
		collect: {
			staticDistDir: './dist',
			numberOfRuns: lighthouse.runs,
			url: Object.values(lighthouse.pages).map(page => page.path),
			settings: { onlyCategories: ['performance'] }
		},
		assert: { assertMatrix: pages },
		// Reports stay in .lighthouseci/, which is not committed.
		upload: { target: 'filesystem', outputDir: '.lighthouseci' },
		reporter: 'assert'
	}
};
