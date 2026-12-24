# Architecture

The site is an Astro static build with Preact islands. It follows a
feature-based layout: routes assemble pages, features own everything that
serves one business module, and only code reused across features lives in
shared folders.

## Layout

```
src/
├── pages/          Routes: thin entries that render a view, plus endpoints
│                   and the self-contained 404 page
├── layouts/        BaseLayout, the document every page renders in
├── components/     Controls reused across features
│   ├── ui/         UiIcon, Collapse, CopyButton, DiscreteSlider
│   └── navigation/ SiteFooter, AgentNote
├── features/       Business modules
│   ├── home/       Homepage shell, island, fallback, and reading cards
│   ├── yo/         The mascot companion
│   ├── demo/       CoF and RSB pages and the paper kit they share
│   ├── audio/      Audio player, spectrum, and Workers
│   └── discovery/  robots.txt, sitemap.xml, and llms.txt
├── config/         site.ts and navigation.ts
├── data/           Site content: profile.ts and publications.ts
├── styles/         Design system and shared materials, loaded by index.css
├── lib/            Icon system modules and shared motion helpers
└── scripts/        Browser scripts used by more than one feature
```

```
tests/
├── unit/           Vitest: logic with no DOM
├── e2e/            Playwright: the production build in a browser
└── performance/    Playwright: runtime budgets from performance.budgets.mjs
```

Assets with fixed URLs live in `public/`. The small portrait embedded in the
homepage loader lives beside BaseLayout. The site has no content collections,
server code, client stores, or shared type-only modules, so those folders are
unnecessary.

## Dependency rules

Dependencies point downward. A lower layer never imports a higher one.

1. `pages` import features and render a view. A route file adds nothing else.
   `404.astro` is the exception: no feature owns the not-found page, so the
   route holds it.
2. `layouts` import styles, config, and data. BaseLayout knows no feature.
3. `features` import `components`, `config`, `data`, `lib`, `styles`, and
   `scripts`. One feature may use another only as a capability: `home` uses
   `yo`, and `demo` uses `audio`.
4. `components` import `lib` and `styles`, and may read the site identity from
   `config` and `data`. A reusable control never imports a feature.
5. `lib`, `config`, and `data` import nothing above them.

## Feature anatomy

A feature folder holds what only that feature needs.

| Path | Holds |
| --- | --- |
| `<Name>.astro` at the root | The page shell or page body that routes render |
| `components/` | Components used only by this feature |
| `scripts/` | Browser behavior for the feature's pages |
| `styles/` | Stylesheets, with an `index.css` entry where order matters |
| `data/` | Datasets private to the feature |
| Remaining files | Feature logic such as history or citation formatting |

Create a subfolder only when it has content.

## Config and data

- [`site.ts`](../src/config/site.ts) is the single source for the site URL,
  name, language, default description, and logo URLs. `astro.config.mjs` and
  BaseLayout both read it.
- [`navigation.ts`](../src/config/navigation.ts) lists the homepage
  destinations in order. The header, the standalone section routes, and
  history entries derive from it. Hover narration stays in the header.
- `data/` holds content used across features. Content used by one feature
  lives in that feature's `data/`.
- Data modules are TypeScript. Each exports a literal checked with
  `satisfies`, which validates the shape while consumers keep the precise
  inferred type.

## Styles

- [`index.css`](../src/styles/index.css) is the global entry: tokens, reset,
  base, typography, and animations, then shared component bases and the glass
  materials. Later files refine earlier ones, so the order matters.
- Feature stylesheets load after it through their own entries. Rules shared
  by several pages stay global, and page deltas stay with the page.
- Moving a rule between stylesheets changes the cascade. Relocate whole files
  and keep import sites unchanged unless the visual result has been rechecked.

## Tests

- [`tests/unit/`](../tests/unit/) covers pure logic: the mascot state model,
  history entries, spectrum math, audio waveform helpers, and data exports.
- [`tests/e2e/`](../tests/e2e/) exercises the production build: navigation,
  dialogs, responsive layouts, audio, and visualizations.
- [`tests/performance/`](../tests/performance/) measures the same build against
  the budgets in [`performance.budgets.mjs`](../performance.budgets.mjs), which
  also feeds `scripts/check-bundle.mjs`, `scripts/check-assets.mjs` and
  `lighthouserc.mjs`. See [Performance](performance.md).
