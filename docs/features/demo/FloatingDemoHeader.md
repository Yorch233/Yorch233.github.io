# FloatingDemoHeader

Source: [`src/features/demo/components/FloatingDemoHeader.astro`](../../../src/features/demo/components/FloatingDemoHeader.astro).

- Observe the in-page title and resource row independently. Show their floating
  copies only after the corresponding source passes above the reading boundary.
  Hidden controls are inert. If a capsule hides with focus inside, move focus
  to the related source control.
- At desktop sizes keep the title and full-text capsules aligned with equal
  height. On compact screens the resource capsule sits at bottom right and
  stays visible beside the audio player while it is active.
- Each capsule is one frosted surface: a near-opaque fill, a 20px blur, a
  hairline ring and a soft shadow. Do not add a veil behind the header or a lens
  on its edge. Over white paper they stack into a gray band and fade the text
  that scrolls past. Without backdrop blur the surface is solid white.
- Derive the control footprint after resize, release observers at teardown,
  and follow the shared [glass material](../../design.md#glass-materials).
