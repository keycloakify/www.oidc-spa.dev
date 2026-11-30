import { DitherField } from "#components/dither-field";
import { ProviderLogo } from "#components/provider-logos";
import { getProviderGuideUrl, PROVIDERS } from "#lib/providers";
import { Button } from "#components/ui/button";
import { DOCUMENTATION_URL } from "#constants";
import { useGithubStars, useNpmDownloads } from "#lib/project-stats";
import { revealVariants, staggerVariants } from "#lib/motion";
import { GETTING_STARTED_ID } from "#lib/section";
import { ArrowUpRightIcon, PlusIcon } from "lucide-react";
import * as m from "motion/react-m";

// Buttons on the blue hero: the same shapes and sizes as everywhere else,
// inverted so they read on the accent.
const onBlueSolidClassName =
  "bg-white text-primary hover:bg-white/90 focus-visible:border-white focus-visible:ring-white/50";

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 0,
});

export function Hero() {
  return (
    // The accent blue in both themes, with white text and white clouds. Text
    // tints stay at 75% white or more: 4.7:1 for body text, 3.6:1 for the
    // display-size accent line.
    <section className="relative isolate overflow-x-clip bg-primary text-white">
      {/* Dithered clouds drift around the headline, leaving its center clear. */}
      <DitherField className="absolute inset-0 -z-10 size-full text-white opacity-45 [mask-image:radial-gradient(ellipse_52%_48%_at_50%_48%,transparent_50%,black_100%),linear-gradient(to_bottom,black_70%,transparent)] [mask-composite:intersect] max-sm:[mask-image:radial-gradient(ellipse_90%_42%_at_50%_50%,transparent_55%,black_100%),linear-gradient(to_bottom,black_70%,transparent)]" />
      <m.div
        variants={staggerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col px-5 py-24 sm:px-10 sm:py-32 lg:px-16"
      >
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
          <m.h1
            variants={revealVariants}
            className="text-display font-medium text-balance text-white sm:text-display-md lg:text-display-lg"
          >
            OpenID Connect for browser apps,{" "}
            <span className="text-white/75">without the backend plumbing.</span>
          </m.h1>
          <m.p
            variants={revealVariants}
            className="max-w-2xl text-lead text-pretty text-white/85 sm:text-lead-lg"
          >
            oidc-spa is a TypeScript library that signs users in from the browser, keeps their
            session alive, and secures the calls to your APIs. No session store, no auth server of
            your own.
          </m.p>
          <m.div
            variants={revealVariants}
            className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
          >
            <Button
              size="lg"
              nativeButton={false}
              render={<a href={`#${GETTING_STARTED_ID}`} />}
              className={onBlueSolidClassName}
            >
              Get started
            </Button>
            <a
              href={DOCUMENTATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-control text-sm font-medium text-white/85 transition-colors duration-150 ease-out outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-white/50"
            >
              Read the docs
              <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </m.div>
          <m.div variants={revealVariants}>
            <SocialProof />
          </m.div>
          <m.div variants={revealVariants} className="mt-6 flex flex-col items-center gap-3">
            <span className="text-xs font-medium text-white/85">
              Works with most OIDC-compatible IAM platforms
            </span>
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              {PROVIDERS.map((provider) => (
                <li key={provider}>
                  <ProviderLink href={getProviderGuideUrl(provider)}>
                    <ProviderLogo provider={provider} className="size-3.5 brightness-0 invert" />
                    {provider}
                  </ProviderLink>
                </li>
              ))}
              <li>
                <ProviderLink href={getProviderGuideUrl("Other")}>
                  <PlusIcon aria-hidden="true" className="size-3.5" />
                  {/* The guide lists what "compatible" means: public clients, PKCE, prompt=none, CORS. */}
                  Other compatible providers
                </ProviderLink>
              </li>
            </ul>
          </m.div>
        </div>
      </m.div>
    </section>
  );
}

/** Usage numbers under the call to action. Counts appear once they are fetched. */
function SocialProof() {
  const downloads = useNpmDownloads();
  const stars = useGithubStars();

  const items = [
    downloads !== undefined && `${compactFormatter.format(downloads)} downloads a month`,
    stars !== undefined && `${stars.toLocaleString("en-US")} stars on GitHub`,
    "MIT licensed, free forever",
  ].filter((item) => typeof item === "string");

  return (
    <ul className="flex flex-col items-center gap-1 text-sm text-white/85 sm:flex-row sm:gap-3">
      {items.map((item, index) => (
        <li key={item} className="flex items-center gap-3">
          {index > 0 && (
            <span aria-hidden="true" className="size-1 rounded-full bg-white/50 max-sm:hidden" />
          )}
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A provider in the hero row, linking to its setup guide. */
function ProviderLink(props: { href: string; children: React.ReactNode }) {
  const { href, children } = props;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-control text-sm text-white/85 transition-colors duration-150 ease-out outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-white/50"
    >
      {children}
      <span className="sr-only">setup guide (opens in a new tab)</span>
    </a>
  );
}
