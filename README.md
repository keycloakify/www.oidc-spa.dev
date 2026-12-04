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

- `public/examples/`: example source files, without the upstream `.git` directory.
- `public/examples-icons/`: deployment favicons, falling back to this site's favicon when missing.
- `src/lib/examples.gen.ts`: metadata ordered by the suffix in each example's `package.json`
  description, with Markdown descriptions, icon URLs, complete relative file lists, and URL helpers.

The script loads `.env` and uses `GITHUB_TOKEN` when set. An exported environment value takes
precedence over the empty declaration in `.env`; keep the token value in your shell or deployment
environment. Upstream code is copied without running its install scripts. The existing examples
UI does not consume the generated metadata yet.
