import { DEFAULT_EXAMPLE } from "#lib/examples";
import { selectSourceFile } from "#lib/example-source";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/")({
  beforeLoad: () => {
    throw redirect({
      to: "/examples/$example",
      params: { example: DEFAULT_EXAMPLE.id },
      search: { source: selectSourceFile(DEFAULT_EXAMPLE.files) },
      replace: true,
    });
  },
});
