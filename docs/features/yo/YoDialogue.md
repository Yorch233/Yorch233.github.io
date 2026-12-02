# YoDialogue

Source: [`src/features/yo/components/YoDialogue.jsx`](../../../src/features/yo/components/YoDialogue.jsx).

- Use short, conversational English. Keep publication meaning without
  reciting a formal summary. Hover narration stays brief and direct feedback
  has priority.
- Animate the visible copy in with a short fade and type one grapheme at a time.
  Cap typing at about 24ms per grapheme and about 2.4s for long messages.
  Reserve the full text's height so the controls stay in place.
- Keep the complete accessible text available immediately. Exclude visual
  typing from live announcements. Cancel timers on replacement, hiding, or
  unmount. Use the full message immediately with reduced motion.
