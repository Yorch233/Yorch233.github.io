# Lessons from past commits

Recurring defects from this repository's history, recorded so that the next
change avoids them. Each entry names the commit that introduced a problem, the
later commit that had to repair it, and the check that would have caught it
before the first commit. Of the 64 commits to date, 18 are `fix:` commits, and
most of them sit one to three commits after a change to the same files.

How to read the evidence:

- Hashes are abbreviated and followed by a subject or date, so an entry stays
  findable after a history rewrite.
- The history has been squashed and rewritten. `ecaa03f` folds weeks of local
  work into one commit, and `9a68500` mixes a Vue-to-Astro migration into a
  commit titled `fix:`. When an entry says a faulty line traces to one of them,
  it means that batch, not that calendar day.
- "Traces to" means `git blame` on the parent of the fix commit.

When a later commit repairs an earlier one, add an entry or extend the matching
one with the new pair of hashes.

## Index

| # | Lesson | Introduced, then fixed |
| --- | --- | --- |
| 1 | Late and failed audio requests were never settled | `9a68500`, `ecaa03f` → `2749777` → `72d6515` → `12822b6` |
| 2 | An accessibility fix regressed the same controls | `72d6515` → `12822b6`, `ba95fbb` |
| 3 | Work inside animation and playback loops | `6c225c7`, `d283f57` → `72d6515`, `12822b6`, `bf3bd28`, 2026-12-02 |
| 4 | Shared CSS silently overrode component styles | `0a71a5f`, `add00d8`, `1526449` → `3e1e28c`, `78f0c76`, `5974865` |
| 5 | Measured geometry broke when the layout moved | `ecaa03f` → `36e4af3`, `cda09e4`, `a925382` |
| 6 | Navigation, history, and static state drifted apart | `1526449`, `6c225c7` → `2749777`, `0e0dd81`, `22d9b2d` |
| 7 | Green locally, red in CI | `2c61281`, `df91b3d`, `6c225c7` → `a44a7d4`, `5faf5f4`, `4f74473`, 2026-12-02 |
| 8 | A test asserted the bug | `ecaa03f` → `0fb2757` |
| 9 | Facts were written from memory | `a433711`, `cee9abb` → `e4d5f82`, `1c446aa` |
| 10 | Heavy assets shipped and were optimized later | `6c0fa3b`, `6c225c7` → `1c2a0ff`, `2eb625d` |
| 11 | Dev and build shared one Vite cache | `6c0fa3b` |
| 12 | Deployment ran without tests | `6c225c7` → `bf3bd28`, `72d6515` |
| 13 | Fixes did not record their cause | `72d6515` → `12822b6` → `ba95fbb` |
| 14 | Squashed batches hid the cause | `ecaa03f`, `9a68500`, `6c225c7` |
| 15 | An entrance moved the page's last row | `6c225c7` → 2026-12-02 |

## Audio

### 1. Late and failed audio requests were never settled

- `2749777` (2026-10-26): a response for a previous sample or sampling budget
  could still overwrite the current selection, a rejected waveform request stayed
  in the shared cache so the view could never retry, and a pending play could be
  consumed twice. The fix gave every request an identity and a generation, and
  evicts failed cache entries. [recovery.spec.ts](../tests/e2e/recovery.spec.ts)
  starts here.
- `72d6515` (2026-11-26): `play()` rejections from a newer pause or selection
  surfaced as uncaught errors, a crashed Worker left its pending requests
  unsettled forever, and `postMessage` could throw and leak the pending entry.
  The removed lines trace to `9a68500` and `ecaa03f`.
- `12822b6` (2026-11-26): the previous fix swallowed load and playback errors,
  which turned a failure into a dead control. It added the visible "Audio could
  not load" and "Audio could not play" status.

Check: every async path settles exactly once, and only for the request that is
still current. A failure removes its cache entry and shows a message that allows
a retry.

### 2. An accessibility fix regressed the same controls

- `72d6515` added keyboard and volume state to the audio island.
  `ba95fbb` (the next day, repairing lines from `72d6515`) had to fix three
  follow-ups: the method hint disappeared when the pointer left a focused chip,
  the volume popover would not open from a click without hover or focus, and
  nothing dismissed it from outside.
- `72d6515` told users to select the BibTeX below while the BibTeX rendered
  above the message. `12822b6` moved the message above it and added
  `preventScroll` to a focus move that `72d6515` had introduced.

Check: after changing an interaction, test each input mode alone and in
combination: pointer only, keyboard only, a pointer over a focused control, and
a programmatic `click()`. Read new interface copy against the rendered layout.

## Performance

### 3. Work inside animation and playback loops

