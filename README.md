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
| `src/pages/` | Homepage, section routes, and paper demos |
| `src/components/` | Astro components and interactive Preact islands |
| `src/data/` | Profile, publications, demo samples, and evaluation results |
| `src/lib/` | Shared logic for navigation, citations, audio, and visualizations |
| `src/styles/` | Shared and page-specific styles |
| `public/` | Portrait, figures, audio, icons and other static assets |
| `scripts/` | Asset generation and audio encoding tools |
| `docs/` | Asset and design documentation |
| `tests/e2e/` | Browser interaction and responsive layout checks |

## Audio and artwork

Audio comparisons use Opus for playback and original WAV files for downloading.
A Web Worker computes waveforms, and spectrograms are served as pre-generated
AVIF images. On phones, expandable sample rows share a floating player. Wider
screens retain the comparison cards.

> Regenerating audio assets requires an FFmpeg build with Opus and AVIF support.

Run the matching command after adding or replacing WAV files.

```bash
npm run audio:build -- RSB
npm run audio:build -- CoF
```

The logo, native SVG icon registry and responsive portrait variants are
regenerated automatically before a production build. To refresh them on demand,
run the corresponding command.

```bash
npm run logo:build
npm run icons:build
npm run profile:build
```

Keep production assets in `public/`, source artwork in the shared source modules,
and asset documentation in `docs/`. The paired `/icons/` SVGs and manifest are
supported static exports alongside the inline runtime registry. Keep local
design references, GUI screenshots, and editor metadata out of version control.
See the [UI icon guide](docs/ui-icons.md) and [font provenance](docs/fonts.md).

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

## Contributing

Use [GitHub Issues](https://github.com/Yorch233/Yorch233.github.io/issues) to
report a broken link, layout issue, or demo problem. Include the page URL and
steps to reproduce it. For a pull request, run the checks above and follow the
[repository guide](AGENTS.md).

## Deployment

[The deployment workflow](.github/workflows/deploy.yml) builds the site and
publishes it to GitHub Pages when `main` is updated, or when manually triggered.
The site URL is configured in `astro.config.mjs`.

## License

[Apache License 2.0](LICENSE).
