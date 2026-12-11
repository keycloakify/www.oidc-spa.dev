import { Button } from "#components/ui/button";
import { Spinner } from "#components/ui/spinner";
import { Tooltip } from "@base-ui/react/tooltip";
import { CatchBoundary } from "@tanstack/react-router";
import {
  findHover,
  hashSource,
  parseIntelligence,
  type SourceIntelligence,
  type TypeInfo,
} from "#lib/source-intelligence";
import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";

const SourceScratchpad = lazy(() => import("./source-scratchpad"));

type HighlightToken = { from: number; to: number; style: string };
type Hover = { anchor: HTMLElement; info: TypeInfo };

/** Load a single immutable file artifact on intent, never on route entry. */
export function SourceDocument({
  source,
  children,
  onTextChange,
}: {
  source: string;
  children: ReactNode;
  onTextChange: (text: string | undefined) => void;
}) {
  const viewport = useRef<HTMLElement>(null);
  const typeId = useId();
  const helpId = useId();
  const [capability, setCapability] = useState<{ hash: string; url: string }>();
  const [data, setData] = useState<SourceIntelligence>();
  const loading = useRef<Promise<SourceIntelligence> | undefined>(undefined);
  const controller = useRef<AbortController | undefined>(undefined);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [session, setSession] = useState<{
    tokens: HighlightToken[];
    scroll: { top: number; left: number };
  }>();
  const editing = Boolean(session);
  const [valid, setValid] = useState(true);
  const [reset, setReset] = useState(0);
  const [hover, setHover] = useState<Hover>();
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestId = useRef(0);

  useEffect(() => {
    const element = viewport.current!;
    function inspect() {
      const code = element.querySelector<HTMLElement>("[data-intelligence-url]");
      if (code?.dataset.intelligenceUrl && code.dataset.sourceHash)
        setCapability({ url: code.dataset.intelligenceUrl, hash: code.dataset.sourceHash });
    }
    inspect();
    const observer = new MutationObserver(inspect);
    observer.observe(element, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      // oxlint-disable-next-line react-hooks/exhaustive-deps -- This ref tracks the latest network request, not a rendered DOM element.
      controller.current?.abort();
      clearTimeout(hoverTimer.current);
      // oxlint-disable-next-line react-hooks/exhaustive-deps -- This counter cancels pending async inspections.
      requestId.current++;
    };
  }, []);

  function load() {
    if (!capability)
      return Promise.reject(new Error("No type snapshot is available for this file."));
    if (!loading.current) {
      controller.current = new AbortController();
      loading.current = fetch(capability.url, {
        signal: controller.current.signal,
        cache: "force-cache",
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("Unable to load type information. Try again.");
          const result = parseIntelligence(await response.json(), capability.hash);
          const hash = await hashSource(result.text);
          if (hash !== result.hash) throw new Error("Type information does not match this source.");
          setData(result);
          setError(undefined);
          return result;
        })
        .catch((failure) => {
          loading.current = undefined;
          throw failure;
        });
    }
    return loading.current;
  }

  function closeHover() {
    requestId.current++;
    clearTimeout(hoverTimer.current);
    setHover(undefined);
  }

  function inspectToken(anchor: HTMLElement, offset: number) {
    clearTimeout(hoverTimer.current);
    const request = ++requestId.current;
    hoverTimer.current = setTimeout(() => {
      void load()
        .then((snapshot) => {
          if (request !== requestId.current || !anchor.isConnected) return;
          const info = findHover(snapshot, offset);
          setHover(info ? { anchor, info } : undefined);
        })
        .catch(() => {
          /* Keep read-only browsing available if optional metadata fails. */
        });
    }, 250);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!capability || editing || event.pointerType === "touch") return;
    const anchor = (event.target as Element).closest<HTMLElement>("[data-source-from]");
    if (!anchor) {
      closeHover();
      return;
    }
    const caret = (
      document as Document & {
        caretPositionFromPoint?: (
          x: number,
          y: number,
        ) => { offsetNode: Node; offset: number } | null;
      }
    ).caretPositionFromPoint?.(event.clientX, event.clientY);
    const range = document.caretRangeFromPoint?.(event.clientX, event.clientY);
    const node = caret?.offsetNode ?? range?.startContainer;
    const offset = node && anchor.contains(node) ? (caret?.offset ?? range?.startOffset ?? 0) : 0;
    const position = Number(anchor.dataset.sourceFrom) + offset;
    if (hover?.anchor === anchor && data && findHover(data, position) === hover.info) return;
    inspectToken(anchor, position);
  }

  async function startEditing() {
    if (pending) return;
    closeHover();
    setPending(true);
    try {
      const snapshot = await load();
      const element = viewport.current!;
      const scroll = { top: element.scrollTop, left: element.scrollLeft };
      const tokens = Array.from(element.querySelectorAll<HTMLElement>("[data-source-from]")).map(
        (token) => ({
          from: Number(token.dataset.sourceFrom),
          to: Number(token.dataset.sourceFrom) + (token.textContent?.length ?? 0),
          style: token.getAttribute("style") ?? "",
        }),
      );
      onTextChange(snapshot.text);
      setSession({ tokens, scroll });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to open the editor.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b px-3 font-mono text-[0.6875rem] text-muted-foreground">
        <span className="min-w-0 truncate" title={source}>
          {source.split("/").join(" / ")}
        </span>
        {capability && (
          <div className="flex shrink-0 items-center gap-1 font-sans">
            {editing ? (
              <>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setReset((value) => value + 1);
                    setValid(true);
                    onTextChange(data?.text);
                  }}
                >
                  Reset
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    const scroller = viewport.current?.querySelector(".cm-scroller");
                    const position = {
                      top: scroller?.scrollTop ?? 0,
                      left: scroller?.scrollLeft ?? 0,
                    };
                    setSession(undefined);
                    onTextChange(undefined);
                    setValid(true);
                    requestAnimationFrame(() =>
                      viewport.current?.scrollTo({ ...position, behavior: "instant" }),
                    );
                  }}
                >
                  Read-only
                </Button>
              </>
            ) : (
              <Button
                size="xs"
                variant="ghost"
                disabled={pending}
                onClick={() => void startEditing()}
              >
                {pending && <Spinner data-icon="inline-start" />}Try editing
              </Button>
            )}
          </div>
        )}
      </div>
      {editing && (
        <output className="shrink-0 border-b px-3 py-2 text-xs text-muted-foreground">
          {valid
            ? "Local edits · Preview unchanged · Suggestions use original types."
            : "Type hints paused after structural edits. Reset to restore them."}
        </output>
      )}
      {error && (
        <p role="alert" className="shrink-0 border-b px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Read-only code supports pointer inspection and F1 on selected identifiers. */}
      <section
        ref={viewport}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard access to scrollable code and type information.
        tabIndex={0}
        aria-label={`Source code of ${source}`}
        aria-describedby={hover ? `${helpId} ${typeId}` : helpId}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          clearTimeout(hoverTimer.current);
          hoverTimer.current = setTimeout(closeHover, 180);
        }}
        onScroll={closeHover}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeHover();
          if (event.key !== "F1" || !capability || editing) return;
          const selection = window.getSelection();
          const selectionNode = selection?.anchorNode;
          const selectedElement =
            selectionNode instanceof Element ? selectionNode : selectionNode?.parentElement;
          const anchor = selectedElement?.closest<HTMLElement>("[data-source-from]");
          if (!anchor || !viewport.current?.contains(anchor)) return;
          event.preventDefault();
          inspectToken(
            anchor,
            Number(anchor.dataset.sourceFrom) +
              (selectionNode?.nodeType === Node.TEXT_NODE ? (selection?.anchorOffset ?? 0) : 0),
          );
        }}
        className="min-h-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        {session && data ? (
          <CatchBoundary getResetKey={() => reset} errorComponent={ScratchpadError}>
            <Suspense
              fallback={
                <output className="flex min-h-full items-center justify-center gap-2 p-5 text-sm text-muted-foreground">
                  <Spinner aria-hidden="true" />
                  Opening editor…
                </output>
              }
            >
              <SourceScratchpad
                key={reset}
                data={data}
                tokens={session.tokens}
                scroll={session.scroll}
                onChange={onTextChange}
                onValidityChange={setValid}
              />
            </Suspense>
          </CatchBoundary>
        ) : (
          <Suspense
            fallback={
              <output
                aria-busy="true"
                className="flex min-h-full items-center justify-center gap-2 p-5 text-sm text-muted-foreground"
              >
                <Spinner aria-hidden="true" />
                Loading source…
              </output>
            }
          >
            {children}
          </Suspense>
        )}
      </section>
      <span id={helpId} className="sr-only">
        Hover over an identifier to inspect its original type, or select it and press F1.
      </span>
      <Tooltip.Root
        open={Boolean(hover)}
        onOpenChange={(open) => {
          if (!open) closeHover();
        }}
        disableHoverablePopup={false}
      >
        <Tooltip.Portal>
          <Tooltip.Positioner
            anchor={hover?.anchor}
            side="top"
            align="start"
            sideOffset={6}
            collisionPadding={12}
          >
            <Tooltip.Popup
              id={typeId}
              role="tooltip"
              className="source-type-popup"
              onPointerEnter={() => clearTimeout(hoverTimer.current)}
              onPointerLeave={closeHover}
            >
              {hover && (
                <>
                  <pre>{hover.info.signature}</pre>
                  {hover.info.documentation && <p>{hover.info.documentation}</p>}
                  <small>Original source types</small>
                </>
              )}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </>
  );
}

function ScratchpadError() {
  return (
    <p role="alert" className="p-4 text-sm text-destructive">
      Unable to open the editor. Return to read-only mode to continue browsing.
    </p>
  );
}
