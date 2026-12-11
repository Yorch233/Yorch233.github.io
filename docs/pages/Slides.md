# Slides

`/slide/` presents a responsive, column-based collection of slide decks on
the same ice-white background as the [not-found page](./NotFound.md). Each
card links to its own Slidev presentation; the first is a four-page Hello
example with a click-to-reveal sequence. While the page is under construction,
an overlay announces that status and the content beneath it is inert.

The Markdown source lives in `slides/hello.md`. `npm run slides:build` builds
the deck under `public/slide/hello/` for local development and the Astro build.
The generated output is ignored by Git. Use a distinct base path for each deck
and update the collection in `SlideLibrary.astro` when adding presentations.
