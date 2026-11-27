# Personal homepage design

## Intent

A research homepage with a small, living cloud companion named Yo, introduced
as Qing's Bot. Visitors should
understand who Qing is, what he studies, and where to find his papers within
one glance. Yo introduces the person; the person and work own the hierarchy.
Keep the existing portrait, Blue and Fluffy artwork, and academic content.

Design variance 5, motion intensity 6, visual density 3. The homepage is
intentionally light: ice-white canvas, blue actions and bundled MiSans Latin for
headings and body text, with the system CJK and system font stacks as fallback.
RSB and CoF use the same ice-white/blue reading template and MiSans Latin
typography.

## Visual language

Homepage tokens live under `body.home-ref` in `src/styles/home.css`.
Use the established background `#f7faff`, ink `#25364d`, muted `#5e6e84`,
accent `#2f68c4`, and white surfaces. Buttons and navigation are capsules;
reading cards have 28–32px corners; nested surfaces have 12–20px corners.
Spacing follows 4/8/12/16/20/24/32px. Give controls a restrained blue-tinted
underside and press response. Light mode uses a daytime sky and dark mode uses
a night sky, controlled by the single theme switch. Apply a saved theme before
first paint. Each sky is displayed as a two-viewport-wide panorama, mirrored into
a continuously scrolling track. About Me adds an upper cloud layer above it: the
complete texture repeats end to end and drifts left by one texture width every
15 seconds, and each repeat dissolves into the next along the clouds' own light,
so no joint reads as a line. The track and cloud layers pause in hidden tabs.
The loader uses the same cloud texture as About Me; the extra cloud layer fades
when a reading section opens, then gently rises and fades back in on returning
to About Me. The lower cloud bank and hero surface return gradually with it, so
the blue sky stays visible through the handoff. Reduced motion
uses a still sky. Cards maintain readable contrast over each background. Backgrounds
are fixed, decorative and inert. Production assets live under `public/`. Glass
capsules use the optical treatment described below. Avoid decorative badges
and repeated heavy shadows.

### Expand and collapse

Every height disclosure — publication abstracts, the older News items, phone
method panels, the phone player's visualization panel and the desktop Show All
sample stack — uses one shared motion so opening and closing feel like the same
material: the panel animates its own measured height over 500ms with
`cubic-bezier(0.34, 1.56, 0.64, 1)`, clips while it moves, then settles into its
natural height. Closed content is inert and `aria-hidden`, never entering the
reading order. Reduced motion snaps open and closed instantly. Menus, popovers
and dialogs are not height disclosures and keep their own entrance behavior.
Section switches still change the reading card immediately; do not animate a
whole card's height on navigation.

## Icon system

The homepage header, RSB demo and CoF demo share one native SVG icon system.
Icons use a 24px viewBox and a compact rounded geometric silhouette. They are
code-native artwork rather than raster images, emoji or external icon fonts, so
the same geometry stays crisp at every control size and remains available to
all routes.

Icons have a quiet line state and an active filled state; standard brand
silhouettes retain their filled geometry in both states. The quiet state uses
the muted gray token. Selected controls switch to a two-tone fill: the primary plane uses `--ui-icon-active`
(`#3189f5` in light mode) and the secondary plane uses
`--ui-icon-secondary` (`#bfdfff`). Dark mode keeps the same relationship with
the dark-mode icon tokens. Use the secondary plane for a meaningful surface,
fold, highlight or data layer rather than as a decorative gradient. Keep
outlines and joins rounded, with a visual stroke around 1.7px when an outline
is needed.

The icon state follows the control state. Links with `aria-current`, buttons
with `aria-pressed="true"` or `aria-expanded="true"`, copied feedback and
explicitly active icons show the filled treatment. Focus-visible and hover may
preview the active color, while inactive controls remain restrained gray. Do
not change the silhouette between states, and do not use color alone to convey
meaning when a text label or control state is available.

The five homepage destinations use a coordinated 24px icon family. The
monochrome outline switches directly to a blue two-tone icon on selection.

Resource icons use the same system: PDF is a folded document, arXiv is an
academic document with an abstract crossed mark, GitHub and Hugging Face retain their standard Simple Icons brand silhouettes
with pale secondary detail planes, and
ModelScope is an isometric cube. Appearance controls use a sun and crescent
moon. Results controls use a stacked Dataset symbol, a bar Chart, a Curves
line with data nodes and a Sampling budget slider with clear end stops and
a central thumb. The outline track stops at the thumb rather than crossing it. Copy
uses two offset document sheets. These forms should remain recognizable at
17–20px in desktop capsules and 22px in the compact mobile navigation.
GitHub, Hugging Face and ORCID keep a 2px optical inset on the 24px grid.
Dense internal details, such as the PDF mark, use a lighter stroke so their
negative spaces stay open at 16px.

Keep icon labels outside the SVG where possible. Use the shared `UiIcon`
component and catalog so new artwork is globally available to Astro and
Preact consumers. The source artwork lives in `src/lib/ui-icon-artwork.js`,
the catalog in `src/lib/ui-icon-catalog.js`, and state styling in
`src/styles/ui-icons.css`.

The shared resource IDs are `pdf`, `arxiv`, `github`, `huggingface` and
`modelscope`. Results use `dataset`, `bar-chart`, `line-chart` and
`sampling-budget`; dataset choices use `denoising` for WSJ0+WHAM and
`dereverberation` for WSJ0+REVERB. Appearance uses `sun` and `moon`. General controls reuse
`copy`, `arrow-up`, `arrow-down`, `arrow-left`, `menu`, `home`, `refresh`
and `loading`. Loading uses an open outline arc when quiet and a static
two-plane ring when active, available to actual pending operations; the page splash uses a white spinner. All new icons
include paired SVG downloads in `/icons/` and work in Astro and Preact.

