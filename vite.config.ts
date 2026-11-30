import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
      // The design inventory is not linked from the site: list it so it still gets
      // built, and keep it out of the sitemap.
      pages: [{ path: "/design", sitemap: { exclude: true } }],
      sitemap: {
        host: "https://www.oidc-spa.dev",
      },
    }),
    react(),
    tailwindcss(),
  ],
});
