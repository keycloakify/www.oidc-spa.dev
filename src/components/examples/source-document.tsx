import { Button } from "#components/ui/button";
import { Spinner } from "#components/ui/spinner";
import { Popover } from "@base-ui/react/popover";
import { CatchBoundary, useLocation, useNavigate } from "@tanstack/react-router";
import type { Example } from "#lib/examples";
import { isInHoverBridge } from "#lib/hover-bridge";
import {
  findHover,
  hashSource,
  parseIntelligence,
  getDefinitionHash,
  parseDefinitionHash,
  type DefinitionTarget,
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
  useCallback,
  type ReactNode,
  type PointerEvent,
} from "react";
import { SourceTypeInfo } from "./source-type-info";

const SourceScratchpad = lazy(() => import("./source-scratchpad"));

type HighlightToken = { from: number; to: number; style: string };
type Hover = { anchor: HTMLElement; info: TypeInfo; keyboard: boolean };

/** Load a single immutable file artifact on intent, never on route entry. */
export function SourceDocument({
  source,
  example,
  children,
  onTextChange,
}: {
  source: string;
  example: Example;
  children: ReactNode;
  onTextChange: (text: string | undefined) => void;
}) {
  const viewport = useRef<HTMLElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const hash = useLocation({ select: (location) => location.hash });
  const [definitionRequest, setDefinitionRequest] = useState(0);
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
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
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
      clearTimeout(dismissTimer.current);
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
          const fetchedHash = await hashSource(result.text);
          if (fetchedHash !== result.hash)
            throw new Error("Type information does not match this source.");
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

  const closeHover = useCallback(() => {
    requestId.current++;
    clearTimeout(hoverTimer.current);
    clearTimeout(dismissTimer.current);
    dismissTimer.current = undefined;
    setHover(undefined);
  }, []);

  const cancelDismiss = useCallback(() => {
    clearTimeout(dismissTimer.current);
    dismissTimer.current = undefined;
  }, []);

  const scheduleDismiss = useCallback(() => {
    if (popup.current?.contains(document.activeElement) || dismissTimer.current) return;
    dismissTimer.current = setTimeout(closeHover, 350);
  }, [closeHover]);

  useEffect(() => {
    if (!hover) return;
    function watchPointer(event: globalThis.PointerEvent) {
      const element = popup.current;
      if (!element) return;
      if (
        element.contains(event.target as Node) ||
        element.contains(document.activeElement) ||
        isInHoverBridge(
          { x: event.clientX, y: event.clientY },
          hover!.anchor.getBoundingClientRect(),
          element.getBoundingClientRect(),
        )
      ) {
        cancelDismiss();
        // A pending hover on code crossed en route must not replace the popup under the pointer.
        if (!hover!.anchor.contains(event.target as Node)) {
          clearTimeout(hoverTimer.current);
          requestId.current++;
        }
      } else scheduleDismiss();
    }
    document.addEventListener("pointermove", watchPointer, true);
    return () => document.removeEventListener("pointermove", watchPointer, true);
  }, [hover, cancelDismiss, scheduleDismiss]);

  useEffect(() => {
    const position = parseDefinitionHash(hash);
    if (!position || session) return;
    const element = viewport.current!;
    let activeLine: HTMLElement | undefined;
    function reveal() {
      const line =
        element.querySelectorAll<HTMLElement>(".source-highlight .line")[position!.line - 1];
      if (!line || activeLine === line) return;
      activeLine = line;
      line.dataset.definitionTarget = "true";
      const lineBounds = line.getBoundingClientRect();
      const viewportBounds = element.getBoundingClientRect();
      element.scrollTo({
        top: element.scrollTop + lineBounds.top - viewportBounds.top - element.clientHeight / 3,
        left: 0,
        behavior: "instant",
      });
      element.focus({ preventScroll: true });
    }
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(element, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (activeLine) delete activeLine.dataset.definitionTarget;
    };
  }, [hash, session, definitionRequest]);

  function navigateToDefinition(target: DefinitionTarget) {
    if (!example.files.includes(target.file)) return;
    closeHover();
    setSession(undefined);
    onTextChange(undefined);
    const sameLocation =
      target.file === source && hash.replace(/^#/, "") === getDefinitionHash(target);
    if (sameLocation) setDefinitionRequest((value) => value + 1);
    void navigate({
      to: "/examples/$example",
      params: { example: example.id },
      search: { source: target.file },
      hash: getDefinitionHash(target),
      hashScrollIntoView: false,
      resetScroll: false,
      replace: sameLocation,
    });
  }

  function inspectToken(anchor: HTMLElement, offset: number, keyboard = false) {
    clearTimeout(hoverTimer.current);
    const request = ++requestId.current;
    hoverTimer.current = setTimeout(() => {
      void load()
        .then((snapshot) => {
          if (request !== requestId.current || !anchor.isConnected) return;
          const info = findHover(snapshot, offset);
          if (info) {
            cancelDismiss();
            setHover({ anchor, info, keyboard });
          } else scheduleDismiss();
        })
        .catch(() => {
          /* Keep read-only browsing available if optional metadata fails. */
        });
    }, 250);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!capability || editing || event.pointerType === "touch") return;
    if (
      hover &&
      popup.current &&
      !hover.anchor.contains(event.target as Node) &&
      isInHoverBridge(
        { x: event.clientX, y: event.clientY },
        hover.anchor.getBoundingClientRect(),
        popup.current.getBoundingClientRect(),
      )
    ) {
      cancelDismiss();
      return;
    }
    if (popup.current?.contains(document.activeElement)) return;
    const anchor = (event.target as Element).closest<HTMLElement>("[data-source-from]");
    if (!anchor) {
      scheduleDismiss();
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
    if (hover?.anchor === anchor && data && findHover(data, position) === hover.info) {
      clearTimeout(hoverTimer.current);
      requestId.current++;
      return;
    }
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
      <div className="source-editor-breadcrumbs flex h-8 shrink-0 items-center justify-between gap-2 border-b px-3 font-mono text-[0.6875rem] text-muted-foreground">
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
          requestId.current++;
          scheduleDismiss();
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
            true,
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
                example={example}
                onNavigateDefinition={navigateToDefinition}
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
      <Popover.Root
        open={Boolean(hover)}
        onOpenChange={(open) => {
          if (!open) closeHover();
        }}
      >
        <Popover.Portal>
          <Popover.Positioner
            anchor={hover?.anchor}
            side="top"
            align="start"
            sideOffset={6}
            collisionPadding={12}
          >
            <Popover.Popup
              ref={popup}
              id={typeId}
              aria-label="Type information"
              initialFocus={hover?.keyboard ?? false}
              finalFocus={(interaction) => (interaction === "keyboard" ? viewport.current : false)}
              className="source-type-popup"
              onPointerEnter={() => {
                cancelDismiss();
                clearTimeout(hoverTimer.current);
                requestId.current++;
              }}
              onPointerLeave={scheduleDismiss}
              onFocusCapture={cancelDismiss}
            >
              {hover && (
                <>
                  <Popover.Title className="sr-only">Type information</Popover.Title>
                  <SourceTypeInfo
                    info={hover.info}
                    example={example}
                    onNavigate={navigateToDefinition}
                  />
                </>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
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
