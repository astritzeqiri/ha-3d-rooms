/**
 * Short vibrations for taps. The event is the one Home Assistant's own cards
 * use: its companion app turns it into a vibration, and the full-screen page
 * passes it to the 3D Rooms app. Kinds: light, medium, failure.
 */
const PRESSABLE =
  "button,a[href],input,select,summary,[role=button],[role=slider],[role=switch]";

export function feel(kind) {
  try {
    globalThis.dispatchEvent(new CustomEvent("haptic", { detail: kind }));
  } catch {
    // A vibration that cannot happen must never stop the tap itself.
  }
}

/** What was pressed, looking no further out than `root`; null for the background. */
export function pressed(path, root) {
  for (const node of path) {
    if (node === root) return null;
    if (node.matches?.(PRESSABLE)) return node;
  }
  return null;
}

/**
 * One light vibration per press inside `root`, also when an outer root
 * listens too. Icons that can be held do their own. Letting go of a held icon
 * lands on the pop-up it opened: only a press that began there counts.
 */
export function feelPresses(root) {
  let began = null;
  root.addEventListener(
    "pointerdown",
    (event) => (began = pressed(event.composedPath(), root)),
    true,
  );
  root.addEventListener("click", (event) => {
    if (event.felt) return;
    const target = pressed(event.composedPath(), root);
    // A click from the keyboard or a script (detail 0) has no press before it.
    if (!target || (event.detail && began !== target)) return;
    event.felt = true;
    if (!target.ownFeel) feel("light");
  });
}

const PATTERNS = { light: 10, medium: 20, failure: [20, 60, 20] };
/** For browsers that can vibrate (Android). */
export function vibrate(kind, device = globalThis.navigator) {
  if (PATTERNS[kind]) device?.vibrate?.(PATTERNS[kind]);
}
