# Features

Each feature owns the components, scripts, styles, data, and logic that only
it needs. The folders follow [`src/features/`](../../src/features/). Page
guides live in [Pages](../pages/README.md); the dependency rules are in
[Architecture](../architecture.md).

## home

The homepage: its shell, the reading island, and the cards. `HomeShell.astro`
is rendered by the root and section routes. `home-history.js` keeps reading
state in history entries, `home-icons.js` holds the few icons of the first screen,
and `citations.js` formats publication citations.

| Note | Responsibility |
| --- | --- |
| [HomeShell](home/HomeShell.md) | Header, navigation, theme, and sky |
| [HomePage](home/HomePage.md) | View selection, history, and companion integration |
| [HomeFallback](home/HomeFallback.md) | Static reading content |
| [AboutMe](home/AboutMe.md) | Identity, links, and biography |
| [HomeCards](home/HomeCards.md) | News, Publications, Awards, and Contact cards |
| [Timeline](home/Timeline.md) | Ordered timeline layout and dates |
| [NewsDetails](home/NewsDetails.md) | News entries and competition tooltips |
| [ScholarshipMark](home/ScholarshipMark.md) | Decorative scholarship seal |
| [DemoLink](home/DemoLink.md) | Primary Demo link and feedback |
| [CitationDialog](home/CitationDialog.md) | Publication citation formats and copy |

## yo

The mascot companion on the homepage. `yo-state.js` is the pure state model,
`yo-pose.js` derives poses from it, and `yo-machine.js` exposes the
`useYoMachine` hook. `yo-logo.js` renders the site logo for the build scripts.

| Note | Responsibility |
| --- | --- |
| [YoCloud](yo/YoCloud.md) | Live mascot surface and motion |
| [YoProps](yo/YoProps.md) | Mutually exclusive action props |
| [yo-machine](yo/yo-machine.md) | Discrete state and lifecycle |
| [YoActions](yo/YoActions.md) | Action menu and focus |
| [YoDialogue](yo/YoDialogue.md) | Accessible dialogue and typing |
| [YoWelcome](yo/YoWelcome.md) | First-visit modal |

## demo

The CoF and RSB pages. `CoF.astro` and `RSB.astro` are the page bodies; the
other components form the paper kit both pages share. `cof-results.js` reads
the evaluation data in `data/`, and `publication-links.js` resolves full-text
destinations.

| Note | Responsibility |
| --- | --- |
| [PaperLayout](demo/PaperLayout.md) | Shared RSB and CoF page composition |
| [PaperHero](demo/PaperHero.md) | Paper identity and Quick links entry |
| [PaperSection](demo/PaperSection.md) | Section containers and heading links |
| [SectionHead](demo/SectionHead.md) | Semantic section titles |
| [PaperCitation](demo/PaperCitation.md) | Selectable BibTeX and copy feedback |
| [DemoLinks](demo/DemoLinks.md) | Inline and floating resource destinations |
| [FloatingDemoHeader](demo/FloatingDemoHeader.md) | Observed title and resource capsules |
| [DemoSectionNav](demo/DemoSectionNav.md) | Section ruler and compact navigation |
| [DemoReturn](demo/DemoReturn.md) | Scroll to top and return home |
| [CoFResults](demo/CoFResults.md) | CoF benchmark charts and curves |

## audio

The audio player and its visualizations, used by both paper demos. `spectrum.js`
holds the spectrum math shared with `workers/spectrum.worker.js`.

| Note | Responsibility |
| --- | --- |
| [AudioDemoIsland](audio/AudioDemoIsland.md) | Sample selection and desktop audio interactions |
| [AudioDemoShared](audio/AudioDemoShared.md) | Shared media loading, controls, and spectrograms |
| [MobileAudioDemo](audio/MobileAudioDemo.md) | Phone sample list and floating player |
| [SpectrumView](audio/SpectrumView.md) | On-demand short-time spectrum |
| [SpectrumInfo](audio/SpectrumInfo.md) | Spectrum metadata tooltip |

## discovery

The files that crawlers and AI agents look for at the site root.

| Note | Responsibility |
| --- | --- |
| [Discovery files](discovery/discovery-files.md) | `robots.txt`, `sitemap.xml`, `llms.txt`, and guidance for agents |
