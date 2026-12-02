# UiIcon

Sources: [Astro adapter](../../../src/components/ui/UiIcon.astro),
[Preact adapter](../../../src/components/ui/UiIcon.jsx), and
[artwork](../../../src/lib/ui-icon-artwork.js).

- Keep the 24px native SVG grid and consistent optical padding. Use rounded
  geometry and an outline stroke around 1.7px where suitable. Preserve standard
  brand silhouettes and reserve secondary color for meaningful detail planes.
- Illustrate the quiet state with an outline, and the selected state with a
  two-tone fill. Shared tokens control active and secondary colors. Let
  `aria-current`, `aria-pressed`, and `aria-expanded` drive selection.
  Hover and focus can preview the active color. Primary action icons inherit
  label color for contrast. Keep text and accessible state on the control.
- Use the same shared catalog in both adapters. Maintain paired files and the
  manifest under `public/icons/` via [icon maintenance](../../ui-icons.md).
  Decorative illustration references do not replace the runtime icon family.
