# NewsDetails

Source: [`src/features/home/components/NewsDetails.jsx`](../../../src/features/home/components/NewsDetails.jsx).

- Share NewsEntry between [HomeCards](./HomeCards.md) and [HomeFallback](./HomeFallback.md).
  Resolve awards and paper links from the source records. Use the publication
  title for the IEEE link and an accessible destination name for each More link.
- NewsKind exposes the event type as an accessible icon. AwardCompetition uses
  the supplied Chinese title as a focusable tooltip. It can omit the category
  when the caller places the category in its own paragraph.
- View-specific copy and date precision are in [News](../../pages/News.md).
