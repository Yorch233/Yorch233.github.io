# Contact

The top-right utility capsule exposes a Contact mail trigger (`.contact-trigger`)
beside the theme switch. With JavaScript enabled, clicking it opens
[`ContactDialog`](../../src/features/home/components/ContactDialog.jsx) — a
3D-flying modal built on the same `<dialog>` physics as
[CitationDialog](../features/home/CitationDialog.md) — rendering
[ContactCard](../features/home/HomeCards.md) without leaving the current page.
`/contact` remains prerendered as a standalone reading-card permalink and
no-JavaScript fallback. [`profile.ts`](../../src/data/profile.ts) owns the
identity, address, and profile destinations.

- Center two compact groups in the standalone `/contact` deep-blue card, and
  arrange the modal [`ContactDialog`](../../src/features/home/components/ContactDialog.jsx)
  as a horizontal business card (portrait on the left, name, role, and email
  address aligned beside it, full-width divider below, horizontally centered
  `Email Qing` action at the bottom, and a solid black circular close button
  with a white `×` at the top right) while keeping the deep-blue starry
  background unchanged. Use a real `mailto:` link for the action.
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
