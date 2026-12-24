# Frontend documentation

Start with [Architecture](architecture.md) for how the source is organized
and which layer may import which, and [Conventions](conventions.md) for
naming, imports, data, and styles. Then read the guide for the page or
feature you are changing, and the notes for the components it uses. Page
guides describe layout and content; feature and component notes describe the
behavior the component's callers rely on.

## Source structure

- [`src/pages/`](../src/pages/) is Astro's route tree. Route files stay thin:
  each renders a view owned by a feature; the tree also serves endpoints such
  as the CoF CSV and `robots.txt`, and `404.astro` holds its own markup because
  no feature owns the not-found page.
- [`src/layouts/`](../src/layouts/) holds `BaseLayout.astro`, the base
  document every page renders in.
- [`src/features/`](../src/features/) holds the business modules: `home/`
  (homepage shell, island, fallback, and reading cards), `yo/` (the mascot
  companion), `demo/` (the CoF and RSB pages and the paper kit they share),
  `audio/` (the audio player, visualizations, and Workers), and `discovery/`
  (`robots.txt`, `sitemap.xml`, and `llms.txt`). A feature keeps its own
  components, scripts, styles, data, and logic together.
- [`src/components/`](../src/components/) holds controls reused across
  features: `ui/` for common controls and `navigation/` for the footer and
  the agent note.
- [`src/config/`](../src/config/) holds the site identity and the homepage
  navigation.
- [`src/data/`](../src/data/) holds content used across features. A dataset
  used by one feature lives in that feature's `data/`.
- [`src/styles/`](../src/styles/) holds the design tokens, base styles, and
  shared materials. `index.css` is the global entry; its order matters.
- [`src/lib/`](../src/lib/) contains the icon system and shared motion
  helpers. [`src/scripts/`](../src/scripts/) contains browser scripts used by
  more than one feature.
- [`public/`](../public/) contains files served at stable URLs. Top-level
  [`scripts/`](../scripts/) contains asset generation and verification tools.
- [`tests/unit/`](../tests/unit/), [`tests/e2e/`](../tests/e2e/) and
  [`tests/performance/`](../tests/performance/) hold the logic tests, the
  browser tests and the runtime budgets.

## Guides

- [Architecture](architecture.md)
- [Conventions](conventions.md)
- [Performance](performance.md)
- [Shared design rules](design.md)
- [Pages](./pages/README.md)
- [Features](./features/README.md)
- [Components](components/README.md)
- [Asset maintenance](assets.md)
- [UI icon maintenance](ui-icons.md)
- [Font provenance](fonts.md)
- [Lessons from past commits](lessons.md)
- [Repository workflow and verification](../AGENTS.md)
