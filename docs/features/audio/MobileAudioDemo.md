# MobileAudioDemo

Source: [`src/features/audio/components/MobileAudioDemo.jsx`](../../../src/features/audio/components/MobileAudioDemo.jsx).

- At 720px and below, show one row per audio ID in each dataset, including
  SNR or T60 where supplied. All method panels start closed. Expanding a
  row loads no audio. Choosing a method starts the shared player. CoF keeps
  one budget switch per dataset. Closing a row leaves playback active.
- Dock the player at the bottom right, leaving room for paper navigation and
  resources. Show the wrapped track ID, dataset or budget, and method.
  Progress and elapsed/total times sit above 44px transport controls. A
  touch-accessible volume popover covers 0–200%.
- The Visualization control opens a collapsible panel with keyboard-operable
  Waveform, Spectrogram, and Spectrum [UI SDK tabs](../../components/ui/Controls.md).
  Load the module only on first expansion. If the import fails, use a native
  selector for the same modes. Only the visual panel may scroll
  on short screens. Hiding it releases the view after its transition while
  playback continues. Start data work only for the current view.
- Minimize to the two-button play/pause and expand capsule. Restore with the
  same source, time, volume and view. Close stops playback and returns focus
  to the source chip, or to its row if the panel has closed. Layout teardown
  disposes the outgoing audio graph and releases the body's reserved space.
- Run [mobile audio](../../../tests/e2e/mobile-audio.spec.ts) and
  [Spectrum](../../../tests/e2e/spectrum.spec.ts) tests.
