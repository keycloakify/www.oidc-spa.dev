const storageKey = "examples:login-scroll";

type ScrollBrowser = {
  location: Pick<Location, "href" | "pathname">;
  sessionStorage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  scrollX: number;
  scrollY: number;
  requestAnimationFrame: Window["requestAnimationFrame"];
  scrollTo: (options: ScrollToOptions) => void;
};

/** Preserve the page position before login replaces the router's history entry. */
export function saveExampleScrollPosition(browser: ScrollBrowser = window) {
  if (!browser.location.pathname.startsWith("/examples/")) return;
  try {
    browser.sessionStorage.setItem(
      storageKey,
      JSON.stringify({ href: browser.location.href, left: browser.scrollX, top: browser.scrollY }),
    );
  } catch {
    // Saving a UI preference must not prevent sign-in if storage is unavailable.
  }
}

/** OIDC has finished cleaning the callback URL and the workspace is already mounted. */
export function restoreExampleScrollPosition(browser: ScrollBrowser = window) {
  try {
    const stored = browser.sessionStorage.getItem(storageKey);
    if (stored === null) return;
    browser.sessionStorage.removeItem(storageKey);
    const position: unknown = JSON.parse(stored);
    if (
      !position ||
      typeof position !== "object" ||
      !("href" in position) ||
      position.href !== browser.location.href ||
      !("left" in position) ||
      typeof position.left !== "number" ||
      !Number.isFinite(position.left) ||
      position.left < 0 ||
      !("top" in position) ||
      typeof position.top !== "number" ||
      !Number.isFinite(position.top) ||
      position.top < 0
    ) {
      return;
    }

    const { href, left, top } = position;
    browser.requestAnimationFrame(() => {
      // Do not move a different page if navigation happened while waiting for the frame.
      if (browser.location.href !== href) return;
      browser.scrollTo({ left, top, behavior: "instant" });
    });
  } catch {
    // Missing or unusable storage leaves the router's normal restoration in charge.
  }
}
