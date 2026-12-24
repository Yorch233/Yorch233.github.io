# Performance

Performance here means four outcomes for the visitor: the page shows useful
content quickly, controls answer at once, motion stays smooth, and a long
visit stays stable. Everything is measured on the production build
(`npm run build`), never on the dev server.

The budgets live in [`performance.budgets.mjs`](../performance.budgets.mjs).
This guide explains them and records what was measured when they were set.
[`docs/architecture.md`](architecture.md) describes where code goes; this
guide describes how fast it must be.

## Principles

- Static first. The build is `output: 'static'`. Reading content is in the
  HTML, and data is read at build time, so text never waits for JavaScript.
- Islands only where the visitor interacts. Static content stays `.astro`.
  `client:load` is for the first screen's interaction; `client:visible` and
  later for everything below the fold. Never hydrate a static card.
- Load by priority (below). Not every resource belongs on the first screen.
- Continuous motion runs on the compositor: `transform` and `opacity` only.
  Nothing moves per frame from JavaScript. Motion pauses in hidden tabs and
  under `prefers-reduced-motion`.
- Values that follow the pointer are written once per frame, as registered
  custom properties that do not inherit (`@property`, `inherits: false`). Only
  the layers that move read them. An inherited value restyles the whole subtree
  on every move, which cost the contact card and its 256 motes half their
  frame time.
- A visitor's device and network are unknown. Budgets are checked in the lab
  with mobile emulation and Slow 4G.

## Budgets

Every budget has a **target** and a **gate**. The target is the goal. The gate
is the line a check fails on. Where the baseline misses the target, the gate
sits a little above the measured value, so a regression fails today and the
gate comes down as the backlog is worked through. Lower a gate in the commit
that improves the metric; raise one only with a note in the budgets file.

Baseline: production build of 2026-12-02, measured on a dev machine, with the
loader and cloud decisions below applied.

| Metric | Target | Baseline | Gate | Enforced by |
| --- | --- | --- | --- | --- |
| Lighthouse performance, `/` (mobile) | 95 | 77–93, median 93 | 80 | Lighthouse CI |
| Lighthouse performance, `/publications/` | 95 | 92–93 | 85 | Lighthouse CI |
| Lighthouse performance, `/CoF/` | 95 | 97–98 | 90 | Lighthouse CI |
| LCP, `/` | 1.5 s | 3.16 s | 4.0 s | Lighthouse CI |
| LCP, `/publications/` | 1.5 s | 3.23 s | 3.9 s | Lighthouse CI |
| LCP, `/CoF/` | 1.5 s | 2.41 s | 2.9 s | Lighthouse CI |
| TBT, any page | 100 ms | 0–501 ms | 250 ms | Lighthouse CI |
| CLS, any page | 0.02 | 0.000 | 0.02 | Lighthouse CI |
| First-screen transfer, any page | 500 KiB | 398–407 KiB | 500 KiB | Lighthouse CI |
| First-screen JS, homepage pages (gzip) | 30 KiB | 66.7 KiB | 30 KiB | `check:bundle` |
| First-screen JS, paper demos (gzip) | 30 KiB | 9.6 KiB | 30 KiB | `check:bundle` |
| First-screen CSS (gzip) | 29.5 KiB homepage, 30 KiB elsewhere | 23.4–24.2 KiB | 29.5 KiB homepage, 30 KiB elsewhere | `check:bundle` |
| HTML (gzip) | 30 KiB | 18.8–26.7 KiB | 32 KiB | `check:bundle` |
| Continuous keyframes off the compositor | 0 | 1 | 1 | `check:bundle` |
| Finite keyframes animating layout or paint | 0 | 3 | 3 | `check:bundle` |
| Header click to topic card | 50 ms | 17–39 ms | 300 ms | `test:performance` |
| Back and Forward to restored topic | 50 ms | 42 ms | 300 ms | `test:performance` |
| Navigation start to loader hidden, homepage | 1.5 s | 1.35–1.40 s | 1.5 s | `test:performance` |
| Navigation start to loader hidden, demos | 1.0 s | 1.38–1.41 s | 1.5 s | `test:performance` |
| Long task while idle, About Me | 0 over 50 ms | none | 0 over 150 ms | `test:performance` |
| Long task while topics change | 0 over 50 ms | none | 0 over 300 ms | `test:performance` |
| DOM growth after 5 topic cycles | 0 | +15 nodes, +8 listeners | +150, +60 | `test:performance` |
| Asset classes under `public/` | per class | per class | per class | `check:assets` |

Lighthouse runs each page three times and asserts the median run. Field data
(Core Web Vitals at the 75th percentile) is not collected: the site ships no
third-party scripts and has no analytics backend, so a monitoring beacon would
be a product decision, not an engineering one.

## Homepage component refresh

