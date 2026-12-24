# HomePage

Source: [`src/features/home/components/HomePage.jsx`](../../../src/features/home/components/HomePage.jsx).

- Initialize the selected view from the static route and share the reading frame.
  Local navigation changes the section immediately. Keep the title, canonical,
  sharing metadata, selected link, scroll, focus, and content synchronized.
- [History snapshots](../../../src/features/home/home-history.js) preserve reading position,
  focus, News expansion, and independent abstracts. Preserve native modified
  clicks and accessible skip links. Desktop and keyboard navigation move
  focus to the destination heading or return it to the opening link. On
  compact screens, tapping a destination resets scroll without focusing
  the heading. Back and Forward restore a saved focus target when available.
- Incoming reading cards fade and rise 16px without scaling; up to 960px wide
  they only fade in place, because the scroll reset to the top of the new topic
  makes a rise read as a jolt. On initial load the header,
  content, footer and companion fade in together during the loader fade-out.
  Reduced motion shows the page immediately at readiness.
- Author content comes first in reading order. On desktop Yo peeks from the
  right edge with one visible eye, tucked props, and a small “Hi”. Invite him
  with click, Enter or Space. Bye and Escape return him to the edge.
  Compact screens keep the floating companion hidden and inert; the brief
  first-visit greeting remains available.
- After activation, meaningful content offers contextual hover hints, and
  interactive controls offer equivalent keyboard hints. Hints clear on leave,
  do not add tab stops to static content, and stay out of live announcements.
  Direct feedback takes precedence. Avoid pointer coordinates in render state.
- [YoCloud](../yo/YoCloud.md), [YoActions](../yo/YoActions.md), [YoWelcome](../yo/YoWelcome.md),
  [YoDialogue](../yo/YoDialogue.md), and [yo-machine](../yo/yo-machine.md) own the mascot’s
  underlying behavior.

- Contact and Citations share [FlightDialog](../../../src/features/home/components/FlightDialog.jsx)
  for native modal focus, scroll locking, tilt, animation and cleanup. Only
  the latest activation may open a dialog. Navigation cancels pending opens.
  Contact falls back to its route and Citations to the selected paper's BibTeX.
