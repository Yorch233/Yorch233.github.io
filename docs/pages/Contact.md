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

- Center the portrait above Qing’s name, role, and email in the blue
  contact card. The portrait repeats the card's squircle curve, which keeps the
  waving hand in frame. Place the quiet Mr. Yo link under the Email Qing pill.
  Underline it on hover and keyboard focus. Keep the close control inside the
  upper right corner of the modal, as a faint glass circle.
- Reserve the portrait space and show a neutral silhouette while the image is
  loading or unavailable; remove it once the portrait loads.
- Let one soft-edged, dark ripple sway across the blue gradient from upper
  left to lower right and fade completely before restarting. A diffuse
  ice-blue glow from the lower left rises and falls slowly. Mix sharp points
  and soft-edged motes of different sizes to suggest dust in the light.
- Frame the card with a fine cool-blue rim. Give the Email Qing pill a pale
  solid fill and a soft shadow, without a border. On hover, lighten the fill.
  Show a separate keyboard focus outline.
- The card answers the mouse. In the modal it leans up to 6° toward the pointer.
  The water drifts along, the portrait, text and actions shift the other way, a
  soft light follows the pointer and the highlight turns along the rim. When the
  modal opens, the portrait, text and actions rise one after another.
- Compact and touch layouts show slower water and fewer motes. Without a pointer
  the light wanders and the portrait floats by a few pixels; text stays still.
  Reduced motion turns all of this off and uses the static background.
- Clip the water alone (`.contact-water`). Browsers draw text at half detail
  inside a leaning surface that is clipped or uses `preserve-3d`.
- On short landscape screens, tighten the stack so the email action is
  above the fixed bottom navigation. Check a cold visit and keyboard focus as
  well as in-page navigation.
- Use equal-height, shadowless glass profile links with platform icons and
  diagonal arrows, because they open a new tab. GitHub and Hugging Face show
  their handles. ORCID shows its platform name. Keep essential controls at least
  44px high and allow address wrapping. Keep the visible contact details focused
  on the email and profiles.
- Show `Email Mr. Yo` as a secondary action in the Contact card,
  modal, and static fallback. Read the name and address from `src/data/mascot.ts`.
