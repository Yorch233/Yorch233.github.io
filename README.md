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

## Run locally

Use Node.js 22.12 or newer and npm. CI uses Node.js 24. Run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open the local URL printed by Astro. Use the production preview to check the build.

```bash
npm run build
npm run preview
```

The site uses Astro for static pages and Preact islands for interactive features.
The production output is written to `dist/`.

## Project structure

| File or directory | Purpose |
| --- | --- |
| `src/data/profile.js` | Biography, research interests, news, education, awards, and contact details |
| `src/data/publications.js` | Publication metadata, resource links and citations |
| `src/data/rsb.js` | RSB audio sample groups and methods |
| `src/data/cof-audio.js` | CoF audio sample groups, methods and sampling budgets |
| `src/data/cof-results.json` | CoF evaluation values, preserved at their supplied precision |
| `src/data/demo-guide.js` | Demo section labels and destinations |
| `src/pages/` | Homepage, section routes, and paper demos |
| `src/components/` | Shared page components and interactive islands |
| `src/styles/` | Shared and page-specific styles |
| `public/` | Portrait, figures, audio, icons and other static assets |
| `tests/e2e/` | Browser interaction and responsive layout checks |

The homepage opens at `/`. Its sections also have direct routes at `/about`,
`/news`, `/publications`, `/awards`, and `/contact`. The shared homepage shell
and route templates live in `src/components/HomeShell.astro` and
`src/pages/[section].astro`. See [design.md](design.md) for visual and
interaction conventions.

## Audio and artwork

Audio comparisons use Opus for playback and original WAV files for downloading.
Waveform analysis runs in a Web Worker; spectrograms are pre-generated AVIF
images. On phones, expandable sample rows share a floating player. Wider
screens retain the comparison cards.

After adding or replacing WAV files, regenerate the corresponding assets with
FFmpeg, including its Opus and AVIF encoders:

```bash
npm run audio:build -- RSB
npm run audio:build -- CoF
```

The logo, native SVG icon registry and responsive portrait variants are
regenerated automatically before a production build. They can also be refreshed
separately:

```bash
npm run logo:build
npm run icons:build
npm run profile:build
```

Local design references, GUI screenshots and editor metadata are excluded from
version control. Keep production assets in `public/` and source artwork in the
shared source modules.
The paired `/icons/` SVGs and manifest are supported static exports alongside
the inline runtime registry; an unrequested export is not a retired icon.
Keep asset documentation in `docs/`, outside the published asset directory.
See the [UI icon guide](docs/ui-icons.md) and [font provenance](docs/fonts.md).

## Checks

```bash
npm run check
npm run lint
npm run test:unit
npx playwright install chromium
npm run test:e2e
```

The browser suite builds the site and tests its production preview, including
navigation, dialogs, responsive layouts, audio playback and visualizations.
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
