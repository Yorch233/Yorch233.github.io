// Performance budgets: the single source for docs/performance.md,
// lighthouserc.mjs, scripts/check-bundle.mjs, scripts/check-assets.mjs and
// tests/performance/.
//
// `target` is the goal from docs/performance.md. `gate` is the limit a check
// fails on. Where the baseline misses the target, the gate sits a little above
// the measured value so a regression fails today and the gate moves down as the
// backlog is worked through. Lower a gate in the same commit that improves the
// metric. Raise one only with a note here that says why.
//
// Baseline: production build measured on 2026-12-02.

const KiB = 1024;

// Lighthouse, mobile emulation (simulated Slow 4G, 4x CPU slowdown), median of
// `runs` passes per page. Scores are 0-100, times are milliseconds and CLS is
// scaled by 1000 so every budget stays an integer.
export const lighthouse = {
	runs: 3,
	pages: {
		home: {
			path: '/',
			// Baseline over three runs: score 77-93 (median 93), LCP 3156 ms,
			// TBT 0-501 ms (median 37). One run in three hits a 551 ms long task
			// from the lens maps that home-glass.js generates on the main thread.
			performance: { target: 95, gate: 80 },
			lcp: { target: 1500, gate: 4000 },
			tbt: { target: 100, gate: 250 },
			cls: { target: 20, gate: 20 }
		},
		publications: {
			path: '/publications/',
			// Baseline over three runs: score 92-93, LCP 3229 ms, TBT 0-12 ms.
			performance: { target: 95, gate: 85 },
			lcp: { target: 1500, gate: 3900 },
			tbt: { target: 100, gate: 250 },
			cls: { target: 20, gate: 20 }
		},
		cof: {
			path: '/CoF/',
			// Baseline over three runs: score 97-98, LCP 2406 ms, TBT 0 ms.
			performance: { target: 95, gate: 90 },
			lcp: { target: 1500, gate: 2900 },
			tbt: { target: 100, gate: 250 },
			cls: { target: 20, gate: 20 }
		}
	},
	// Bytes every Lighthouse page may transfer before load. Baseline 398-401 KiB.
	transfer: { target: 500 * KiB, gate: 500 * KiB }
};

// gzip KiB of what the first screen downloads. JS counts the scripts the page
// runs before it is interactive: its own module scripts, the chunks of
// client:load islands with their static imports, and inline scripts. CSS counts
// the stylesheets the HTML links. HTML is the document.
export const bundle = {
	groups: {
		home: {
			files: ['index.html', 'about/index.html', 'news/index.html', 'publications/index.html', 'awards/index.html', 'contact/index.html'],
			// Split YoStage, HomeCards, and CitationDialog into on-demand chunks
			// with hover/idle prefetch, bringing first-screen JS below the 30 KiB
			// target and halving prerendered HTML.
			js: { target: 30, gate: 30 },
			css: { target: 30, gate: 30 },
			html: { target: 30, gate: 20 }
		},
		demo: {
			files: ['RSB/index.html', 'CoF/index.html'],
			// Baseline JS 9.6 KiB (the audio island loads when it scrolls into
			// view), CSS 21-24 KiB, HTML 17-22 KiB.
			js: { target: 30, gate: 30 },
			css: { target: 30, gate: 30 },
			html: { target: 30, gate: 30 }
		},
		'not-found': {
			files: ['404.html'],
			// Baseline JS 0.8 KiB inline, CSS 5 KiB, HTML 3 KiB.
			js: { target: 30, gate: 30 },
			css: { target: 30, gate: 30 },
			html: { target: 30, gate: 8 }
		}
	},
	// CSS keyframes that animate layout or paint properties. Continuous
	// (infinite) animations should stay compositor-only. The one exception is
	// the CoF budget slider's hint bubble, which drifts on `left`; replace it
	// with a transform when the slider is next touched. Finite ones are counted.
	animation: {
		compositor: ['transform', 'opacity', 'translate', 'rotate', 'scale'],
		infiniteNonCompositor: { target: 0, gate: 1 },
		finiteNonCompositor: { target: 0, gate: 2 }
	}
};

// Files under public/ that a browser may load, matched in order by `match`.
// Sizes are KiB per file. A file that matches no class gets the `other` budget.
export const assets = {
	classes: [
		{ id: 'font', label: 'Web font', match: /\.woff2$/, target: 80, gate: 150, note: 'MiSans Latin variable cut; the licensed file stays intact.' },
		{ id: 'license', label: 'Font license', match: /^fonts\//, target: 100, gate: 96 },
		{ id: 'sky', label: 'Sky panorama', match: /^backgrounds\/sky-/, target: 250, gate: 100 },
		{ id: 'cloud', label: 'Cloud layer', match: /^backgrounds\/cloud-.*\.webp$/, target: 100, gate: 100 },
		{ id: 'avatar', label: 'Touch icon', match: /^logo\/qing-avatar-\d+\.png$/, target: 50, gate: 64 },
		{ id: 'brand', label: 'Brand mark SVG', match: /^logo\/.*\.svg$/, target: 40, gate: 80 },
		{ id: 'portrait', label: 'Portrait variant', match: /^profile\/about-reference-portrait-\d+\.webp$/, target: 80, gate: 96 },
		{ id: 'figure', label: 'Paper figure', match: /^images\/(RSB|CoF)\//, target: 150, gate: 640 },
		{ id: 'icon', label: 'UI icon SVG', match: /^(icons\/|profile\/social-icons\/).*\.svg$/, target: 5, gate: 6 },
		{ id: 'manifest', label: 'Icon manifest', match: /^icons\/manifest\.json$/, target: 32, gate: 32 },
		{ id: 'mascot', label: 'Mascot artwork', match: /^images\/yo\//, target: 40, gate: 40 },
		{ id: 'social', label: 'Link preview image', match: /^(social\/|profile\/about-reference-portrait\.webp$)/, target: 300, gate: 1600, note: 'Fetched by link previews, never by the page.' },
		{ id: 'other', label: 'Other static file', match: /./, target: 150, gate: 256 }
	],
	// Families a page requests only after a user action, so no build reference
	// points at them and no size budget applies.
	// Slidev builds are separate applications fetched only when opening a deck.
	onDemand: /^(?:audio|slide\/hello)\//,
	// Elements a page fills at runtime, so the build cannot give them a size.
	unsizedImages: ['data-figure-modal-image'],
	// Markup rules over every built page.
	html: { maxFetchPriorityHigh: 1, maxPreloads: 3 }
};

// Measured by tests/performance/ against the production preview.
export const runtime = {
	// A topic link shows its card this fast after the click, and Back restores
	// one as fast. Baseline 17-39 ms and 42 ms.
	topicSwitchMs: { target: 50, gate: 300 },
	historyRestoreMs: { target: 50, gate: 300 },
	// Navigation start to the loader hiding. The loader holds at least 777 ms and
	// otherwise follows the first screen's fonts and images, then fades for its
	// handoff. Baseline 1345-1400 ms on both.
	revealMs: { home: { target: 1500, gate: 1500 }, demo: { target: 1000, gate: 1500 } },
	// No task on the main thread may run this long once the page is revealed
	// (3 s idle on About Me) or while topics change.
	longTaskMs: { idle: 150, switching: 300 },
	// Cycling the five topics must not grow the document. Counters are read
	// after a forced collection, so uncollected garbage does not count. The
	// allowance covers the one lens a reading card leaves registered.
	stability: { cycles: 5, nodes: 150, listeners: 60 }
};
