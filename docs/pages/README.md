# Pages

[`src/pages/`](../../src/pages) holds the routes. Each route file is a thin
entry that renders a view owned by a feature, and the tree also serves a few
endpoints. `404.astro` is the one self-contained route. The guides below
describe each route's layout and content. The views are documented in
[Features](../features/README.md) and the document in
[BaseLayout](../layouts/BaseLayout.md).

| Route | Guide | Route file | View |
| --- | --- | --- | --- |
| `/`, `/about` | [About Me](./AboutMe.md) | [index](../../src/pages/index.astro), [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/news` | [News](./News.md) | [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/publications` | [Publications](./Publications.md) | [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/experience` | [Experience](./Experience.md) | [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/awards` | [Awards](./Awards.md) | [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/contact` | [Contact](./Contact.md) | [[section]](../../src/pages/[section].astro) | [HomeShell](../features/home/HomeShell.md) |
| `/RSB/` | [RSB Demo](./RSB.md) | [index](../../src/pages/RSB/index.astro) | [RSB](../../src/features/demo/RSB.astro) |
| `/CoF/` | [CoF Demo](./CoF.md) | [index](../../src/pages/CoF/index.astro) | [CoF](../../src/features/demo/CoF.astro) |
| `/slide/` | [Slides](./Slides.md) | [index](../../src/pages/slide/index.astro) | [SlideLibrary](../../src/features/slides/SlideLibrary.astro) |
| Any unknown address | [Not found](./NotFound.md) | [404](../../src/pages/404.astro) | Self-contained |

The first five routes share the navigation and reading frame described in
the [homepage](./Homepage.md) guide. The Demos reuse
[PaperLayout](../features/demo/PaperLayout.md). The
[CoF CSV endpoint](../../src/pages/CoF/results.csv.js) exports evaluation
data independently of the CoF page. The `robots.txt`, `sitemap.xml` and
`llms.txt` endpoints belong to
[Discovery files](../features/discovery/discovery-files.md); a new page route
also joins the sitemap there.
