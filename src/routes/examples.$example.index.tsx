import { ExamplesWorkspace } from "#components/examples/examples-workspace";
import { selectSourceFile } from "#lib/example-source";
import { getExample } from "#lib/examples";
import { getExampleSource } from "../lib/get-example-content";
import {
  Await,
  CatchBoundary,
  createFileRoute,
  getRouteApi,
  notFound,
} from "@tanstack/react-router";
import { memo, type ReactNode } from "react";

const exampleRoute = getRouteApi("/examples/$example");

export const Route = createFileRoute("/examples/$example/")({
  loaderDeps: ({ search }) => ({ source: search.source }),
  // Each source is immutable within this build, so revisiting it can reuse its RSC payload.
  staleTime: Infinity,
  loader: ({ params, deps }) => {
    const example = getExample(params.example);
    if (!example) throw notFound();
    let source: string;
    try {
      source = selectSourceFile(example.files, deps.source ?? example.defaultSource);
    } catch {
      throw notFound();
    }
    return {
      source,
      // Only the code suspends; the workspace and live iframe stay mounted.
      content: getExampleSource({ data: { id: example.id, source } }),
    };
  },
  component: ExamplePage,
});

function ExamplePage() {
  const { example, description } = exampleRoute.useLoaderData();
  const { source, content } = Route.useLoaderData();
  return (
    <ExamplesWorkspace
      example={example}
      source={source}
      description={<ExampleContent promise={description} />}
      sourceContent={<ExampleContent promise={content} />}
    />
  );
}

// Reuse the resolved description when only the selected source changes.
const ExampleContent = memo(function ExampleContent({ promise }: { promise: Promise<ReactNode> }) {
  return (
    <CatchBoundary getResetKey={() => promise} errorComponent={ContentError}>
      <Await promise={promise}>{(content) => content}</Await>
    </CatchBoundary>
  );
});

function ContentError() {
  return (
    <p role="alert" className="p-4 text-sm text-destructive">
      Unable to load this content. Try another file or reload the page.
    </p>
  );
}
