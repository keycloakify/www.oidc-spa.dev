import { ScrollToTop } from "#components/scroll-to-top";
import { SiteHeader } from "#components/site-header";
import { Outlet } from "@tanstack/react-router";

export function ExamplesLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <ScrollToTop />
    </div>
  );
}