- `72d6515`: the waveform draw reallocated the canvas bitmap on every frame,
  and the `ResizeObserver` was rebuilt on every playback re-render because the
  draw callback was one of its dependencies.
- `12822b6`: the waveform path, thousands of `lineTo` calls, was rebuilt on
  every frame and state updated at the display rate. It cached `Path2D` geometry
  and throttled updates to 30 per second.
- `12822b6`: every card under Show All loaded audio and waveforms at mount.
  Lazy loading existed on 2026-10-26 (`2c61281`) and was absent from the
  `6c225c7` rebuild.
- `bf3bd28`, the same day as the `6c225c7` and `d283f57` features: the glass
  spring advanced once per rendered frame, so its timing depended on frame rate,
  and it repainted backdrop filters that had already settled. The homepage hero
  also ran a full-viewport `backdrop-filter` over the animating sky.
- `6c225c7` started two infinite cloud tracks for the homepage backdrop, and
  `22d9b2d` kept them drifting behind the loader. Nothing paused them under a
  reading topic, where the upper layer sits at `opacity: 0` and the sky shows
  only through frosted cards that blur it again on every frame. Paused on
  reading topics on 2026-12-02.
  [animation.spec.ts](../tests/performance/animation.spec.ts) fails if anything
  continuous runs there.

Check: nothing in a `requestAnimationFrame` or playback loop allocates or
re-observes, and settled work is skipped. A refactor of the audio loader keeps
lazy loading. No large `backdrop-filter` sits above a continuously animating
layer, and a layer that cannot be seen does not animate.

## Styles

### 4. Shared CSS silently overrode component styles

- `0a71a5f` added a higher-specificity `background: transparent !important`
  reset for island buttons next to the play button rule. The reset won and the
  button lost its fill. `3e1e28c` restored it by matching the specificity.
  `6c0fa3b` had also prefixed its selectors with `body:is(.rsb-body, .cof-body)`
  to outrank the shared tiers.
- `add00d8` shipped `font-size: 24pt` on two labels. `78f0c76` corrected them
  the same day, and `56f8cd3` moved a section separator.
- `1526449` left white button shadows inconsistent across homepage sections.
  `5974865` unified them the same day.
- The method controls at 961px and above were aligned twice on 2026-10-26, in
  `6bfc805` and again in `2c61281`.

Check: after touching shared tiers, tokens, or typography, look at every state
of every control on desktop, phone, and an intermediate width: default, hover,
active, pressed, and focus. A visual change is not verified until it has been
seen.

## Layout-dependent logic

### 5. Measured geometry broke when the layout moved

- `36e4af3`: section jumps landed before lazy islands and charts grew the page,
  which pushed the target away. The fix keeps re-aligning the landing until the
  user takes over. The same commit moved the floating header's reading boundary,
  because on compact screens the resources capsule floats from the bottom corner.
- `cda09e4`: the phone player reserved room for the resources capsule (traces to
  `ecaa03f`), but scrolling back to the hero hid the capsule and left an empty
  slot.
- `12822b6`: the method tooltip was positioned once, did not follow scroll or
  resize, and could overflow the bottom. `a925382` clamped the seek readout,
  which went off-screen when the bar sat against the top of the viewport (traces
  to `ecaa03f`).

Check: an `IntersectionObserver` or a measured boundary is tested at every
breakpoint with the other floating elements present. Tooltips clamp on all four
edges and reposition on scroll and resize.

### 15. An entrance moved the page's last row

- `6c225c7` gave every visible homepage row an entrance that starts 6 px lower,
  including the footer. The homepage fills the viewport exactly, so for about
  350 ms after the loader the document was 1 to 6 px taller than the window:
  its scrollbar appeared, then vanished. Since 2026-12-02, a row whose
  bottom edge ends the document only fades.

Check: an element at the end of the document never starts below its resting
place. For a new motion, compare `scrollHeight` with the viewport on every
frame, at the sizes where the content just fits.

## Navigation and state

### 6. Navigation, history, and static state drifted apart

- `2749777`: expanded abstracts (from `1526449`) and the full news list were
  local component state, so they reset on every section switch, and Back and
  Forward lost scroll position and focus. History entries now carry reading
  state in [home-history.js](../src/features/home/home-history.js).
- `5133587`: the welcome dialog had a second Skip action next to Explore and did
  not contain focus.
- `72d6515`: focus landed in the wrong place after the brand link or after
  closing a reading card, and one Escape press closed both the Yo menu and the
  companion.
- `6c225c7` hard-coded `aria-current` on About Me and always showed the
  selection. `9f52b12` added coverage with JavaScript disabled, and `0e0dd81`
  made the static state follow the hash.
