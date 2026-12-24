# BaseLayout

Source: [`src/layouts/BaseLayout.astro`](../../src/layouts/BaseLayout.astro).

- Own the document head, global styles, canonical URL, Open Graph and X card
  metadata. Resolve artwork URLs against the configured site URL. A page served
  at many addresses, such as the 404, passes `canonicalPath={null}` to omit
  the canonical link and `og:url`. Canonical addresses end with a slash, the
  form GitHub Pages serves without a redirect. Homepage
  defaults to the original profile portrait, and PaperLayout supplies paper-specific
  sharing artwork. Set the saved homepage theme before first paint.
- Use the same circular Qing portrait for the homepage brand, browser favicon,
  and 180px touch icon. Keep the SVG favicon self-contained. The shared assets
  come from `siteConfig.logo` in [`site.ts`](../../src/config/site.ts), distinct from Yo.
- The homepage loader shows the avatar, name and progress line above a
  gradually frosted, drifting sky. In each tab's first homepage load, start
  with the paper Demos' blue spinner on white while the sky textures and
  768px AVIF portrait decode. Fade the overlay into the branded loader, using
  a deadline for stalled assets. Record the transition in session storage so
  later homepage loads in that tab open directly on the branded loader.
  Set the day or night sky color in the head. Embed the small AVIF portrait
  so the branded loader has a fallback before the larger image is ready. Phones use a
  128px portrait, and high-density screens select the 768px AVIF on return visits
  as well, with WebP for browsers that lack AVIF support. On return visits,
  the sharper portrait does not gate readiness. Use a 4px progress line with
  white fill on a translucent blue-gray track in light mode and near-white
  fill in dark mode. The line is
  160px wide on phones and 200px on desktop, with a viewport cap for narrow
  windows. On phones, place the name 12px below the avatar and the line 18px
  below the name.
  The loader holds at least 777 ms, counted after a paint opportunity, and
  otherwise follows the first screen loading: its fonts and images each count
  once, each with a deadline so one stalled file never holds the page. On the
  homepage every settled file advances the bar, which completes at readiness.
  The handoff fade lasts its full length; read CSS time values with their unit,
  because the build writes `520ms` as `.52s`. Reduced motion hands off at
  readiness without the fade.
- Reduced motion uses a static indicator and immediate handoff at readiness.
  The visible foreground fades in as the loader fades out on the same clock.
  Dispatch `page:ready` at completion to open eligible welcome UI. Keep the sky stationary in screen space through the handoff.
- Check [loader timing and media preferences](../../tests/e2e/loader.spec.ts).
