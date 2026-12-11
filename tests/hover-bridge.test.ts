import assert from "node:assert/strict";
import test from "node:test";
import { isInHoverBridge } from "../src/lib/hover-bridge.ts";

test("keeps diagonal paths between symbol and popup without keeping unrelated code open", () => {
  const anchor = { left: 100, right: 130, top: 200, bottom: 220 };
  const popup = { left: 100, right: 420, top: 50, bottom: 190 };
  for (let step = 0; step <= 20; step++) {
    const factor = step / 20;
    assert.equal(
      isInHoverBridge({ x: 115 + 240 * factor, y: 210 - 100 * factor }, anchor, popup),
      true,
    );
  }
  assert.equal(isInHoverBridge({ x: 80, y: 210 }, anchor, popup), false);
  assert.equal(isInHoverBridge({ x: 420, y: 225 }, anchor, popup), false);
  assert.equal(
    isInHoverBridge({ x: 115, y: 300 }, anchor, { left: 90, right: 400, top: 230, bottom: 400 }),
    true,
  );
});
