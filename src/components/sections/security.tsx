import { SplitSection } from "#components/split-section";
import { SectionHeading } from "#components/section-heading";
import { docs } from "#constants";
import { revealVariants, revealViewport, staggerVariants } from "#lib/motion";
import { interactiveCardClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import {
  ArrowUpRightIcon,
  CpuIcon,
  FingerprintIcon,
  type LucideIcon,
  RefreshCcwIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
} from "lucide-react";
import * as m from "motion/react-m";

const protections: {
  Icon: LucideIcon;
  title: string;
  description: string;
  href: string;
}[] = [
  {
    Icon: ShieldCheckIcon,
    title: "Authorization Code Flow with PKCE",
    description:
      "The OpenID Connect flow designed for public clients. An intercepted code is useless without the verifier only your app holds.",
    href: docs("/resources/why-no-client-secret"),
  },
  {
    Icon: CpuIcon,
    title: "In-memory tokens by default",
    description:
      "Tokens never touch localStorage or sessionStorage, and sessions are still restored transparently on reload.",
    href: docs("/resources/third-party-cookies-and-session-restoration"),
  },
  {
    Icon: FingerprintIcon,
    title: "DPoP",
    description:
      "Tokens are bound to a private key held by your app. In auto mode, it is used whenever your provider supports it.",
    href: docs("/security-features/dpop"),
  },
  {
    Icon: RefreshCcwIcon,
    title: "Token substitution",
    description:
      "Your code only ever sees tokens with a fake signature. The real one is restored as the request leaves, for trusted hosts only.",
    href: docs("/security-features/token-substitution"),
  },
  {
    Icon: SnowflakeIcon,
    title: "Browser runtime freeze",
    description:
      "Core APIs like fetch are frozen before your app loads, so no script can patch them to steal tokens.",
    href: docs("/security-features/browser-runtime-freeze"),
  },
];

export function Security() {
  return (
    <SplitSection
      textSide="end"
      text={
        <SectionHeading align="start" level={3} title="Protections that run before your app does.">
          <p>
            Keeping tokens safe in the browser takes more than implementing a login flow. oidc-spa
            brings together protections designed for this architecture.
          </p>
        </SectionHeading>
      }
      visual={
        <m.ul
          variants={staggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={revealViewport}
          className="grid gap-2.5 sm:grid-cols-2"
        >
          {protections.map(({ Icon, title, description, href }, index) => (
            <m.li
              key={title}
              variants={revealVariants}
              className={cn(index === protections.length - 1 && "sm:col-span-2")}
            >
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("group flex h-full flex-col gap-3 p-5", interactiveCardClassName)}
              >
                <span className="flex items-center justify-between">
                  <Icon aria-hidden="true" className="size-5 text-brand" />
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="size-3.5 text-subtle opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  />
                </span>
                <span className="mt-2 flex flex-col gap-1 text-pretty">
                  <span className="text-card-title font-medium text-strong">{title}</span>
                  <span className="text-sm text-default">{description}</span>
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </m.li>
          ))}
        </m.ul>
      }
    />
  );
}
