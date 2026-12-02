# AudioDemoShared

Source: [`src/features/audio/components/AudioDemoShared.jsx`](../../../src/features/audio/components/AudioDemoShared.jsx).

- Share asset URL construction, cached Opus and waveform loading, global volume,
  sample metadata, time formatting, method colors and Spectrum tracks between
  the two audio layouts. Scope caches by sample, method and asset root so CoF
  NFE data stays isolated. A failed cached load must be retryable.
- Use a Worker for analysis of waveforms. Keep static spectrograms served
  from AVIF files, with matched axes and synchronized magnifier positions.
  Decode images before geometry-dependent drawing. Stop work when a view is
  discarded, and avoid a playback-driven rebuild of static waveform geometry.
- SegmentedToggle supplies one flat control with accessible state for
  visualization, budget and view choices. Reuse [shared disclosure motion](../../components/ui/Collapse.md)
  when a view opens a height-controlled panel.
