# Example explorer: Material icons and VS Code styling

## Goal and constraints

- Make the source navigator easier to scan with Material Icon Theme file/folder icons.
- Preserve fast page loading, RSC highlighting, read-only source, and the mounted live iframe.
- Resolve icon associations during sync/build; ship only the required SVG assets and compact mappings.
- Keep theme generation and its dependencies out of the browser bundle.

## Checklist

- [x] Inspect the existing file tree, editor tab, sync/build scripts, and upstream icon package.
- [x] Add Material Icon Theme as a build-only dependency and preserve its license.
- [x] Generate a subset SVG sprite and file/folder mappings from the actual example manifests.
- [x] Wire generation into example sync and production builds; document generated files.
- [x] Apply icons, open/closed folder states, compact rows, indentation guides, and selection styling.
- [x] Use matching file icons in the active editor tab.
- [x] Test associations and generated asset integrity; run TypeScript, lint, formatting, and build checks.
- [x] Inspect desktop/mobile and light/dark layouts in Chrome; verify navigation and iframe preservation.
- [x] Verify asset size/request count and that theme/compiler libraries stay out of client bundles.

## Handoff notes

- Repository: `/Users/joseph/github/www.oidc-spa.dev`.
- Icon source: `material-icon-theme` 5.41.0, the official npm package of PKief's Material Icon Theme.
- Its npm README documents `generateManifest()` and SVGs under `icons/`; the package is MIT licensed.
- The existing navigator is `src/components/examples/source-explorer.tsx`; native `details` elements
  provide folder disclosure. `source-icon.tsx` provides shared file/folder icons; the active tab in
  `source-editor.tsx` uses the same component and sprite.
- `scripts/generate-explorer-icons.ts` resolves filename, extension, parent-folder, and language
  associations using the upstream manifest. `tests/explorer-icons.test.ts` covers that resolution
  and SVG conversion, including namespaced IDs/references and real upstream assets.
- `scripts/sync-examples.ts` writes ignored `src/lib/examples.gen.ts`; use those file lists for generation.
- No changes are needed to the separate upstream examples repository.
- Do not add Monaco, a language service, or client-side Markdown/highlighting dependencies.
- Development SSR has previously retained stale component markup after HMR; restart our dev server
  before final reload/hydration checks if necessary. Do not mistake stale SSR for a spacing bug.
- Prior local browser tooling is available at `/tmp/oidc-layout-check/node_modules/playwright/`.

## Validation results

- The current snapshot generates 79 icons: 40,174 bytes raw, 8,302 bytes gzipped.
- Generated mappings are 13,509 bytes before bundling/compression.
- Sprite and mappings are ignored; generation runs in `scripts/sync-examples.ts` and before `tsc` in
  the build command. Both can also be regenerated via `pnpm sync:explorer-icons`.
- Theme resolution supports case-insensitive filenames, parent-specific names, longest compound
  extensions, language fallback, and light variants. SVG IDs/references are namespaced per symbol.
- All 26 Node tests pass, TypeScript and production build pass. Lint passes with the existing iframe
  sandbox warning. Modified source files pass formatting checks.
- The production client bundle audit passes and now also rejects `material-icon-theme` imports.
  The generator and its dependencies stay out of the browser; Markdown/highlighting stay on the server.
- Actual Chrome checks pass for rendered SVG geometry, file associations, folder open/closed state,
  Enter-key disclosure, sibling icon alignment, light/dark variants, file navigation/Back, reload,
  project switching, and mobile overflow/explorer toggle. The iframe DOM element survives source changes.
- Exactly one sprite request is shared across the tree, tab, theme changes, and file navigation before
  reload. No Monaco, TypeScript worker, or theme-generator browser downloads were observed.
- Desktop dark/light and 390px mobile screenshots were inspected. Temporary automation and captures
  live in `/tmp/oidc-layout-check/` (`material-explorer.mjs`, `explorer-{dark,light,mobile}.png`).
- The same browser checks pass against a freshly restarted development server at
  `http://localhost:3009`, including reload without hydration errors. Development serves extra Vite
  module requests; the single shared sprite request measurement above is from the production build.
- Browser checks stub external deployments and block other external network requests; they validate
  explorer behavior and iframe preservation, not the hosted examples' authentication flows.
- No changes to the authentication, scroll restoration, description sizing, or page layouts.
