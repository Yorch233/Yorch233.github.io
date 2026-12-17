# YoActions

Source: [`src/features/yo/components/YoActions.jsx`](../../../src/features/yo/components/YoActions.jsx).

Open the action menu from the icon trigger, right-click on Yo, or the focused
Context Menu key or Shift+F10. The trigger sits left of Bye in the control
row. Move focus to the menu and return it to Yo when appropriate. Dismiss on
Escape, outside interaction, or when the page becomes hidden. Choosing an
action briefly locks the others and exposes that state accessibly. Keep
choices mapped to the controller's supported actions. Bye returns Yo to
peeking while continuing to offer the mascot button.

The light cloud menu sits beside Mr. Yo. Its three-column grid starts with
the `Email Mr. Yo` mail action and uses the matching stickers from
`public/images/yo/actions.webp` for each of the eleven actions.
