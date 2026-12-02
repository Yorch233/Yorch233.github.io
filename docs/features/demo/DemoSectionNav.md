# DemoSectionNav

Source: [`src/features/demo/components/DemoSectionNav.astro`](../../../src/features/demo/components/DemoSectionNav.astro).

- Use one left-side ruler tick per actual section. Hover and focus reveal the
  name, and the current tick stays visible. On narrow or short screens use a
  bottom-left section button with a dismissible list. Preserve touch targets,
  keyboard focus, Escape, and outside-click handling.
- Native hash links remain supported within the paper. Offset for floating
  surfaces. Re-align jumps after lazy hydration or a chart reflow shifts a
  target. End correction on a new scroll gesture, other navigation, or the
  bounded deadline.
- Update active state with the actual reading position and preserve Back and
  Forward. Data comes from [`demo-guide.js`](../../../src/features/demo/data/demo-guide.ts).
