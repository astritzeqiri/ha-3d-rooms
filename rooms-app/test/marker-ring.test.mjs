import test from "node:test";
import assert from "node:assert/strict";
import { ringPoints } from "../web/entity-markers-editor.js";

const BUTTON = 20; // half of a 40px ring action

test("a round icon keeps its circular ring", () => {
  for (const [x, y] of ringPoints(-180, 0, 6, 0, 54)) {
    assert.ok(Math.abs(Math.hypot(x, y) - 54) < 0.5);
  }
});

test("ring actions stay clear of a wide value pill", () => {
  const halfW = 90,
    halfH = 22,
    points = ringPoints(-180, 0, 6, halfW - halfH, halfH + 30);
  for (const [x, y] of points) {
    const outsideX = Math.max(0, Math.abs(x) - halfW),
      outsideY = Math.max(0, Math.abs(y) - halfH);
    assert.ok(
      Math.hypot(outsideX, outsideY) >= BUTTON,
      `action at ${x.toFixed(1)},${y.toFixed(1)} covers the pill`,
    );
  }
  // Spread evenly, without two actions overlapping.
  for (let i = 1; i < points.length; i++) {
    const gap = Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
    assert.ok(gap >= BUTTON * 2, `gap ${gap.toFixed(1)} too small`);
  }
});
