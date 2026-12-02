# CoF Demo

Route `/CoF/` renders the [CoF view](../../src/features/demo/CoF.astro), which
uses [PaperLayout](../features/demo/PaperLayout.md) and owns the section markup.
Use the Paper Demo kicker and describe shipped results, audio, and model
resources accurately.

- Keep Audio Samples before Results and retain direct section navigation.
  Keep the paper, model links, and BibTeX easy to find.
- The shared [audio island](../features/audio/AudioDemoIsland.md) consumes
  [CoF audio data](../../src/features/demo/data/cof-audio.ts). Its sample budgets are 1 and
  4 NFE, defaulting to 4. Assets live under `public/audio/CoF/nfe1/` and
  `public/audio/CoF/nfe4/`. Keep pretrained and CoF methods comparable and
  preserve the sample position when the budget changes.
- The [results workspace](../features/demo/CoFResults.md) has its own sampling
  budget and uses [supplied evaluations](../../src/features/demo/data/cof-results.ts).
  Preserve raw precision and the independent CSV endpoint at `/CoF/results.csv`.
- Keep Yo out of the paper views. Match the shared width and responsiveness
  rules in PaperLayout.

Run [CoF](../../tests/e2e/cof.spec.ts) and [demo navigation](../../tests/e2e/demo-nav.spec.ts)
checks after changing this page.
