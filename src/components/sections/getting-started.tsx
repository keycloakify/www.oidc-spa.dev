import { SplitSection } from "#components/split-section";
import {
  codeFrameClassName,
  codeHeaderClassName,
  codeLabelClassName,
} from "#components/code-block";
import { CopyButton } from "#components/copy-button";
import { ExternalLink } from "#components/external-link";
import { ProviderLogo } from "#components/provider-logos";
import { SectionHeading } from "#components/section-heading";
import { TechLogo } from "#components/tech-logos";
import { Button } from "#components/ui/button";
import { docs, DOCUMENTATION_URL, EXAMPLES_URL, GITHUB_REPO_URL } from "#constants";
import { getProviderGuideUrl, type Provider, PROVIDERS } from "#lib/providers";
import { GETTING_STARTED_ID } from "#lib/section";
import { chipClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import { ArrowUpRightIcon, CodeIcon, InfoIcon, PlusIcon, SparklesIcon } from "lucide-react";
import * as m from "motion/react-m";
import { Fragment, useState } from "react";

const OTHER_PLATFORM = "Other provider supporting public OIDC clients";
const PLATFORMS = [...PROVIDERS, OTHER_PLATFORM] as const;
type Platform = (typeof PLATFORMS)[number];

function isProvider(platform: Platform): platform is Provider {
  return platform !== OTHER_PLATFORM;
}

const STACKS = [
  "Vite + React",
  "Vite + Vue",
  "Angular",
  "TanStack Start",
  "Next.js",
  "Nuxt",
  "React Router Framework",
  "Vite + Other UI Framework",
] as const;
type Stack = (typeof STACKS)[number];

const ROUTERS = ["React Router", "TanStack Router"] as const;
type Router = (typeof ROUTERS)[number];

const DEPLOYMENTS = ["SSR", "SSG"] as const;
type Deployment = (typeof DEPLOYMENTS)[number];

const DEPLOYMENT_DESCRIPTIONS: Record<Deployment, string> = {
  SSR: "A JavaScript process generates the HTML for each request. Authenticated user data still renders on the client.",
  SSG: "The frontend is served as static files through a CDN. Public pages and the layout are rendered at build time.",
};

const BACKEND_GUIDE = (slug: string) =>
  docs(`/integration-guides/backend-token-validation/${slug}`);

/** Every API backend, with the guide for validating access tokens in it. */
const BACKEND_GUIDE_URLS = {
  "TanStack Start Server Functions and API Routes": BACKEND_GUIDE("tanstack-start"),
  "Next.js API Routes": docs("/integration-guides/next.js"),
  "Nuxt Server Routes": docs("/integration-guides/nuxt"),
  "React Router Framework Server Loaders and Server Actions": docs(
    "/integration-guides/react-router",
  ),
  tRPC: BACKEND_GUIDE("trpc"),
  NestJS: BACKEND_GUIDE("nestjs"),
  Express: BACKEND_GUIDE("express.js"),
  Fastify: BACKEND_GUIDE("fastify"),
  Hono: BACKEND_GUIDE("hono"),
  Koa: BACKEND_GUIDE("koa"),
  "Non-JS API Server": docs("/resources/jwt-of-the-access-token"),
} as const;
type Backend = keyof typeof BACKEND_GUIDE_URLS;

const STANDALONE_BACKENDS: Backend[] = ["tRPC", "NestJS", "Express", "Fastify", "Hono", "Koa"];

/** The API backends that make sense with a frontend, the first one is preselected. */
function getBackends(stack: Stack): Backend[] {
  switch (stack) {
    case "TanStack Start":
      return ["TanStack Start Server Functions and API Routes", "tRPC", "Non-JS API Server"];
    case "Next.js":
      return ["Next.js API Routes", "tRPC", "Non-JS API Server"];
    case "Nuxt":
      return ["Nuxt Server Routes", "tRPC", "Non-JS API Server"];
    case "React Router Framework":
      // Server loaders and actions are limited, so the standalone frameworks stay available.
      return [
        "React Router Framework Server Loaders and Server Actions",
        ...STANDALONE_BACKENDS,
        "Non-JS API Server",
      ];
    case "Vite + React":
    case "Vite + Vue":
    case "Angular":
    case "Vite + Other UI Framework":
      return [...STANDALONE_BACKENDS, "Non-JS API Server"];
  }
}

/** The logo shown next to an option, when it isn't keyed by the option's own label. */
const LOGO_NAMES: Partial<Record<string, string>> = {
  "TanStack Start Server Functions and API Routes": "TanStack Start",
  "Next.js API Routes": "Next.js",
  "Nuxt Server Routes": "Nuxt",
  "React Router Framework Server Loaders and Server Actions": "React Router Framework",
  "React Router": "React Router Framework",
  "TanStack Router": "TanStack Start",
};

export function OptionLogo(props: { option: string }) {
  const { option } = props;

  if (option === "Non-JS API Server") {
    return <CodeIcon aria-hidden="true" className="size-3.5 shrink-0" />;
  }

  return <TechLogo name={LOGO_NAMES[option] ?? option} />;
}

/** Folder of the closest example in the oidc-spa repository. */
function getExampleFolder(stack: Stack, router: Router, deployment: Deployment): string {
  switch (stack) {
    case "Vite + React":
      return router === "React Router" ? "react-router-data" : "tanstack-router";
    case "Vite + Vue":
      return "vue";
    case "Angular":
      return "angular";
    case "TanStack Start":
      return deployment === "SSG" ? "tanstack-start-ssg" : "tanstack-start";
    case "Next.js":
      return "next";
    case "Nuxt":
      return "nuxt";
    case "React Router Framework":
      return "react-router-framework";
    case "Vite + Other UI Framework":
      return "framework-agnostic";
  }
}

/** What to know about rendering with this frontend, if anything. */
function getRenderingNotice(stack: Stack): React.ReactNode {
  switch (stack) {
    case "TanStack Start":
    case "Next.js": {
      const exampleUrl =
        stack === "Next.js" ? "https://next.oidc-spa.dev/" : "https://tanstack-start.oidc-spa.dev/";

      return (
        <p>
          With oidc-spa, protected content renders only in the browser. {stack} still prerenders the
          shared layout and public pages by default, so visitors see them right away. Try the{" "}
          <ExternalLink href={exampleUrl}>live example</ExternalLink> to see for yourself.
        </p>
      );
    }
    case "Nuxt":
      return (
        <p>
          Nuxt is currently supported with <code className="font-mono">ssr: false</code>.
        </p>
      );
    case "React Router Framework":
      return (
        <p>
          React Router Framework is supported with <code className="font-mono">ssr: false</code> or{" "}
          <code className="font-mono">ssr: "api-only"</code>, with or without static prerendering.
          See the{" "}
          <ExternalLink href="https://reactrouter.com/start/framework/rendering">
            rendering documentation
          </ExternalLink>
          .
        </p>
      );
    default:
      return undefined;
  }
}

/** Tells coding agents which example to start from, and how to adapt it to the picked stack. */
const AGENTS_GUIDE_URL = `${GITHUB_REPO_URL}/blob/v11_overhaul/examples/AGENTS.md`;

/** A line of the prompt; `choice` is the part that comes from what was picked. */
type PromptLine = { prefix: string; choice?: string; suffix?: string };

function buildPromptLines(params: {
  platform: Platform;
  stack: Stack;
  router: Router | undefined;
  backend: Backend;
  deployment: Deployment | undefined;
}): PromptLine[] {
  const { platform, stack, router, backend, deployment } = params;

  return [
    { prefix: "Build a fresh, runnable todo app in this workspace using the stack below." },
    { prefix: "" },
    platform === "Keycloak"
      ? {
          prefix: "- IAM platform: ",
          choice: "Keycloak",
        }
      : isProvider(platform)
        ? { prefix: "- IAM platform: ", choice: platform }
        : { prefix: "- IAM platform: ", choice: "an OIDC provider supporting public clients" },
    { prefix: "- Auth library: oidc-spa" },
    router !== undefined
      ? { prefix: "- Frontend: Vite + React, with ", choice: router }
      : { prefix: "- Frontend: ", choice: stack },
    { prefix: "- API backend: ", choice: backend },
    ...(deployment === undefined ? [] : [{ prefix: "- Deployment: ", choice: deployment }]),
    { prefix: "" },
    {
      prefix:
        "Read this oidc-spa guide first. It explains which example to start from and how to adapt it to the selected stack.",
    },
    { prefix: AGENTS_GUIDE_URL },
  ];
}

function toText(lines: PromptLine[]): string {
  return lines
    .map(({ prefix, choice = "", suffix = "" }) => `${prefix}${choice}${suffix}`)
    .join("\n");
}

export function GettingStarted() {
  const [platform, setPlatform] = useState<Platform>("Keycloak");
  const [stack, setStack] = useState<Stack>("Vite + React");
  const [selectedRouter, setSelectedRouter] = useState<Router>("TanStack Router");
  const [backend, setBackend] = useState<Backend>(getBackends("Vite + React")[0]);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment>("SSR");

  // Only asked when they apply to the picked frontend.
  const router = stack === "Vite + React" ? selectedRouter : undefined;
  const deployment = stack === "TanStack Start" ? selectedDeployment : undefined;

  const promptLines = buildPromptLines({ platform, stack, router, backend, deployment });
  const prompt = toText(promptLines);
  const exampleFolder = getExampleFolder(stack, selectedRouter, selectedDeployment);
  const renderingNotice = getRenderingNotice(stack);

  // Numbered as they come, so the numbers stay consecutive whatever is picked.
  const steps: React.ReactNode[] = [
    <OptionGroup
      key="platform"
      label="Your IAM platform"
      options={PLATFORMS}
      value={platform}
      onChange={setPlatform}
      renderIcon={(option) =>
        isProvider(option) ? (
          <ProviderLogo provider={option} />
        ) : (
          <PlusIcon aria-hidden="true" className="size-3.5 shrink-0" />
        )
      }
    >
      {platform === OTHER_PLATFORM && (
        <Note>
          It needs to support public clients: Authorization Code Flow with PKCE, no client secret,
          silent session restoration with <code className="font-mono">prompt=none</code>, and
          configurable CORS on the token endpoint.{" "}
          <ExternalLink href={getProviderGuideUrl("Other")}>See the requirements</ExternalLink>.
        </Note>
      )}
    </OptionGroup>,
    <OptionGroup
      key="frontend"
      label="Your frontend"
      options={STACKS}
      value={stack}
      onChange={(value) => {
        setStack(value);
        setBackend(getBackends(value)[0]);
      }}
      renderIcon={(option) => <OptionLogo option={option} />}
    >
      {renderingNotice !== undefined && <Notice>{renderingNotice}</Notice>}
    </OptionGroup>,
    ...(router === undefined
      ? []
      : [
          <OptionGroup
            key="router"
            label="Routing library"
            options={ROUTERS}
            value={router}
            onChange={setSelectedRouter}
            renderIcon={(option) => <OptionLogo option={option} />}
          />,
        ]),
    <OptionGroup
      key="backend"
      label="Your API backend"
      options={getBackends(stack)}
      value={backend}
      onChange={setBackend}
      renderIcon={(option) => <OptionLogo option={option} />}
    >
      {backend === "Non-JS API Server" && (
        <Note>
          Validate the access token with any JWT library,{" "}
          <ExternalLink href={BACKEND_GUIDE_URLS["Non-JS API Server"]}>here is how</ExternalLink>.
        </Note>
      )}
    </OptionGroup>,
    ...(deployment === undefined
      ? []
      : [
          <OptionGroup
            key="deployment"
            label="Deployment mode"
            options={DEPLOYMENTS}
            value={deployment}
            onChange={setSelectedDeployment}
          >
            <Note>{DEPLOYMENT_DESCRIPTIONS[deployment]}</Note>
          </OptionGroup>,
        ]),
  ];

  return (
    <SplitSection
      id={GETTING_STARTED_ID}
      textSide="end"
      sticky="visual"
      text={
        <>
          <SectionHeading align="start" title="Start from a working example.">
            <p>
              Pick your stack, then paste the prompt into your coding agent: it starts from the
              closest example and sets everything up. Prefer reading first? Head over to{" "}
              <ExternalLink href={DOCUMENTATION_URL}>the docs</ExternalLink>.
            </p>
          </SectionHeading>
          <ol className="flex flex-col gap-8">
            {steps.map((step, index) => (
              <li key={index} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs text-default"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">{step}</div>
              </li>
            ))}
          </ol>
        </>
      }
      visual={
        <>
          <div>
            <div className={codeFrameClassName}>
              <div
                className={cn(
                  codeHeaderClassName,
                  "flex h-10 items-center justify-between gap-3 ps-4 pe-1.5",
                )}
              >
                <span className={cn(codeLabelClassName, "flex items-center gap-2")}>
                  <SparklesIcon aria-hidden="true" className="size-3.5 text-brand" />
                  Your prompt
                </span>
                <CopyButton text={prompt} />
              </div>
              <p
                aria-live="polite"
                className="px-4 py-4 font-mono text-sm leading-5 whitespace-pre-wrap"
              >
                {promptLines.map(({ prefix, choice, suffix }, index) => (
                  <Fragment key={index}>
                    {prefix.startsWith("https://") ? <BreakableUrl url={prefix} /> : prefix}
                    {choice !== undefined && <Choice value={choice} />}
                    {suffix}
                    {index < promptLines.length - 1 && "\n"}
                  </Fragment>
                ))}
              </p>
              <div className="flex border-t border-code-border bg-code-header p-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={
                    <a
                      href={`${EXAMPLES_URL}/${exampleFolder}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  className="text-default"
                >
                  Or open the closest example on GitHub
                  <ArrowUpRightIcon aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </Button>
              </div>
            </div>
          </div>
          <p className="text-sm text-pretty text-default">
            Paste it into your coding agent of choice. It will start from the closest example and
            set everything up.
          </p>
        </>
      }
    />
  );
}

/**
 * A URL that may only wrap after a "/", so long links stay readable without a scrollbar.
 * `<wbr>` adds no character, the copied prompt is unchanged.
 */
function BreakableUrl(props: { url: string }) {
  const { url } = props;

  const [scheme, rest] = url.split("://");

  return (
    <>
      {scheme}://
      {rest.split("/").map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              /<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </>
  );
}

/** A picked value inside the prompt, flashing briefly when it changes. */
function Choice(props: { value: string }) {
  const { value } = props;

  return (
    <m.span
      key={value}
      initial={{ backgroundColor: "rgb(16 75 255 / 0.25)" }}
      animate={{ backgroundColor: "rgb(16 75 255 / 0)" }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      className="rounded-sm font-medium text-brand"
    >
      {value}
    </m.span>
  );
}

export function Note(props: { children: React.ReactNode }) {
  const { children } = props;

  return <p className="text-xs text-pretty text-default">{children}</p>;
}

/** What to know before picking this option, standing out more than a note. */
export function Notice(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    <div className="flex gap-2.5 rounded-panel border border-brand/25 bg-primary/5 px-3 py-2 text-sm text-pretty text-brand">
      <InfoIcon aria-hidden="true" className="mt-0.75 size-3.5 shrink-0" />
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

export function OptionGroup<T extends string>(props: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** A logo shown before each option's name. */
  renderIcon?: (option: T) => React.ReactNode;
  children?: React.ReactNode;
}) {
  const { label, options, value, onChange, renderIcon, children } = props;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex min-h-6 items-center text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className={cn("cursor-pointer", chipClassName(option === value))}>
            <input
              type="radio"
              name={label}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {renderIcon?.(option)}
            {option}
          </label>
        ))}
      </div>
      {children}
    </fieldset>
  );
}
