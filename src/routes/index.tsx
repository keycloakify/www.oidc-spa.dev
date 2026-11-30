import { createFileRoute } from "@tanstack/react-router";
import { PillarIntro } from "#components/pillar-intro";
import { AuthFlow } from "#components/sections/auth-flow";
import { EasySetup } from "#components/sections/easy-setup";
import { Faq } from "#components/sections/faq";
import { FinalCta } from "#components/sections/final-cta";
import { GettingStarted } from "#components/sections/getting-started";
import { Hero } from "#components/sections/hero";
import { HowItWorks } from "#components/sections/how-it-works";
import { KeycloakSection } from "#components/sections/keycloak";
import { MultipleApis } from "#components/sections/multiple-apis";
import { Problem } from "#components/sections/problem";
import { Security } from "#components/sections/security";
import { ServerValidation } from "#components/sections/server-validation";
import { Session } from "#components/sections/session";
import { Sponsors } from "#components/sections/sponsors";
import { Testability } from "#components/sections/testability";
import { TrustedBy } from "#components/sections/trusted-by";
import { UserObject } from "#components/sections/user-object";

export const Route = createFileRoute("/")({
  component: Home,
});

/**
 * Problem, how it works, proof, then the features in four pillars, and the
 * way in. Split sections alternate their text side down the page, starting
 * on the left after the hero.
 */
function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <AuthFlow />
      <HowItWorks />
      <TrustedBy />

      <PillarIntro id="secure" title="Secure by default.">
        Browser-side OpenID Connect used to mean weaker security. oidc-spa closes the gap with
        defenses that are on from the first line of code.
      </PillarIntro>
      <Security />

      <PillarIntro id="sessions" title="Sessions that just work.">
        Renewal, restoration, idle logout and cross-tab sync are built in, so users never land on a
        stale screen.
      </PillarIntro>
      <Session />

      <PillarIntro id="full-stack" title="Full-stack, fully typed.">
        One package for the browser and your API, with types that flow from your configuration to
        every call.
      </PillarIntro>
      <UserObject />
      <MultipleApis />
      <ServerValidation />

      <PillarIntro id="adopt" title="Adopt it in an afternoon.">
        Configure one redirect URI, keep your keycloak-js code, and test without an auth server.
      </PillarIntro>
      <EasySetup />
      <KeycloakSection />
      <Testability />

      <GettingStarted />
      <Faq />
      <Sponsors />
      <FinalCta />
    </>
  );
}
