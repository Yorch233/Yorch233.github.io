# SpectrumView

Source: [`src/features/audio/components/SpectrumView.jsx`](../../../src/features/audio/components/SpectrumView.jsx).

Show the current short-time frequency-energy frame. The on-demand Worker
operates on selected tracks around the current playhead. Keep it synchronized
with playback, paused seeking, and method, sample, and budget changes.
Use a logarithmic 20 Hz–20 kHz axis, dBFS, method-colored curves without
point markers, and a restrained area fill. Keep expensive work out of audio
transport callbacks. Refrain from precomputing time-frequency grids and
keep analysis distinct from static spectrograms. Pause continuous analysis
when hidden or offscreen and terminate Workers on close. Support failure
feedback and retry. Verify with [the Spectrum spec](../../../tests/e2e/spectrum.spec.ts).
