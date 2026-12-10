# Contact

`/contact` uses [ContactCard](../features/home/HomeCards.md) with the
[homepage reading frame](./Homepage.md). [`profile.js`](../../src/data/profile.ts)
owns the identity, address, and profile destinations.

- Center two compact groups in the deep-blue card. Put the portrait, name, and
  university together, then use a subtle divider to separate them from the selectable
  email address and the Email Qing action. Keep the address in secondary type
  and use a real `mailto:` link for the action.
- Reserve the portrait space and show a neutral silhouette while the image is
  loading or unavailable; remove it once the portrait loads.
- Let one soft-edged, dark ripple sway across the blue gradient from upper
  left to lower right and fade completely before restarting. A diffuse
  ice-blue glow from the lower left rises and falls slowly. Mix sharp points
  and soft-edged motes of different sizes to suggest dust in the light.
- Frame the card with a fine cool-blue rim. Give the Email Qing pill a
  translucent cool-blue fill and a single fine border. On hover, lift the
  fill and tint the upper-right corner lightly with indigo over 180 ms.
  Show a separate keyboard focus outline. Reduced motion applies the color
  directly.
- Compact and touch layouts show slower water and fewer motes. Reduced motion
  uses the static background.
- On short landscape screens, tighten the stack so the email action is
  above the fixed bottom navigation. Check a cold visit and keyboard focus as
  well as in-page navigation.
- Use equal-height, shadowless glass profile links with platform icons and right
  arrows. GitHub and Hugging Face show their handles. ORCID shows its platform
  name. Keep essential controls at least 44px high and allow address wrapping.
  Keep the visible contact details focused on the email and profiles.
