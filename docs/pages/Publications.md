# Publications

`/publications` uses [PapersCard](../features/home/HomeCards.md).
[`publications.js`](../../src/data/publications.ts) owns titles, author data,
venue, abstract, resource URLs, and citations.

- Show the year and venue tag above title, authors, bibliographic details,
  and TLDR. Use the inline Expand and Collapse text controls to reveal and hide
  the full abstract. Preserve raw copy and keep long titles readable.
- Keep View Demo as a filled blue primary action with a visible label at
  every width. Use borderless secondary actions in muted ink, with blue on
  hover and focus. On phones show secondary actions as icons only, keep
  accessible names and 44px touch targets, and allow the row to wrap. Use accurate destinations including
  IEEE, arXiv, code, and models when the paper provides them.
- Show the [citation dialog](../features/home/CitationDialog.md) on request.
  Copy plain text for the chosen format with accessible success or failure.
  The static page exposes the abstract and BibTeX with native disclosures.
- History can restore expanded abstracts independently for each paper.
