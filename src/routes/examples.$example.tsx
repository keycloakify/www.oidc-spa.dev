import { ExamplesWorkspace } from "#components/examples/examples-workspace";
import { getExample } from "#lib/examples";
import { seo } from "#lib/seo";
import { getExampleContent } from "../lib/get-example-content";
import { createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/$example")({
  validateSearch: (search: Record<string, unknown>): { source?: string } => ({
    source: typeof search.source === "string" ? search.source : undefined,
  }),
  loaderDeps: ({ search }) => ({ source: search.source }),
  loader: async ({ params, deps }) => {
    const example = getExample(params.example);
    if (!example) throw notFound();
    return {
      example,
      ...(await getExampleContent({ data: { id: example.id, source: deps.source } })),
    };
  },
  // Keep the workspace (and its live iframe) mounted while another source file loads.
  pendingMs: Infinity,
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo({
          title: `${loaderData.example.displayName} example | oidc-spa`,
          description: `Browse the canonical ${loaderData.example.displayName} source and try OpenID Connect with Keycloak. Clone it to use your own IAM provider.`,
          path: `/examples/${loaderData.example.id}`,
        })
      : [],
  }),
  component: ExamplePage,
});

function ExamplePage() {
  const { example, source, Description, Source } = Route.useLoaderData();
  return (
    <ExamplesWorkspace
      example={example}
      source={source}
      description={Description}
      sourceContent={Source}
    />
  );
}
