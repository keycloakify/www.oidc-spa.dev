import { getExample } from "#lib/examples";
import { seo } from "#lib/seo";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Examples } from "./examples";

export const Route = createFileRoute("/examples/$example")({
  loader: ({ params }) => {
    const example = getExample(params.example);
    if (example === undefined) throw notFound();
    return example;
  },
  head: ({ loaderData: example }) => ({
    meta:
      example === undefined
        ? []
        : seo({
            title: `${example.title} example | oidc-spa`,
            description: example.description,
            path: `/examples/${example.slug}`,
          }),
  }),
  component: ExamplePage,
});

function ExamplePage() {
  return <Examples example={Route.useLoaderData()} />;
}
