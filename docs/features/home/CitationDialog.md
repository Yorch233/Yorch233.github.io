# CitationDialog

Source: [`src/features/home/components/CitationDialog.jsx`](../../../src/features/home/components/CitationDialog.jsx).

- Load the dialog and UI SDK Tabs on activation only. If the chunk fails,
  keep the paper's BibTeX available inline for manual copying.
- Use a native modal titled Cite this paper, with focus contained and restored
  to the trigger. Animate from the trigger into the center with a Y-axis turn.
  Close and Escape reverse the flight. Keep a solid reading surface and enough
  space for wrapped citations and 44px controls on phones.
- Use one keyboard-operable sliding tab selection for BibTeX, Chicago, APA, and
  GB/T 7714. Preserve publication metadata and use the access date for online
  GB/T entries. Offer format-specific plain-text copy.
- Confirm success with the shared green tint and copy-to-check feedback, then
  revert after about 1.4s. Report status separately. Leave text selectable and
  provide manual-copy guidance on failure. Ignore stale copy responses after
  changing format or closing.
- Mouse movement near a corner can tip the surface subtly. Keep central reading,
  touch, and reduced motion steady. The [contact card](../../pages/Contact.md)
  shares the flight and leans over its whole surface.
- Focus starts on the close button. Its ring shows when the keyboard opened the
  dialog and stays hidden after a click or tap.
