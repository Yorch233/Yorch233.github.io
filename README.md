<div align="center">
  <a href="https://yorch233.me/"><img src="docs/images/readme-banner.webp" alt="Qing Yao · Academic Website" width="860"></a>

Qing Yao’s research profile, publications, and interactive demos for generative speech enhancement.

[![Website](https://img.shields.io/badge/Website-yorch233.me-2F68C4)](https://yorch233.me/)
[![GitHub Pages deployment](https://github.com/Yorch233/Yorch233.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Yorch233/Yorch233.github.io/actions/workflows/deploy.yml)
[![RSB Demo](https://img.shields.io/badge/Demo-RSB-496783)](https://yorch233.me/RSB/)
[![CoF Demo](https://img.shields.io/badge/Demo-CoF-496783)](https://yorch233.me/CoF/)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-2F68C4)](LICENSE)

</div>

## Pages and research projects

| Page | Content | Research code |
| --- | --- | --- |
| [Homepage](https://yorch233.me/) | About Me, News, Publications, Awards, and Contact | — |
| [RSB Demo](https://yorch233.me/RSB/) | Regularized Schrödinger Bridge paper and interactive audio comparisons | [Yorch233/RSB](https://github.com/Yorch233/RSB) |
| [CoF Demo](https://yorch233.me/CoF/) | Corrective Forcing results, audio comparisons, and model resources | [Yorch233/CoF](https://github.com/Yorch233/CoF) |

This repository contains the website and demo interfaces. Training and inference
implementations are maintained in the linked research repositories. Paper links
and citation exports are available on the website.

The homepage opens at `/`. Its sections also have direct routes at `/about`,
`/news`, `/publications`, `/awards`, and `/contact`.

## Run locally

Use Node.js 24 and npm. From the repository root, select the version in
`.nvmrc` if you use nvm.

```bash
nvm use
```

Install dependencies and start the dev server. Open the local URL printed by Astro.

```bash
npm ci
npm run dev
```

### Preview the production build

```bash
npm run build
npm run preview
```

The site uses Astro for static pages and Preact islands for interactive features.
The production output is written to `dist/`.

## Project structure

| Directory | Purpose |
| --- | --- |
| `src/pages/` | Route tree: thin entries for the homepage, its sections, and the paper demos, plus the 404 page |
| `src/layouts/` | The base document every page renders in |
| `src/features/` | Business modules: `home/`, `yo/`, `demo/`, and `audio/` |
| `src/components/` | Controls reused across features: `ui/` and `navigation/` |
| `src/config/` | Site identity and homepage navigation |
| `src/data/` | Profile and publications |
| `src/lib/` | Icon system and shared motion helpers |
| `src/scripts/` | Browser scripts used by more than one feature |
| `src/styles/` | Design tokens, base styles, and shared materials |
| `public/` | Portrait, figures, audio, icons and other static assets |
| `scripts/` | Asset generation and audio encoding tools |
| `tests/` | `unit/` logic tests, `e2e/` browser tests and `performance/` runtime budgets |
| `docs/` | Architecture, conventions, page, feature, and asset documentation |

### Documentation structure

| Directory | Purpose |
| --- | --- |
| `docs/features/` | Feature guides and component notes |
| `docs/features/home/` | Homepage shell, island, fallback, and reading cards |
| `docs/features/yo/` | Mascot appearance, interactions, and state |
| `docs/features/demo/` | Paper demo pages, shell, sections, and results |
| `docs/features/audio/` | Audio sample browsing, playback, and visualizations |
| `docs/pages/` | Page guides and routes |
| `docs/components/` | Reusable control responsibilities and behavior |
| `docs/components/navigation/` | Shared navigation and footer components |
| `docs/components/ui/` | Shared controls and icons |
| `docs/layouts/` | The base document |
| `docs/images/` | Images used in the project documentation |

## Documentation

See the [documentation index](docs/README.md) for the architecture and
conventions, the design guide, page and feature notes, and asset generation
commands.

## Checks

```bash
npm run check
npm run lint
npm run test:unit
```

Install Chromium and run the browser tests against a production preview.

```bash
npx playwright install chromium
npm run test:e2e
```

The browser suite covers navigation, dialogs, responsive layouts, audio
playback, and visualizations.
`npm run test:e2e:dev` runs against the development server for faster iteration.

### Performance

The budgets live in `performance.budgets.mjs` and are explained in the
[performance guide](docs/performance.md). Each check runs against the
production build.

```bash
npm run test:performance   # build, then bundle, asset and runtime budgets
npm run test:lighthouse     # Lighthouse CI requires Chrome (CHROME_PATH)
```

## Contributing

Use [GitHub Issues](https://github.com/Yorch233/Yorch233.github.io/issues) to
report a broken link, layout issue, or demo problem. Include the page URL and
steps to reproduce it. For a pull request, run the checks above and follow the
[repository guide](AGENTS.md).

## Deployment

[The deployment workflow](.github/workflows/deploy.yml) builds the site and
publishes it to GitHub Pages when `main` is updated, or when manually triggered.
The site URL is configured in `src/config/site.ts`.

## License

[Apache License 2.0](LICENSE).