The production build before the refresh shipped 29.63 KiB JS and 29.58 KiB
CSS on first load. With the original navigation restored, the build ships
29.7 KiB JS and 28.9 KiB CSS
on both the homepage and Publications (gzip, as measured by `check:bundle`).
Restoring the original glass selection also restores the 30 KiB JS budget.
The CSS gate remains 29.5 KiB. Keep the shared UI SDK Tabs chunk
(27.95 KiB gzip) behind Citations and mobile Visualization. Neither focus
nor hover should request it. A cold citation open now loads 30.84 KiB JS
including Tabs and FlightDialog, previously 29.78 KiB with Tabs bundled.
Contact shares FlightDialog and loads no Tabs. The deferred audio island
and shared tab markup together changed from 19.22 to 19.48 KiB gzip. Opening mobile Visualization adds
the Tabs runtime once on a cold cache. The selected view starts analysis
without waiting for that download.
Keep native dialog behavior and the shared Collapse animation to avoid
shipping extra SDK controllers for these interactions.

Before the navigation restoration, Lighthouse mobile simulations used compressed static builds, three
runs per URL. The table gives the median for each metric. Other browser
tests ran on the same machine, so timing differences include run-to-run
variation. The hero portrait preload now belongs only to About Me.

| Route | LCP before | LCP after | CLS before / after | Transfer before / after |
| --- | --- | --- | --- | --- |
| `/` | 3305 ms | 3156 ms | 0 / 0 | 438.3 / 437.8 KiB |
| `/publications/` | 3453 ms | 3158 ms | 0 / 0 | 434.8 / 402.9 KiB |

One Publications run recorded a 0.00068 layout shift on the loader portrait.

## Loading priority

| Tier | Loads | On this site |
| --- | --- | --- |
| P0 Critical | with the HTML | the document, the global and page stylesheets, first-screen text, and the embedded loader portrait |
| P1 High | preloaded | the Hero portrait on About Me, the sky panorama and cloud layer, the MiSans font |
| P2 Normal | after first paint | the homepage island and Yo, theme, navigation glass |
| P3 Deferred | near the viewport | below-the-fold images, the audio island (`client:visible`) |
| P4 On demand | after an action | citation dialog and UI SDK tabs, audio samples, narration, the CV and paper PDFs, link preview images |

At most one resource claims `fetchpriority="high"` per page, and at most three
are preloaded; `check:assets` enforces both. Every `<img>` carries `width`
and `height` so nothing shifts.

Images are served from `public/` at fixed URLs with variants generated by
`npm run profile:build`. That keeps Open Graph and link URLs stable, which the
hashed `astro:assets` pipeline would change, so the pipeline is not adopted.
The generated Slidev deck under `public/slide/hello/` is a separate on-demand
application, loaded only when its card is opened. Its generated assets are not
included in the site's first-screen static asset classes.

## Animation and runtime rules

- Continuous animation is CSS `transform` or `opacity`. `check:bundle` reads
  every built keyframe.
- Cloud layers drift with CSS animations on About Me. They pause through
  `data-clouds-paused` when the tab is hidden, and on a reading topic, where
  `.home-main[data-view="section"]` holds both tracks still until About Me
  returns. `test:performance` asserts that nothing continuous runs behind a
  reading topic.
- The loader holds at least 777 ms and otherwise follows loading; see
  [BaseLayout](layouts/BaseLayout.md).
- Scripts stop their own work when the page is hidden: observers disconnect,
  frame loops cancel, timers clear. Listeners registered with an
  `AbortController` signal go away with their owner.
- Repeated topic changes must not grow the document. `test:performance` cycles
  the five topics, forces a garbage collection, and counts nodes and
  listeners through the Chrome DevTools Protocol. Uncollected garbage is not
  a leak, so the count is taken after collection, and the counters cover a
  whole renderer process, so the test runs in a browser of its own.
- Frame rate is not asserted. Headless CI has no GPU and reports numbers that
  say nothing about a visitor's device; the compositor rule above is what
  keeps motion cheap.

## Routing: soft navigation, kept

The site is already multi-page at the document level. `/`, `/about`,
`/news`, `/publications`, `/awards` and `/contact` are each prerendered with
their own metadata, and each document carries only its own topic. What remains
of a single-page app is the homepage island: it intercepts header and brand
links, swaps the card in place, and drives the History API with its own scroll,
focus and reading-state entries. That is why one topic switch takes 17–39 ms
with no network request.

It also sets the costs. Because any topic can open from any page, the island
carries every topic's cards and data (39 of the 67 KiB of first-screen JS) and
`HomeShell.css` carries every topic's styles.

A full migration to MPA would make each section a plain document navigation:

- It gains a per-topic island and stylesheet, which is the path to the 30 KiB
  JS target, and it deletes the custom router in favour of the browser's own
  navigation.
- It costs the switch itself. A document load re-runs hydration and shows the
  page loader, so a header click takes about a second instead of 20 ms. Yo's
  mood resets on every navigation unless the island persists. About forty
  functional assertions on scroll, focus and
  reading-state restoration, narration and the entrance choreography would be
  rewritten.

