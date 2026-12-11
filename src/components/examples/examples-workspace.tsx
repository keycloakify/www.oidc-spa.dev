import { GithubIcon } from "#components/brand-icons";
import { Eyebrow } from "#components/eyebrow";
import { Button, buttonVariants } from "#components/ui/button";
import { Spinner } from "#components/ui/spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "#components/ui/dropdown-menu";
import { selectSourceFile } from "#lib/example-source";
import {
  examples,
  getCloneCommand,
  getExampleDeploymentUrl,
  getExampleGitHubUrl,
  type Example,
} from "#lib/examples";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownToLineIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  GlobeIcon,
  TerminalIcon,
} from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { ExampleFrame } from "./example-frame";
import { SourceEditor } from "./source-editor";
import { useWorkspaceAlignment } from "./use-workspace-alignment";

export function ExamplesWorkspace({
  example,
  source,
  description,
  sourceContent,
}: {
  example: Example;
  source: string;
  description: ReactNode;
  sourceContent: ReactNode;
}) {
  return (
    <section className="w-full pb-8 sm:pb-10">
      <div className="wrapper px-5 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-3">
          <Eyebrow>Explore. Clone. Make it yours.</Eyebrow>
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Reference examples</h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Canonical setups for your stack, running live against Keycloak. Clone any example and
            connect your own IAM provider.
          </p>
        </div>

        <nav aria-label="Choose an example" className="my-7 flex flex-wrap gap-2 border-b pb-7">
          {examples.map((item) => (
            <Link
              key={item.id}
              to="/examples/$example"
              params={{ example: item.id }}
              search={{
                source: item.files.includes(source) ? source : selectSourceFile(item.files),
              }}
              resetScroll={false}
              preload={false}
              activeOptions={{ includeSearch: false }}
              className={cn(
                buttonVariants({
                  variant: item.id === example.id ? "secondary" : "outline",
                  size: "sm",
                }),
                "h-auto min-h-9 max-w-full justify-start gap-2 px-3 py-2 text-left whitespace-normal",
              )}
              aria-current={item.id === example.id ? "page" : undefined}
            >
              <img src={item.iconUrl} alt="" className="size-4 shrink-0 object-contain" />
              <span>{item.displayName}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="px-3 sm:px-6 2xl:px-8">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between xl:gap-8">
          <div className="min-w-0 max-w-3xl flex-1">
            <h2 className="mb-2 text-xl font-medium tracking-tight">{example.displayName}</h2>
            <div className="example-description min-h-[3lh]">
              <Suspense
                key={example.id}
                fallback={
                  <output className="flex items-center gap-2">
                    <Spinner aria-hidden="true" />
                    Loading description…
                  </output>
                }
              >
                {description}
              </Suspense>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <CloneButton id={example.id} />
            <Button
              variant="outline"
              nativeButton={false}
              render={
                <a
                  href={getExampleGitHubUrl(example.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <GithubIcon data-icon="inline-start" />
              Open on GitHub<span className="sr-only"> (opens in a new tab)</span>
            </Button>
          </div>
        </div>

        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <SourceEditor example={example} source={source}>
            {sourceContent}
          </SourceEditor>
          <ExamplePreview example={example} />
        </div>
      </div>
    </section>
  );
}

function ExamplePreview({ example }: { example: Example }) {
  const deploymentUrl = getExampleDeploymentUrl(example.id);
  const { pane, reveal, onWheelCapture, onKeyDownCapture } = useWorkspaceAlignment();
  useEffect(() => {
    let pendingFrame = 0;
    function onBlur() {
      pendingFrame = requestAnimationFrame(() => {
        // Focusing a child frame blurs the parent window. Leaving the browser must not scroll it.
        if (document.hasFocus() && document.activeElement === pane.current?.querySelector("iframe"))
          reveal();
      });
    }
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      cancelAnimationFrame(pendingFrame);
    };
  }, [pane, reveal]);
  return (
    <section
      ref={pane}
      onPointerEnter={(event) => {
        // Cross-origin wheel events stay in the iframe. Reveal it on intentional entry;
        // ignore the initial pointer entry with no previous target (e.g. on reload).
        if (event.pointerType === "touch" || event.relatedTarget instanceof Node) reveal();
      }}
      onWheelCapture={onWheelCapture}
      onKeyDownCapture={onKeyDownCapture}
      aria-label="Live example"
      className="workspace-pane flex h-[70svh] min-w-0 flex-col overflow-hidden rounded-xl border bg-card lg:h-[76svh]"
    >
      <header className="flex min-h-11 shrink-0 items-center gap-2 border-b bg-muted/40 px-3 py-1.5">
        <GlobeIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="shrink-0 text-xs font-medium">Iframe to</span>
        <a
          href={deploymentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 truncate font-mono text-[0.6875rem] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          title={deploymentUrl}
        >
          {deploymentUrl}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Button
          className="ml-auto"
          variant="ghost"
          size="icon-sm"
          aria-label="Open live example in a new tab"
          nativeButton={false}
          render={<a href={deploymentUrl} target="_blank" rel="noopener noreferrer" />}
        >
          <ArrowUpRightIcon />
        </Button>
      </header>
      <ExampleFrame key={example.id} example={example} />
    </section>
  );
}

function CloneButton({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const command = getCloneCommand(id);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>
        {copied ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <ArrowDownToLineIcon data-icon="inline-start" />
        )}
        {copied ? "Copied" : "Clone"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(30rem,calc(100vw-2rem))]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Clone this example</DropdownMenuLabel>
          <div className="mx-1 mb-2 flex items-start gap-2 rounded-md border bg-muted/50 p-3">
            <TerminalIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
            />
            <code className="min-w-0 font-mono text-xs leading-5 break-all select-text">
              {command}
            </code>
          </div>
          <DropdownMenuItem
            onClick={() => {
              void navigator.clipboard
                .writeText(command)
                .then(() => setCopied(true))
                .catch(() => {});
            }}
          >
            <CopyIcon />
            Copy gitpick command
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
