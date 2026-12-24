# Asset maintenance

See [AudioDemoIsland](./features/audio/AudioDemoIsland.md) and
[MobileAudioDemo](./features/audio/MobileAudioDemo.md) for playback and visualization rules.

> Regenerating audio assets requires an FFmpeg build with Opus and AVIF support.

Run the matching command after adding or replacing WAV files.

```bash
npm run audio:build -- RSB
npm run audio:build -- CoF
```

The logo, native SVG icon registry and responsive portrait variants are
regenerated automatically before a production build. To refresh them on demand,
run the corresponding command.

```bash
npm run logo:build
npm run icons:build
npm run profile:build
```

The profile command generates the 384px and 768px portraits from the original.
It also generates a 768px AVIF for the loader and the small portrait beside
BaseLayout for embedding in the homepage HTML.
Keep the original as the homepage sharing image. The logo command generates
the self-contained favicon, touch icon, and static Yo exports.

The light cloud texture `cloud-sky-soft-v2.webp` is a derivative of
`cloud-sky-v1.webp` with a Gaussian sigma of 2 image pixels. Keep this
softening in the asset (alongside `cloud-dusk-v2.webp` and the sky-blue graded
panoramas `sky-day-panorama-v2.webp` and `sky-night-panorama-v2.webp`) so
drifting clouds can animate without a live backdrop blur across the homepage.

Both cloud textures repeat sideways. Their first and last 264 pixels (15.79% of
the width, matching `--mist-blend` and the 404 page's `--nf-joint`) hold the same
picture, so overlapping tiles meet without a visible line. Keep that overlap when
replacing a texture.

The panoramas are stretched well past their own size, so compression blocks show
in smooth sky. The v2 files were smoothed from v1 with an edge-preserving filter
and encoded as WebP at quality 98; lower settings bring the blocks back.

Keep production assets in `public/`, source artwork in the shared source modules,
and asset documentation in `docs/`. The paired `/icons/` SVGs and manifest are
supported static exports alongside the inline runtime registry. Keep local
design references, GUI screenshots, and editor metadata out of version control.
See the [UI icon guide](ui-icons.md) and [font provenance](fonts.md).