**Decision, 2026-12-02: stay on soft navigation.** The instant switch and the
companion behavior it enables are worth more than the bundle. The path to the
JS target is inside the island: split the topic cards out with dynamic imports
and prefetch the others on hover and when idle, so a page downloads its own
topic first and the rest only when they are about to be used. If the homepage
navigation is ever redesigned, Astro's `ClientRouter` with
`transition:persist` for Yo is the replacement for the History API code, and
the requirements below still apply.

Any future change to navigation must keep these requirements:

1. Every section stays an independently loadable prerendered page with its own
   title, description and canonical URL.
2. A header click answers within 50 ms and shows its topic within 300 ms.
3. No loader on an in-site transition. Back and Forward restore scroll, focus
   and reading state.
4. First-screen JavaScript for a section is that section's alone.
5. Yo's state and the welcome behavior are preserved, or redesigned on purpose.

A plain MPA without client-side transitions would be a regression for this
site.

## Deployment: static hosting and CDN

The site is static files on GitHub Pages, with a CDN in front. Headers are
configured at the CDN, not in this repository. GitHub Pages alone sends
`Cache-Control: max-age=600` for every file and allows no custom header.

| Resource | Cache-Control | Why |
| --- | --- | --- |
| HTML | `no-cache` | a new deploy must show on the next visit |
| `/_astro/*` (content-hashed) | `public, max-age=31536000, immutable` | the name changes when the file does |
| Fonts, sky and cloud images | `public, max-age=31536000, immutable` | versioned by file name (`-v1`) |
| Other fixed-path images and icons | `public, max-age=86400` | versioned by query (`?v=`); bump it when the file changes |
| Audio samples and spectrograms | `public, max-age=31536000, immutable` | a re-encoded sample gets a new name |
| PDFs | `public, max-age=3600` | fixed paths that may be replaced |

Serve text assets with Brotli or gzip and over HTTP/2 or HTTP/3. Nothing on the
first screen may come from a third-party origin.

## Tests

| Command | Checks |
| --- | --- |
| `npm run check:bundle` | first-screen JS, CSS and HTML per page group, and keyframe properties, against `dist/` |
| `npm run check:assets` | file sizes per asset class, image dimensions, `fetchpriority` and preload counts, unreferenced files |
| `npx playwright test --config playwright.performance.config.ts` | switch and restore latency, cold-entry time, long tasks, DOM growth, reduced motion, on-demand loading |
| `npm run test:lighthouse` | the Lighthouse budgets against `dist/` with the installed Chrome |
| `npm run test:performance` | build, then the bundle, asset and Playwright checks |

The Playwright checks need a production preview; `test:performance` builds
first and starts one. Lighthouse needs Chrome: set `CHROME_PATH` if it is not
in the usual place.

In CI the `performance` job runs after `verify` and `browser`. Bundle and
asset budgets gate the deployment because they are deterministic. Runtime and
Lighthouse timings depend on the runner: they report in the job log, and
become required once a few runs have set a baseline on GitHub's hardware.
Until then, re-check the Lighthouse gates against the first CI results.

## Findings and decisions, 2026-12-02

Ordered by what they cost a visitor.

1. **The glass lens maps block the main thread.** `home-glass.js` generates
   each capsule's displacement map in a pixel loop on the main thread, about
   1.2 s of script under mobile emulation. One Lighthouse run in three caught a
   551 ms long task and scored 77; the others scored 93. Precomputing the maps
   or yielding between elements would remove it. **Decision: leave it as it
   is.** The lens is the homepage's look, and the cost is intermittent.
2. **The homepage loader held a fixed 1500 ms.** Resolved: the loader now holds
   at least 777 ms on every page and otherwise follows the first screen's fonts
   and images, with a deadline per file. On a fast machine it goes away at
   about 1.4 s instead of 1.65 s, and the progress bar shows real loading.
   Lighthouse LCP did not move (3.16 s), because in the lab it is bound by the
   simulated network, not by the loader.
3. **The loader fade was cut short in production.** The build writes `520ms`
   as `.52s`; the inline script read the number without its unit, so the fade
   ended after 81 ms instead of 480–520 ms. Fixed, and `loader.spec.ts` now
   measures the fade.
4. **One island carries every topic.** 67 KiB of first-screen JavaScript
   against a 30 KiB target. See the routing section for the chosen path.
5. **The cloud drift kept running behind reading cards.** Resolved: a reading
   topic now holds both tracks still, and they drift again when About Me
   returns.
6. **Oversized files.** `rsb-framework.png` is 630 KB where 150 KB is the
   target; the two link preview PNGs are 1.5 MB and 741 KB, fetched only by
   link previews; the MiSans variable font is 145 KB and must stay intact by
   design.
7. **The CoF budget slider's hint bubble animates `left`.** It is the one
   continuous keyframe off the compositor.
8. **Files that ship but nothing references:** `logo/yo-fluffy.svg` (73 KB),
   `profile/profile-refined.webp` (58 KB), `images/yo/fluffy-body.webp` (25 KB)
   and `icons/manifest.json` (16 KB). `check:assets` lists them for review.
