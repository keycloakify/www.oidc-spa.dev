# Examples page overhaul

## Requirements

- URLs: `/examples/<id>?source=<relative file path>`; file selection survives refresh and browser history.
- Use generated example metadata, icons, ordering, Markdown descriptions, and file lists.
- Wrap the example selector onto multiple lines, with each icon and display name.
- Use the available screen width for a VS Code-style, read-only source browser on the left and a live iframe on the right.
- Keep the deployment URL visible above the iframe. Preserve the existing iframe authentication bridge.
- Provide Clone (gitpick command) and Open on GitHub actions.
- Render Markdown and syntax highlighting on the server through TanStack Start RSC, following the local reference diff in `/Users/joseph/github/oidc-spa_night/examples/tanstack-start`.
- Load no Markdown parser or syntax-highlighting engine on the examples page client.
- Keep this checklist current so work can resume from this file.

## Progress

- [x] Confirm query string syntax with the user.
- [x] Inspect current package configuration and the local reference's RSC configuration diff.
- [x] Inspect the reference server components, existing page styling, and iframe login handling.
- [x] Enable the reference RSC setup and add server-only Markdown/highlighting dependencies.
- [x] Resolve the source-file public URL collision with `/examples/<id>` pages while retaining the generated source checkout.
- [x] Implement validated source selection, safe server-side file access, and RSC rendering.
- [x] Replace the hard-coded example list with generated metadata and preserve existing callers.
- [x] Build the wrapping selector, description, Clone/GitHub actions, source explorer/editor, and iframe panels.
- [x] Add responsive layouts, keyboard-accessible file navigation, loading/error states, and deep links.
- [x] Verify file navigation, example switching, authentication bridge, direct links, and browser history.
- [x] Run type checks, meaningful tests, lint, formatting, and a production build.
- [x] Inspect desktop/mobile browser layouts and verify the examples page loads no Markdown/highlighting engine.

## Implementation decisions and handoff notes

- No changes to the separate `oidc-spa_night` repository; it is a read-only reference.
- The source checkout now lives in git-ignored `public/example-sources/`. The sync script removes the legacy `public/examples/` checkout so source `index.html` files cannot shadow page routes.
- Prefer `README.md` as the initially selected source file, with a sensible fallback for examples without one.
- Source changes must not remount or reload the active iframe.
- Keep filesystem access limited to files present in the generated metadata; handle binary files separately.

- RSC is enabled with `tanstackStart({ rsc: { enabled: true } })` and `@vitejs/plugin-rsc`, matching the local reference.
- `src/lib/get-example-content.tsx` returns description/source renderables through `renderServerComponent`. `src/components/examples/example-content.server.tsx` owns React Markdown and Shiki.
- `src/lib/example-source.ts` is the lightweight shared manifest validation/tree/language mapping helper; no parsing/highlighting libraries are imported by it.
- `src/components/examples/` owns the interactive workspace, native-details file tree, editor controls, and preserved iframe bridge.
- The route loader depends on `source`; pending file loads preserve the mounted workspace and iframe. Project switches keep the same selected relative source when it exists in the destination example.
- The sync script also removes the old public checkout automatically. Run `pnpm sync:examples` to regenerate the ignored snapshot and metadata.

## Validation results

- Production build and TypeScript checks pass. The landing page is prerendered; examples use SSR for their `source` query. The sitemap includes all 13 example URLs (15 URLs total).
- All 14 Node tests pass, including manifest/path validation, nested/dotfile trees, description parsing, URL encoding, and the original iframe authentication message checks.
- Browser checks passed at 1600 px and 390 px: file selection, deep-link refresh, Back, project switching, exact source clipboard contents, gitpick command copying, image preview, sidebar toggle, and traversal rejection (HTTP 404).
- Changing source files preserves the exact iframe DOM element. The actual live TanStack Start app loaded successfully; no browser errors or failed requests occurred in the extended check.
- Light and dark themes inspected; mobile document width matches its 390 px viewport with no horizontal overflow.
- The build inspects client module graphs and fails if Markdown/Shiki dependencies leak into them. The landing page's pre-existing sugar-high engine is isolated in a lazy `home-page` chunk; browser network checks verified that chunk is never downloaded on examples pages.
- Final formatting, lint, and production build checks pass after the watch-file and width refinements. The iframe sandbox warning is inherited from the preserved authentication integration; no new lint errors.

- Source contents are bundled through `scripts/example-sources-plugin.ts` as an inert server-only virtual module. Direct `?raw` imports traversed upstream tsconfigs (Nuxt references uninstalled generated configs), so the virtual module prevents example code/configuration from being compiled. It rejects loading into the client environment.

- Development mode was also checked at `http://localhost:3009`: deep-linked source rendered and file switching completed through RSC without browser errors. All 13 example routes passed a production SSR source-rendering sweep.

## Follow-up: development stylesheet regression

- [x] Reproduced the reported narrow layout and purple links in the actual development server.
- [x] Traced the issue to `addWatchFile()` adding copied CSS files to Vite's module dependency graph. TanStack's dev stylesheet collector injected all 13 example stylesheets into the parent page.
- [x] Replaced those module dependencies with an independent filesystem watcher and debounced virtual-module invalidation.
- [x] Added `tests/example-sources-plugin.test.ts` to ensure CSS remains readable source data without becoming a live stylesheet dependency. A negative-control check reproduced the original bug when the old watch registration was restored in memory.
- [x] Verify desktop/mobile development styling and source hot reload after the fix. At 1600 px and 390 px the workspace spans the full viewport, no copied stylesheets are loaded, and there is no horizontal overflow. Editing and restoring a copied CSS file updated the source viewer without injecting that stylesheet; browser errors were empty.
- [x] Rerun tests, lint, formatting, and the production build. All 15 tests pass; lint passes with the inherited iframe warning, and formatting and the production build pass.

## Follow-up: hero and sticky header alignment

- [x] Constrain the examples hero and wrapping selector to the same `wrapper` frame and horizontal padding as the site header; retain the wide editor/iframe workspace.
- [x] Apply the sticky header's translucent background and backdrop blur only inside its bordered frame; keep its outer gutters transparent and unblurred.
- [x] Verify in the development browser at 2048 px: header and hero both start at 304 px and measure 1440 px wide. At 390 px, both span the viewport without horizontal overflow. Inspect the header while scrolled.
- [x] TypeScript and formatting checks pass.
