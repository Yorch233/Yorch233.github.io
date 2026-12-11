# SiteFooter

Source: [`src/components/navigation/SiteFooter.astro`](../../../src/components/navigation/SiteFooter.astro).

Use centered `© {current year} Qing Yao` text. Keep it black on the paper Demos
and readable against the homepage sky in either theme. Keep the footer in
document order and reachable above any docked controls. Homepage welcome and
contact actions live in their own controls. Holding the copyright for five
seconds opens a small panel above it with the GitHub repository, version and
last commit date in AOE (UTC−12). Keyboard activation opens it without a
timed hold. Escape or a click outside closes the panel; cancelling a hold
does not open it. A source archive without Git history reports the date as
unavailable. The copyright text shakes gently while held, except under reduced
motion, and stops when the hold ends or the panel opens.
