# Qing UI icons

One family of native SVG icons draws every interface icon on the homepage and
the demos. The arXiv, IEEE, GitHub, ORCID and Hugging Face marks keep their
official shapes from Simple Icons (CC0), and ModelScope follows the mark on its
own site. The other icons are original drawings. Each icon has two states: a
quiet outline and a two-tone fill for the selected control.

## Drawing rules

- Draw on a 24 × 24 grid and display at 16, 20 or 24 CSS pixels. The star in the
  12px role tag is the one smaller use.
- Outlines use one stroke width, 1.7, with round caps and joins.
- In the filled state the main tone carries the silhouette and the meaning. The
  pale tone only adds inner planes, layers behind and faded parts, so the icon
  still reads where pale blue sits on a pale blue control.
- Keep both tones flat: no opacity, gradients, masks or SVG IDs. Glyphs with a
  single meaning, such as close and play, stay one tone.
- Use one palette: blue `#3189f5`, pale blue `#bfdfff` and quiet grey `#8591a3`.
  [`ui-icons.css`](../src/styles/ui-icons.css) adjusts it for dark mode. Controls
  retint an icon through the `--ui-icon-*` variables and never by changing a path.

## Files

| File | Role |
| --- | --- |
| [`ui-icon-artwork.js`](../src/lib/ui-icon-artwork.js), [`ui-brand-artwork.js`](../src/lib/ui-brand-artwork.js) | The drawings |
| [`ui-icon-catalog.js`](../src/lib/ui-icon-catalog.js) | Names, groups and the palette |
| `src/lib/ui-icons.js` | Generated: every icon, for Astro templates |
| `src/lib/ui-icons-client.js` | Generated: the icons that the source names, for islands |
| `src/features/home/home-icons.js`, `src/features/yo/yo-icons.js` | Generated: the few drawings that first-screen code and the mascot need |
| `public/icons/` | Generated: standalone SVG files and [`manifest.json`](../public/icons/manifest.json), supported static exports |

## Adding an icon

Draw it, name it in the catalog, use its id as a whole string literal, and run
`npm run icons:build`. The build scans the source for ids, so an id assembled
from parts would be missing in the browser. Production builds run the same step.
[`ui-icons.test.ts`](../tests/unit/ui-icons.test.ts) checks the drawing rules,
the generated files, and that no component draws an icon of its own.

Illustrations stay outside the family: the award laurels, the
[scholarship seal](features/home/ScholarshipMark.md), the CoF chart markers and
Yo. Trend arrows inside metric names are text.
