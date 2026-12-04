import { Button } from "#components/ui/button";
import { getSourceLanguage, getSourceUrl, isImageFile } from "#lib/example-source";
import { type Example } from "#lib/examples";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FilesIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
  PanelLeftIcon,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { SourceExplorer, SourceFileIcon } from "./source-explorer";

export function SourceEditor({
  example,
  source,
  children,
  isPending,
}: {
  example: Example;
  source: string;
  children: ReactNode;
  isPending: boolean;
}) {
  const [showFiles, setShowFiles] = useState(true);
  const [copied, setCopied] = useState(false);
  const viewport = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <section
      aria-label="Read-only source editor"
      className="flex h-[70svh] min-h-128 min-w-0 flex-col overflow-hidden rounded-xl border bg-card lg:h-[76svh]"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b bg-muted/40 px-3">
        <div className="flex items-center gap-2 text-xs font-medium">
          <FilesIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
          Source explorer
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setShowFiles((value) => !value)}
          aria-label={showFiles ? "Hide file explorer" : "Show file explorer"}
          aria-expanded={showFiles}
        >
          <PanelLeftIcon />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1">
        {showFiles && (
          <SourceExplorer key={example.id} id={example.id} files={example.files} source={source} />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b bg-muted/15 pr-1.5">
            <div className="flex h-full min-w-0 items-center gap-2 border-r border-t-2 border-t-primary bg-card px-3 font-mono text-xs">
              <SourceFileIcon name={source} />
              <span className="truncate">{source.split("/").at(-1)}</span>
              {isPending && (
                <LoaderCircleIcon
                  aria-label="Loading source"
                  className="size-3 shrink-0 animate-spin text-muted-foreground"
                />
              )}
            </div>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Download source file"
                nativeButton={false}
                render={<a href={getSourceUrl(example.id, source)} download />}
              >
                <DownloadIcon />
              </Button>
              {!isImageFile(source) && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={copied ? "Source copied" : "Copy source file"}
                  onClick={() => {
                    const text = viewport.current?.querySelector("code")?.textContent;
                    if (text !== undefined && text !== null)
                      void navigator.clipboard
                        .writeText(text)
                        .then(() => setCopied(true))
                        .catch(() => {});
                  }}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </Button>
              )}
            </div>
          </div>
          <div className="flex min-h-8 shrink-0 items-center border-b px-3 py-1 font-mono text-[0.6875rem] text-muted-foreground">
            <span className="truncate" title={source}>
              {source.split("/").join(" / ")}
            </span>
          </div>
          <section
            key={`${example.id}/${source}`}
            ref={viewport}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Make the scrollable code region keyboard accessible.
            tabIndex={0}
            aria-label={`Source code of ${source}`}
            aria-busy={isPending}
            className="min-h-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Suspense
              fallback={
                <output className="block p-5 text-sm text-muted-foreground">Loading source…</output>
              }
            >
              {children}
            </Suspense>
          </section>
        </div>
      </div>
      <div className="flex h-7 shrink-0 items-center justify-between gap-3 border-t bg-muted/30 px-3 font-mono text-[0.625rem] text-muted-foreground">
        <span>{example.files.length} files</span>
        <span className="flex items-center gap-3">
          <span>{getSourceLanguage(source)}</span>
          <span className="flex items-center gap-1">
            <LockKeyholeIcon aria-hidden="true" className="size-2.5" />
            Read-only
          </span>
        </span>
      </div>
    </section>
  );
}
