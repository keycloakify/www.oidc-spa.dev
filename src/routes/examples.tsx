import { ExamplesLayout } from "#components/examples/examples-layout";
import { seo } from "#lib/seo";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/examples")({
  head: () => ({
    meta: seo({
      title: "Examples | oidc-spa",
      description:
        "Explore canonical OpenID Connect examples, browse their source, and try them live.",
      path: "/examples",
    }),
  }),
  component: ExamplesLayout,
});
