# Precomputed source intelligence

## Follow-up: focus landing page links on examples

- [x] Keep only Examples/GitHub hero actions; send setup intro to the internal examples page.
- [x] Remove outdated documentation navigation and feature links; retain security/session/migration links.
- [x] Keep only footer socials; add React/Angular OIDC alternatives; fix Keycloak import and API caption.
- [x] Verify TypeScript, lint, formatting, build, and desktop/mobile rendering and links.

Landing page link/copy update complete. Hero actions now link internally to Examples and externally
to GitHub; its provider logos are informational. Generic header Docs links, provider/setup guide
links, and the four requested feature-documentation CTAs were removed. The setup prompt itself still
uses the current GitHub examples/AGENTS guide. Security, auto logout, session restoration, and
keycloak-js migration links remain. The footer now contains GitHub/Discord/npm only. Browser-side
OIDC alternatives include react-oidc-context and keycloak-angular; the Keycloak utilities snippet
imports `oidc-spa/keycloak-utils`, and the architecture diagram uses the requested OAuth-protected API
caption and allows any token-validation library.

TypeScript, formatting, production build and diff checks pass; lint has only the same three existing
warnings. Chrome desktop/mobile checks validate the two hero destinations, the exact allowed set of
documentation links, removal of old CTAs, new alternatives, socials-only footer, import sample, copy,
mobile menu, no horizontal overflow, and real navigation to Examples. Visual snapshots confirm the
longer API caption fits both layouts. Temporary check: `/tmp/oidc-layout-check/landing-links.mjs`;
screenshots `landing-links-{desktop,mobile}.png`, `landing-footer-{desktop,mobile}.png`; build log
`landing-links-build.log`. No dependencies, commit, or deployment added.

## Follow-up: highlighted default source

- [x] Extract `highlight:<path>` from descriptions and generate a validated `defaultSource`.
- [x] Use the example's default on entry and stack switches; preserve explicit source links.
- [x] Cover route groups, missing/unsafe paths, Markdown preservation, and legacy fallbacks in tests.
- [x] Refresh generated examples and verify typecheck, lint, production build, and browser navigation.

Highlighted defaults complete. `scripts/sync-examples.ts` now retains the optional `highlight:<path>`
suffix as `defaultSource`, validates it against the source manifest before replacing output, and
omits it from description Markdown. Legacy descriptions retain the existing safe fallback. The
`/examples` redirect, bare example URLs, and stack switches use the curated file. Explicit `?source=`
links win, and clicking the current example preserves its selected file.

Fresh sync generated all 13 examples from `9a079fc9a3478ef9adfc67583f98d9d17026f2c3`, reusing the
cached type analysis. All 41 Node tests, TypeScript, formatting and production build pass; lint has
only the existing three warnings. Production Chrome verifies every example's bare-URL default,
entry redirect, README overrides, switching from README to another stack's highlighted file, route
groups, and source navigation preserving description/iframe. Temporary check:
`/tmp/oidc-layout-check/default-source.mjs`; build/sync logs: `default-source-build.log` and
`default-source-sync.log` in that directory. Generated output remains ignored; no dependencies,
commit, or deployment added. Dev server: `http://localhost:3009`.

## Follow-up: reveal workspace on interaction

- [x] Align a clipped source pane below the sticky header when scrolling or using file navigation.
- [x] Keep already visible panes stable; avoid loading/restore-triggered scrolling and repeated animations.
- [x] Respect reduced motion, stacked mobile panes, and short viewports.
- [x] Use pointer entry or frame focus for the iframe: cross-origin scrolling stays in the child document.
      Optional preference question was sent; pointer entry was used as the stated default.
- [x] Verify alignment, scrolling, file navigation, restoration, and iframe interaction in Chrome.
- [x] Run typecheck, lint, formatting, focused tests, and production build.

Workspace alignment complete. `use-workspace-alignment.ts` handles input intent, sticky-header
clearance, reduced motion, and deduplicated smooth scrolling; `workspace-scroll.ts` contains the
bounded alignment calculation. File clicks wait for the router to commit the new source, so scroll
restoration cannot cancel the reveal. Code loading, reload, history, and auth restoration don't
initiate alignment. The iframe has no interception overlay: pointer entry or child-frame focus reveals
it, and focus detection ignores leaving the browser. Pane heights are capped for short viewports.

Validation: all 39 Node tests, TypeScript, formatting and production build pass; lint has only the
same three pre-existing warnings. Production Chrome checks pass for real wheel scrolling, stable
visible panes, folder/file clicks, retained description/iframe, reload restoration, keyboard/reduced
motion, stacked mobile panes, and short viewports. Independent native cross-origin iframe checks
confirm that the first mouse click and touch tap reach their controls while focus reveals the pane.
Temporary scripts: `/tmp/oidc-layout-check/workspace-alignment.mjs` (pointer-entry automation disables
Chrome process isolation to avoid Playwright's cross-process hover routing issue; same-origin security
is still asserted) and `iframe-focus-alignment.mjs` (default Chrome settings, mouse and touch).
Build log: `/tmp/oidc-layout-check/workspace-alignment-build.log`. No dependencies added, commit,
or deployment made. Development server: `http://localhost:3009`.

