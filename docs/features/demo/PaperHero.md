# PaperHero

Source: [`src/features/demo/components/PaperHero.astro`](../../../src/features/demo/components/PaperHero.astro).

Show the paper title, venue, authors, affiliations and supplied contact links
where applicable. Use Paper Demo as the kicker on both demos. Resolve names and
affiliations from [`paper-authors.js`](../../../src/features/demo/data/paper-authors.ts)
and [`publications.js`](../../../src/data/publications.ts).
Keep resources grouped under Quick links using [DemoLinks](./DemoLinks.md).
Below them, one quiet line links the raw `docs/installation.md` of the paper's
repository, resolved by `repositoryFile` in the publication data. It stays
visible and in the main content, where
[fetching agents](../discovery/discovery-files.md) read it.
Keep the title and resource source IDs stable for the floating observers.
