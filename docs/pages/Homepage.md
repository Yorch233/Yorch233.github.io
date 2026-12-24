# Homepage views

[HomeShell](../features/home/HomeShell.md) provides the layout. [HomePage](../features/home/HomePage.md)
selects the active reading view, manages history, and hosts Yo.
[HomeFallback](../features/home/HomeFallback.md) keeps static content accessible.

- About Me, News, Publications, Experience and Awards appear in that order.
  The utility capsule contains Contact and the appearance control.
  They use direct paths. The old section hashes are unsupported.
- Use one site identity, one theme switch, and one navigation selection across
  all five destinations. The site identity and Home return to the introduction.
- News, Publications, Experience, Awards and Contact use the shared rounded reading
  frame with an inset divider, page title, Home action, and natural height.
  At phone widths, keep the title and Home on one row. Use 36px desktop,
  18px phone horizontal insets.
- The shared column is 960px, widening at ultra-wide sizes according to
  [homepage layout tokens](../../src/features/home/styles/shell.css). Preserve document
  scrolling, visible focus, and clearance for the bottom navigation.
- Yo stays subordinate to the research and appears on the homepage only.
  Content remains usable without interaction with Yo. The default welcome
  screen shows the introduction without summary panels or CV entry points.
- Use real links and shareable route metadata. Direct entries and modified
  clicks work with a full page load. Navigation link, selected state, page,
  reading position, and focus agree when using Back or Forward.

Use [the home navigation and layout checks](../../tests/e2e/home.spec.ts) and
[homepage overview checks](../../tests/e2e/home-overview.spec.ts).
