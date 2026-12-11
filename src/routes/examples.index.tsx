import { DEFAULT_EXAMPLE } from "#lib/examples";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/")({
  beforeLoad: () => {
    throw redirect({
      to: "/examples/$example",
      params: { example: DEFAULT_EXAMPLE.id },
      search: { source: DEFAULT_EXAMPLE.defaultSource },
      replace: true,
    });
  },
});