## Follow-up: VS Code Modern themes

- [x] Match server-rendered syntax to the inherited Dark+/Light+ token rules and Modern editor colors.
- [x] Scope the official Modern palette to the explorer: canvas, tree, tabs, status bar, selection,
      line numbers, focus accents, and portaled type/completion panels. Preserve site branding elsewhere.
- [x] Verify TypeScript, formatting, lint, existing tests, and production build.
- [x] Check both themes in Chrome, including type popups, optional editing, and navigation preservation.

Modern themes complete. The palettes are scoped in `src/index.css`; server syntax data lives in
`src/lib/source-themes.server.ts`. Both themes inherit the official Plus token rules, as VS Code does.
Chrome production checks verify canvas/tree/tab/status colors, syntax tokens, portaled type panels,
real `user.` completions in each theme, source navigation with description/iframe preservation, and
mobile overflow. Theme switching reuses source markup. The definition-navigation regression also passes.
All 35 Node tests, TypeScript, formatting and production build pass; lint has only the same three
existing warnings documented below. Client bundle audits pass; no new dependencies or client analysis.
Temporary checks: `/tmp/oidc-layout-check/modern-theme.mjs` and `definition-navigation.mjs`;
screenshots `modern-dark.png`, `modern-light.png`, and `modern-*-editing.png` in that directory.
Build log: `/tmp/oidc-layout-check/modern-theme-build.log`. No commit or deployment made.

## Follow-up: interactive hover and definitions

- [x] Keep the type popup open while crossing from code to popup, reading/selecting it, or focusing links.
- [x] Generate local symbol/type definition targets at build time; exclude dependencies outside the example.
- [x] Link displayed type names and definitions to files/lines in the explorer, including same-file targets.
- [x] Support definition navigation in the optional editor without remounting the preview or description.
- [x] Verify hover traversal, keyboard access, navigation/history, target highlighting, tests, and build.

Follow-up complete. Interactive type panels use a nonmodal Popover and a convex pointer corridor
(`src/lib/hover-bridge.ts`), including the editor's native hover. The generator emits optional local
symbol/type targets in existing records. Alias symbols preserve names such as `User_client` rather
than exposing TypeScript's anonymous `__type`. Imported symbols/re-exports resolve to their declarations;
targets outside the example manifest are omitted. `source-type-info.tsx` renders linked type names and
definition links. Navigation uses `?source=...#L<line>C<column>`, reveals/highlights the line within the
code pane, and preserves document scroll, cached description, and iframe. Repeat same-target actions
explicitly reveal the line again. Keyboard-opened panels focus their links and restore code focus on Escape.

Validation: all 35 Node tests, TypeScript, formatting and production build pass. Chrome checks against
development and production pass for slow pointer traversal, text selection, linked type/symbol targets,
same-file/cross-file navigation, hash reload/history, F1 focus/Escape, editor links, no eager editor
download, and iframe/description preservation. Temporary regression script:
`/tmp/oidc-layout-check/definition-navigation.mjs`; screenshot `definition-popup.png`; build log
`definitions-build.log`. Lint has no errors (the inherited iframe warning, an analyzer-local pure helper,
and the intentional effect trigger for repeat same-target navigation produce warnings).

## Objective and constraints

Add accurate type/documentation hover to the existing RSC source viewer, followed by optional local
editing with precomputed member suggestions. Initial examples rendering stays fast. TypeScript,
dependency analysis, Markdown, and syntax highlighting stay off the client. Changes never update
the live iframe. Suggestions describe the original snapshot; invalidate them when edits make them
unreliable. Do not promise arbitrary live type checking.

## Plan

- [x] Inspect source snapshots and prove dependency/type resolution on TanStack Start.
- [x] Generate hashed, per-file semantic artifacts in isolated build-only project directories.
- [x] Extract hover signatures/documentation, source ranges, and scoped member completion data.
- [x] Add deferred per-file metadata loading and hover to the existing server-highlighted viewer.
- [x] Add a lazily loaded local editing mode with precomputed completion UI and reset.
- [x] Preserve highlighting where valid; invalidate semantic anchors after unsafe edits.
- [x] Integrate generation with sync/build and document supported languages and limitations.
- [x] Test type accuracy, scope/narrowing, hashes, edit invalidation, and dependency isolation.
- [x] Verify Chrome behavior, network/bundle costs, navigation, iframe preservation, and build.

## Handoff

- Example snapshots: ignored `public/example-sources/<id>/`; metadata: `src/lib/examples.gen.ts`.
- Never install dependencies into public snapshots: they are served as source downloads.
- Viewer: `src/components/examples/source-editor.tsx`; RSC output:
  `src/components/examples/example-content.server.tsx`; source loader:
  `src/routes/examples.$example.index.tsx`. Keep description caching and iframe mounting intact.
