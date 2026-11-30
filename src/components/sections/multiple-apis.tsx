import { SplitSection } from "#components/split-section";
import {
  CodeLines,
  codeFrameClassName,
  codeHeaderClassName,
  codeLabelClassName,
} from "#components/code-block";
import { CopyButton } from "#components/copy-button";
import { ExternalLink } from "#components/external-link";
import { ProviderLogo } from "#components/provider-logos";
import { SectionHeading } from "#components/section-heading";
import { Tabs, TabsList, TabsTrigger } from "#components/ui/tabs";
import { docs } from "#constants";
import { type Provider, PROVIDERS } from "#lib/providers";
import { inlineCodeClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import { DatabaseIcon, GlobeIcon, KeyRoundIcon, type LucideIcon, ServerIcon } from "lucide-react";
import { useState } from "react";

/** Same order as each platform's requests in TOKEN_REQUESTS. */
const APIS: { Icon: LucideIcon; name: string; variable: string }[] = [
  { Icon: ServerIcon, name: "MyApi", variable: "myApiToken" },
  { Icon: DatabaseIcon, name: "AWS S3", variable: "s3Token" },
  { Icon: KeyRoundIcon, name: "Open WebUI", variable: "openWebUiToken" },
];

/** How each platform tells which API a token is for: the request, and the audience it yields. */
const TOKEN_REQUESTS: Record<Provider, { request: string; audience: string }[]> = {
  Keycloak: [
    { request: `scopes: ["resource:myapp-api"]`, audience: "myapp-api" },
    { request: `scopes: ["resource:aws-s3"]`, audience: "sts.amazonaws.com" },
    { request: `scopes: ["resource:openwebui"],\n    disableDPoP: true`, audience: "openwebui" },
  ],
  Auth0: [
    {
      request: `authorizationParams: { audience: "https://dashboard.mycompany.com/api" }`,
      audience: "https://dashboard.mycompany.com/api",
    },
    {
      request: `authorizationParams: { audience: "https://s3.amazon.com" }`,
      audience: "https://s3.amazon.com",
    },
    {
      request: `authorizationParams: { audience: "https://ai.mycompany.com" },\n    disableDPoP: true`,
      audience: "https://ai.mycompany.com",
    },
  ],
  "Microsoft Entra ID": [
    {
      request: `scopes: ["https://dashboard.mycompany.com/api/access_as_user"]`,
      audience: "xxxx-xxxx-xxxx",
    },
    {
      request: `scopes: ["https://s3.amazon.com/access_as_user"]`,
      audience: "zzzz-zzzz-zzzz",
    },
    {
      request: `scopes: ["https://ai.mycompany.com/access_as_user"],\n    disableDPoP: true`,
      audience: "yyyy-yyyy-yyyy",
    },
  ],
};

/** Each token request takes three lines, after a four line header and a blank line between them. */
function getCode(provider: Provider): string {
  const requests = TOKEN_REQUESTS[provider]
    .map(
      ({ request }, index) => `const ${APIS[index].variable} = await oidc.getAccessToken({
    ${request}
});`,
    )
    .join("\n\n");

  return `import { getOidc } from "./oidc";

const oidc = await getOidc({ assert: "user logged in" });

${requests}`;
}

/** First and last line of the request for the API at `index`. */
function getRequestLines(index: number): [first: number, last: number] {
  const first = 4 + index * 4;
  return [first, first + 2];
}

export function MultipleApis() {
  const [provider, setProvider] = useState<Provider>("Keycloak");
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const code = getCode(provider);
  const activeLines = activeIndex === undefined ? undefined : getRequestLines(activeIndex);

  return (
    <SplitSection
      textSide="start"
      text={
        <>
          <SectionHeading align="start" level={3} title="Talk to multiple APIs.">
            <p>
              Your app may need more than one access token. Request the scopes or authorization
              parameters required by each API, and let oidc-spa manage the corresponding tokens and
              their renewal.
            </p>
          </SectionHeading>
          <TokenWallet
            provider={provider}
            activeIndex={activeIndex}
            onActiveIndexChange={setActiveIndex}
          />
          <ExternalLink
            href={docs("/features/talking-to-multiple-apis-with-different-access-tokens")}
            className="self-start"
          >
            Learn more about multiple access tokens
          </ExternalLink>
        </>
      }
      visual={
        <div>
          <Tabs
            value={provider}
            onValueChange={(value) => setProvider(value as Provider)}
            className={cn(codeFrameClassName, "gap-0")}
          >
            <div
              className={cn(
                codeHeaderClassName,
                "flex min-h-11 items-center justify-between gap-3 ps-4 pe-1.5",
              )}
            >
              <TabsList
                variant="line"
                aria-label="IAM platform"
                className="no-scrollbar h-11 max-w-full overflow-x-auto overflow-y-hidden"
              >
                {PROVIDERS.map((option) => (
                  <TabsTrigger key={option} value={option}>
                    <ProviderLogo provider={option} className="size-3.5" />
                    {option}
                  </TabsTrigger>
                ))}
              </TabsList>
              <span className="flex items-center gap-2">
                <span className={cn(codeLabelClassName, "max-xl:hidden")}>src/api.ts</span>
                <CopyButton text={code} />
              </span>
            </div>
            <CodeLines
              code={code}
              isLineDimmed={
                activeLines === undefined
                  ? undefined
                  : (index) => index < activeLines[0] || index > activeLines[1]
              }
            />
          </Tabs>
        </div>
      }
    />
  );
}

/** One row per API, each with its own token. Pointing at a row highlights its request. */
export function TokenWallet(props: {
  provider: Provider;
  activeIndex: number | undefined;
  onActiveIndexChange: (index: number | undefined) => void;
}) {
  const { provider, activeIndex, onActiveIndexChange } = props;

  return (
    <div className={codeFrameClassName}>
      <div className={cn(codeHeaderClassName, "flex items-center gap-3 px-4 py-3")}>
        <GlobeIcon aria-hidden="true" className="size-5 shrink-0 text-brand" />
        <span className="flex flex-col">
          <span className="text-sm font-medium">Your app</span>
          <span className="text-xs text-default">One access token per API</span>
        </span>
      </div>

      <ul className="flex flex-col p-1.5">
        {APIS.map(({ Icon, name }, index) => {
          const isActive = activeIndex === index;
          const { audience } = TOKEN_REQUESTS[provider][index];

          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => onActiveIndexChange(index)}
                onMouseLeave={() => onActiveIndexChange(undefined)}
                onFocus={() => onActiveIndexChange(index)}
                onBlur={() => onActiveIndexChange(undefined)}
                onClick={() => onActiveIndexChange(isActive ? undefined : index)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-button px-2.5 py-3 text-start transition-colors duration-150 ease-out outline-none hover:bg-selected focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive && "bg-selected",
                )}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-brand" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-sm font-medium">{name}</span>
                  <span className={cn("self-start break-all", inlineCodeClassName)}>
                    aud: {audience}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
