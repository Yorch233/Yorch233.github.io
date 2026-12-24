# PaperLayout

Source: [`src/features/demo/PaperLayout.astro`](../../../src/features/demo/PaperLayout.astro)
and [`paper.css`](../../../src/features/demo/styles/paper.css).

- Reuse the shared paper template for the [RSB](../../pages/RSB.md) and
  [CoF](../../pages/CoF.md) demos. Keep the paper column open to the canvas.
  Abstract, figure, citation, results and sample surfaces organize the content
  inside it. At 2000px and above, the column widens to 1520px and prose stays
  at an 880px reading measure.
- Take spacing, radii and panel insets from the global tokens so the demos match
  the homepage reading cards. `--panel-padding` in `paper.css` repeats the card
  body padding for the abstract and results surfaces. Cards that hold a nested
  panel use `--panel-inset` with `--nested-radius`. Chart, waveform and
  spectrogram geometry keeps its own measurements.
- Resolve publication metadata from [`publications.js`](../../../src/data/publications.ts).
  Use the page-specific share banner and canonical path in [BaseLayout](../../layouts/BaseLayout.md).
- The paper navigation combines [FloatingDemoHeader](./FloatingDemoHeader.md),
  [DemoSectionNav](./DemoSectionNav.md), and [DemoReturn](./DemoReturn.md).
  Share resource definitions with [DemoLinks](./DemoLinks.md).
  Section labels and destinations come from [`demo-guide.js`](../../../src/features/demo/data/demo-guide.ts).
- Keep the demos focused on the paper. Use the paper loader and centered
  copyright, with space for compact navigation and the shared audio player.
  Yo's live companion belongs on the homepage.
