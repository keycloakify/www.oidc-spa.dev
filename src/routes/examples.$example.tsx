import { getExample } from "#lib/examples";
import { seo } from "#lib/seo";
import { getExampleDescription } from "../lib/get-example-content";
import { createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/$example")({
  validateSearch: (search: Record<string, unknown>): { source?: string } => ({
    source: typeof search.source === "string" ? search.source : undefined,
  }),
  // Descriptions belong to the example, independently of the selected source file.
  // They come from the build snapshot and remain fresh while cached by the router.
  staleTime: Infinity,
  loader: ({ params }) => {
    const example = getExample(params.example);
    if (!example) throw notFound();
    return {
      example,
      // Keep navigation immediate while the server renders the description.
      description: getExampleDescription({ data: { id: example.id } }),
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo({
          title: `${loaderData.example.displayName} example | oidc-spa`,
          description: `Browse the canonical ${loaderData.example.displayName} source and try OpenID Connect with Keycloak. Clone it to use your own IAM provider.`,
          path: `/examples/${loaderData.example.id}`,
        })
      : [],
  }),
});
