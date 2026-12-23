import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import rsc from "@vitejs/plugin-rsc";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import { oidcSpa } from "oidc-spa/vite-plugin";
import { exampleSourcesPlugin } from "./scripts/example-sources-plugin.ts";
import { examples } from "./src/lib/examples.gen.ts";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: "localhost",
    port: 3009,
    strictPort: true,
    watch: { ignored: ["**/.cache/**"] },
  },
  preview: { strictPort: false },
  plugins: [
    exampleSourcesPlugin(),
    nitro(),
    tanstackStart({
      rsc: { enabled: true },
      pages: examples.map(({ id }) => ({ path: `/examples/${id}`, prerender: { enabled: false } })),
      prerender: {
        enabled: true,
        crawlLinks: true,
        // The source query needs request-time RSC; a static snapshot would always show the default file.
        filter: ({ path }) => path === "/",
        failOnError: true,
      },
      sitemap: {
        host: "https://www.oidc-spa.dev",
      },
    }),
    rsc(),
    react(),
    tailwindcss(),
    oidcSpa({
        redirectUriPath: "/openid-callback/"
    }),
  ],
});
