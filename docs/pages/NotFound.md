# Not found

Any unknown address serves the page in
[`src/pages/404.astro`](../../src/pages/404.astro); the host returns it with a
404 status. It is the one route with its own markup, because no feature owns
the not-found page and Astro expects the file at that path.

- Float the page directly in the site's drifting sky, reusing the homepage sky
  and cloud assets in both light and dark modes, following `home-theme.v1` or
  `prefers-color-scheme`, and syncing cloud phase to wall-clock time.
- Layer the sky as one scene: the distant panorama, one cloud bank that eases
  in at the top and carries on to the bottom edge, a static light, and a soft
  haze (`--nf-haze`) behind the text. Fade every layer to nothing before its
  box ends, and never blend a second copy of the clouds on top: both leave
  visible edges and ghosts. Keep the text at 4.5:1 or better at any drift
  phase.
- Keep the composition minimal and editorial: a monumental mist-faded `404`
  numeral, a hairline divider, `Page not found`, one sentence, and a single
  frosted-glass `Home` pill back to `/` (no extra destination list). Preserve
  the 44px touch target, visible focus ring, reduced-motion pause, and
  open-sky footer contrast.
- The page is served at countless addresses, so it passes `canonicalPath={null}`
  to [BaseLayout](../layouts/BaseLayout.md) and emits no canonical link or
  `og:url`.
- Check [the not-found spec](../../tests/e2e/not-found.spec.ts): 404 status,
  single Home link, Back, overflow, touch target and focus at desktop, phone,
  short landscape and 200% zoom.
