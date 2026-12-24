# Awards

`/awards` uses [AwardsCard](../features/home/HomeCards.md) and its
[static fallback](../features/home/HomeFallback.md). Award records and group
labels live in [`profile.js`](../../src/data/profile.ts).

- Label the page Awards. Group Scholarships above Competitions, followed by
  Honors. Give each group, certificate section, competition entry, and honor
  entry enough vertical space to scan.
- Only the award names are dark and heavy. Group labels, dates, tracks and
  issuers step back in grey and a lighter weight, gold belongs to the national
  prizes, and tags separate the rest: a pill names Qing's role and a soft
  rectangle holds the project topic.
- Use a single two-tier scholarship card. The upper band highlights the
  national doctoral scholarship with its year, a larger title, blue certificate
  texture, and [seal](../features/home/ScholarshipMark.md). The lower tier lists
  each university award in its own column, with its years and Jiangsu University
  above the title. On phones the items stack between hairlines. Omit an
  “academic year” suffix.
- Years share one rail (`--record-rail`), so the national scholarship,
  competitions and honors start their titles on the same edge.
- Place the track and the tags below the competition title, and the gold
  National First Prize with laurels at the right of the title's first line.
  At 720px and below, place the year and role together on the left of the first
  row and the gold prize on the right. Give the event title, track, and topic
  the full width below.
- Summarize repeated university/school honors into one open editorial row below
  Competitions spanning their years (`2023–2026`), title, and `Awarded multiple
  times` with the institution (while keeping per-year honor records in
  `profile.ts` for the News timeline). On desktop keep the years aligned with
  the title and place the issuer line below the title in the same column; at
  720px and below stack them vertically.
- Keep the scholarship artwork and gold prize static. Keep the project topic
  visible without a disclosure. Chinese competition names use the shared
  [tooltip markup](../features/home/NewsDetails.md).
