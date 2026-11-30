import { ArchitectureDiagram } from "#components/architecture-diagram";
import { AutoLogoutDemo } from "#components/auto-logout-demo";
import { DiscordIcon, GithubIcon, NpmIcon } from "#components/brand-icons";
import {
  CodeBlock,
  CodeLines,
  codeFrameClassName,
  codeHeaderClassName,
  codeLabelClassName,
} from "#components/code-block";
import { CopyButton } from "#components/copy-button";
import { DitherField } from "#components/dither-field";
import { ExternalLink } from "#components/external-link";
import { GithubStars } from "#components/github-stars";
import { ModeToggle } from "#components/mode-toggle";
import { NpmDownloads } from "#components/npm-downloads";
import { FeatureList, CheckList } from "#components/feature-list";
import { ProviderLogo } from "#components/provider-logos";
import { SectionHeading } from "#components/section-heading";
import { OptionGroup, OptionLogo, Note, Notice } from "#components/sections/getting-started";
import { ApproachList } from "#components/sections/how-it-works";
import { TokenWallet } from "#components/sections/multiple-apis";
import { UserTiles } from "#components/sections/trusted-by";
import { CreationsCode, StepLabel } from "#components/sections/user-object";
import { TechLogo } from "#components/tech-logos";
import { Testimonials } from "#components/testimonials";
import { Badge } from "#components/ui/badge";
import { Button } from "#components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "#components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "#components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/ui/tooltip";
import { PROVIDERS, type Provider } from "#lib/providers";
import { inlineCodeClassName, interactiveCardClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  CpuIcon,
  DatabaseIcon,
  FingerprintIcon,
  GlobeIcon,
  InfoIcon,
  KeyRoundIcon,
  type LucideIcon,
  MenuIcon,
  MinusIcon,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  RefreshCcwIcon,
  ServerIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  SparklesIcon,
  SunIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Inventory of everything the landing page is built from, for design review.
 * Not linked from the site and kept out of search engines.
 */
export const Route = createFileRoute("/design")({
  head: () => ({
    meta: [{ title: "Design inventory · oidc-spa" }, { name: "robots", content: "noindex" }],
  }),
  component: DesignPage,
});

const SECTIONS = [
  { id: "colors", label: "Colors" },
  { id: "type", label: "Typography" },
  { id: "shape", label: "Radii and shadows" },
  { id: "icons", label: "Icons and logos" },
  { id: "primitives", label: "Primitives" },
  { id: "patterns", label: "Shared patterns" },
  { id: "code", label: "Code" },
  { id: "visuals", label: "Section visuals" },
] as const;

function DesignPage() {
  return (
    <div className="wrapper flex flex-col px-5 py-16 sm:px-10">
      <header className="flex flex-col gap-4 pb-12">
        <h1 className="text-display font-medium text-strong sm:text-display-md">
          Design inventory
        </h1>
        <p className="max-w-2xl text-lead text-default">
          Every token and component the landing page uses, with its source file. Toggle the theme in
          the header to review dark mode.
        </p>
        <nav aria-label="Inventory sections" className="flex flex-wrap gap-2 pt-2">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-control border px-3 py-1 text-sm text-default transition-colors duration-150 ease-out hover:border-border-strong hover:text-strong"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <Colors />
      <Typography />
      <Shape />
      <Icons />
      <Primitives />
      <Patterns />
      <Code />
      <Visuals />
    </div>
  );
}

/* ----------------------------------------------------------------------------- Layout */

function Group(props: { id: string; title: string; children: React.ReactNode }) {
  const { id, title, children } = props;

  return (
    <section id={id} className="flex flex-col gap-6 border-t py-12">
      <h2 className="text-title font-medium text-strong">{title}</h2>
      {children}
    </section>
  );
}

/** One component: its name, where it lives, what it is for, and a live sample. */
function Specimen(props: {
  name: string;
  file: string;
  note?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { name, file, note, children, className } = props;

  return (
    <article className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-card-title font-medium text-strong">{name}</h3>
        <code className="font-mono text-xs text-subtle">{file}</code>
      </div>
      {note !== undefined && <p className="max-w-2xl text-sm text-default">{note}</p>}
      <div className={cn("rounded-card border p-6", className)}>{children}</div>
    </article>
  );
}

function Row(props: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", props.className)}>{props.children}</div>
  );
}

function Label(props: { children: React.ReactNode }) {
  return <span className="font-mono text-xs text-subtle">{props.children}</span>;
}

/* ----------------------------------------------------------------------------- Colors */

const COLOR_GROUPS: { title: string; tokens: { name: string; role: string }[] }[] = [
  {
    title: "Text",
    tokens: [
      { name: "--foreground", role: "strong: titles, emphasis (text-strong)" },
      { name: "--muted-foreground", role: "default: body text (text-default)" },
      { name: "--subtle", role: "subtle: labels, meta (text-subtle)" },
    ],
  },
  {
    title: "Surfaces",
    tokens: [
      { name: "--background", role: "page" },
      { name: "--selected", role: "hover and selected backgrounds" },
      { name: "--card", role: "floating windows" },
      { name: "--border", role: "every edge: cards, code, buttons, dividers" },
      { name: "--border-strong", role: "hovered edge" },
      { name: "--input", role: "field and control edges" },
      { name: "--ring", role: "focus ring" },
    ],
  },
  {
    title: "Accent",
    tokens: [
      { name: "--primary", role: "filled buttons (white text on it)" },
      { name: "--primary-hover", role: "filled buttons, hovered" },
      { name: "--brand", role: "accent as text" },
      { name: "--brand-vivid", role: "decoration only (dither)" },
      { name: "--highlight", role: "GitHub star" },
      { name: "--destructive", role: "errors" },
    ],
  },
  {
    title: "Code",
    tokens: [
      { name: "--code-bg", role: "code background" },
      { name: "--code-header-bg", role: "code header and footer" },
      { name: "--code-border", role: "code frame" },
      { name: "--code-foreground", role: "plain code" },
      { name: "--code-label", role: "file names" },
      { name: "--code-line-number", role: "gutter" },
      { name: "--code-added", role: "diff, added line" },
      { name: "--code-removed", role: "diff, removed line" },
      { name: "--sh-keyword", role: "keywords" },
      { name: "--sh-string", role: "strings, JSX tags" },
      { name: "--sh-class", role: "components, types, numbers" },
      { name: "--sh-property", role: "properties, attributes" },
      { name: "--sh-comment", role: "comments" },
    ],
  },
];

function Colors() {
  return (
    <Group id="colors" title="Colors">
      <p className="max-w-2xl text-sm text-default">
        Tokens are defined in <code className="font-mono">src/index.css</code>, once for light and
        once for dark. Values below are read live from the current theme.
      </p>
      {COLOR_GROUPS.map(({ title, tokens }) => (
        <div key={title} className="flex flex-col gap-3">
          <h3 className="text-card-title font-medium text-strong">{title}</h3>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {tokens.map((token) => (
              <Swatch key={token.name} {...token} />
            ))}
          </ul>
        </div>
      ))}
    </Group>
  );
}

function Swatch(props: { name: string; role: string }) {
  const { name, role } = props;
  const [value, setValue] = useState("");

  useEffect(() => {
    const read = () =>
      setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
    read();
    // The theme toggles a class on <html>.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [name]);

  return (
    <li className="flex items-center gap-3 rounded-card border p-3">
      <span
        className="size-10 shrink-0 rounded-control shadow-border"
        style={{ background: `var(${name})` }}
      />
      <span className="flex min-w-0 flex-col">
        <code className="truncate font-mono text-xs text-strong">{name}</code>
        <span className="truncate text-xs text-default">{role}</span>
        <code className="truncate font-mono text-xs text-subtle">{value}</code>
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------------- Typography */

const TYPE_SCALE = [
  { className: "text-display-lg", label: "display-lg · 76px", use: "Hero title, from 1024px" },
  { className: "text-display-md", label: "display-md · 56px", use: "Hero title, from 640px" },
  { className: "text-display", label: "display · 40px", use: "Hero title, mobile" },
  { className: "text-title-lg", label: "title-lg · 44px", use: "Section titles, from 640px" },
  { className: "text-title", label: "title · 30px", use: "Section titles, mobile" },
  { className: "text-2xl", label: "2xl · 24px", use: "Unused, kept in the scale" },
  { className: "text-xl", label: "xl · 18px", use: "Unused, kept in the scale" },
  { className: "text-lead-lg", label: "lead-lg · 18px", use: "Hero lead, from 640px" },
  { className: "text-lead", label: "lead · 16px", use: "Section leads" },
  { className: "text-lg", label: "lg · 16px", use: "Trusted-by names" },
  { className: "text-card-title", label: "card-title · 15px", use: "Card titles" },
  { className: "text-base", label: "base · 14px", use: "Card text, tabs, menus" },
  { className: "text-sm", label: "sm · 13px", use: "Body base, UI" },
  { className: "text-xs", label: "xs · 12px", use: "Labels, meta, badges" },
] as const;

function Typography() {
  return (
    <Group id="type" title="Typography">
      <p className="max-w-2xl text-sm text-default">
        SF Pro (system font) in regular and medium, −0.15px tracking by default. Display and title
        sizes carry their own tighter leading and tracking. Code uses Geist Mono 13/20.
      </p>
      <ul className="flex flex-col divide-y rounded-card border px-6">
        {TYPE_SCALE.map(({ className, label, use }) => (
          <li
            key={className}
            className="flex flex-col gap-2 py-5 lg:flex-row lg:items-baseline lg:gap-8"
          >
            <span className="flex w-56 shrink-0 flex-col">
              <code className="font-mono text-xs text-strong">{label}</code>
              <span className="text-xs text-subtle">{use}</span>
            </span>
            <span className={cn("min-w-0 truncate font-medium text-strong", className)}>
              The OpenID Connect toolkit
            </span>
          </li>
        ))}
      </ul>
      <Specimen name="Text hierarchy" file="src/index.css">
        <div className="flex flex-col gap-1 text-base">
          <span className="text-strong">Strong, for titles and emphasis</span>
          <span className="text-default">Default, for body text</span>
          <span className="text-subtle">Subtle, for labels and metadata</span>
          <span className="text-brand">Brand, for accent text and links</span>
        </div>
      </Specimen>
      <Specimen
        name="SectionHeading"
        file="src/components/section-heading.tsx"
        note="Title and lead of every section."
      >
        <SectionHeading align="start" title="Talk to multiple APIs.">
          <p>Your app may need more than one access token.</p>
        </SectionHeading>
      </Specimen>
    </Group>
  );
}

/* ---------------------------------------------------------------------------- Shape */

function Shape() {
  return (
    <Group id="shape" title="Radii and shadows">
      <Specimen
        name="Radii"
        file="src/index.css"
        note="After blueprint.page: the bigger the element, the rounder. A nested element takes its parent's radius minus the padding between them (a 6px menu item in a 12px menu with 6px padding). Pills only for badges and dots."
      >
        <Row className="gap-6">
          {[
            ["rounded-chip", "chip · 6px · inline code, menu items, tabs"],
            ["rounded-control", "control · 8px · buttons ≤ 32px, chips, tooltips"],
            ["rounded-button", "button · 10px · 36px buttons, header, rows in a card"],
            ["rounded-menu", "menu · 12px · menus, popovers"],
            ["rounded-panel", "panel · 14px · notices"],
            ["rounded-card", "card · 16px · cards, code"],
            ["rounded-window", "window · 20px · demo windows"],
            ["rounded-full", "pill · badges, dots, avatars"],
          ].map(([className, label]) => (
            <span key={className} className="flex flex-col items-center gap-2">
              <span className={cn("size-16 bg-background shadow-border", className)} />
              <Label>{label}</Label>
            </span>
          ))}
        </Row>
      </Specimen>
      <Specimen
        name="Shadows"
        file="src/index.css"
        note="Outline buttons and toggles use a hairline ring: 0.5px on high-density screens, 1px elsewhere. Floating elements start with a 1px ring. Floating elements add a soft drop that starts below them. Cards stay flat."
      >
        <Row className="gap-8">
          {[
            ["shadow-border", "border · hairline ring, outline buttons, toggles"],
            ["shadow-border-hover", "border-hover · hovered edge"],
            ["shadow-raised", "raised · demo windows, scroll-to-top"],
            ["shadow-menu", "menu · menus, popovers, dialogs"],
          ].map(([className, label]) => (
            <span key={className} className="flex flex-col items-center gap-3">
              <span className={cn("h-16 w-28 rounded-card bg-background", className)} />
              <Label>{label}</Label>
            </span>
          ))}
        </Row>
      </Specimen>
    </Group>
  );
}

/* ---------------------------------------------------------------------------- Icons */

const LUCIDE: [string, LucideIcon][] = [
  ["ArrowUpRight", ArrowUpRightIcon],
  ["BookOpen", BookOpenIcon],
  ["Check", CheckIcon],
  ["Copy", CopyIcon],
  ["Cpu", CpuIcon],
  ["Database", DatabaseIcon],
  ["Fingerprint", FingerprintIcon],
  ["Globe", GlobeIcon],
  ["Info", InfoIcon],
  ["KeyRound", KeyRoundIcon],
  ["Menu", MenuIcon],
  ["Minus", MinusIcon],
  ["Monitor", MonitorIcon],
  ["Moon", MoonIcon],
  ["Plus", PlusIcon],
  ["RefreshCcw", RefreshCcwIcon],
  ["Server", ServerIcon],
  ["ShieldCheck", ShieldCheckIcon],
  ["Snowflake", SnowflakeIcon],
  ["Sparkles", SparklesIcon],
  ["Sun", SunIcon],
];

const TECH = [
  "Vite + React",
  "Vite + Vue",
  "Angular",
  "TanStack Start",
  "Next.js",
  "Nuxt",
  "React Router Framework",
  "tRPC",
  "NestJS",
  "Express",
  "Fastify",
  "Hono",
  "Koa",
];

function Icons() {
  return (
    <Group id="icons" title="Icons and logos">
      <Specimen
        name="Lucide icons"
        file="lucide-react"
        note="1px stroke at any size (non-scaling). Two sizes only: 14px next to text, in buttons and navigation; 20px in cards and feature lists. Logos: 14px next to text, 24px tall in the logo tiles, 32px for the oidc-spa mark in the header. Also used: Cookie, House, Stethoscope, LogOut, MousePointer2, Pause, Play, Star, ChevronRight, ArrowUp, Code."
      >
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-7">
          {LUCIDE.map(([name, Icon]) => (
            <li key={name} className="flex flex-col items-center gap-2 text-strong">
              <span className="flex items-center gap-3">
                <Icon aria-hidden="true" className="size-3.5" />
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <Label>{name}</Label>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen name="Brand icons" file="src/components/brand-icons.tsx">
        <Row className="gap-6 text-strong">
          <GithubIcon className="size-5" />
          <DiscordIcon className="size-5" />
          <NpmIcon className="size-5" />
        </Row>
      </Specimen>
      <Specimen name="ProviderLogo" file="src/components/provider-logos.tsx">
        <Row className="gap-6 text-sm text-default">
          {PROVIDERS.map((provider) => (
            <span key={provider} className="flex items-center gap-2">
              <ProviderLogo provider={provider} />
              {provider}
            </span>
          ))}
        </Row>
      </Specimen>
      <Specimen
        name="TechLogo"
        file="src/components/tech-logos.tsx"
        note="Paths from Simple Icons (CC0)."
      >
        <Row className="gap-x-6 gap-y-3 text-sm text-default">
          {TECH.map((name) => (
            <span key={name} className="flex items-center gap-2">
              <TechLogo name={name} />
              {name}
            </span>
          ))}
        </Row>
      </Specimen>
    </Group>
  );
}

/* ------------------------------------------------------------------------ Primitives */

function Primitives() {
  return (
    <Group id="primitives" title="Primitives">
      <Specimen
        name="Button"
        file="src/components/ui/button.tsx"
        note="Three variants, the sizes in use, 8px radius everywhere. lg is the call to action. Scales to 0.96 when pressed."
      >
        <div className="flex flex-col gap-5">
          {(["default", "outline", "ghost"] as const).map((variant) => (
            <Row key={variant}>
              <span className="w-24">
                <Label>{variant}</Label>
              </span>
              {(["sm", "default", "lg"] as const).map((size) => (
                <Button key={size} variant={variant} size={size}>
                  Button {size}
                </Button>
              ))}
              {(["icon-sm", "icon", "icon-lg"] as const).map((size) => (
                <Button key={size} variant={variant} size={size} aria-label={size}>
                  <PlusIcon />
                </Button>
              ))}
            </Row>
          ))}
        </div>
      </Specimen>
      <Specimen name="Badge" file="src/components/ui/badge.tsx" note="One style.">
        <Badge>Most common</Badge>
      </Specimen>
      <Specimen
        name="Card"
        file="src/components/ui/card.tsx"
        note="The card surface with 20px padding. Used for the sponsor."
        className="border-0 p-0"
      >
        <Card className="max-w-sm">
          <CardContent className="flex flex-col gap-2">
            <CardTitle>Keycloak as a Service</CardTitle>
            <CardDescription>Card description in the default text color.</CardDescription>
          </CardContent>
          <CardFooter>
            <Button size="sm">Action</Button>
          </CardFooter>
        </Card>
      </Specimen>
      <Specimen
        name="Tabs (line)"
        file="src/components/ui/tabs.tsx"
        note="Geist tabs: 14px, active tab with a 2px underline. Used in code headers."
      >
        <div className={codeFrameClassName}>
          <div className={cn(codeHeaderClassName, "flex h-11 items-center ps-4")}>
            <Tabs defaultValue="a">
              <TabsList variant="line" aria-label="Sample tabs">
                <TabsTrigger value="a">Token claims</TabsTrigger>
                <TabsTrigger value="b">UserInfo</TabsTrigger>
                <TabsTrigger value="c">Your API</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </Specimen>
      <Specimen
        name="Tooltip, DropdownMenu"
        file="src/components/ui/tooltip.tsx, dropdown-menu.tsx"
        note="Tooltip for short labels, menu for the mobile navigation. Hover or click."
      >
        <Row>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline">Hover me</Button>} />
            <TooltipContent>220,082 npm downloads in the last 30 days</TooltipContent>
          </Tooltip>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="icon" aria-label="Open menu" />}
            >
              <MenuIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem>Docs</DropdownMenuItem>
                <DropdownMenuItem>Examples</DropdownMenuItem>
                <DropdownMenuItem>Discord</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </Row>
      </Specimen>
      <Specimen
        name="Header controls"
        file="mode-toggle.tsx, github-stars.tsx, npm-downloads.tsx, copy-button.tsx, external-link.tsx"
      >
        <Row className="gap-4">
          <ModeToggle />
          <NpmDownloads />
          <GithubStars />
          <CopyButton text="npm install oidc-spa" />
          <ExternalLink href="https://docs.oidc-spa.dev">External link</ExternalLink>
        </Row>
      </Specimen>
    </Group>
  );
}

/* ------------------------------------------------------------------- Shared patterns */

const SAMPLE_FEATURES = [
  {
    Icon: ShieldCheckIcon,
    title: "Feature title",
    description: "Description in the default text color.",
  },
  { Icon: KeyRoundIcon, title: "Another feature", description: "Same icon size, same spacing." },
];

function Patterns() {
  const [option, setOption] = useState<string>("Vite + React");

  return (
    <Group id="patterns" title="Shared patterns">
      <Specimen
        name="Card surface"
        file="src/lib/styles.ts (cardClassName, interactiveCardClassName)"
        note="The only card surface: white, 1px border, 16px radius, 20px padding. The border darkens on hover. Security cards, approach cards, logo tiles and the sponsor card all use it."
        className="border-0 p-0"
      >
        <a
          href="#patterns"
          className={cn("group flex max-w-md flex-col gap-3 p-5", interactiveCardClassName)}
        >
          <ShieldCheckIcon aria-hidden="true" className="size-5 text-brand" />
          <span className="mt-2 flex flex-col gap-1">
            <span className="text-card-title font-medium text-strong">Card title</span>
            <span className="text-sm text-default">Description in the default text color.</span>
          </span>
        </a>
      </Specimen>
      <Specimen
        name="FeatureList, CheckList"
        file="src/components/feature-list.tsx"
        note="Features with a 20px icon (setup), short points with a 14px check (sessions, advantages and tradeoffs)."
      >
        <div className="grid gap-8 sm:grid-cols-2">
          <FeatureList items={SAMPLE_FEATURES} />
          <CheckList
            items={[
              { key: "a", content: "A short point." },
              { key: "b", content: "Another short point." },
              { key: "c", content: "A tradeoff.", Icon: MinusIcon, isMuted: true },
            ]}
          />
        </div>
      </Specimen>
      <Specimen
        name="Chip"
        file="src/lib/styles.ts (chipClassName)"
        note="Picker options and tool names. Selected in the accent color."
      >
        <OptionGroup
          label="Your frontend"
          options={["Vite + React", "Vite + Vue", "Angular", "Next.js"]}
          value={option}
          onChange={setOption}
          renderIcon={(value) => <OptionLogo option={value} />}
        />
      </Specimen>
      <Specimen
        name="Inline code, Popover"
        file="src/lib/styles.ts (inlineCodeClassName, popoverPopupClassName)"
        note="Short monospace values in UI. Popovers hold longer explanations: hover a logo tile below."
      >
        <span className={inlineCodeClassName}>aud: https://api.example.com</span>
      </Specimen>
      <Specimen
        name="Note, Notice, StepLabel"
        file="src/components/sections/getting-started.tsx, user-object.tsx"
        note="A quiet 12px hint, an accent-colored info note, and a numbered step."
      >
        <div className="flex max-w-md flex-col gap-4">
          <Note>Validate the access token with any JWT library.</Note>
          <Notice>What to know before picking this option.</Notice>
          <StepLabel number={1}>Create it, from the source of your choice</StepLabel>
        </div>
      </Specimen>
    </Group>
  );
}

/* ------------------------------------------------------------------------------ Code */

const SAMPLE = `import { createOidc } from "oidc-spa";

// Comment
const oidc = await createOidc({ issuerUri: "https://auth.example.com", clientId: "app" });
const token = await oidc.getAccessToken();`;

const SAMPLE_DIFF = `-import Keycloak from "keycloak-js";
+import { Keycloak } from "oidc-spa/keycloak-js";`;

function Code() {
  return (
    <Group id="code" title="Code">
      <Specimen
        name="CodeBlock"
        file="src/components/code-block.tsx"
        note="After Vercel's Geist code block: Geist Mono 13/20, line numbers, Geist syntax colors."
      >
        <CodeBlock code={SAMPLE} fileName="src/oidc.ts" />
      </Specimen>
      <Specimen name="CodeBlock, diff" file="src/components/code-block.tsx">
        <CodeBlock code={SAMPLE_DIFF} fileName="src/keycloak.ts" isDiff />
      </Specimen>
      <Specimen name="CodeLines, dimmed lines" file="src/components/code-block.tsx">
        <div className={codeFrameClassName}>
          <div className={cn(codeHeaderClassName, "flex h-10 items-center ps-4")}>
            <span className={codeLabelClassName}>Lines 1 and 3 dimmed</span>
          </div>
          <CodeLines code={SAMPLE} isLineDimmed={(index) => index === 0 || index === 2} />
        </div>
      </Specimen>
      <Specimen
        name="TabbedCode"
        file="src/components/sections/user-object.tsx"
        className="border-0 p-0"
      >
        <CreationsCode />
      </Specimen>
    </Group>
  );
}

/* --------------------------------------------------------------------------- Visuals */

function Visuals() {
  const [provider] = useState<Provider>("Keycloak");
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  return (
    <Group id="visuals" title="Section visuals">
      <Specimen
        name="DitherField"
        file="src/components/dither-field.tsx"
        note="Animated ordered-dither clouds in the accent color. Hero and footer, 40% opacity (35% in dark)."
        className="relative h-56 overflow-hidden"
      >
        <DitherField className="absolute inset-0 size-full text-brand opacity-40 dark:opacity-35" />
      </Specimen>
      <Specimen
        name="ArchitectureDiagram"
        file="src/components/architecture-diagram.tsx"
        note="Animated sign-in flow. Includes imitations of the Keycloak, Auth0 and Entra sign-in screens, kept in their own colors."
        className="border-0 p-0"
      >
        <ArchitectureDiagram className="w-full" />
      </Specimen>
      <Specimen
        name="ApproachList"
        file="src/components/sections/how-it-works.tsx"
        note="Panels with a badge, chips and check lists."
        className="border-0 p-0"
      >
        <ApproachList className="lg:grid-cols-2" />
      </Specimen>
      <Specimen
        name="Testimonials"
        file="src/components/testimonials.tsx"
        note="Quotes kept word for word from the previous site. The key sentence is in the strong color."
        className="border-0 p-0"
      >
        <Testimonials />
      </Specimen>
      <Specimen
        name="UserTiles"
        file="src/components/sections/trusted-by.tsx"
        note="Panels with a popover."
        className="border-0 p-0"
      >
        <UserTiles className="sm:grid-cols-4" />
      </Specimen>
      <Specimen
        name="TokenWallet, AutoLogoutDemo"
        file="src/components/sections/multiple-apis.tsx, auto-logout-demo.tsx"
        className="border-0 p-0"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <TokenWallet
            provider={provider}
            activeIndex={activeIndex}
            onActiveIndexChange={setActiveIndex}
          />
          <AutoLogoutDemo />
        </div>
      </Specimen>
    </Group>
  );
}
