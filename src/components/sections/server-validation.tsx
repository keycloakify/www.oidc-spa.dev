import { CodeBlock } from "#components/code-block";
import { ExternalLink } from "#components/external-link";
import { SectionHeading } from "#components/section-heading";
import { SplitSection } from "#components/split-section";
import { Badge } from "#components/ui/badge";
import { docs } from "#constants";

/** Frameworks and runtimes with an integration guide in the docs. */
const RUNTIMES = [
  "Express",
  "Fastify",
  "Hono",
  "Koa",
  "NestJS",
  "tRPC",
  "TanStack Start",
  "node:http",
  "Deno",
  "Bun",
  "Cloudflare Workers",
  "Vercel Edge",
  "WebSocket",
];

// Condensed from the Hono guide of the v11 docs.
const CODE = `import { oidcSpa, extractRequestAuthContext } from "oidc-spa/server";
import { HTTPException } from "hono/http-exception";
import type { HonoRequest } from "hono";
import { z } from "zod";

const { bootstrapAuth, validateAndDecodeAccessToken } = oidcSpa
    .withExpectedDecodedAccessTokenShape({
        decodedAccessTokenSchema: z.object({
            sub: z.string(),
            name: z.string()
        })
    })
    .createUtils();

bootstrapAuth({
    implementation: "real", // or "mock" in your tests
    issuerUri: process.env.OIDC_ISSUER_URI!,
    expectedAudience: process.env.OIDC_AUDIENCE
});

export async function getUser(req: HonoRequest) {
    const context = extractRequestAuthContext({ request: req, trustProxy: true });

    if (!context?.isWellFormed) throw new HTTPException(401);

    const { isSuccess, decodedAccessToken } =
        await validateAndDecodeAccessToken(context.accessTokenAndMetadata);

    if (!isSuccess) throw new HTTPException(401);

    return { id: decodedAccessToken.sub, name: decodedAccessToken.name };
}`;

export function ServerValidation() {
  return (
    <SplitSection
      textSide="end"
      text={
        <>
          <SectionHeading align="start" level={3} title="Validate tokens on your API.">
            <p>
              The same package secures your backend. oidc-spa/server checks each access token
              offline against your provider&rsquo;s public keys: signature, audience, expiry and
              DPoP proof. No call to the provider on every request, which suits edge runtimes.
            </p>
          </SectionHeading>
          <ul aria-label="Supported frameworks and runtimes" className="flex flex-wrap gap-1.5">
            {RUNTIMES.map((runtime) => (
              <li key={runtime}>
                <Badge>{runtime}</Badge>
              </li>
            ))}
          </ul>
          <ExternalLink
            href={docs("/integration-guides/backend-token-validation")}
            className="self-start"
          >
            Learn more about backend token validation
          </ExternalLink>
        </>
      }
      visual={<CodeBlock code={CODE} fileName="src/auth.ts" />}
    />
  );
}
