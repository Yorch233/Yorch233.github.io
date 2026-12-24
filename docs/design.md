# Frontend design

See the [documentation index](README.md) for page and component behavior.
Use this guide for decisions shared across the site.

## Intent

Keep Qing’s introduction and research easy to find. Yo is a small companion on
the homepage. The research demos prioritize the paper and its evidence.
Use direct labels and add text or decoration when it communicates a state, a
destination, or requested content. Preserve actual publication metadata and
describe available resources accurately.

## Palette and layout

Foreground reading surfaces and glass cards use **neutral soft white**
(`#fafafa` / `rgb(250 250 250 / .94)`) with slate-navy ink over the sky-blue
cloud backdrop. Spacing, radii, panel insets, motion, and base typography are
shared by the homepage and the demos and live in
[`src/styles/tokens.css`](../src/styles/tokens.css); homepage light and
dark semantic tokens (ink hierarchy, open-sky inks, surfaces, elevation,
reading/popover materials, type, and motion handoff) live in
[`src/features/home/styles/tokens.css`](../src/features/home/styles/tokens.css).
When no explicit theme preference is stored in `localStorage`, the homepage
follows the visitor's `prefers-color-scheme` setting.
Its base surface is `#fafafa`, reading ink `#1e334d`, muted ink `#4b617a`,
primary fill `#2f68c4`, and text accent `#2859a7`.
Use the global 6px spacing scale (`--space-1` through `--space-8`) for
content gaps and padding. Preserve 44px touch targets, optical alignment,
hairlines and safe-area insets. Reading panels on the homepage and the demos
use 30px corners and 24px on phones (`--panel-radius`), with a 36px text gutter
and 18px on phones (`--reading-gutter`). Derive an inset surface's radius by subtracting its padding
from the parent radius. Match the rim and fill to the host corner shape.
Squircle surfaces use `--panel-corner` and `--nested-corner`, which scale those
radii by 1.8 so the flatter curve looks as round as the circular arcs that
browsers without squircle support draw. Static homepage tags come in two families of
one 24px height: a bordered pill names a role, and a soft 6px rectangle labels a
venue, a summary or a topic. Preserve natural document scrolling
and let each card end at its content. Scope homepage styling under `.home-ref`.
The demos share the [paper layout](./features/demo/PaperLayout.md) and its scoped styles.

Use a low-contrast, inert background. Keep long names, addresses, and labels
readable at narrow widths. Keep controls reachable at 320px, in short
landscape and at 200% zoom. Reserve inset space around fixed controls and
keep keyboard focus visible.

## Readable type hierarchy

Use six semantic type levels on the web. Mobile typography follows common
role-based sizes and does not need six levels. Adapt layout and wrapping before
reducing text size.

| Token | Web role | Size (>720px) |
|---|---|---|
| `--text-1` | Metadata, captions, navigation and control labels | 13px |
| `--text-2` | Body copy, descriptions and reading text | 16px |
| `--text-3` | Lead text, component headings | 20px |
| `--text-4` | Section headings | 28px |
| `--text-5` | Page titles | 36px |
| `--text-6` | Display names and major hero headings | 52px |

Phone widths (≤720px) share a compact scale. Use 15px body copy, 13px
secondary text and control labels, 12px nonessential captions, 16px component
headings, 20px section headings, and 22–26px page titles. A short display name
can use 26–30px. Compact bottom navigation uses its own scale in
[HomeShell](./features/home/HomeShell.md). Choose the roles that each screen needs.
In Awards and Contact the records carry the emphasis, so the group labels step
down to `--text-3` in muted ink. Secondary facts such as dates, tracks and
issuers use grey and a lighter weight there, never a smaller size than the scale.

Use the official MiSans Latin cut with system CJK and system fallbacks.
Preload the shared face and use `font-display: swap`. Use monospace for code.
Chinese award tooltips use the system CJK fallback. Preserve the licensed
font file intact.

With MiSans Latin, use weights 520–560 for headings, 330–380 for prose, and
380–450 for controls. Body line-height is 1.65–1.8. Headings use 1.15–1.3 and
metadata and controls use 1.4–1.6. Keep essential labels and body copy at
their shared sizes and retain 44px touch targets. Let long paper titles,
method names and email addresses wrap. Use tabular figures for times and
measurements and aim for 60–80 characters per line in longer prose.

