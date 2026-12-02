# RSB Demo

Route `/RSB/` renders the [RSB view](../../src/features/demo/RSB.astro), which
uses [PaperLayout](../features/demo/PaperLayout.md) and owns the section markup,
abstract narration, and method figures. [RSB data](../../src/features/demo/data/rsb.ts)
owns the audio groups, asset root, methods, colors, and hints.

- Use the Paper Demo kicker and keep the paper title, authors and Quick links
  visible. Use the same “Demo” name from News and Publications.
- The abstract has a user-triggered narration control with play and error
  feedback. Keep narration separate from listening to sample comparisons.
- The Method carousel keeps only the active slide interactive. Put captions
  below the scientific images. Preserve accessible previous and next
  controls, slide selection, full-screen viewing and focus return.
- The shared [AudioDemoIsland](../features/audio/AudioDemoIsland.md) hydrates when
  visible. Keep waveform, static spectrogram, Spectrum, volume, selection,
  playback, and WAV download behavior consistent with CoF.
- Preserve the paper anchors and BibTeX. Keep Yo out of the paper views.

Run [RSB](../../tests/e2e/rsb.spec.ts) and [demo navigation](../../tests/e2e/demo-nav.spec.ts)
checks after changing this page.
