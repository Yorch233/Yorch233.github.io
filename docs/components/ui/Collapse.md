# Collapse

Source: [`src/components/ui/Collapse.jsx`](../../../src/components/ui/Collapse.jsx)
and [`collapse-motion.js`](../../../src/lib/collapse-motion.js).

Animate disclosures from their measured height to their new height, clip
during the transition, and settle to natural height. Use the shared 280ms
`cubic-bezier(.2, .7, .25, 1)` motion and snap under reduced motion. Closed
content is inert and `aria-hidden`. Callers maintain `aria-expanded`,
`aria-controls`, and focus. Publications, News and the audio disclosures use
the same motion constants. Menus, dialogs and section navigation own
their own transitions.