See [font provenance](fonts.md) for the bundled MiSans file and its license.

## Glass materials

Use the homepage identity capsule as the reference material. Keep a unified
150° sheen (matching the sky's daylight sun-bloom direction), a single lens or
explicitly frosted backdrop, and one meniscus rim across three optical tiers:
Tier 1 live floating lenses (homepage header capsules, Yo welcome pill, Yo dialogue
bubble, and action menu), Tier 2 rim-refracted frosted slabs (homepage reading
cards with a single `::before` frosted/refractive surface and the citation
dialog), and Tier 3 zero-blur specular controls (body primary buttons,
certificate frames, and contact actions). Place text and focus above the
backdrop treatment. Reading-card fills (`0.84` light / `0.90` dark) protect
≥ 4.5:1 contrast while letting the 64 px chromatic rim refraction breathe.
The homepage sky pairs a 180 s distant panorama, a 48 s mid-ground cloud sea, a 34 s
anti-phase near-ground mist veil, and a static 150° atmospheric scattering
layer, syncing their phase to wall-clock time on load so cloud positions carry
across page reloads, and pausing behind reading topics, in hidden tabs, and
under reduced motion. The [not-found page](pages/NotFound.md) uses the panorama
and the cloud sea without the near veil.

| Surface | Treatment |
| --- | --- |
| Desktop floating capsules | Shared 4px optical material and a size-aware rim lens where supported. The homepage navigation uses its own settled treatment |
| Compact homepage capsules | 12px native frost and an inset navigation selection |
| Demo reading header | One near-opaque 20px frosted surface at every width, with no veil or lens |
| Compact demo controls | 18px frost for the explicitly frosted controls |
| Reading panels and plot surfaces | Tinted reading panel or solid plot surface |
| Body actions | Sheen and rim without extra optical blur. Primary actions keep the blue fill |
| Reading-card secondary actions | Outlined capsules, with borderless publication resource actions |

Desktop homepage tint strength is fixed at 1 in light mode and 0 in dark mode.
Decode lens images before attaching them and discard stale results after resize.
Menu, dialog, and animated selection surfaces use CSS glass. Reduced
transparency and forced colors have solid fallbacks. Stop decorative motion
in hidden tabs and respect reduced-motion preferences.

Use `data-glass-color="white|blue|green"` for common tints, with green
`#31D73F` for successful actions. Custom tints use `--glass-tint`,
`--glass-opacity`, and `--glass-lower-opacity`.

## Component ownership

Use [native reading controls and Tabs](./components/ui/Controls.md).
Use [UI SDK](https://ui-sdk.dev/docs/web-components)
for tab selection and keyboard behavior. Keep primary navigation as links
with real routes. Check dense text, overflow and layout shifts against the
[Vibe Design Tips skills](https://vibedesign.tips/zh/) when changing layouts.

## Icons and motion

Follow the [icon system](./components/ui/UiIcon.md) and the
[icon maintenance guide](ui-icons.md). Use visible action labels where the
layout permits and a meaningful accessible name for every icon-only control.

Use [Collapse](./components/ui/Collapse.md) for height disclosures. Menus, popovers
and dialogs own their own transitions. Section navigation changes content
immediately. Keep the reading card entrance independent of the background and
the loader handoff. Content and focus remain available under reduced motion.
Continuous motion stays on the compositor and pauses when the page is hidden;
the budgets are in [Performance](performance.md). The contact card is the one
surface that follows the pointer as a whole. Keep reading surfaces steady.

Text selection is reserved for reading content. Controls, navigation bars, the
reading-card header, link cards that act as buttons, chart furniture and the
mascot opt out in
[`selection.css`](../src/styles/selection.css), so a new control class joins
that list. Prose, headings, inline text links, contact details written out as
text and citations stay selectable.

## Validation

Check light and dark themes where supported on desktop, 390px/375px/320px
phones, short landscape and enlarged text. Verify route entry, navigation,
Back/Forward, keyboard focus, touch targets and reduced motion. Follow
[repository verification rules](../AGENTS.md#work-and-verification) and the
tests named in the applicable component or view document.
