# Awards

`/awards` uses [AwardsCard](../features/home/HomeCards.md) and its
[static fallback](../features/home/HomeFallback.md). Award records and group
labels live in [`profile.js`](../../src/data/profile.ts).

- Label the page Awards. Group Scholarships above Competitions. Give each
  group, certificate section, and competition entry enough vertical space to scan.
- Use a single two-tier scholarship card. The upper band highlights the
  national doctoral scholarship with its year, title, blue certificate
  texture, and [seal](../features/home/ScholarshipMark.md). The lower tier lists
  each university award with its years and Jiangsu University. On desktop
  the grade takes the first title line and Graduate Scholarship the second.
  On phones the items stack and can wrap. Omit an “academic year” suffix.
- Place the competition year and title at the left, with track and role/topic
  tags below, and the gold National First Prize with laurels at the right.
  At 961px and above the year aligns with the first line of the event title.
  Compact layouts bring the prize below and put the year above the title.
- Keep the scholarship artwork and gold prize static. Keep the project topic
  visible without a disclosure. Chinese competition names use the shared
  [tooltip markup](../features/home/NewsDetails.md).
