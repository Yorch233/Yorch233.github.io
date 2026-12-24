# Reading controls

Use native links for destinations and buttons for actions. The
[reading stylesheet](../../../src/features/home/styles/reading.css) shares
control styles across Home, News and publication resources. Keep View Demo
as the primary action and give icon-only actions an accessible name.

[Tabs](../../../src/components/ui/Tabs.jsx) wraps UI SDK Web Components.
Pass a unique ID, a list label, an initial item ID and an ordered list of
items with IDs and labels. The child function supplies panel contents.
The SDK manages the relationships between buttons and panels, keyboard
navigation, selection and indicator geometry. The caller uses the change
callback to select the matching clipboard text and clear stale feedback.

Keep the UI SDK runtime behind a dynamic import. CitationDialog imports it
with the dialog.
The mobile player upgrades the tab markup when Visualization first opens.
Render expensive audio children in the selected panel only. If the module fails, retain a
native mode selector. Exercise both paths in [mobile audio](../../../tests/e2e/mobile-audio.spec.ts).

Verify copy, focus and keyboard navigation in [welcome.spec.ts](../../../tests/e2e/welcome.spec.ts)
and failure recovery in [recovery.spec.ts](../../../tests/e2e/recovery.spec.ts).
