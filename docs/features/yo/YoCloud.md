# YoCloud

Source: [`src/features/yo/components/YoCloud.jsx`](../../../src/features/yo/components/YoCloud.jsx)
with [pose data](../../../src/features/yo/yo-pose.js) and
[Fluffy geometry](../../../src/features/yo/yo-fluff.js).

- Use a live SVG Fluffy with round black glasses, black bean eyes, and the
  blue bow. The peeking crop shows one eye and keeps props tucked. The full
  body is shared by the homepage companion and welcome notice.
- Keep the traced silhouette, smooth color bands, and body/face/accessory
  drawing order. Use the pure vector surface in
  [`yo-fluffy-svg.js`](../../../src/features/yo/yo-fluffy-svg.js). Keep standalone branding
  exports and Qing's portrait separate from the live rig.
- One frame loop updates cached SVG transforms for pose, breathing, drift,
  blink, gaze, and [props](./YoProps.md). Keep frame data in refs, avoid raster
  textures and per-frame renders, and ease gaze only toward fine pointers.
- Reading, reduced motion, hidden tabs and offscreen views stop ambient
  motion. In reading mode use a quiet pose and keep deliberate interactions
  available. Pass visibility to [yo-machine](./yo-machine.md) for scheduling.
- [`build-yo-vector.py`](../../../scripts/build-yo-vector.py) is an optional
  authoring tool. [`verify-yo-artwork.mjs`](../../../scripts/verify-yo-artwork.mjs)
  compares against an external source PNG. Keep diagnostics in the ignored
  `tmp/yo-vector-v2/` path.
