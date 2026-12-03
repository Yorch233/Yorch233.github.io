# HomeCards

Source: [`src/features/home/components/HomeCards.jsx`](../../../src/features/home/components/HomeCards.jsx).

| Export | View guide | Responsibilities |
| --- | --- | --- |
| NewsCard | [News](../../pages/News.md) | Resolve data for Timeline and disclose older entries |
| PapersCard | [Publications](../../pages/Publications.md) | Render abstracts, resources, and per-paper citation actions |
| AwardsCard | [Awards](../../pages/Awards.md) | Group scholarships and competitions with shared title markup |
| ContactCard | [Contact](../../pages/Contact.md) | Display the email action and profile links |

- Homepage history controls the News and abstract expansion flags. Use the
  shared [disclosure motion](../../components/ui/Collapse.md). Keep the abstract toggle focused
  when its control is replaced by Expand or Collapse.
- Keep award artwork reusable by the static fallback. Position a competition’s
  Chinese-name tooltip above the pointer (clamped to the text area and viewport)
  or above the focused event title. Use CSS properties for pointer position.
- The contact background is the only pointer-reactive part of the main card. Batch
  updates in a frame and cancel them when leaving or unmounting.
- ContactCard adds its light motes after hydration from the seeded table in
  [`contact-specks.js`](../../../src/features/home/contact-specks.js), then fades
  the group in. Prerendered, they would push `/contact` past its HTML budget.
  Each mote is one composited animation, so keep its keyframes to `translate`,
  `transform` and `opacity`.
