import { Button } from "#components/ui/button";
import { getSourceLanguage, getSourceUrl, isImageFile } from "#lib/example-source";
import { type Example } from "#lib/examples";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FilesIcon,
  LockKeyholeIcon,
  PanelLeftIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SourceExplorer } from "./source-explorer";
import { SourceFileIcon } from "./source-icon";
import { SourceDocument } from "./source-document";
import { useWorkspaceAlignment } from "./use-workspace-alignment";

export function SourceEditor({
  example,
  source,
  children,
}: {
  example: Example;
  source: string;
  children: ReactNode;
}) {
  const { pane, reveal, onWheelCapture, onKeyDownCapture } = useWorkspaceAlignment();
  const pendingFileAlignment = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (pendingFileAlignment.current !== source) return;
    pendingFileAlignment.current = undefined;
    reveal();
  }, [source, reveal]);
  const [showFiles, setShowFiles] = useState(true);
  const [copied, setCopied] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const editedText = useRef<{ key: string; text: string | undefined } | undefined>(undefined);
  const documentKey = `${example.id}/${source}`;
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <section
      ref={pane}
      onWheelCapture={onWheelCapture}
      onTouchMoveCapture={reveal}
      onKeyDownCapture={onKeyDownCapture}
      onClickCapture={(event) => {
        if (!(event.target as Element).closest(".source-explorer")) return;
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const link = (event.target as Element).closest("a");
        const nextSource = link ? new URL(link.href).searchParams.get("source") : undefined;
        if (nextSource && nextSource !== source) {
          // Router restoration runs during navigation. Align after the selected file commits.
          pendingFileAlignment.current = nextSource;
        } else reveal();
      }}
      aria-label="Read-only source editor"
      className="source-editor workspace-pane flex h-[70svh] min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-foreground lg:h-[76svh]"
    >
      <div className="source-editor-titlebar flex h-11 shrink-0 items-center justify-between gap-2 border-b bg-muted px-3">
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
      <div ref={viewport} className="flex min-h-0 flex-1">
        {showFiles && (
          <SourceExplorer key={example.id} id={example.id} files={example.files} source={source} />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="source-editor-tabs flex h-10 shrink-0 items-center justify-between gap-2 border-b bg-muted pr-1.5">
            <div className="source-editor-active-tab flex h-full min-w-0 items-center gap-2 border-r border-t-2 border-t-primary bg-card px-3 font-mono text-xs">
              <SourceFileIcon path={source} />
              <span className="truncate">{source.split("/").at(-1)}</span>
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
                    const text =
                      (editedText.current?.key === documentKey
                        ? editedText.current.text
                        : undefined) ?? viewport.current?.querySelector("code")?.textContent;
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
          <SourceDocument
            key={documentKey}
            source={source}
            example={example}
            onTextChange={(text) => {
              editedText.current = { key: documentKey, text };
            }}
          >
            {children}
          </SourceDocument>
        </div>
      </div>
      <div className="source-editor-statusbar flex h-7 shrink-0 items-center justify-between gap-3 border-t bg-muted px-3 font-mono text-[0.625rem]">
        <span>{example.files.length} files</span>
        <span className="flex items-center gap-3">
          <span>{getSourceLanguage(source)}</span>
          <span className="flex items-center gap-1">
            <LockKeyholeIcon aria-hidden="true" className="size-2.5" />
            Source snapshot
          </span>
        </span>
      </div>
    </section>
  );
}
