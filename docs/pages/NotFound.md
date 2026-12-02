# Not found

Any unknown address serves the page in
[`src/pages/404.astro`](../../src/pages/404.astro); the host returns it with a
404 status. It is the one route with its own markup, because no feature owns
the not-found page and Astro expects the file at that path.

- State the problem and the way out: a `404` kicker, the title, one sentence,
  the primary link back to the homepage, and then every destination on the
  site. The five homepage sections come from `homeNavigation` and the two
  paper demos from each publication's `demo` URL, so the list cannot drift
  from the real routes.
- Use the ice-white and blue palette, light only, like the paper demos. One
  centered column, no card, and outlined capsules for the destinations. Keep
  the 44px touch targets, the visible focus ring, and the page-title size from
  the design guide.
- The page is served at countless addresses, so it passes `canonicalPath={null}`
  to [BaseLayout](../layouts/BaseLayout.md) and emits no canonical link or
  `og:url`.
- Check [the not-found spec](../../tests/e2e/not-found.spec.ts): 404 status,
  every link, Back, overflow, touch targets and focus at desktop, phone, short
  landscape and 200% zoom.
