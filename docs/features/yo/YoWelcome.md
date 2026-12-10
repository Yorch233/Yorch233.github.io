# YoWelcome

Source: [`src/features/yo/components/YoWelcome.jsx`](../../../src/features/yo/components/YoWelcome.jsx).

- After the page loader finishes, greet a first-time visitor with a compact,
  translucent glass notice at the center of the viewport. The manual popover
  keeps it in the browser's top layer, above navigation and open dialogs.
  Show the message and decorative Fluffy artwork on desktop, including direct
  reading links. Compact screens skip it without marking it as seen.
- On entry, a soft reflection expands over the glass as the greeting appears.
  At the end of its four-second display, the text fades while the reflection
  lifts and dissolves. Fade the backdrop lens in place.
  With reduced motion, the notice appears and disappears without animation.
  Reduced transparency and forced colors use an opaque surface without the
  reflective layers.
  The polite status leaves keyboard focus and pointer interaction in place.
  A background tab waits until it is visible before showing the notice.
- Store that the greeting was shown with `yo-welcome.v1`. Verify the timing,
  navigation and responsive layout in [the welcome spec](../../../tests/e2e/welcome.spec.ts).
- After the notice disappears, Yo enters from the right edge. Returning
  visitors see him without waiting for the notice.
