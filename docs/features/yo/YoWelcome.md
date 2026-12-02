# YoWelcome

Source: [`src/features/yo/components/YoWelcome.jsx`](../../../src/features/yo/components/YoWelcome.jsx).

- On a fresh desktop visit to `/` or `/about`, offer a brief native modal
  after `page:ready`. Direct reading pages and compact screens bypass it.
  Bypassing the dialog does not mark the desktop greeting as seen.
- Use the same [Fluffy artwork](./YoCloud.md). Hide the companion instance
  until the modal has closed. Keep the greeting conversational and the
  petting response bounded and shown only after interaction.
- Animate in from above at 72% scale and reverse for Explore, Close, Escape
  and backdrop dismissal, including while the entrance is still running.
  Keep focus containment and scroll lock until the dialog leaves and restore
  focus when it closes. Use a scrollable interior on short screens.
- Store dismissal with `yo-welcome.v1`. Reduced motion is immediate and
  hidden tabs finish pending motion. Verify with [the welcome spec](../../../tests/e2e/welcome.spec.ts).