- Existing Chrome tooling: `/tmp/oidc-layout-check/node_modules/playwright/`.
- Development server on port 3009; stale SSR after HMR sometimes requires a restart before checks.
- Baseline: clean working tree, 26 Node tests.

## Current implementation

- `scripts/generate-source-intelligence.ts` installs isolated dependencies under
  `.cache/source-intelligence/<id>` with scripts disabled, copies inert source, and uses the root
  TypeScript 6 compiler API. It honors each project's tsconfig/options, imports, and dependency versions.
- Default generation has analyzed all 13 examples. TanStack Start: 20 files, 1,286 hover ranges,
  no semantic diagnostics. `user` is correctly narrowed from `User_client | undefined` to `User_client`;
  its four client properties are present in completions.
- Artifacts are ignored `public/example-intelligence/<content hash>.json`; each includes normalized
  source, source hash, deduplicated signatures/docs/member sets, identifier ranges, scoped bindings,
  and conservative edit zones. The small server-only index is ignored `src/lib/source-intelligence.gen.ts`.
- Unsupported Vue/Angular templates are untouched. Some React Router/Nuxt files need framework-generated
  types; they are marked partial and unresolved `any` symbols are omitted.
- Frontend first pass: `source-document.tsx` defers metadata until hover/edit intent, validates hashes,
  delegates static hover from Shiki token offsets, and lazily imports `source-scratchpad.tsx`.
- Scratchpad uses CodeMirror core/custom completion sources, with no language grammar extension.
  Original highlighting is carried as decorations; edited spans lose stale highlighting. Structural
  edits pause semantic hints until reset or a complete undo to the original document.
- Chrome development checks pass: actual hover/type popup, no metadata/editor downloads before intent,
  no editor downloads for hover, real character-by-character `user.` typing and member selection,
  reset, structural invalidation, description/iframe preservation, source navigation, and mobile overflow.
- CodeMirror state/view singletons are pinned via workspace overrides; mismatched versions were fixed.
  No language grammar is installed. The optional editor chunk is ~105 KB gzip and stays out of initial
  static imports; the bundle audit rejects TypeScript, Monaco, and JS grammar imports on the client.
- All 32 tests, TypeScript, formatting, and lint pass, with only the inherited iframe sandbox warning.
- Fresh full sync passed against commit `9a079fc9a3478ef9adfc67583f98d9d17026f2c3` on `v11_overhaul`.
  The current index covers 300 source files across all 13 examples, sharing 214 unique artifacts.
  Total generated JSON is ~11.7 MB raw / ~2.17 MB gzip; only the selected file is fetched on intent.
- Full `pnpm build` passes and reuses cached analysis for all 13 projects. The final incremental Vite
  build also passes after the keyboard-selection fix. Build logs:
  `/tmp/oidc-layout-check/source-types-final-build.log` and `source-types-latest-build.log`.
- Production Chrome checks pass for hover, deferred requests, real `user.` typing/member acceptance,
  reset, structural invalidation, light/dark mode, F1 selection inspection, source navigation,
  description/iframe preservation, and mobile overflow. No browser errors. The earlier source-loader
  navigation regression suite also passes against production (Back/Forward/revisits reuse cached RSC).
- First hover fetches one artifact (~28.5 KB raw for the Account example) and no CodeMirror. Editing
  reuses that artifact and loads the ~105 KB gzip editor chunk separately. The initial viewer fetches
  neither. Build audits keep TypeScript, JS grammars, Markdown, and Shiki off the client.
- Temporary browser checks: `/tmp/oidc-layout-check/source-types-browser.mjs`; screenshots:
  `type-hover.png`, `type-completion.png`, `type-editor.png`, `type-mobile.png`.
- Commands should use `node_modules/.bin/*` while developing. `pnpm exec` briefly auto-installed after
  dependency changes and ran the existing sync script. Upstream now appends `highlight:<path>` after
  the ordering suffix. The sync parser now tolerates that optional hint and omits it from display
  descriptions; its regression test and fresh complete sync pass.
- Do not build while running browser checks against dev: `.output` changes can trigger reloads.
  Restart dev after UI changes before hydration checks; cached SSR can otherwise send old markup.
- Temporary generation log: `/tmp/oidc-layout-check/source-types-generation.log`.

## Status

Implementation complete. The default viewer remains read-only and server-highlighted; optional
local edits never change the preview and are discarded on file navigation/reload/read-only exit.
Structural edits pause hints; Reset or undoing the entire buffer to the original source restores them.
Direct member completion and ordinary TS/TSX/JS hover are supported. Vue/Angular template language
services, framework-generated virtual types, chained-expression inference, and analysis of newly
declared variables remain future extensions, outside this snapshot-based implementation.

The generated npm download snapshot was restored after build verification to avoid an unrelated
tracked change. No commits or deployment were made. Development server: `http://localhost:3009`.
