# AudioDemoIsland

Source: [`src/features/audio/components/AudioDemoIsland.jsx`](../../../src/features/audio/components/AudioDemoIsland.jsx).
Used by both demos with `client:visible`. Data comes from
[`rsb.js`](../../../src/features/demo/data/rsb.ts) and [`cof-audio.js`](../../../src/features/demo/data/cof-audio.ts).

- Above 720px, keep the desktop sample cards, pagination, and visualization
  controls. In the default waveform view load Measurement and Ground Truth
  for displayed samples. Load other methods on selection. Show All defers
  analysis until the added card approaches the viewport.
- Keep native audio at `preload="none"`, play Opus, and download original WAV.
  Use Worker waveform analysis and static AVIF spectrograms with
  [AudioDemoShared](./AudioDemoShared.md). Keep only the current short-time frame
  in [Spectrum](./SpectrumView.md). A view change loads only its required data.
- Keep dataset, sample and budget changes aligned to audio and plots.
  Handle late responses and loading errors. Cancel or ignore stale work and
  preserve a real retry path. Pause or dispose the outgoing player when
  switching layouts, modes or samples as appropriate.
- Keep method colors, hover/focus explanations, keyboard controls, and a
  clear selected/playing state. Selected chips use white labels on the method
  tint. A selection pulse plays once under normal motion. Keep the main
  transport button blue and sample-navigation controls readable.
- At 720px and below use [MobileAudioDemo](./MobileAudioDemo.md). Budget scope
  and labels are defined by the owning demo. Update [generated assets](../../assets.md)
  when source audio changes.
- Reuse the [RSB](../../../tests/e2e/rsb.spec.ts), [CoF](../../../tests/e2e/cof.spec.ts)
  and [recovery](../../../tests/e2e/recovery.spec.ts) specs.
