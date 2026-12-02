# SpectrumInfo

Source: [`src/features/audio/components/SpectrumInfo.jsx`](../../../src/features/audio/components/SpectrumInfo.jsx).

Expose the measured window duration, FFT size and bin spacing from Spectrum
metadata in the settings tooltip. The help control has an explicit accessible
name and supports pointer, focus, click, and Escape. Let keyboard focus keep
the tooltip open when the pointer leaves. The caller chooses where the control
fits, including compact views.
