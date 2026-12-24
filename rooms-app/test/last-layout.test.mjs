import assert from "node:assert/strict";
import test from "node:test";
import {
  captureLayout,
  layoutScene,
  readLayout,
  writeLayout,
} from "../shared/last-layout.mjs";

const scene = {
  roomBoxes: new Map([["office", {}]]),
  fixtureScreenPosition: (id) =>
    id === "gone" ? null : { x: 10.04, y: 20, visible: id === "lamp" },
  screenPoint: () => ({ x: 5, y: 6, visible: true }),
  roomFrontPoints: () => [
    { room: "office", x: 1, y: 2, visible: true, exposure: 0.5, world: [0] },
  ],
};
const capture = () =>
  captureLayout(scene, {
    width: 440,
    height: 956,
    moved: false,
    controls: [{ id: "lamp" }, { id: "hidden" }, { id: "gone" }],
    positions: [[1, 2, 3]],
    covered: new Set(["hidden"]),
  });
const storage = () => {
  const map = new Map();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  };
};

test("a saved layout answers like the scene it came from", () => {
  const store = storage();
  assert.ok(writeLayout(store, "k", capture()));
  const again = layoutScene(readLayout(store, "k", 440, 956));
  assert.deepEqual(again.fixtureScreenPosition("lamp"), {
    x: 10,
    y: 20,
    visible: true,
  });
  assert.equal(again.fixtureScreenPosition("hidden").visible, false);
  assert.equal(again.fixtureScreenPosition("gone"), null);
  assert.equal(again.screenPoint([1, 2, 3]).x, 5);
  assert.equal(again.screenPoint([9, 9, 9]), null);
  assert.ok(again.roomBoxes.has("office"));
  assert.ok(again.coveredMarkers().has("hidden"));
  assert.equal(again.roomFrontPoints()[0].exposure, 0.5);
});
test("a layout for another screen size, or a broken one, is not used", () => {
  const store = storage();
  writeLayout(store, "k", capture());
  assert.equal(readLayout(store, "k", 956, 440), null);
  assert.equal(readLayout(store, "other", 440, 956), null);
  assert.equal(readLayout(store, null, 440, 956), null);
  store.setItem("three-d-rooms:last-layout:k", "{");
  assert.equal(readLayout(store, "k", 440, 956), null);
  writeLayout(store, "k", capture());
  assert.equal(writeLayout(store, "k", undefined), false);
  assert.equal(store.getItem("three-d-rooms:last-layout:k"), null);
  assert.equal(readLayout(undefined, "k", 440, 956), null);
});
