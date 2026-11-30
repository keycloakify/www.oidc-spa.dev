import { SplitSection } from "#components/split-section";
import { cn } from "#lib/utils";
import {
  codeFrameClassName,
  codeHeaderClassName,
  codeLabelClassName,
} from "#components/code-block";
import { ExternalLink } from "#components/external-link";
import { SectionHeading } from "#components/section-heading";
import { FeatureList } from "#components/feature-list";
import { docs } from "#constants";
import { CookieIcon, HouseIcon, StethoscopeIcon, type LucideIcon } from "lucide-react";

// Rendered by oidc-spa (src/core/diagnostic.ts) for a Keycloak client missing its redirect URI.
const DIAGNOSTIC_MESSAGE = `The silent sign-in process timed out.
Based on the diagnostic performed by oidc-spa the more likely causes are:
- Either the client ID "skincare-dashboard" does not exist, or
- You forgot to add the OIDC callback URL to the list of Valid Redirect URIs.
Client ID: "skincare-dashboard"
Callback URL to add to the list of Valid Redirect URIs: "https://dashboard.skincare.com/"

It seems you are using Keycloak. Follow these steps to resolve the issue:

1. Go to the Keycloak admin console: https://auth.skincare.com/admin/master/console
2. Log in as an admin user.
3. In the top left corner select the realm "skincare".
4. In the left menu, click on "Clients".
5. Locate the client "skincare-dashboard" in the list and click on it.
6. Find "Valid Redirect URIs" and add "https://dashboard.skincare.com/" to the list.
7. Save the changes.`;

const points: { Icon: LucideIcon; title: string; description: React.ReactNode }[] = [
  {
    Icon: HouseIcon,
    title: "One single redirect URI",
    description: "The home of your app. That's it.",
  },
  {
    Icon: CookieIcon,
    title: "No third-party cookie worries",
    description: (
      <>
        oidc-spa automatically uses the{" "}
        <ExternalLink href={docs("/resources/third-party-cookies-and-session-restoration")}>
          best session restoration strategy
        </ExternalLink>{" "}
        your deployment configuration allows.
      </>
    ),
  },
  {
    Icon: StethoscopeIcon,
    title: "Built-in diagnostics",
    description:
      "When the provider configuration needs attention, get actionable guidance about discovery, redirect URIs and iframe restrictions.",
  },
];

export function EasySetup() {
  return (
    <SplitSection
      textSide="start"
      text={
        <>
          <SectionHeading align="start" level={3} title="Remarkably easy to set up." />
          <FeatureList items={points} />
        </>
      }
      visual={
        <div className={codeFrameClassName}>
          <div className={cn(codeHeaderClassName, "flex h-10 items-center gap-2 px-4")}>
            <span className={codeLabelClassName}>Console</span>
          </div>
          <pre className="overflow-x-auto bg-code-removed px-4 py-4 font-mono text-sm leading-5 text-pretty whitespace-pre-wrap shadow-[inset_2px_0_0_0] shadow-code-removed-bar">
            {DIAGNOSTIC_MESSAGE}
          </pre>
        </div>
      }
    />
  );
}
