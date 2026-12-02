# CoFResults

Source: [`src/features/demo/components/CoFResults.jsx`](../../../src/features/demo/components/CoFResults.jsx)
and [`cof-results.css`](../../../src/features/demo/styles/cof-results.css).

- Use the [author-supplied results](../../../src/features/demo/data/cof-results.ts) at their
  original precision. Format SI-SDR to one decimal and other metrics to two
  including WER. Keep the [CSV endpoint](../../../src/pages/CoF/results.csv.js)
  independent of the rendered charts.
- Default to Chart at 4 NFE. Dataset, mode and Chart-only sampling controls
  wrap as a group. Use [DiscreteSlider](../../components/ui/DiscreteSlider.md) for the six
  selectable budgets. Keep selections when switching and mount only the
  active view. Budget-only updates morph bars, while dataset, metric and
  mode changes fade and swap the contents. Respect reduced motion.
- Align the five Chart plots and center underfilled rows. Current capacity
  grows from one column to two, three, and five on ultra-wide screens.
  Keep values above bars, and place method chips inside or above the short
  bars. Preserve visible breaks in truncated positive-only axes, zero for
  crossing values, and the dashed WER clean reference. The legend uses actual
  method budgets. Hover and keyboard focus highlight the same method across charts.
- Curves use real linear NFE spacing and a y-range fitted to the model curves.
  Clamp off-range baselines to the edge with a direction arrow. Curves ignore
  the Chart sampling budget. Retain exact point and reference values accessible
  through hover and keyboard focus. Keep shared legend chips, pretrained solid
  blue/purple curves, and CoF orange dashed curves.
- Preserve the order Unprocessed, SGMSE+, StoRM, SB-VE, CoF (SB-VE), OT-CFM,
  CoF (OT-CFM). Chart legend adds Clean reference second. Original reference
  budgets are SGMSE+ 100 and StoRM 100+1.
- See [CoF](../../pages/CoF.md) and [results tests](../../../tests/e2e/cof.spec.ts).
