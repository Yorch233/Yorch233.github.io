# Discovery files

Source: [`discovery-files.ts`](../../../src/features/discovery/discovery-files.ts),
served by the [`robots.txt`](../../../src/pages/robots.txt.js),
[`sitemap.xml`](../../../src/pages/sitemap.xml.js) and
[`llms.txt`](../../../src/pages/llms.txt.js) endpoints.

- Build all three from `siteConfig`, `homeNavigation`, `publications` and
  `profile`, so a changed address or paper reaches them without a second edit.
- `robots.txt` allows every page to every crawler and names the sitemap.
- `sitemap.xml` lists every page route once. Use the address with a trailing
  slash: GitHub Pages redirects the form without it. Each entry matches the
  page's canonical link. Omit `lastmod`, because the build knows no reliable
  date per page. Leave out the 404 and the generated Slidev decks.
- `llms.txt` follows [the llms.txt format](https://llmstxt.org): one H1, a
  summary quote, then sections of links with a short note each. Every paper
  starts with its demo, followed by the raw `docs/installation.md` from its
  GitHub repository. Point to the contact page instead of printing an email
  address, which would bypass the host's address protection.
- Fetching agents read the page body as text or Markdown and usually drop the
  head, HTML comments, navigation and footer. Put guidance inside `<main>`:
  [AgentNote](../../components/navigation/AgentNote.md) on every page, and the
  installation link in [PaperHero](../demo/PaperHero.md) on the demos. Astro
  also removes comments passed into a component slot, so a comment never
  reaches the build. BaseLayout adds `rel="describedby"` for tools that read
  the head.
- The live site sits behind Cloudflare, whose bot settings can block crawlers
  or replace `robots.txt`. Compare the live files with the build after a
  deployment.

Check [the unit test](../../../tests/unit/discovery-files.test.ts), which fails
when a new page route is missing from the sitemap, and
[the browser spec](../../../tests/e2e/discovery.spec.ts).
