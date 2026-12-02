import { DEFAULT_EXAMPLE } from "#lib/examples";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/examples/")({
  beforeLoad: () => {
    throw redirect({
      to: "/examples/$example",
      params: { example: DEFAULT_EXAMPLE.slug },
      replace: true,
    });
  },
});
