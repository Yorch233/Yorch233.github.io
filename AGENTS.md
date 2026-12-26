# Repository guide

## Git workflow

- Write commit subjects and bodies in English. Use Conventional Commit prefixes
  such as `feat:`, `fix:`, `docs:`, `refactor:`, `test:` and `chore:`.
- `gitea` (`https://gitea-yorch233.iepose.cn/yorch233/Yorch233.github.io.git`) is
  the private development repository. Check the actual branch tracking configuration
  before pushing; development saves belong on `gitea`.
- When the user asks to save or submit development code, commit locally and
  push to `gitea`.
- `origin` (`https://github.com/Yorch233/Yorch233.github.io.git`) is the GitHub
  Pages deployment repository; its workflow deploys the site automatically.
- Push to `origin` only when the user explicitly requests deployment. Routine
  development saves must not push to GitHub.
- Every deployment push to `origin` follows this workflow: run end-to-end
  functional tests; perform visual testing, including light and dark modes and
  required responsive layouts; start (or keep running) the dev environment so
  the user can test and explicitly confirm; only after that confirmation, push
  to GitHub for deployment.

## Collaboration and independent judgment

1. Check for false premises, logical gaps and missing information first.
2. Exercise independent judgment rather than agreeing automatically.
3. Verify sources for data, people and conclusions whenever possible.
4. Correct inaccurate statements directly, with evidence and relevant risks.
5. Point out overlooked variables, costs and cognitive biases.
6. Write this document entirely in English, including headings and comments.

## Project documentation

Keep the existing Astro static site and native Preact islands. Use the
[documentation index](docs/README.md) to find each frontend view and component.
Read the relevant page and feature notes before editing that area. Place new
code by the layering in [the architecture notes](docs/architecture.md) and
follow [the conventions](docs/conventions.md) for naming and imports. Shared
visual and interaction rules live in [the design guide](docs/design.md), and
performance budgets and loading rules in
[the performance guide](docs/performance.md).
Check source before recording current behavior and distinguish durable
requirements from implementation details.

## UI components

Use [UI SDK](https://ui-sdk.dev/docs/web-components) for interactive components.
Use [shadcn/ui](https://ui.shadcn.com/docs/components) as the default implementation
reference for component structure, APIs, accessibility, and interaction states.
Adapt those patterns to Astro, Preact, and the site's design tokens. Keep native
links and buttons for simple actions. Share reusable controls, load optional SDK
features on demand, and verify both initial and interaction costs.

## Work and verification

Keep the user's dev server running during incremental edits and use hot updates.
Do not stop dev for verification; run production builds alongside dev and use dev-targeted checks or a separate preview port.
Keep Vite's dev and build dependency caches separate so builds cannot invalidate
modules already referenced by an open dev page.
During iterative visual edits, apply changes and hot updates first. Defer test
runs until the user asks for verification or the work is ready to commit; run
the required checks below before committing.

Prefix shell commands with `rtk`; use `rtk proxy` for unsupported commands.
Preserve existing user changes. Before rewriting history, create a backup outside
this repository, inspect all local and remote references, preserve current work,
and protect remote updates with explicit expected commit IDs in force-with-lease.
Keep design-process files, GUI screenshots and editor metadata out of version
control. Follow `.gitignore`; do not force-add excluded local material.
Follow the Git workflow above for commits
and pushes: development saves go to Gitea; GitHub requires explicit deployment.

- Code changes: `npm run build` (includes `astro check`), `npm run lint`,
  `npm run test:unit`, then `git diff --check`.
- Homepage interaction or shared runtime changes: run the matching Playwright
  spec from `tests/e2e/` (rsb, welcome, home, mascot, demo-nav, cof)
  with `npx playwright test tests/e2e/<file>`, and the full `npm run test:e2e`
  before considering the work done. It builds the site and exercises the
  production preview in `dist/`; `npm run test:e2e:dev` targets the dev server
  for quick iterations. Check desktop, portrait/narrow phone, short landscape
  and zoomed layouts; no horizontal overflow, usable scrolling, focus, routes,
  Back/Forward, menu dismissal, Fluffy, floating position and reduced motion.
- Changes to discrete Yo transitions: `npx vitest run tests/unit/yo-state.test.ts`.
- CoF results changes: `npx vitest run tests/unit/cof-results.test.ts` and the
  CoF e2e spec (`npx playwright test tests/e2e/cof.spec.ts`).
- Audio changes: the RSB spec (`npx playwright test tests/e2e/rsb.spec.ts`)
  covers lazy hydration, on-demand methods, Worker waveforms, static
  spectrograms, playback and download URLs.
- 404 page changes: `npx playwright test tests/e2e/not-found.spec.ts` covers
  the 404 status, every destination link, and the layout checkpoints.
- Performance: budgets live in `performance.budgets.mjs` and are explained in
  [the performance guide](docs/performance.md). Changes to homepage scripts or
  styles, islands, routes, files under `public/`, or dependencies must run
  `npm run test:performance` (build, bundle and asset budgets, runtime budgets).
  Run `npm run test:lighthouse` before a deployment. Lower a gate in the commit
  that improves its metric; raise one only with a note in the budgets file and
  in the guide's findings.
- Documentation only: consistency review and `git diff --check` suffice.

Use CodeGraph for structural discovery when available; exact text searches
use `rg`. Treat indexed context as navigation, with source/build/runtime
checks establishing actual behavior. If no index is available, inspect
known files; ask before creating a persistent index. Do not block ordinary
work on optional indexing or delegate merely to locate files.

## Versioning

Current project version: `26.1226.1`.

Use CalVer `vYY.MMDD.R` for official releases. Use the release date in
AOE (UTC−12) and a two-digit year, two-digit month and two-digit day.
Start R at 1 each day and increment it only for another successful production
release that day, including a hotfix. For example, after 100 internal builds
the first release on December 25, 2026 is `v26.1225.1`. A second release that
day is `v26.1225.2`.

The one-time migration numbered each historical commit by its original Git
committer timestamp in AOE, starting at 1 each day. Ties follow topological
order with parents first. This migration ended at `v26.1224.6`. Only official
releases advance the version from then on.

Keep the current version for development commits, local builds, previews,
tests and Gitea pushes. Before an authorized GitHub Pages deployment, check
successful production deployments for the release day and prepare the next
version in the release commit. Failed or cancelled deployments consume no
number. Reuse the candidate on retry if the date and latest release are
unchanged. Recheck before pushing and follow the deployment approval rules above.

Update the current version here, `package.json` and both root version entries
in `package-lock.json` together. Omit the leading `v` in these files. Keep
MMDD padded here and in release labels. npm requires numeric components
without leading zeros, so store `26.105.1` for `v26.0105.1` in both JSON files.
Leave dependency versions untouched.

Keep the footer repository and version consistent with the project. Its
last-commit date comes from Git at build time in AOE (UTC−12). Build the
committed revision and leave that date independent of the release date.
