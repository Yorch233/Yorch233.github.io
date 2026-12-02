# HomePage

Source: [`src/features/home/components/HomePage.jsx`](../../../src/features/home/components/HomePage.jsx).

- Initialize the selected view from the static route and share the reading frame.
  Local navigation changes the section immediately. Keep the title, canonical,
  sharing metadata, selected link, scroll, focus, and content synchronized.
- [History snapshots](../../../src/features/home/home-history.js) preserve reading position,
  focus, News expansion, and independent abstracts. Preserve native modified
  clicks and accessible skip links. Home restores focus to the opening
  navigation link. The brand and About Me lead to the name.
- Incoming reading cards fade and rise 16px without scaling. Initial visible
  rows rise in screen order after the loader. A row at the very end of the
  document only fades, so the page never turns scrollable, and its scrollbar
  never flashes, while the entrance plays. Under reduced motion the same
  content and focus become available without the entrance.
- Author content comes first in reading order. On desktop Yo peeks from the
  right edge with one visible eye, tucked props, and a small “Hi”. Invite him
  with click, Enter or Space. Bye and Escape return him to the edge.
  Compact screens keep Yo hidden and inert and skip the welcome.
- After activation, meaningful content offers contextual hover hints, and
  interactive controls offer equivalent keyboard hints. Hints clear on leave,
  do not add tab stops to static content, and stay out of live announcements.
  Direct feedback takes precedence. Avoid pointer coordinates in render state.
- [YoCloud](../yo/YoCloud.md), [YoActions](../yo/YoActions.md), [YoWelcome](../yo/YoWelcome.md),
  [YoDialogue](../yo/YoDialogue.md), and [yo-machine](../yo/yo-machine.md) own the mascot’s
  underlying behavior.
