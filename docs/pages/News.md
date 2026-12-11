# News

`/news` uses [NewsCard](../features/home/HomeCards.md), [Timeline](../features/home/Timeline.md),
and [NewsDetails](../features/home/NewsDetails.md). The data is in
[`profile.js`](../../src/data/profile.ts). Publication links come from
[`publications.js`](../../src/data/publications.ts).

- Lead with the latest four items and let visitors expand to the full history.
  The filled node marks the latest item. Keep the Timeline heading and omit
  the redundant “Newest first” and “Latest update” labels.
- Preserve supplied date precision and order. Show only the year when the
  month is unknown. Graduate scholarship announcements use December where the
  month is provided. Reuse the award record for the award title and issuer.
  Awards that arrived together share one entry with several `awardId`s:
  scholarships and honors read as one sentence where consecutive awards from
  the same issuer share one issuer phrase and the year sits at the end, so a
  stand-alone honour such as the national scholarship comes first.
- Keep event-type icons and links close to the entry. The RSB acceptance
  links the paper title to IEEE Xplore and ends with More to Publications.
  Award details use More where an entry needs a separate detail link.
  Preprint entries can link arXiv, code, and the actual Demo.
- Keep the list disclosure keyboard accessible and preserve the expanded
  state in homepage history. The static fallback exposes the full timeline.
