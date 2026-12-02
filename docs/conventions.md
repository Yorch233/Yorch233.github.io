# Conventions

## Naming

| Kind | Rule | Example |
| --- | --- | --- |
| Astro and Preact components | PascalCase | `PaperHero.astro`, `YoCloud.jsx` |
| Other modules | kebab-case | `home-history.js`, `navigation.ts` |
| Stylesheets | kebab-case | `reading-cards.css` |
| Folders | kebab-case | `features/audio` |
| Types | PascalCase | `Publication` |
| Route parameters | Astro brackets | `[section].astro` |

## Imports

- `@/` maps to `src/`. Astro, Vitest, and Playwright all resolve it, so test
  files use it too.
- Import a sibling in the same folder relatively (`./HomeCards.jsx`). Import
  everything else through the alias (`@/components/ui/UiIcon.astro`) and never
  climb with `../../`.
- Two cases stay relative. Worker URLs keep
  `new URL('../workers/spectrum.worker.js', import.meta.url)`, because Vite
  resolves them against the file. Files in `scripts/` run in plain Node and
  keep `../src/...` with the `.js` extension.
- Stylesheets import each other with a relative `@import`. CSS does not use
  the alias.
- TypeScript modules are imported without an extension (`@/data/profile`).
  JavaScript modules keep `.js`.

## Data

- Display content lives in TypeScript modules, never JSON. Validate a literal
  with `satisfies Interface` instead of annotating it, so the exported type
  stays precise.
- Site-wide content goes in `src/data/`. A dataset used by one feature goes in
  that feature's `data/`. Anything describing how the site runs or is
  organized goes in `src/config/`.
- Fixed interface copy stays inside its component.

## Styles

- Put a rule in a feature stylesheet when one feature needs it. Put it in
  `src/styles/` only when several features share it.
- Keep the order in `src/styles/index.css`: tokens, reset, base, typography,
  animations, then the shared materials.
- A feature entry lists its partials in cascade order. Add a rule to the
  partial that owns the concern instead of overriding it at the entry.

## Tests

- Unit tests live in `tests/unit/*.test.ts` and run with `npm run test:unit`.
- Browser tests live in `tests/e2e/*.spec.ts` and run with `npm run test:e2e`
  against the production preview, or `npm run test:e2e:dev` against the dev
  server.
- Runtime budgets live in `tests/performance/*.spec.ts`. A spec reads its
  thresholds from [`performance.budgets.mjs`](../performance.budgets.mjs) and
  never writes a number of its own.
- The checks required before a commit, and the commit and version rules, are
  in [AGENTS.md](../AGENTS.md).

## Formatting

ESLint enforces the rules and there is no Prettier config, so match the file
you are editing.