- `22d9b2d`: a loader rule from `6c225c7` hid the drifting cloud layer while
  the page loaded.

Check: new persistent UI state is saved in the history entry and is correct
without JavaScript. Test Back, Forward, and a JavaScript-disabled page. Escape
closes exactly one layer.

## Environment

### 7. Green locally, red in CI

- `a44a7d4`: `decodeAudioData` resamples to the output device rate, so the
  44.1 kHz context on CI reported a different bin width and Nyquist frequency
  (the analysis was added in `2c61281`). Fixed frame-rate thresholds, exact
  text metrics, and pointer coordinates measured in one layout and dispatched
  into another also failed only on CI runners.
- The Pages workflow failed after the repository cleanup in `0a71a5f` and
  `df91b3d`, until Node types were declared as a direct dependency. `@types/node`
  had only been present as an optional peer. The fix was committed once per
  branch (`5faf5f4` and `344212e`) and merged by `2c10b13`, and `4f74473`
  followed with the `deploy-pages` major version. `b69482d` later pinned Node 24
  in `.nvmrc`, `engines`, and the workflow.
- The loader fade lasted 520 ms in dev and 81 ms in production. `6c225c7` read
  `--loader-handoff` with `parseFloat`; the dev server serves `520ms`, the
  minified build writes `.52s`, and the fallback timer cut the fade short. It
  went unnoticed because every timing check ran on the dev server. Fixed on
  2026-12-02 by reading the unit, and `loader.spec.ts` measures
  the fade on the production build.

Check: expected values come from the page's own inputs and measurements, not
from constants. Allow sub-pixel tolerance and click through locators. Declare
every type package that the configs import, and change the Node version in all
four places at once. Read CSS time values with their unit, and verify timing
on the production build, not only in dev.

## Data and content

### 8. A test asserted the bug

- `0fb2757`: the CoF CSV export (traces to `ecaa03f`) reused the display
  formatter and wrote rounded two-decimal values for 36 commits. The unit test
  checked the shape of the rounded output and so passed. The rewritten test
  compares each cell with its source value.

Check: a test compares output with its source of truth. It never describes the
current output. Data exports bypass display formatters.

### 9. Facts were written from memory

- `e4d5f82`: `a433711` had rewritten the award metadata the same day with both
  competition names and the "Category A" wording wrong.
- `1c446aa`: the CoF page from `cee9abb` carried a condensed abstract that did
  not match the paper.

Check: titles, award names, abstracts, and venues are compared with the source
document before the first commit that mentions them.

## Assets and tooling

### 10. Heavy assets shipped and were optimized later

- `6c0fa3b` bundled an 11.9 MB variable font. `1c2a0ff` replaced it with a
  148 KB Latin cut six days later.
- `6c225c7` served the 1349px portrait in 160px slots. `2eb625d` added
  responsive variants.

Check: look at the size of every asset before adding it, and generate responsive
variants in the same commit as the image.

### 11. Dev and build shared one Vite cache

- `6c0fa3b` added per-command cache directories, because a production build
  invalidated the modules that an open dev page was using. The plugin lives in
  [astro.config.mjs](../astro.config.mjs) and the rule in
  [AGENTS.md](../AGENTS.md).

Check: keep the two cache directories separate when editing the Astro config.

### 12. Deployment ran without tests

- Until `72d6515`, the Pages workflow only built and deployed. `6c225c7`, the
  largest feature batch of November, shipped with stale specs. `bf3bd28` the
  same day repaired a check for a removed sky picker and lens geometry
  assertions, and fixed a touch target that shrank during its own animation.
  `72d6515` added the `verify` job, and `e6f94b5` split the browser checks into
  their own job.

Check: the full gate in [AGENTS.md](../AGENTS.md#work-and-verification) runs
before a deployment push, and specs change in the commit that changes the
behavior.

## Commit practice

### 13. Fixes did not record their cause

- 14 of the 18 `fix:` commits have no body, including `2749777` with 642 inserted
  lines. Nothing in the history states what was wrong or how it was found.
- Fixes needed their own fixes: `72d6515` → `12822b6` → `ba95fbb`, and
  `5faf5f4` → `4f74473`.

Check: a fix commit states the defect, the commit or batch that introduced it,
and the test that covers it.

### 14. Squashed batches hid the cause

- Eleven of the 18 `fix:` commits remove lines that trace to `ecaa03f` or
  `9a68500`. Neither the day nor the reasoning behind those lines can be
  recovered.
- `6c225c7` is a later batch of the same kind. Five weeks later, three of its
  lines were found defective (lessons 3, 7 and 15), and nothing in the commit
  says what those lines were meant to do.

Check: keep one revertible commit per feature, including the corrections found
during its own review.
