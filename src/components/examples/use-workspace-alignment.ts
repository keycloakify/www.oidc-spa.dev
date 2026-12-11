import { getWorkspaceScrollTarget } from "#lib/workspace-scroll";
import { useCallback, useEffect, useRef, type KeyboardEvent, type WheelEvent } from "react";

/** Input intent only: loading source, restoring scroll, and hovering code never move the page. */
export function useWorkspaceAlignment() {
  const pane = useRef<HTMLElement>(null);
  const requested = useRef<{ top: number; at: number } | undefined>(undefined);

  useEffect(() => {
    const finished = (event: Event) => {
      if (event.target === document) requested.current = undefined;
    };
    document.addEventListener("scrollend", finished);
    return () => document.removeEventListener("scrollend", finished);
  }, []);

  const reveal = useCallback(() => {
    const element = pane.current;
    if (!element) return;
    const { top, bottom } = element.getBoundingClientRect();
    const header = document.querySelector("[data-site-header]");
    const target = getWorkspaceScrollTarget({
      top,
      bottom,
      viewportHeight: window.visualViewport?.height ?? window.innerHeight,
      headerBottom: header?.getBoundingClientRect().bottom ?? 64,
      scrollY: window.scrollY,
      maxScrollY: document.documentElement.scrollHeight - window.innerHeight,
    });
    if (target === undefined) {
      requested.current = undefined;
      return;
    }
    const now = performance.now();
    // Trackpad gestures emit many events. Do not restart the same smooth scroll on every frame.
    if (
      requested.current &&
      Math.abs(requested.current.top - target) < 2 &&
      now - requested.current.at < 1200
    )
      return;
    requested.current = { top: target, at: now };
    window.scrollTo({
      top: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, []);

  function onWheelCapture(event: WheelEvent<HTMLElement>) {
    if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) reveal();
  }

  function onKeyDownCapture(event: KeyboardEvent<HTMLElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key))
      reveal();
  }

  return { pane, reveal, onWheelCapture, onKeyDownCapture };
}
