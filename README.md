# oidc-spa landing page

https://www.oidc-spa.dev

It's built with [TanStack Start](https://tanstack.com/start), [Vite](https://vite.dev), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) (Base UI).

```bash
git clone https://github.com/keycloakify/www.oidc-spa.dev
cd www.oidc-spa.dev
pnpm install
pnpm dev
```

`pnpm install` runs the examples sync script, which requires Node.js 24 and Git. It fetches
only the latest commit's `examples/` directory from `keycloakify/oidc-spa` on `v11_overhaul`.
You can refresh it manually with `pnpm sync:examples`, including when pnpm skips lifecycle
scripts because the installed dependencies are already up to date.

The generated files are git-ignored:

- `public/example-sources/`: example source files, without the upstream `.git` directory.
  This separate URL prefix keeps source `index.html` files from shadowing the site's example pages.
- `public/examples-icons/`: deployment favicons, falling back to this site's favicon when missing.
- `src/lib/examples.gen.ts`: metadata ordered by the suffix in each example's `package.json`
  description, with Markdown descriptions, default source paths, icon URLs, complete relative file lists,
  and URL helpers.
- `src/lib/explorer-icons.gen.ts` and `src/assets/explorer-icons.gen.svg`: trimmed Material Icon Theme
  associations and a shared SVG sprite containing only icons needed by the examples.

An example description may end in `(<ordering>) highlight:<relative file path>`. The sync script
stores that validated path as `defaultSource` and omits the hint from the displayed Markdown.
Opening an example or switching stacks uses its highlighted file; an explicit `?source=` overrides
it. Descriptions without a hint keep the README/oidc/package fallback. Invalid hints fail the sync
before it replaces the previous snapshot.

The file tree uses [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme)
file and open/closed folder icons, compact rows, and indentation guides. Its package is a build-only
dependency. Example sync and `pnpm build` regenerate the subset; `pnpm sync:explorer-icons` refreshes
it without fetching examples. Vite fingerprints the sprite as a separate cacheable asset, shared by
the tree and active file tab. No icon-theme generator runs in the browser. The upstream MIT license
is included at `public/material-icon-theme-LICENSE.txt`.

The script loads `.env` and uses `GITHUB_TOKEN` when set. An exported environment value takes
precedence over the empty declaration in `.env`; keep the token value in your shell or deployment
environment. Upstream code is copied without running its install scripts.

The examples workspace uses `/examples/<id>?source=<relative path>`. Descriptions and syntax
highlighting are rendered through TanStack Start RSC; their parsers stay on the server. Source
contents are bundled as server data by `scripts/example-sources-plugin.ts`, so deployed server
functions do not need access to the repository's filesystem. Only manifest-listed paths are accepted.
Navigation renders the workspace immediately while its description and highlighted source stream
into independent loading boundaries. The example route caches its description separately from the
source-dependent index route, so selecting a file only requests that file's highlighted content.
Both use the router's cache while their build snapshot remains unchanged: returning to a cached file
or example reuses its RSC payload. Selecting another source file keeps the description and live iframe
mounted; content failures stay inside their panels so the rest of the workspace remains usable.
Interacting with a clipped source pane (scroll gestures, keyboard scrolling, or file-tree navigation)
smoothly reveals it below the sticky header. A clipped preview is revealed on pointer entry or frame
focus because cross-origin iframe scroll events stay in the embedded document. Already visible panes
stay in place; reload, history, and sign-in restoration do not trigger this alignment. Reduced-motion
preferences are respected, and the panes fit short viewports as well as stacked mobile layouts.

The iframe login bridge saves the page's scroll position in session storage before leaving for
sign-in and restores it once OIDC finishes the return flow. The snapshot is used only once and
only for the exact examples URL; ordinary refresh and history restoration stay with the router.

The source explorer follows VS Code's [Dark Modern](https://github.com/microsoft/vscode/blob/main/extensions/theme-defaults/themes/dark_modern.json)
and [Light Modern](https://github.com/microsoft/vscode/blob/main/extensions/theme-defaults/themes/light_modern.json)
palettes, scoped to its workbench and type panels. `src/lib/source-themes.server.ts` uses their
inherited Dark+/Light+ syntax rules with the Modern editor canvas colors. Both token palettes are
rendered on the server; switching the site's theme only changes CSS, without fetching source again.

Type information for TypeScript/TSX and JavaScript files is generated by
`scripts/generate-source-intelligence.ts`. Hover an identifier to see its original inferred type
and documentation; selecting an identifier and pressing F1 also opens its type panel. Metadata is
requested per file on intent, independently of source rendering. Each artifact has a content-addressed
URL and is checked against the exact normalized source hash. The type compiler never runs in the browser.
Type panels remain open while moving onto them or selecting their text. Displayed type names and
definition links open local declarations in the explorer and highlight the target line. Locations are
preserved in the URL as `#L<line>C<column>`, with no description or iframe reload. Definitions inside
dependencies outside the example's file list are omitted.

**Try editing** lazily loads a local CodeMirror editor with precomputed member suggestions. Typing
`user.` in an existing block's whitespace, or editing an existing member expression, can show its
original properties. Ctrl+Space opens the completion menu; arrows and Enter select a suggestion.
Edits do not update the iframe, and Reset restores the original source. Editing declarations, guards,
or other structure pauses type hints until Reset or a full undo. New or edited text loses its old
syntax colors; unchanged spans retain server-generated highlighting. No client language grammar or
TypeScript language service is loaded. Returning to read-only mode discards local changes.

Generation runs after example sync and before builds; `pnpm sync:source-types` reruns it independently.
It installs each example's declared runtime dependencies and type packages in ignored, private
`.cache/source-intelligence/<id>` directories with install scripts disabled, honoring project aliases
and compiler options. It uses this site's pinned TypeScript compiler API. Resolved dependency locks
and analysis fingerprints are cached, so unchanged builds reuse the artifacts. The initial generation
needs network access. Remove an example's private cache to resolve its dependency tags again.

The ignored `public/example-intelligence/` contains per-file JSON artifacts; the ignored
`src/lib/source-intelligence.gen.ts` is an index bundled only on the server. No dependencies are
installed in the publicly served source snapshot. Vue/Angular templates and framework virtual files
are outside this first implementation. Incomplete project types are marked in the artifacts;
unresolved `any` symbols have no hover. Suggestions reflect the original source rather than arbitrary
live edits, and cover direct identifier members rather than newly inferred chains or imports.

Home and Examples own separate layouts. Home keeps a continuous bordered frame visible while
its lazy content loads, and its footer appears with that content. Examples keeps its wide
workspace and has no footer. The document reserves scrollbar space across both layouts.

The landing page remains prerendered. Examples render on request so direct links show the selected
file immediately; every example remains in the sitemap. See [EXAMPLES_OVERHAUL_PLAN.md](./EXAMPLES_OVERHAUL_PLAN.md)
for the implementation checklist and validation notes.

`pnpm build` fetches the npm monthly download count once before compilation. The header renders
this snapshot in its initial HTML, without fetching statistics in the browser or at request time.
`src/lib/npm-downloads.gen.ts` is intentionally committed so builds can use the last committed
count if npm fails or takes longer than five seconds. Commit refreshed snapshots to keep that
fallback current. Run `pnpm sync:npm-downloads` to refresh it manually;
`pnpm dev` uses the existing snapshot. The tooltip shows the snapshot's actual reporting dates.
