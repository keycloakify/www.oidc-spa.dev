import { ExamplesWorkspace } from "#components/examples/examples-workspace";
import { getExample } from "#lib/examples";
import { selectSourceFile } from "#lib/example-source";
import { seo } from "#lib/seo";
import { getExampleContent } from "../lib/get-example-content";
import { Await, CatchBoundary, createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/$example")({
  validateSearch: (search: Record<string, unknown>): { source?: string } => ({
    source: typeof search.source === "string" ? search.source : undefined,
  }),
  loaderDeps: ({ search }) => ({ source: search.source }),
  loader: ({ params, deps }) => {
    const example = getExample(params.example);
    if (!example) throw notFound();
    let source: string;
    try {
      source = selectSourceFile(example.files, deps.source);
    } catch {
      throw notFound();
    }
    return {
      example,
      source,
      // Commit navigation immediately; only the description and code wait for the server.
      content: getExampleContent({ data: { id: example.id, source } }),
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
  component: ExamplePage,
});

function ExamplePage() {
  const { example, source, content } = Route.useLoaderData();
  return (
    <ExamplesWorkspace
      example={example}
      source={source}
      description={<ExampleContent promise={content} part="Description" />}
      sourceContent={<ExampleContent promise={content} part="Source" />}
    />
  );
}

function ExampleContent({
  promise,
  part,
}: {
  promise: ReturnType<typeof getExampleContent>;
  part: "Description" | "Source";
}) {
  return (
    <CatchBoundary getResetKey={() => promise} errorComponent={ContentError}>
      <Await promise={promise}>{(content) => content[part]}</Await>
    </CatchBoundary>
  );
}

function ContentError() {
  return (
    <p role="alert" className="p-4 text-sm text-destructive">
      Unable to load this content. Try another file or reload the page.
    </p>
  );
}
