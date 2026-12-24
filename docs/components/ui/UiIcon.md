# UiIcon

Sources: [Astro adapter](../../../src/components/ui/UiIcon.astro),
[Preact adapter](../../../src/components/ui/UiIcon.jsx) and
[IconGlyph](../../../src/components/ui/IconGlyph.jsx). The drawings and their
rules are in the [icon guide](../../ui-icons.md).

- Pass an `id` from the catalog. `state="auto"` follows the enclosing link or
  button: `aria-current`, `aria-pressed`, `aria-expanded` or a copied state
  switches the outline to the fill. Hover and focus color the outline. Use
  `active` or `inactive` to fix one state.
- `tone="text"` takes the color of the surrounding text, for icons inside a
  sentence, a message or a labeled button. `tone="inverse"` does the same on the
  solid blue primary action and keeps a pale second tone. `tone="muted"` keeps
  playback controls grey in every state.
- Icons are decorative. Keep the visible label or an accessible name, and the
  state, on the control. An unselected icon is quiet, not disabled.
- `IconGlyph` renders a drawing it is given. Use it where the shared browser set
  must not load, such as the first screen and the mascot, with a drawing from
  `home-icons.js` or `yo-icons.js`. Everything else uses `UiIcon`.
- Pair an error message with `alert`. A link that opens a new tab ends with
  `arrow-up-right`; a link that stays in the tab uses a horizontal arrow.
