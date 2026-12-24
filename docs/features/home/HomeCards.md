# HomeCards

Source: [`src/features/home/components/HomeCards.jsx`](../../../src/features/home/components/HomeCards.jsx).

| Export | View guide | Responsibilities |
| --- | --- | --- |
| NewsCard | [News](../../pages/News.md) | Resolve data for Timeline and disclose older entries |
| PapersCard | [Publications](../../pages/Publications.md) | Render abstracts, resources, and per-paper citation actions |
| ExperienceCard | [Experience](../../pages/Experience.md) | Render numbered funded research projects and university teaching roles |
| AwardsCard | [Awards](../../pages/Awards.md) | Group scholarships, competitions, and honors with shared title markup |
| ContactEmailCard | [Contact](../../pages/Contact.md) | Render the deep-blue contact card shared by [`ContactDialog`](./CitationDialog.md) and `/contact` |
| ContactCard | [Contact](../../pages/Contact.md) | Display `ContactEmailCard` alongside research profile links on `/contact` |

- Homepage history controls the News and abstract expansion flags. Use the
  shared [disclosure motion](../../components/ui/Collapse.md). Keep the abstract toggle focused
  when its control is replaced by Expand or Collapse.
- Keep award artwork reusable by the static fallback. Position a competition’s
  Chinese-name tooltip above the pointer (clamped to the text area and viewport)
  or above the focused event title. Use CSS properties for pointer position.
- Batch the contact card's pointer values in a frame and cancel it on pointer
  leave or unmount. The values are registered as non-inheriting properties, and
  only the layers that use them ask for them, so a move never restyles the motes.
- ContactCard mounts its light motes after hydration from the seeded table in
  [`contact-specks.js`](../../../src/features/home/contact-specks.js) to stay
  within the HTML budget. Keep ambient motion in compositor properties and
  release the particle nodes on unmount.
