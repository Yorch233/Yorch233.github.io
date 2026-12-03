# Contact

`/contact` uses [ContactCard](../features/home/HomeCards.md) with the
[homepage reading frame](./Homepage.md). [`profile.js`](../../src/data/profile.ts)
owns the identity, address, and profile destinations.

- Inside the deep-blue card, group the fixed portrait with the name, academic
  role, and university. Keep the readable email and Email Qing action together
  above the research profiles. Use a real `mailto:` link.
- Send soft blue ripples continuously from the upper left to the lower right.
  Above them, 256 small light points drift like motes in air along the same
  current: each fades in, sways as it travels, and fades out, and the field
  reaches every edge of the card. They are crisp dots without a halo. Small
  screens show fewer of them so the spacing holds.
  Keep the portrait still and show a static background under reduced motion. Use the email action's existing
  amber interaction feedback without a cursor-following shine on the card.
- On short landscape screens, use the two-column card so the email action is
  above the fixed bottom navigation. Check a cold visit and keyboard focus as
  well as in-page navigation.
- Use equal-height, shadowless glass profile links with platform icons and right
  arrows. GitHub and Hugging Face show their handles. ORCID shows its platform
  name. Keep essential controls at least 44px high and allow address wrapping.
  Keep the visible contact details focused on the email and profiles.
