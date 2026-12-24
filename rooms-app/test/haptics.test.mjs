import test from "node:test";
import assert from "node:assert/strict";
import { feelPresses, pressed, vibrate } from "../dashboard/haptics.mjs";

const node = (pressable, extra = {}) => ({
  matches: () => pressable,
  ...extra,
});

function press(path, roots, { detail = 1, from = path } = {}) {
  const felt = [],
    listen = (event) => felt.push(event.detail);
  const saved = globalThis.dispatchEvent;
  globalThis.dispatchEvent = listen;
  try {
    for (const root of roots) root.pointerdown({ composedPath: () => from });
    const event = { detail, composedPath: () => path };
    for (const root of roots) root.click(event);
  } finally {
    globalThis.dispatchEvent = saved;
  }
  return felt;
}
const root = () => {
  const r = { addEventListener: (type, listener) => (r[type] = listener) };
  feelPresses(r);
  return r;
};

test("a press is felt once, also with a listener outside the first", () => {
  const card = root(),
    page = root();
  assert.deepEqual(press([node(false), node(true), card, page], [card, page]), [
    "light",
  ]);
  assert.deepEqual(press([node(false), card, page], [card, page]), []);
});

test("an icon that can be held does its own", () => {
  const card = root(),
    page = root();
  const icon = node(true, { ownFeel: true });
  assert.deepEqual(press([icon, card, page], [card, page]), []);
});

test("letting go on a pop-up that opened under the finger is not a press", () => {
  const page = root(),
    icon = node(true, { ownFeel: true }),
    slider = node(true);
  assert.deepEqual(press([slider, page], [page], { from: [icon, page] }), []);
  assert.deepEqual(
    press([slider, page], [page], { from: [icon, page], detail: 0 }),
    ["light"],
  );
});

test("nothing outside the root counts as pressed", () => {
  const card = {},
    link = node(true);
  assert.equal(pressed([node(false), card, link], card), null);
  assert.equal(pressed([{}, link, card], card), link);
});

test("browsers without vibration, and unknown kinds, are left alone", () => {
  const seen = [];
  vibrate("light", {});
  vibrate("light", undefined);
  vibrate("other", { vibrate: (p) => seen.push(p) });
  vibrate("failure", { vibrate: (p) => seen.push(p) });
  assert.deepEqual(seen, [[20, 60, 20]]);
});
