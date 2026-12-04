import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import { oidcSpa } from "oidc-spa/vite-plugin";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: "localhost",
    port: 3009,
    strictPort: true,
  },
  plugins: [
    nitro(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
      sitemap: {
        host: "https://www.oidc-spa.dev",
      },
    }),
    react(),
    tailwindcss(),
    oidcSpa(),
  ],
});
