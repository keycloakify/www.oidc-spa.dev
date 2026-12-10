import assert from "node:assert/strict";
import test from "node:test";
import {
  restoreExampleScrollPosition,
  saveExampleScrollPosition,
} from "../src/lib/example-scroll-position.ts";

function createBrowser() {
  const values = new Map<string, string>();
  const frames: FrameRequestCallback[] = [];
  const scrolls: ScrollToOptions[] = [];
  const browser = {
    location: new URL("https://www.oidc-spa.dev/examples/tanstack-start?source=src%2Foidc.ts"),
    sessionStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
    },
    scrollX: 12,
    scrollY: 437.5,
    requestAnimationFrame: (callback: FrameRequestCallback) => frames.push(callback),
    scrollTo: (options: ScrollToOptions) => {
      scrolls.push(options);
    },
  };
  return { browser, values, frames, scrolls };
}

test("restores the saved position once, on the next frame, without smooth scrolling", () => {
  const { browser, values, frames, scrolls } = createBrowser();
  saveExampleScrollPosition(browser);
  assert.equal(values.size, 1);
  browser.scrollX = 0;
  browser.scrollY = 0;
  restoreExampleScrollPosition(browser);
  assert.equal(values.size, 0);
  assert.deepEqual(scrolls, []);
  frames[0](0);
  assert.deepEqual(scrolls, [{ left: 12, top: 437.5, behavior: "instant" }]);
  restoreExampleScrollPosition(browser);
  assert.equal(frames.length, 1);
});

test("does not apply login scroll to another page, example, or source file", () => {
  for (const href of [
    "https://www.oidc-spa.dev/",
    "https://www.oidc-spa.dev/examples/next?source=src%2Foidc.ts",
    "https://www.oidc-spa.dev/examples/tanstack-start?source=README.md",
  ]) {
    const { browser, values, frames } = createBrowser();
    saveExampleScrollPosition(browser);
    browser.location.href = href;
    restoreExampleScrollPosition(browser);
    assert.equal(values.size, 0);
    assert.equal(frames.length, 0);
  }
  const { browser, values } = createBrowser();
  browser.location.pathname = "/";
  saveExampleScrollPosition(browser);
  assert.equal(values.size, 0);
});

test("does not restore if the user navigates away before the scheduled frame", () => {
  const { browser, frames, scrolls } = createBrowser();
  saveExampleScrollPosition(browser);
  restoreExampleScrollPosition(browser);
  browser.location.href = "https://www.oidc-spa.dev/";
  frames[0](0);
  assert.deepEqual(scrolls, []);
});

test("ignores malformed snapshots and unavailable storage", () => {
  const { browser, values, frames } = createBrowser();
  const valid = { href: browser.location.href, left: 0, top: 437 };
  for (const value of [
    "bad JSON",
    "null",
    "{}",
    JSON.stringify({ ...valid, top: -1 }),
    JSON.stringify({ ...valid, top: "437" }),
    JSON.stringify({ ...valid, left: -1 }),
    JSON.stringify({ ...valid, top: Infinity }),
  ]) {
    saveExampleScrollPosition(browser);
    const key = [...values.keys()][0];
    values.set(key, value);
    assert.doesNotThrow(() => restoreExampleScrollPosition(browser));
    assert.equal(values.size, 0);
    assert.equal(frames.length, 0);
  }
  browser.sessionStorage.setItem = () => {
    throw new Error("storage blocked");
  };
  browser.sessionStorage.getItem = () => {
    throw new Error("storage blocked");
  };
  assert.doesNotThrow(() => saveExampleScrollPosition(browser));
  assert.doesNotThrow(() => restoreExampleScrollPosition(browser));
});
