import { SplitSection } from "#components/split-section";
import { CodeBlock } from "#components/code-block";
import { ExternalLink } from "#components/external-link";
import { SectionHeading } from "#components/section-heading";
import { docs } from "#constants";

const POLYFILL_DIFF = `-import Keycloak from "keycloak-js";
+import { Keycloak } from "oidc-spa/keycloak-js";`;

const KEYCLOAK_UTILS = `import { createKeycloakUtils } from "oidc-spa/keycloak";
import { getOidc } from "./oidc";

const oidc = await getOidc({ assert: "user logged in" });
const keycloakUtils = createKeycloakUtils({ issuerUri: oidc.issuerUri });

const userProfile = await keycloakUtils.fetchUserProfile({
    accessToken: await oidc.getAccessToken()
});

const accountConsoleUrl = keycloakUtils.getAccountUrl({
    clientId: oidc.clientId,
    validRedirectUri: oidc.validRedirectUri,
    locale: "fr"
});`;

export function KeycloakSection() {
  return (
    <SplitSection
      textSide="end"
      text={
        <>
          <SectionHeading align="start" level={3} title="Built with Keycloak users in mind.">
            <p>
              Already using <code className="font-mono text-strong">keycloak-js</code>? Bring
              oidc-spa&apos;s session handling and security features into your application without{" "}
              <strong className="font-medium text-strong">any</strong> migration work. We provide a
              polyfill for it.
            </p>
            <p>
              And when you are ready to actually migrate, oidc-spa exposes Keycloak-specific
              utilities, available independently. Fetch user profiles, open the account console, or
              direct users to registration with a small set of dedicated helpers.
            </p>
          </SectionHeading>
          <div className="flex flex-col gap-2">
            <ExternalLink
              href={docs("/resources/migrating-from-keycloak-js")}
              className="self-start"
            >
              Migrating from keycloak-js
            </ExternalLink>
            <ExternalLink href={docs("/features/keycloak-utils")} className="self-start">
              Learn more about the Keycloak utilities
            </ExternalLink>
          </div>
        </>
      }
      visual={
        <>
          <div>
            <CodeBlock code={POLYFILL_DIFF} fileName="src/keycloak.ts" isDiff />
          </div>
          <div>
            <CodeBlock code={KEYCLOAK_UTILS} fileName="src/account.ts" />
          </div>
        </>
      }
    />
  );
}
