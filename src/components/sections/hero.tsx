import { ArchitectureDiagram } from "#components/architecture-diagram";
import { GithubIcon } from "#components/brand-icons";
import { ProviderLogo } from "#components/provider-logos";
import { PROVIDERS } from "#lib/providers";
import { buttonVariants } from "#components/ui/button";
import { GITHUB_REPO_URL } from "#constants";
import { revealVariants, staggerVariants } from "#lib/motion";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import * as m from "motion/react-m";

export function Hero() {
  return (
    <section className="wrapper overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto aspect-square w-full max-w-3xl -translate-y-2/3 rounded-full bg-primary/20 blur-[120px]"
      />
      <m.div
        variants={staggerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-14 px-5 pt-16 pb-14 sm:px-10 sm:pt-24 sm:pb-20 lg:px-16"
      >
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
          <m.h1
            variants={revealVariants}
            className="text-4xl font-medium tracking-tighter text-balance sm:text-6xl"
          >
            The OpenID Connect TypeScript toolkit{" "}
            <span className="text-brand">for apps that live in the browser.</span>
          </m.h1>
          <m.p
            variants={revealVariants}
            className="max-w-2xl text-pretty text-muted-foreground sm:text-lg"
          >
            A single MIT library to connect your frontend to your IAM platform, deliver a smooth
            sign-in experience, and authenticate requests to your APIs.
          </m.p>
          <m.div
            variants={revealVariants}
            className="mt-2 flex flex-wrap items-center justify-center gap-3"
          >
            <Link to="/examples" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
              See the examples
            </Link>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4")}
            >
              <GithubIcon data-icon="inline-start" />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </m.div>
          <m.div variants={revealVariants} className="mt-6 flex flex-col items-center gap-3">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Works with most OIDC-compatible IAM platforms
            </span>
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              {PROVIDERS.map((provider) => (
                <li key={provider}>
                  <ProviderLabel>
                    <ProviderLogo provider={provider} className="size-5" />
                    {provider}
                  </ProviderLabel>
                </li>
              ))}
              <li>
                <ProviderLabel>
                  <PlusIcon aria-hidden="true" className="size-4" />
                  Other compatible providers
                </ProviderLabel>
              </li>
            </ul>
          </m.div>
        </div>

        <m.div variants={revealVariants}>
          <ArchitectureDiagram className="mx-auto w-full max-w-6xl" />
        </m.div>
      </m.div>
    </section>
  );
}

/** Provider marks remain visible without linking to the outdated setup guides. */
function ProviderLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
      {children}
    </span>
  );
}
