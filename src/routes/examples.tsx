import { Eyebrow } from "#components/eyebrow";
import { GithubIcon } from "#components/brand-icons";
import { TechLogo } from "#components/tech-logos";
import { Button } from "#components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#components/ui/tabs";
import { EXAMPLES_URL } from "#constants";
import { EXAMPLES, getExampleUrl, type Example } from "#lib/examples";
import { getIframeLoginMessage, isExampleUrl } from "#lib/iframe-login";
import { seo } from "#lib/seo";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { CodeIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getIframeSrc, getOidc, handleIframeMessage, iframeMessageOrigin } from "../oidc";

export const Route = createFileRoute("/examples")({
  head: () => ({
    meta: seo({
      title: "Examples | oidc-spa",
      description: "Try oidc-spa live with React, Vue, Angular, Next.js, TanStack Start, and more.",
      path: "/examples",
    }),
  }),
  component: Outlet,
});

export function Examples({ example }: { example: Example }) {
  const activeTabRef = useRef<HTMLElement>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [example.slug]);

  return (
    <section className="wrapper px-5 py-10 sm:px-10 sm:py-14 md:tick-left md:tick-right">
      <div className="flex flex-col gap-4">
        <Eyebrow>Build with oidc-spa</Eyebrow>
        <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Examples</h1>
        <p className="max-w-2xl text-pretty text-muted-foreground sm:text-lg">
          Pick your stack and try the app. Each example includes sign-in, protected pages, and
          authenticated API requests.
        </p>
      </div>

      <Tabs value={example.slug} className="mt-8 gap-5">
        <div className="overflow-x-auto pb-2">
          <TabsList
            aria-label="Example framework"
            variant="line"
            className="min-w-full justify-start"
          >
            {EXAMPLES.map(({ slug, title, logo }) => (
              <TabsTrigger
                key={slug}
                ref={
                  slug === example.slug
                    ? (element) => {
                        activeTabRef.current = element;
                      }
                    : undefined
                }
                value={slug}
                nativeButton={false}
                render={
                  <Link
                    to="/examples/$example"
                    params={{ example: slug }}
                    resetScroll={false}
                    preload={false}
                  />
                }
              >
                {logo === undefined ? <CodeIcon aria-hidden="true" /> : <TechLogo name={logo} />}
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value={example.slug}>
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b px-4 py-3 sm:px-5">
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="font-medium">{example.title}</h2>
                <p className="text-sm text-muted-foreground">{example.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a
                      href={`${EXAMPLES_URL}/${example.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <GithubIcon data-icon="inline-start" />
                  Source code<span className="sr-only"> (opens in a new tab)</span>
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a href={getExampleUrl(example)} target="_blank" rel="noopener noreferrer" />
                  }
                >
                  Open app<span className="sr-only"> (opens in a new tab)</span>
                </Button>
              </div>
            </div>
            <ExampleFrame key={example.slug} example={example} />
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

function ExampleFrame({ example }: { example: Example }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialSrc = useRef<Promise<string> | null>(null);
  const [src, setSrc] = useState<string>();
  const [error, setError] = useState<string>();
  const deploymentUrl = getExampleUrl(example);

  useEffect(() => {
    let active = true;
    let handlingMessage = false;

    function onMessage(event: MessageEvent<unknown>) {
      if (handlingMessage) return;
      const frameMessageData = getIframeLoginMessage(event, {
        iframeWindow: iframeRef.current?.contentWindow,
        loginOrigin: iframeMessageOrigin,
        deploymentUrl,
      });
      if (frameMessageData === undefined) return;

      handlingMessage = true;
      setError(undefined);
      void handleIframeMessage({ frameMessageData }).catch(() => {
        handlingMessage = false;
        if (active) setError("Unable to start sign-in. Please try again.");
      });
    }

    window.addEventListener("message", onMessage);

    // Reuse the promise when Strict Mode replays this effect: getIframeSrc consumes sessionStorage.
    initialSrc.current ??= (async () => {
      const restoredSrc = getIframeSrc();
      if (restoredSrc !== undefined && isExampleUrl(restoredSrc, deploymentUrl)) {
        // Finish the parent's OIDC callback before the embedded app resumes silent sign-in.
        await getOidc();
        return restoredSrc;
      }
      return deploymentUrl;
    })();

    void initialSrc.current.then(
      (iframeSrc) => {
        if (active) setSrc(iframeSrc);
      },
      () => {
        if (active) setError("Unable to restore sign-in. Reload the page to try again.");
      },
    );

    return () => {
      active = false;
      window.removeEventListener("message", onMessage);
    };
  }, [deploymentUrl]);

  return (
    <>
      {error && (
        <p role="alert" className="px-4 py-3 text-sm text-destructive sm:px-5">
          {error}
        </p>
      )}
      {src === undefined ? (
        <div role="status" className="flex h-[75svh] min-h-160 items-center justify-center">
          <p className="text-sm text-muted-foreground">Preparing the example…</p>
        </div>
      ) : (
        <iframe
          ref={iframeRef}
          src={src}
          title={`${example.title} live example`}
          className="block h-[75svh] min-h-160 w-full border-0"
        />
      )}
    </>
  );
}
