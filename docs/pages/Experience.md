# Experience

`/experience` uses [ExperienceCard](../features/home/HomeCards.md) and its
[static fallback](../features/home/HomeFallback.md).
[`profile.ts`](../../src/data/profile.ts) owns funded research projects and
teaching records (education milestones live in the [News](./News.md) timeline).

- Group the page into Research Projects and Teaching using the same
  section-heading hairline cadence as Publications and Awards.
- List funded research projects (`01`–`03`) as parallel open editorial rows with
  left numeral rail, role pill, funding program, and title; distinguish
  `Principal Investigator` with an accent-tinted pill and the shared `sparkle`
  UI icon.
- List university course teaching assistantships as open editorial rows with
  year rail, prominent `Course | Teaching Assistant` badge plus institution on
  the lead line, and the course title directly beneath.
- Numerals and years share one rail width, so both groups start on the same
  text edge at every screen size.
