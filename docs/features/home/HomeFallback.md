# HomeFallback

Source: [`src/features/home/components/HomeFallback.astro`](../../../src/features/home/components/HomeFallback.astro).

- Render the active fallback for News, Publications, or Awards when the homepage
  island has not hydrated. About Me and Contact have meaningful server-rendered
  content from the island. The layout suppresses duplicate content and switches
  to the enhanced view once the island is ready.
- Reuse [NewsDetails](./NewsDetails.md) and award title markup from
  [HomeCards](./HomeCards.md). Maintain the same grouping, year and issuer
  metadata, and real route links. News shows its full list.
- Publications includes native Abstract and BibTeX disclosures and direct
  resource links.
- Verify plain navigation with JavaScript disabled and after a failed island
  request in [the fallback spec](../../../tests/e2e/home-fallback.spec.ts).
