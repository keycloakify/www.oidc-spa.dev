import { ScrollToTop } from "#components/scroll-to-top";
import { SiteFooter } from "#components/site-footer";
import { SiteHeader } from "#components/site-header";
import { Spinner } from "#components/ui/spinner";
import { Suspense, type ReactNode } from "react";

export function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="home-layout wrapper flex min-h-svh flex-col">
      <SiteHeader />
      <Suspense
        fallback={
          <main className="flex min-h-svh flex-1 items-center justify-center">
            <output className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner aria-hidden="true" />
              Loading home…
            </output>
          </main>
        }
      >
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </Suspense>
      <ScrollToTop />
    </div>
  );
}
