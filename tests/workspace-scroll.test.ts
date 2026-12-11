import assert from "node:assert/strict";
import test from "node:test";
import { getWorkspaceScrollTarget } from "../src/lib/workspace-scroll.ts";

const viewport = { viewportHeight: 1000, headerBottom: 64, scrollY: 0, maxScrollY: 1800 };

test("reveals a clipped pane below the sticky header", () => {
  assert.equal(getWorkspaceScrollTarget({ ...viewport, top: 500, bottom: 1260 }), 424);
  assert.equal(getWorkspaceScrollTarget({ ...viewport, top: 40, bottom: 800, scrollY: 500 }), 464);
});

test("leaves fully visible panes and subpixel alignment alone", () => {
  assert.equal(getWorkspaceScrollTarget({ ...viewport, top: 100, bottom: 860 }), undefined);
  assert.equal(getWorkspaceScrollTarget({ ...viewport, top: 75.5, bottom: 835.5 }), undefined);
});

test("clamps to reachable page bounds without repeatedly requesting impossible scrolling", () => {
  assert.equal(
    getWorkspaceScrollTarget({ ...viewport, top: 500, bottom: 1260, maxScrollY: 400 }),
    400,
  );
  assert.equal(
    getWorkspaceScrollTarget({
      ...viewport,
      top: 100,
      bottom: 1100,
      scrollY: 400,
      maxScrollY: 400,
    }),
    undefined,
  );
  assert.equal(getWorkspaceScrollTarget({ ...viewport, top: 20, bottom: 1050 }), undefined);
});

test("aligns a lower stacked mobile pane independently from the source pane", () => {
  assert.equal(
    getWorkspaceScrollTarget({
      ...viewport,
      viewportHeight: 844,
      top: 700,
      bottom: 1291,
      scrollY: 400,
    }),
    1024,
  );
});
