import { HomeLayout } from "#components/home-layout";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

// Keep the landing page's interactive examples and legacy highlighter off the examples page.
const HomeContent = lazyRouteComponent(() => import("#components/home-page"), "Home");

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <HomeLayout>
      <HomeContent />
    </HomeLayout>
  );
}