Research uses the concept-specific `speech-enhancement`, `diffusion-models`
and `masked-diffusion` icons: a clear wave with receding noise, particles
merging into a coherent form, and a tile grid with its returning tile. Their
blue, violet and warm orange two-tone planes follow the research colors.
Generic `wave`, `cube` and `layers` remain available as utility icons.
In the Hero biography, the three marked research terms instead use compact
single-color filled waveform, spectrogram and token silhouettes in the term color.
A marked term keeps the term color from end to end, so one direction reads as a
single unit; its head phrases carry the bold weight and the first head the
silhouette, and a head keeps to one line wherever the column allows (below
350px the lead sentence's head may wrap, with the icon and first word together).

## Greeting and reading

On a first desktop visit to the welcome page, a dismissible native dialog introduces
Yo using the same animated Fluffy artwork. He is the focus of this brief hello;
the small floating instance stays hidden and quiet until it closes. The dialog
lives in the browser's top layer, so it opens only after the cloud splash has
faded (the `page:ready` handoff) and never covers the page loader. The greeting
expression settles after 1.8 seconds; petting gives a bounded happy response.
The homepage title is “Qing Yao - Generative Speech Enhancement”. Keep the greeting brief:
“Hi, I’m Yo.”, “I am Qing's Bot. This is Qing's academic home. His research turns noisy speech into clear, natural sound. News, publications and awards are all here.”
and Explore;
show the short petting response only after interaction. The dialog flies in
from above the viewport while growing from 72% to full size over 520ms.
Explore, the close control, Escape and backdrop all reverse that same
animation, including when dismissed mid-entrance. Keep the modal and scroll
lock active until it leaves, then restore focus. Reduced motion dismisses
immediately; a hidden tab finishes the motion. Remember dismissal locally.

The RSB and CoF demos keep a centered black copyright footer. The homepage uses
the same centered copyright with black ink in light mode and pale ink in dark mode.
Direct links to reading sections bypass the welcome dialog. Preserve focus
containment, restore focus after dismissal, and fit short and narrow screens
with a scrollable dialog interior when needed. The homepage itself retains
normal document scrolling.

The desktop header combines the personal identity and five navigation entries
in a content-sized glass capsule aligned to the left. On the right, the single
theme control sits inside a glass capsule: a round icon button, 52px on desktop
and 44px on compact screens, bare at rest, with a soft plate on hover and focus.
From 1440px wide, both capsules and
the footer sit on the reading column on the welcome page and on every reading
page, so they hold one position when a section opens. Each icon button has its own
accessible label, hit area and focus outline. About Me leads the navigation,
followed by News, Publications, Awards and Contact. The hover highlight is
quieter than the selected capsule and keeps the theme-colored label.
About Me is the welcome page; its legacy hash returns to that page rather
than opening a duplicate reading card. At widths up to 960px, the five sections
stay visible in a bottom glass navigation capsule, with 20px icons above complete
10px labels on the narrowest phones and 11px on wider compact screens. Reserve safe-area and document
space below content. The homepage Yo companion is hidden and inert, with its
motion stopped; fresh visits skip the automatic welcome dialog on these screens.
Skipping it does not consume the desktop introduction. Each destination retains a
50px-high touch target that fills its equal-width cell. Identity and appearance
controls stay in the sticky top header. On desktop the header is persistent on
every page, About Me included: the brand and all five links stay in the sticky
glass capsule from the first paint, with About Me current on the welcome page.
On compact screens the hero portrait and
heading scroll away normally, and the compact brand appears directly once they
leave the viewport. The Biography recedes beneath the capsules without changing
the document height. A deliberate gesture crossing the downward threshold settles
at the compact capsule; crossing the upward threshold returns to the top of the
hero. A new gesture can interrupt either movement. Reduced motion
switches the identity directly when the portrait reaches the header.
Homepage reading surfaces borrow the floating capsules' angled sheen and fine
meniscus rim. A dense ice-blue fill (deep navy in dark mode) keeps the text
legible against changing skies. The broader panels use a soft lower reflection
and shadow instead of optical background blur. Preview links use standalone
arrow icons with accessible destination names and no resting shell.

About Me opens with the identity on a viewport-width liquid-glass surface flush
with the top edge. On desktop the introduction is centered in the available
first-screen space when it fits and grows naturally on shorter screens. Its angled
sheen, upper highlight and lower reflection fade into the sky below.
The light surface is translucent white, with a soft cloud layer beneath it that
fades into the sky. The layer drifts in 15-second loops; dark mode uses the dusk
cloud texture from the GitHub Pages design.
On desktop the portrait floats in a column at the left, centered beside the
identity and biography, with its upper silhouette extending beyond a circular backdrop.
The name, academic role, contact links and Biography share one text edge
beside it, so the eye travels straight from the name into the prose; the
contact links share one row. The name is the only display-size line; the
contact links sit at metadata size. Biography follows beneath as a single
reading column without a heading of its own, and its opening paragraph leads at
lead size as a standfirst without changing a word. Narrow screens stack the
portrait, name and role above the contact links, which wrap in reading order,
and keep navigation in the bottom bar. Biography
shares the hero surface and shows the full original text directly. It is the
only place the welcome page names the research directions; there is no separate
research panel.
The portrait responds with a small, brief motion. Real links
give press feedback and keep a visible keyboard focus outline. Reduced motion
keeps the same state cues without moving the artwork or controls.
News, Publications, Awards and Contact are accessible through the navigation,
without summary panels beneath the introduction. Keep the footer close to the end of the page while reserving
clearance for the fixed bottom navigation on narrow screens.
Yo is a small, low-contrast
companion floating at the bottom-right of the desktop viewport. Show narration only on
hover, focus or explicit feedback. Meaningful content and controls across all five
sections carry contextual Yo hints, including header links, biography terms,
publication resources, news, awards and contact. Hover hints take priority over
section and idle narration, except that once Yo is awake his own hover and
focus show the current state's line instead of the pat invitation; bounded
direct-action feedback takes priority over hints.
Moving away clears the hover hint. Keyboard focus offers the same descriptions
without adding tab stops to static content. Hover narration is not a live announcement.
Reserve end-of-page space so actions and the
footer remain reachable. Phones reduce the avatar size; the welcome page and
reading sections share one companion size. Closing a section restores
focus to its welcome-page button. Show author content first in DOM and
reading order; the floating companion comes after the content in the DOM.

Further-reading links exclude About Me, since Home and the header already
return to the introduction. A topic opens a centered reading card with a heading and Home control.
About Me and all four section pages share the same 960px maximum reading width.
Publications, News, Awards and Contact also share a rounded frame, page-title
size, inset header divider and Home button. The frame keeps its content's
natural height: a short section such as Contact ends with its content instead of
stretching to the viewport, and the further-reading links follow directly below.
Publications, News, Awards and Contact share the same reading surface as About Me.
Shared styles live in `home-cards.css`:
36px horizontal insets on desktop, 20px on phones and 16px on narrow phones.
On phones the title and Home control share a row.
Content entries use fine separators and 32px spacing.
Publications show each paper's TLDR by default and keep its full abstract hidden
until its inline Expand control is activated.
expanded state and an associated text region. Keep abstract text left-aligned
at a comfortable reading measure on desktop and phones. Keep every abstract in
`src/data/publications.js`, with no shortened synopsis substituted for it.
White homepage controls share stronger layered shadows across every section,
including navigation actions, abstract and list toggles, publication resources
and research profile links. Hover and keyboard focus deepen the shadow, while
pressing reduces it. Compact phone utility icons stay flat.
News uses the shared
`Timeline` component: a visible heading, dates in a left column, blue nodes
and a continuous vertical line, with the latest update emphasized. Phones
place each date above its text beside the rail. Keep the supplied dates and
newest-first order, without inventing months for year-only entries. News and Awards use
the same soft-blue, 44px expansion controls. Each section keeps its own
content structure and natural height.
Contact shares the reading-card heading and Home control. A pale blue panel groups
the email address and mail action on a sky-blue gradient that drifts slowly
and rests under reduced motion; the research profiles sit below it on all screens.
The panel shows no location line. A restrained waveform frames the centered
email address and mail action. The panel is tall enough to give them room on
desktop, with a compact height on phones. The email address leads at 24–26px,
above the profile heading. Beneath it sits the 52px mail pill.
The pill reveals an amber circle from its left edge on hover or keyboard focus
(0.42s `cubic-bezier(.16, 1, .3, 1)`) and returns to blue when the state ends;
reduced motion switches the fill instantly. GitHub, Hugging Face and ORCID are stacked
glass rows of equal height with their platform icons and arrows. GitHub and Hugging Face
show their handles; ORCID shows only its name. Keep readable contrast and
natural document scrolling in both themes.
All content uses normal document scrolling; neither the welcome area nor
the card body has an independent vertical scroll pane or a viewport height
limit. The header capsules stay reachable while scrolling. Yo becomes a
quiet, smaller companion in the bottom-right corner. No simulated loading state is
needed for bundled content. Preserve `#about`, `#news`, `#publications`, `#awards`
and `#contact`; do not reintroduce the removed `#papers` alias. The skip link targets
`#main-content`, not a content topic. History navigation restores meaningful
focus. Ordinary anchor behavior remains available for modified clicks.

Mobile layouts must preserve readable text, 44px main controls and visible
focus rings. Reading navigation can scroll horizontally. Short landscape
and heavy zoom use the same natural document flow.
Account for safe-area insets. Do not reduce controls to tiny icons to force
content into a viewport.

## Content

The homepage has a 44px theme switch in the right header capsule, including
on phones. Start in light mode until the visitor selects a
mode; persist the validated `home-theme.v1` choice before first paint.
Dark mode uses navy surfaces, light text and the same blue toy accents.
Reveal the new palette in an expanding circle centered on the switch,
covering the farthest viewport corner. Reduced motion switches immediately;
unsupported browsers also apply the palette immediately. Preserve the open
section, URL, scroll and mascot form. Theme styling stays on the homepage.

`profile.js` and `publications.js` own facts and links. Card prose uses
Qing’s first-person voice; Yo’s short narration uses third person. Do not
invent response-time promises or publication claims. The first Publications
resource button is labeled “Demo” for both RSB and CoF, preserving their URLs. News links also use “Demo”; both page kickers read “Paper Demo”. CoF is not labeled a paper overview.
News must describe those destinations
accurately. Show citation success and failure accessibly and independently
per paper. News retains its disclosure control. Each award shows
its prize title in gold between olive branches, with the team-leader annotation
on its right. A soft 45-degree highlight sweeps across the gold lettering and
olive branches once every five seconds, with a quiet embossed text treatment.
Reduced motion keeps the gold artwork static. The competition name is the subtitle and the project topic remains
visible in a tag below it. Awards display only these details, with no expansion
button or hidden contribution and technology panel.
News also includes the award milestones in its timeline, reusing award records
through their IDs and linking to Awards for project details. Retain the supplied
year precision when an award has no known month.

## Yo behavior

Yo uses Fluffy with round black glasses, black bean eyes and a small blue bow.
The live character and static branding share the native SVG surface in
`src/lib/yo-fluffy-svg.js`; geometry and bow colors come from `src/lib/yo-fluff.js`.
One animation loop controls breathing, drift, irregular blinking and small
curious glances. Hands emerge only for gestures, then tuck away. Gaze eases
toward a fine pointer; touch scrolling does not steer it. Reading, reduced
motion, hidden tabs and offscreen views stop continuous motion.

The shared controller uses the 18-state vocabulary defined in `src/lib/yo-state.js`:
idle, thinking, waiting, sleeping, studying, boring,
happy, hungry, eat-burger, drink-coffee, writing-paper, coding, teaching,
speaking, embarrassed, daydreaming, appearing and disappearing. `yo-state.js`
owns discrete priorities and legal chains; `yo-pose.js` interpolates five action
beats, and YoCloud animates the same live Fluffy body rather than playing the
concept PNG sheets. Book, paper/pen, laptop, burger, cup and board are mutually
exclusive. Props retract before the next rig enters; glasses and bow follow
the whole body through appearance and disappearance.

Priority: quiet environment / explicit dismissal, direct feedback, requested
teaching, real pending work, contextual speech, random life, idle. Reading uses
static studying. Petting can change an expression
without restarting ambient motion. Speaking only accompanies a visible
message and cannot override success/failure feedback. Actual clipboard events
produce happy/embarrassed; an actual pending operation is never a fake load.

After 12s without user activity, browsing may select one complete short chain:
gentle 60%, academic 25%, emotion 10%, snack 5%. Academic chains read, think,
then write a paper or code. Snack chains are hungry → burger → happy, or coffee.
Leave 18–32s of idle between chains, filter cooldowns before drawing, disallow
consecutive groups, and limit automatic chain starts to two per minute.
Genuine 45s inactivity ends automatic play and selects waiting; 90s selects
sleeping. Pointer activity cancels an automatic chain and wakes Yo only when
it happens over the reading card; side whitespace and the mascot himself never
interrupt his current state, while keyboard input always counts as activity.
Hovering or focusing the mascot only postpones new autonomous play — his
running state and chain continue. Animations never refresh the user-activity
clock. Interrupted chains never resume their remaining props.

The small “Yo’s little day” menu offers deliberate life actions with
Escape/outside dismissal; a chosen action briefly locks the others. Yo stays
on the page, so there is no offscreen-rest action or “Bring Yo back” control.
It keeps 44px targets on phones. There is no Pause motion button. Reduced motion
uses representative static poses, stops automatic chains and shows text at once.
Hidden tabs and offscreen views cancel stale chains and stop frames; returning
resets inactivity without replaying missed actions. No live announcements for
autonomous chatter or hover previews.

Yo's dialogue enters from 8px below with a 180ms fade, then reveals one
grapheme at a time (up to 24ms per character, capped at 2.4s for long copy).
The welcome, homepage hints and paper guides share this treatment. Reserve
the full text's height so typing does not move the bubble or its controls.
Replacing or hiding a message cancels its typing; hidden tabs stop timers.
Reduced motion displays the complete message immediately. Keep the complete
accessible copy available from the start and exclude visual typing from
announcements, so screen readers never receive a stream of partial words.

Fluffy with round glasses and a small satin-blue bow tie is the fixed public mascot.
The bow sits below the glasses and shares geometry and colors across live
and static artwork. There is no appearance
switch, and legacy `yo-form.v1` preferences are ignored.
The homepage loader uses a small frosted-glass spinning ring with a transparent
center over a gradually frosted version of the homepage sky. The two Demos use a theme-blue ring on white.
Keep the splash visible for at least 777ms after its initial paint opportunity
and wait for fonts, with a 1500ms deadline. After the homepage splash fades, the
visible controls and reading blocks rise 12px and fade in, staggered by their
vertical position in the viewport. The live sky stays in place. The Demos
crossfade over 520ms and their sections keep their scroll fade. Reduced motion
retains the same minimum with a static indicator and an immediate handoff.
Local section switches update navigation immediately while the incoming reading
card fades and rises 16px over 520ms without scaling. On return to About Me, the
portrait and text follow the same entrance in a short reading-order sequence;
the glass surface and sky remain independent. The initial visible rows rise
6px and fade in over 360ms. Disclosures use a shared 280ms ease without overshoot;
welcome and theme transitions use 420ms. Reduced motion skips these transitions.
The distant sky panorama and the About Me upper cloud layer drift continuously;
the low cloud bank and other foreground textures stay still.
`site-logo.js` uses Qing's existing transparent cartoon portrait for the homepage
brand avatar and browser favicons on every page. All icons share one circular
crop with transparent corners. The favicon embeds a resized PNG in a
self-contained SVG. The touch icon uses the same crop at 180px.
Yo's companion and native demo artwork remain separate from this site identity.
Blue artwork remains an internal asset, not a user-selectable form.

## Interface icons

Use the shared `UiIcon.astro` / `UiIcon.jsx` SVG family rather than mixed
sprites, image icons or Unicode action symbols. Original imagegen-directed
drawings use a native 24px grid, restrained rounding and consistent optical padding; keep 16 / 20 / 24px display
sizes, with semantic labels on the enclosing controls. Navigation and action
icons use blue #3189f5 with pale blue #bfdfff, inactive icons use gray #8591a3 (dark mode adjusts both).
The research-direction artwork for Speech Enhancement, Diffusion Generative
Modeling and Neural Audio Coding is kept but not displayed, because the welcome
page has no research panel: the biography names the directions with compact
inline glyphs instead. Its transparent glass artwork uses blue, violet and
amber accents: a waveform emerging from noise, dispersed particles gathering into
a coherent shape, and two short audio pulses separated by four codec tokens.
The decorative 192 × 128px WebP assets live in `public/research-icons/v2/`.

Offer two states: active two-tone fill and inactive gray outline. Use meaningful
body/detail planes for the second color; no decorative backplates or cloud crowns.
The `cloud` outline is one closed silhouette.
The Yo mascot glyph retains Fluffy's round glasses and bow tie; other original
interface symbols have no faces. Cloud silhouettes belong only to Yo, Cloud and the download tray.
Selection follows real `aria-current`, `aria-pressed` or
`aria-expanded` state; hover/focus provides a colored line without pretending
the control is selected. Primary action icons inherit the label color for
contrast. Keep authentic brand and publisher marks recognizable.
Paired SVG variants remain available as static assets under `/icons/`; there is no gallery page.
Edit `ui-icon-artwork.js` and `ui-icon-catalog.js`; `npm run icons:build` regenerates the registry,
manifest and exports before production builds.

## Validation

Review desktop, 390px/375px/320px phones, short landscape and enlarged text.
Check instant navigation, direct hashes, back/forward, same-topic selection,
focus restoration, menu dismissal, citation feedback, Fluffy, attention,
petting, sleep/wake, hidden-tab resume, reduced motion and quiet reading. Build
and runtime checks must pass. Keep screenshots out of the production bundle.

## Glass surfaces

Homepage reading panels use a nearly opaque, softly tinted surface that keeps
text readable over every sky. The header, dialogs and Yo menu retain translucent
glass. Above 960px the desktop glass tint strength is fixed at 1 in light mode
and 0 in dark mode. Header capsules use the shared 4px optical blur; dialogs
and the Yo menu use a 2px blur. The full-width introduction uses its translucent
sheen without filtering the moving sky. Demo floating capsules share the header
material over scrolling content; academic reading and plot surfaces remain
solid. Buttons keep their existing tinted tiers and focus treatments.

Chromium applies a size-aware SVG rim lens to floating capsules, with subtle
three-channel separation and a flat center. The animated navigation selection,
menus and dialogs use CSS glass without a lens to keep
compositing responsive. Filter images decode before attachment, and stale resize
results are discarded. The desktop selection remains 12px taller than the
navigation shell, centered with 6px overhangs and extending 8px beyond each
side of the active link. Its spring snaps under reduced motion. The current link
uses untinted clear glass with a fine rim reflection. Hover adds a soft tint
without a border. Hovered and selected labels use the theme's blue accent:
deep blue on light glass and pale blue on dark glass. The navigation shell
preserves that contrast regardless of the selected sky.
Keyboard focus keeps a visible outline. The original icon shapes use two tones
when selected. Icons have no drop shadow, and labels have no shadow or outline.
Below 961px use native frosted glass for the Demo floating capsules:
18px backdrop blur, a quiet translucent fill, a simple border and soft shadow.
Keep a sharp upper glint and a soft lower reflection with a 58% white fill.
Release lens maps and interaction listeners when entering this layout, and
restore the desktop lenses when returning to a wider viewport. Respect dark
mode, reduced transparency and browsers without backdrop-filter support.
Homepage header capsules and bottom navigation use 12px frosted glass on compact
screens, with surface deformation disabled. Hide the inner optical lens on phones.
Behind the compact bottom navigation, a full-width blurred gradient fades from
transparent above the bar to an opaque white at the bottom; dark mode uses the
corresponding dark background. The gradient does not intercept pointer input.
Use theme-appropriate ink on a clear, 50px-high selection in both themes,
with 20px icons above compact labels and a 66px
frosted shell around equal-width touch targets.
Let the selection grow with its cell, leaving up to 6px on each side; on the
smallest screens it can fill the cell to keep labels readable. The whole cell
is clickable. The mobile selection slides briefly without stretch or overshoot.
The navigation shell and selected pill use fully rounded capsule ends.
Keep all five destinations equally sized and their complete names visible.
The navigation labels use tight tracking and remain inside the selection. Reserve
document and safe-area space below content. Hide the homepage companion and
his action controls on phones, and stop hidden motion. Current section, hashes, history
and card controls drive the same indicator in both layouts.
Labels and focus outlines stay sharp. Body buttons, including welcome-page section links, paper resources and audio controls, use the middle glass tier: translucent tint gradients without backdrop blur, a fine translucent upper highlight, gentle convex shading and a soft tinted lower rim, giving a polished gemstone thickness without opaque white streaks. The lower edge is more transparent. Primary actions keep saturated blue and white labels for contrast. Colored buttons cast a small, dispersed tinted shadow. Use `data-glass-color="white|blue|green"` (green is #31D73F), or set `--glass-tint` for other colors; `--glass-opacity` and `--glass-lower-opacity` tune the fill. Compact screens use 18px frosted blur for these controls too. Highlights stay at the rim of floating capsules rather than
washing the whole pane white. The welcome page shows the identity and full
biography in the hero.
At compact widths the portrait and name still stack above the links and Biography.
A small companion floats at the bottom-right on desktop. Secondary reading cards
retain their narrower column.

Dark mode uses a dense neutral tint with a quieter highlight. Browsers without
a supported SVG backdrop lens retain CSS glass; reduced transparency and forced
colors use solid surfaces. Maps are cached by rendered size and regenerated after
settled size changes. Pointer and focus responses settle with a damped spring;
reduced motion and hidden tabs stop the response.

RSB and CoF share `PaperLayout`, `PaperHero`, `PaperSection` and `PaperCitation`,
with the base reading styles in `src/styles/paper.css`. Publication titles,
authors and BibTeX come from `publications.js`; author contacts and affiliations
come from `paper-authors.js`. Preserve each page's section anchors and resource
observers. CoF follows RSB's open layout, with no enclosing article card. Its
Results remain reachable through its chapter navigation, followed by a copyable arXiv citation.

RSB and CoF show “Quick links” and its resources together in one centered, quiet line. Each resource is a full-round capsule button with a visible translucent white fill, muted control labels and a soft shadow. On phones (≤720px), put the heading above a wrapping resource row. Keep paper links labeled and display code/model resources as 44px ghost icon buttons with accessible names. Every destination stays visible without horizontal scrolling. Resource SVGs use
the same automatic state and palette as homepage navigation: gray outlines at
rest, blue on hover or keyboard focus, and two-tone blue fills for active controls.
Hero icons are 18px and decorative beside visible labels. Floating resources use
the same artwork at their compact size. Keep original destinations and omit the
extra Listen to the samples / Explore results hero actions. Earlier generated
PNG explorations remain in `src/assets/rsb-quick-links/v1/` as design references.

Both pages follow the homepage's ice-white/blue tokens and system typography,
32px reading cards (28px on phones), translucent resource buttons and
liquid-glass floating header capsules on desktop and frosted capsules on phones.
Their abstract, citation, sample, figure and results card surfaces use the same
near-white blue tint (`#f7faff`) as homepage reading cards; scientific plot areas
and controls retain their distinct surfaces for contrast.
Use the six web type levels and the shared compact phone scale in `AGENTS.md`: body copy
is 15px, with 13px secondary text and controls on phones. Keep the
paper title, venue and authors legible, with resources grouped under Quick links.
RSB's abstract card spans the full section width like its method
and citation cards, with prose filling the padded content width and its visible narration
control. Figure captions sit below the figures, never over scientific content;
carousel and full-screen controls remain accessible. Both demos share the same
sample card (`AudioDemoIsland`): each dataset group lists its own samples and
methods, with method colors and hover explanations supplied by the page's data.
CoF's audio section adds a sampling-budget switch inside each sample card
header (4 NFE by default); the toggles stay in sync and keep the
pretrained and CoF post-trained variants side by side; switching the budget
keeps each group's sample position and remounts the cards onto the budget's
assets. All three segmented controls (sampling budget, Visualization On/Off,
View) share one flat capsule style: a short tinted track whose solid white
thumb slides between the options, the selected label tinted blue on top. Audio uses one sample card
per displayed sample and a quiet nested plot panel. Method controls wrap, keep
their original scientific colors, and expose their selected state: no leading
dots; selecting a chip dyes the whole pill with the method's own color via a
circle sweeping in from the left edge, and the fill stays across selected,
playing and finished states, the label turning white and the badge inverting
to white with a method-colored play or pause glyph (the CoF variants
therefore stay branch orange in every highlighted state). Selecting a
different chip also pulses it once: a 300ms spring up to 1.12 scale, then a
300ms settle with the same `cubic-bezier(0.34, 1.56, 0.64, 1)` curve, while
the dye, label and border colors resolve over 200ms. The CoF results Dataset
pills share the pop. Reduced motion skips the pulse. Playback and
pause glyphs are white on the method's own colored badge (the main playback
button uses the accent blue); sample expansion uses blue glass with
white labels. The Yo action panel opens by right-clicking the mascot, by the
focused keyboard context-menu command, or by the menu-icon trigger in the
control row beneath him; a chosen action briefly locks the other actions
(hinted with aria-disabled) so a fresh state cannot be flipped at once. Phones stack
the two spectrograms with their method labels and retain the same frequency/time
axes. Load failures surface as a single centered message over the active
canvas view. Narrow screens rework the sample card: tablets (<=960px) lay the
method chips into an aligned responsive grid with right-aligned play badges;
phones (<=720px) stack the card header, give the sampling-budget switch its
own full-width row, keep the chip grid (two columns, one at ~320px), stack the
View label above its track without in-segment icons, center the download link
under it, and drop hover tooltips. Playback, volume, downloads, method selection, plot switching and sample
pagination retain their existing behavior and lazy resource policy.

On RSB and CoF, the left floating capsule shows the complete paper title and
publication information from `publications.js`. The right capsule contains only
full-text links: Publication when available and a direct arXiv PDF. The two
capsules are the same height on desktop and have faint outer shadows. Repository
and model links stay in the original resource row. The capsules appear after their
respective sources scroll above the reading area and hide when those sources return.
On phones and in short landscape layouts, the resource capsule moves to the
bottom right with accessible icon labels and 44px touch targets.

Demo pages share a quiet left-side section ruler with one tick per actual section
link and no decorative intermediate ticks: pale short ticks with a darker
current-section mark. Hover and keyboard focus extend a tick in black and reveal
its section name. Native section links preserve hash navigation and history;
anchor offsets account for the floating paper capsules. On narrow or short
screens, collapse the ruler into a bottom-left section button with a dismissible
list, usable touch targets and Escape/outside-click dismissal. Keep tracking
lightweight and responsive to content reflow, including CoF chart switches.
The floating paper identity and reading capsules use the shared achromatic
liquid-glass lens, matched to their actual size and corner radius. Keep a clear
surface, soft highlights and shadows; use translucent color layers for legibility
over academic prose, without backdrop blur. Refraction applies only to the backdrop, with readable text
and one subtle gradient rim without duplicate contours or color dispersion. Preserve explicitly frosted compact glass and reduced
transparency fallbacks.

The homepage keeps its Fluffy companion with round glasses and a blue bow tie
in the bottom-right corner; RSB and CoF render no mascot companion. Section
destinations live in `demo-guide.js` and drive the section ruler. The companion
defaults to an edge-peeking pose: a clipped
native SVG head with round glasses leaning in from the right edge, showing only
one eye, one small gripping hand and a blue bow tie, plus a small “Hi” bubble
within the same button. Props stay hidden while he peeks. Click, Enter or Space
brings him fully into view with a short sideways entrance, and closing, Escape
or clicking away returns him to the edge. Hover and focus keep him quiet until
invited. The existing first-visit welcome dialog remains separate, and phones
continue to hide the homepage companion. Once invited, interactive controls
offer transient hover narration and keyboard-focus hints, while deliberate
requests receive polite feedback. Use a readable 16px speech bubble, Escape/outside-click dismissal and focus return,
with a control row beneath Yo holding a 36px menu-icon trigger on the left
and a 36px bye-hand control beside it; the Bye label reveals on hover and
focus. Reading content
settles him into static studying. Respect reduced motion and hidden tabs.
Keep all Yo speech conversational, including homepage hints. Use natural short
sentences with no semicolon breaks. Preserve the scientific meaning of any
summary without reading publication metadata or abstracts verbatim.

On the CoF page, Audio Samples come before the results workspace.
CoF results pair a five-metric vertical bar overview (Chart view) with a
single-metric Metric vs NFE curve explorer (Curves view) inside one white
rounded workspace. One control row follows the Results heading: Dataset
pills, the View toggle, and the Chart-only sampling budget trigger; the
trigger appears in Chart view and hides in Curves, while the Curves key
legend still names the selected NFE. Controls wrap as a group on narrow
screens. The sampling budget opens a popover
with the shared `DiscreteSlider`: six equally spaced stops (1, 2, 4, 8, 16,
24) on a slim ice-blue rail with a floating white readout thumb. The native
range input announces the real budget and supports pointer, touch and
keyboard input; Chart axes use actual NFE spacing. Keep the slider component
independent of CoF. The workspace opens in Chart view at 4 NFE. Keyword tags
use a flat translucent blue fill and blue border without lighting or
reflections.
In Chart view the legend is one row of method chips with `@budget` suffixes at
the selected budget; it lists Unprocessed first, WER's ring-chipped Clean
reference second without a suffix, then the four model variants. Hovering or
keyboard-focusing a legend entry highlights that method's bar across all five
charts and dims the rest; charts that lack the method stay unchanged. Put
values outside above the bars in ink, with the method chip inside
the bar's top edge; bars too short to hold the chip stack it under the value
just above the bar. Bars render a lighter tint of the method theme colour.
Metric hint labels with a dotted-underline affordance sit below each x-axis;
hover or keyboard focus reveals a short accessible explanation. The five
chart-view plots share one size and flow into one to five columns as the view
width allows: five per row on ultra-wide screens once the paper column widens
past 2000px, with a shorter plot so the bars do not turn tall and thin; three
per row on wide screens, two on medium screens and one on phones; a row that
does not fill its maximum stays centered.
Keep the results workspace focused on the charts without a numerical table or
source/download footer.
Every method owns a theme colour, shown saturated on its shaped monogram
chip: circle chips for Unprocessed, SGMSE+, StoRM and the WER plot's Clean
reference, a triangle chip for SB-VE and a square chip for OT-CFM. Bars render
a lighter tint of the same theme colour. CoF variants keep the base shape and
switch the letters to "Co", and take the branch's shared orange — `#ff7210`
marks on `#ff954c` bars, matching `statusColors.cof`/`barTints.cof` from the
2026-09-17 design, saturated slightly on 2026-10-20. Each bar reveals
its method, budget and value on hover, keyboard focus or tap. The active bar
restores full fill and draws a pure black outline, shared with its variant
pair when one exists.
The top legend explains the WER plot's ring-marked clean reference bar, so
every chart group shares one structure and the five x-axes align horizontally.
Order bars: Unprocessed, SGMSE+, StoRM, SB-VE, CoF (SB-VE),
OT-CFM and CoF (OT-CFM); the legend follows that order with Clean reference
second.
Positive-only bar charts use metric-specific y-ranges with a visible axis break
and exact values above the bars; metrics whose values cross zero retain the zero
baseline, including negative SI-SDR values. The WER plot renders the clean
reference as a dashed-outline reference bar so it reads as a level, not a
competing method.
Show either the bar overview or NFE curves, selected by one sliding switch
between the two mode labels; default to bars. Its checked state means NFE curves.
Keep dataset, metric and NFE selections when switching.
In Curves view the metric selector capsules live in the controls below the
budget row. One small caption below the chart explains the selected metric:
what it measures, its scale and which direction is better. Curve y-axes zoom
to the model curves so the CoF
and pretrained differences stay readable; references that fall outside the
zoomed range clamp to the plot edge with a direction arrow in their label, and
the Unprocessed reference carries no budget suffix. Curves are independent
of the sampling budget: no selection line and no permanent point labels;
every point stays hover and keyboard inspectable through tooltips and its
accessible label. The Curves panel opens with the same chip legend as Chart
view: references first (Unprocessed, SGMSE+@100, StoRM@100+1 with muted
suffixes), then the four variants. Hovering or keyboard-focusing a legend
entry, or any curve point, focuses that curve or reference line and dims the
rest. Baselines
keep their published budgets (SGMSE+ 100; StoRM 100+1); their
exact values stay reachable through the reference line tooltips and the Chart
view.
The sampling budget opens at 4 NFE.
Only the selected view is mounted. Dataset and budget controls update the
charts by fading the legend and plots out fully, swapping the content, and
fading back in while the card height eases to the new content height (instant
under reduced motion). The filter pills and the Curves metric capsules stay
steady and visible while that content fades, including when the selected
metric changes; on view switches the Chart-only budget row fades out before
the Curves metric row fades in.
Preserve raw evaluation values in the data; display SI-SDR with one decimal and
every other metric (including WER percentages) with two. Keep method colors
consistent in both views. Pretrained curves are solid in each method's own
tint (blue for SB-VE, purple for OT-CFM); CoF curves are orange dashed. Every
data point renders as its method's legend chip — the shaped monogram badge —
so the chart maps to the legend without a separate marker vocabulary.
NFE uses real linear spacing.
The CSV export endpoint remains available independently. Charts resize their coordinate
systems for readable phone labels and stack on small screens.

### Yo vector rendering and occlusion

Live Yo and the welcome Yo share a pure SVG surface, rebuilt from
the approved reference using a traced silhouette and 32 smoothly interpolated
color bands. No raster images, data-URI textures or elliptical dome approximation
are used in the live character. The original surface
bounds (23.56, 47, 152.89, 126), glasses and bow stay unchanged. The authoring
script is `scripts/build-yo-vector.py`; optional regeneration writes diagnostics
to the ignored `tmp/yo-vector-v2/` directory and is separate from production builds.
`scripts/verify-yo-artwork.mjs` takes an external reference PNG path and writes its
comparison metrics to the same temporary directory. Static SVG paint is cached; only
the parent pose, face and props update during animation.
The transparent page/browser brand cutout remains separate. Paint body first,
then face and wardrobe, then foreground props with gripping hands: raised coffee
and food must cover the bow. Retract outgoing props before introducing another.
A single requestAnimationFrame loop updates SVG transforms at the display cadence;
no sprite-frame swapping, per-frame turbulence/displacement or component renders.
Cache prop part references, hide inactive rigs, and stop motion while quiet,
offscreen, hidden or under reduced-motion preferences.

### Publication citation cards

Each Citations button opens a native modal dialog originating at that button,
with a Y-axis turn and translation into the center; close and Escape reverse
the flight back. A solid reading surface offers BibTeX, Chicago, APA and GB/T
7714 tabs with one sliding selection pill and format-specific plain-text copy.
Citation data stays tied to the publication metadata; GB/T online entries use
the current access date. Mouse hover near a corner gently presses that corner
away, while touch, central reading and reduced motion stay steady. Native modal
focus containment and focus restoration preserve keyboard access. Narrow screens
wrap citation text and allow scrolling, retaining 44px controls.

Demo return navigation appears after scrolling down, with separate Scroll to top and Return to home optical capsules. Compact screens stack them beside the chapter toggle and hide them while its menu is open or a figure dialog is open. A translucent reading veil with a faint dark tint fades below the floating header. It appears while either header capsule is visible.

On phones, homepage publication actions keep Demo and the main paper labeled;
secondary arXiv, source code and citations become 44px ghost icon buttons.
Reading-card titles use 22px and the contact address uses 15px; body copy stays
15px and essential action labels stay at least 13px, except the compact bottom navigation
labels, which use 9px as requested. Desktop styling is unchanged.

### Phone audio browser and floating player

At ≤720px, RSB and CoF replace the sample-card carousel with a quiet list:
one row per audio ID, with its SNR/T60 metadata. The ID rows stay white;
expanded method panels use a pale blue (#edf4ff) fill and a fine blue top
separator. A row opens a two-column method chip grid with the shared disclosure
spring; selecting a chip starts the shared player. CoF keeps one
sampling-budget switch per dataset (4 NFE by default). All rows start closed,
and expansion alone requests no audio. Above 720px, keep the existing audio
cards, tables, pagination and visualization controls.

The phone player floats at the bottom-right, clear of the bottom-left chapter
controls. A wrapped track ID, dataset/budget and selected method identify the
recording. Progress and elapsed/total times precede a row of 44px icon controls:
play/pause, volume, spectrogram, waveform, WAV download and minimize. The volume
button opens an explicit touch-accessible 0–200% slider. Visualization buttons
expand an upper panel with a downward collapse arrow, using the shared
disclosure spring. Only that panel scrolls
on short screens; transport remains reachable. Waveforms use the existing Worker,
and spectrograms use static AVIF assets. Hiding visualization releases its view
once the collapse finishes, without stopping playback.

Minimize leaves exactly two round buttons inside a frosted (18px blur) capsule
to the left of the paper-resource capsule, which stays at the far right:
play/pause and expand. The shared `maximize` / `minimize` SVG icons use
opposing northeast/southwest arrows pointing outward / inward, respectively.
Restoring it preserves the source, position, volume and
visualization selection. Close stops playback and restores focus to the source
chip. Reserve bottom document space for the current player height. Phones do
not load all samples; switching layouts disposes the outgoing audio graph.

Reading-card secondary actions in Publications and News use
transparent outline capsules with blue borders and a light blue hover/focus fill.
They have no raised glass layers or resting shadows. Blue primary actions remain
filled. Publication resource pills drop the border and keep quiet gray labels
that turn blue on hover or focus. Abstracts stay fully hidden behind TLDR lines;
plain text buttons labeled Expand and Collapse sit inline after the TLDR or the
abstract and carry no icon, capsule or resting shadow.

Awards end with the visible topic tag and have no detail toggle.
Contact research profiles retain their committed full-width glass rows,
platform icons and right arrows. Remove only their shadows. Keep the ORCID
identifier visible and all actions at least 44px tall.

Above 960px the homepage identity and primary navigation share an optical
surface with 4px backdrop blur. At compact widths the bottom navigation retains
its 12px frosted tier. Publication venue labels are flat, softly tinted tags
with 6px corners, without glass or shadows; CoF's tag reads arXiv.

MiSans Latin is the global default across the homepage and both paper Demos.
The official Latin variable cut is bundled as WOFF2 under public/fonts with
Xiaomi's license and source attribution. The complete CJK font stays out of the
page load; Chinese award tooltips use the system CJK fallback. Preload the shared
face and use font-display: swap; retain the system fallback and monospace code
styles.

Calibrate weights to the bundled MiSans Latin variable axis: prose 360,
controls and secondary emphasis 420, headings 540, and the display name 550.
Avoid the previous system-font 700–800 weights, which approach MiSans Heavy and overpower the page.

Publication Demo links exchange their two native sparkle shapes once over 360ms
on each pointer entry or keyboard focus. Exchange their sizes as well as positions
so the final silhouette matches the starting arrangement. Keep the outline stroke
width constant during scaling. Hold the final pose until pointer/focus
leaves, then reset; do not loop or replay while still hovered. Clicks follow the
real href immediately. Reduced motion skips the effect. Cancel animations on
unmount or pagehide, including browser Back reuse.

Awards' Chinese-name hover tips follow the pointer, centered 10px above it.
Clamp the bubble within the reading paragraph and the viewport's upper edge.
Keyboard focus positions the same tip above the event text. Keep the normal
text cursor and update pointer positioning without component render state.

Citation dialogs begin with “Cite this paper”, without a paper/year kicker.
Unselected format tabs are transparent; only the sliding selection has a white
surface. The copy action crossfades its native copy icon into a green check
with a spring scale while the label swaps from Copy to Copied, then both revert
after about 1.4s; the copied surface takes the shared green confirmation tint.
Format-specific context remains in its accessible label, with feedback in the
separate status text. Paper BibTeX copy buttons use the same confirmation.

Homepage secondary Explore more links use white capsules with a thin #E8E8E8
border, minimal neutral shadow and #F5F5F5 hover fill, without glass reflections.
Keep the blue primary link filled. Both Demo pages use transparent outline
keyword tags without shadows or reflected light. Both section headings and their
section navigation labels read “Key Words”.

Demo audio methods rest on white with thin gray outlines; selected and playing
methods keep white labels on their method-colored fill. The main play button
uses the primary blue. Previous/next sample controls use opaque white surfaces
with visible soft shadows, and pale blue fill with a blue border on hover.

Demo Quick links share the sample-navigation shadow. Their resource row wraps
with visible overflow so lower shadows are not clipped by a scroll container.
