# DemoLinks

Source: [`src/features/demo/components/DemoLinks.astro`](../../../src/features/demo/components/DemoLinks.astro).

- Render one resource data set in the regular Quick links row and floating
  capsules. Resolve full-text link types through
  [`publication-links.js`](../../../src/features/demo/publication-links.js).
- On wide screens, Quick links and their translucent white capsules stay
  together and can wrap with unobstructed shadows. On phones, put the heading
  above a wrapping row, leave full-text links labeled, and preserve 44px
  access and descriptive names for icon-only code and model links.
- The floating row contains full-text destinations only. Use Publication
  when present and the direct arXiv PDF. Repository and model links remain
  in Quick links. Preserve accurate labels and real destinations.
