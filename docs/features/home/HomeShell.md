# HomeShell

Source: [`src/features/home/HomeShell.astro`](../../../src/features/home/HomeShell.astro).

- Own the homepage header, appearance control, decorative sky, footer, main
  landmark and static island entry. Use the five destinations and route
  order in the [homepage view guide](../../pages/Homepage.md). The skip link
  targets `#main-content`.
- From first paint, the active route has `aria-current`. Above 960px keep the
  brand and all five links in one sticky glass capsule, with the theme control
  in a separate capsule. All five links share one width, set by the longest
  label, and narrow together when the header runs short of room. From 1440px
  align header and footer with the reading column. The identity remains at the left through section switches.
- At 960px and below, keep the brand and appearance control at the top and all
  five links in the fixed frosted bottom bar. Keep equal, 50px-tall cells, 20px
  icons, and complete 10px or 11px labels. Reserve document and safe-area
  clearance. The tinted backdrop fade must pass through pointer events.
- Keep the header, bottom bar and content still when sections switch. A classic
  scrollbar appears only on pages that scroll, so the shell reserves its
  measured width on shorter pages while the sky still fills the window.
- Center the rounded selection in its cell, with small insets where possible.
  On desktop it overhangs the shell by 6px vertically on each side. Hover adds
  a soft tint, selected and hover ink use the theme's blue, and focus has an
  outline. Compact navigation slides without stretch or overshoot. Its selection
  is a pale tint, and the icon's second tone sits between that tint and the ink,
  so outer shapes and inner details both stay visible in either theme. The
  navigation uses the shared [icons](../../components/ui/UiIcon.md), which fill
  when their link is current.
- Default to a daytime sky in light mode and the night panorama in dark mode.
  About Me adds the drifting upper cloud texture with a dissolved seam. Let the
  extra layer drift behind the loader, fade away in reading views, and ease
  back in when returning home. The cloud texture drifts one repeat width in
  15 seconds. Keep the lower cloud bank still. A reading topic holds both
  tracks still, because the frosted cards blur whatever moves behind them;
  they drift again when About Me returns. Pause tracks when hidden, and use a
  still sky under reduced motion.
- Header geometry and identity handoff live in [`home-nav-glass.js`](../../../src/features/home/scripts/home-nav-glass.js).
  Theme and sky tests are in [`home-sky.spec.ts`](../../../tests/e2e/home-sky.spec.ts).
