import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

// Keep the landing page's interactive examples and legacy highlighter off the examples page.
export const Route = createFileRoute("/")({
  component: lazyRouteComponent(() => import("#components/home-page"), "Home"),
});
