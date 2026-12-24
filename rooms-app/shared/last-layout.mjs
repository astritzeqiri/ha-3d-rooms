/**
 * Where the icons of a room were when the iOS app took its picture. While the
 * room loads again, the app shows that picture and the card lays its real
 * icons over it, so that devices can be used before the 3D scene is ready.
 * Kept in local storage beside the camera of that picture; nothing is sent to
 * Home Assistant.
 */
const PREFIX = "three-d-rooms:last-layout:";
const storageKey = (key) => key && PREFIX + key;
const round = (n) => Math.round(n * 10) / 10;
const spot = (p) =>
  p && Number.isFinite(p.x) && Number.isFinite(p.y)
    ? [round(p.x), round(p.y), p.visible ? 1 : 0]
    : null;

/** What the scene says about each icon now, as plain data. */
export function captureLayout(scene, { width, height, moved, ...of }) {
  const points = {},
    custom = {};
  for (const { id, offset } of of.controls) {
    const at = spot(scene.fixtureScreenPosition(id, offset));
    if (at) points[id] = at;
  }
  for (const position of of.positions) {
    const at = spot(scene.screenPoint(position));
    if (at) custom[JSON.stringify(position)] = at;
  }
  return {
    width,
    height,
    moved: !!moved,
    points,
    custom,
    covered: [...(of.covered || [])],
    rooms: scene.roomBoxes ? [...scene.roomBoxes.keys()] : null,
    tags: (scene.roomFrontPoints?.(of.rooms || {}) || []).map(
      ({ room, x, y, visible, exposure, manual }) => ({
        room,
        x: round(x),
        y: round(y),
        visible,
        exposure,
        manual,
      }),
    ),
  };
}

export function writeLayout(storage, key, layout) {
  if (!key || !storage) return false;
  try {
    if (!layout) throw new Error("No layout.");
    storage.setItem(storageKey(key), JSON.stringify(layout));
    return true;
  } catch {
    // None, or full or blocked storage. An older layout may not fit the new picture.
    try {
      storage.removeItem(storageKey(key));
    } catch {
      /* Blocked. */
    }
    return false;
  }
}

/** The saved layout for exactly this screen size, or null. */
export function readLayout(storage, key, width, height) {
  if (!key) return null;
  try {
    const layout = JSON.parse(storage?.getItem(storageKey(key)));
    return layout?.points &&
      layout.custom &&
      Array.isArray(layout.covered) &&
      Array.isArray(layout.tags) &&
      layout.width === width &&
      layout.height === height
      ? layout
      : null;
  } catch {
    return null;
  }
}

/** Answers the questions the card asks its scene to place the icons. */
export function layoutScene(layout) {
  const point = (at) => at && { x: at[0], y: at[1], visible: !!at[2] };
  return {
    moved: layout.moved,
    roomBoxes: layout.rooms && new Set(layout.rooms),
    fixtureScreenPosition: (id) => point(layout.points[id]) || null,
    screenPoint: (position) =>
      point(layout.custom[JSON.stringify(position)]) || null,
    roomFrontPoints: () => layout.tags,
    coveredMarkers: () => new Set(layout.covered),
  };
}
