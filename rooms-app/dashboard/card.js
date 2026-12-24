import { clearSceneAssets } from "../shared/scene-sessions.mjs";
import { clearSceneDownloads, sceneOwner } from "../shared/scene-download.mjs";
import { CardLayout } from "./layout.js";
import { climateState } from "../shared/climate.mjs";
import {
  validateMarkers,
  markerSettings,
  markerLayout,
  markerTrayHeight,
} from "../shared/marker-settings.mjs";
import { resolveSavedView } from "../shared/saved-view.mjs";
import { deviceForControl, macroName } from "../shared/device.mjs";
import { deviceLabel } from "../shared/workspace.mjs";
import { loadPosition, loadProgress } from "../shared/load-progress.mjs";
import { roomRoute } from "../shared/room-route.mjs";
import { shortRoomTitle } from "../shared/workspace.mjs";
import { groupMarkers, roomCrowded } from "../shared/marker-groups.mjs";
import { coverFeatures } from "../shared/cover.mjs";
import { actionState } from "../shared/action.mjs";
import { numberState } from "../shared/number.mjs";
import {
  DESK_HTML,
  heightAt,
  heightRatio,
  snapHeight,
} from "./desk-dialog.mjs";
import {
  markerAppearance,
  applyMarkerTone,
  AC_ICON_PATH,
  LOCK_ICON_PATH,
} from "../shared/marker.mjs";
import { lockState } from "../shared/lock.mjs";
import {
  currentRoomName,
  vacuumActivity,
  vacuumRoomFor,
  vacuumRooms,
  vacuumState,
} from "../shared/vacuum.mjs";
// Fallback robot-vacuum glyph for previews outside Home Assistant.
// Material Design Icons mdi:robot-vacuum (Apache-2.0), Home Assistant's own.
const VACUUM_ICON_PATH =
  "M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z";
/**
 * The marker's own glyph, inside its icon element: what the full-screen page
 * shows when no icon is chosen for the current state (Home Assistant's
 * dashboards draw their state icon over it). A chosen icon shows its curated
 * path here while Home Assistant's icon loads.
 */
function markerGlyph(control, named) {
  const inner = named
    ? markerIconPath(named) || ""
    : control.type === "climate"
      ? AC_ICON_PATH
      : control.type === "lock"
        ? LOCK_ICON_PATH
        : `<path d="${
            control.type === "vacuum"
              ? VACUUM_ICON_PATH
              : control.type === "button"
                ? "m8 4 12 8-12 8Z"
                : control.type === "number"
                  ? "M3 7h18v3H3zm2 3h2v11H5zm12 0h2v11h-2z"
                  : control.type !== "light"
                    ? "M3 3h18v2H3zm1 4h16v2H4zm0 4h16v2H4zm0 4h16v2H4zm7 4h2v3h-2z"
                    : "M9 21h6v-1H9v1Zm3-19a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2Zm2.85 11.1-.85.6V16h-4v-2.3l-.85-.6a5 5 0 1 1 5.7 0Z"
          }"/>`;
  return `<svg viewBox="0 0 24 24">${inner}</svg>`;
}
import { subscribeUpdates } from "./updates.mjs";
import { enableSheetDrag, focusSheet } from "./sheet-drag.mjs";
import { feel, feelPresses } from "./haptics.mjs";
import { HOLD_MS, holdRing, takeHoldTip } from "./hold-hint.mjs";
import { spreadIcons } from "../shared/spread-icons.mjs";
import { houseSummary } from "../shared/house-summary.mjs";
import {
  deviceCameraKey,
  readDeviceCamera,
  writeDeviceCamera,
} from "../shared/device-camera.mjs";
import {
  captureLayout,
  layoutScene,
  readLayout,
  writeLayout,
} from "../shared/last-layout.mjs";
import {
  customEntityDefaultIcon,
  customEntitySettings,
  customEntityShown,
  customEntityState,
  customEntityTap,
  entityRowIcon,
} from "../shared/custom-entities.mjs";
import { markerIconPath, stateIconName } from "../shared/marker-icons.mjs";
import { coverState } from "../shared/cover.mjs";
import { validateCameraSnapshot } from "../shared/camera-view.mjs";
import "./panel.js";
import "./editor.js";
// The 3D engine (Three.js) is a separate chunk, fetched the first time a card
// loads a room, so dashboards without this card do not download it.
// Covers Home Assistant itself calls shades: the Shades panel's first guess
// before a room's 3D model has loaded once.
/** How long Undo stays; the line under it (undo-left) runs out in the same time. */
const UNDO_MS = 6000;
const SHADE_CLASSES = new Set([
  "shade",
  "blind",
  "curtain",
  "shutter",
  "awning",
]);
let sceneModule;
const loadSceneView = () =>
  (sceneModule ||= import("../web/scene.js").catch((error) => {
    sceneModule = undefined;
    throw error;
  }));
import { entityAppearance, hexToRgb, kelvinToRgb } from "../shared/light.mjs";
import { connectModel } from "./transport.mjs";
import { selectHouseView } from "../shared/house-floors.mjs";
import {
  focusableRooms,
  roomTitleOf,
  roomButtonShows,
  roomFocusView,
  spreadButtons,
} from "../shared/room-focus.mjs";
import { QUALITIES } from "../shared/render-profile.mjs";
import { savedViewRequest } from "../shared/ws-requests.mjs";
import {
  BACKDROP_CSS,
  DEFAULT_BACKGROUND,
  effectiveElevation,
  groundShadowEnabled,
  needsTransparentCanvas,
  paintBackdrop,
  tone,
  validateBackground,
} from "../shared/backdrop.mjs";
import {
  roomLights,
  roomLightSummary,
  roomLightCommands,
  roomDevices,
  allLights,
  PANEL_KINDS,
  snapshotEntities,
  restoreCommands,
} from "../shared/room-lights.mjs";
// Time of day, in the order the card shows the options.
// Glyphs of the at-a-glance bar, by chip kind.
const SUMMARY_ICONS = {
  light: "mdi:lightbulb",
  opening: "mdi:door-open",
  lock: "mdi:lock",
  climate: "mdi:air-conditioner",
};
const summaryIcon = (chip) =>
  chip.kind === "vacuum"
    ? `<path d="${VACUUM_ICON_PATH}"/>`
    : markerIconPath(
        chip.kind === "lock" && chip.tone === "unlocked"
          ? "mdi:lock-open-variant"
          : SUMMARY_ICONS[chip.kind],
      );
const DAYLIGHT_MODES = {
  auto: {
    label: "Auto",
    hint: "follow the sun",
    // A sun on the horizon: follows the real sun (a half-filled circle read
    // as a light/dark theme switch).
    icon: '<path d="M12 3v3M5.6 7.6 7 9M18.4 7.6 17 9M3 16h18M7 16a5 5 0 0 1 10 0M8 20h8"/>',
  },
  day: {
    label: "Day",
    hint: "always daylight",
    icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  },
  night: {
    label: "Night",
    hint: "always night",
    icon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  },
};
const nextDaylightMode = (mode, step = 1) => {
  const order = Object.keys(DAYLIGHT_MODES);
  return order[(order.indexOf(mode) + step + order.length) % order.length];
};
export class ThreeDRoomsCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("three-d-rooms-editor");
  }
  static getStubConfig() {
    return { height: 500, view: "front", tilt: 28 };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>:host{display:block;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}.switching{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;cursor:progress;background:color-mix(in srgb,var(--card-background-color,#101715) 40%,transparent);-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px)}.switching-pill{display:inline-flex;align-items:center;gap:10px;max-width:calc(100% - 32px);padding:10px 18px 10px 14px;border-radius:999px;color:var(--primary-text-color,#edf2eb);background:color-mix(in srgb,var(--card-background-color,#101715) 90%,transparent);box-shadow:0 2px 8px #0006;font:500 14px/1.3 system-ui}.switching-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.spinner{flex-shrink:0;width:18px;height:18px;box-sizing:border-box;border:2px solid color-mix(in srgb,var(--primary-text-color,#edf2eb) 25%,transparent);border-top-color:var(--primary-color,#aacaab);border-radius:50%;will-change:transform;animation:switch-spin .8s linear infinite}@keyframes switch-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.spinner{animation-duration:2.4s}}ha-card{container:card-root/inline-size;display:block;position:relative;overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#101715));border-radius:var(--ha-card-border-radius,12px)}header{padding:16px 20px 0;font:500 18px system-ui;color:var(--primary-text-color,#edf2eb)}.scene{position:relative;isolation:isolate;width:100%;height:500px;container:card-scene/inline-size}.scene canvas{display:block;width:100%;height:100%}${BACKDROP_CSS}.message{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;gap:16px;color:var(--primary-text-color,#edf2eb);font:14px/1.5 system-ui;background:var(--card-background-color,#101715);z-index:1}.loading-preview{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;transition:opacity .3s ease-out}:host([over-picture]) ha-card,:host([over-picture]) .scene{background:transparent;opacity:1}:host([over-picture]) :is(.backdrop,.scene>canvas,.loading-preview){opacity:0;pointer-events:none;transition:none}:host([over-picture]) .message:has(button[hidden]){display:none}.updating{position:absolute;left:50%;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:1;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 18px;border-radius:16px;color:#fff;background:#2a333fcc;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);font:500 13px/18px system-ui;pointer-events:none;transition:opacity .15s}.scene:has(.notice-toast,.fixture-feedback) .updating{opacity:0}.updating progress{appearance:none;-webkit-appearance:none;width:200px;height:4px;border:0;border-radius:2px;overflow:hidden;background:#ffffff2e}.updating progress::-webkit-progress-bar{background:transparent}.updating progress::-webkit-progress-value{background:#36d4c2;border-radius:2px;transition:width .2s}:host([over-picture="leaving"]) :is(.backdrop,.scene>canvas){opacity:1;transition:opacity .25s ease-out}@media (orientation:portrait){:host([fill-page]) .loading-preview{object-fit:contain;-webkit-mask:linear-gradient(transparent 35%,#000 40%,#000 60%,transparent 65%);mask:linear-gradient(transparent 35%,#000 40%,#000 60%,transparent 65%)}}.loading-preview.fading{opacity:0}.message.over-preview{background:color-mix(in srgb,var(--card-background-color,#101715) 45%,transparent);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}.message.over-preview>span{padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--card-background-color,#101715) 80%,transparent)}@media(prefers-reduced-motion:reduce){.loading-preview{transition:none}}:host([fill-page]) .message:has(progress:not([hidden])){justify-content:flex-end;gap:8px;padding-bottom:calc(92px + env(safe-area-inset-bottom,0px));backdrop-filter:none;-webkit-backdrop-filter:none}:host([fill-page]) .message.over-preview:has(progress:not([hidden])){background:transparent}.message progress{appearance:none;-webkit-appearance:none;width:min(220px,70%);height:4px;border:0;border-radius:2px;overflow:hidden;background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 18%,transparent);color:var(--primary-color,#aacaab)}.message progress::-webkit-progress-bar{background:transparent}.message progress::-webkit-progress-value{background:var(--primary-color,#aacaab);border-radius:2px;transition:width .2s}.message progress::-moz-progress-bar{background:var(--primary-color,#aacaab);border-radius:2px}button{font:inherit;min-height:44px;padding:10px 18px;border:1px solid var(--divider-color,#536258);border-radius:8px;background:transparent;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid var(--primary-color,#aacaab)}.fixture-access{position:absolute;inset:0;pointer-events:none}.fixture-access button{position:absolute;box-sizing:border-box;width:var(--marker-size,32px);height:var(--marker-size,32px);min-height:var(--marker-size,32px);padding:6px;border-radius:50%;background:var(--card-background-color,#202923);color:var(--primary-text-color,#edf2eb);border-color:color-mix(in srgb,var(--primary-text-color,#edf2eb) 45%,transparent);pointer-events:auto;touch-action:none;box-shadow:0 2px 8px #0006}.fixture-access button::before{content:"";position:absolute;inset:-6px;border-radius:50%}.fixture-access button[aria-pressed="true"]{color:#ffd66b;border-color:#ffd66b}.fixture-access button[aria-disabled="true"]{opacity:.55}.fixture-access button svg{width:18px;height:18px;fill:currentColor}.fixture-feedback{position:absolute;bottom:12px;left:12px;right:12px;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923);padding:8px;border-radius:8px;pointer-events:none}.fixture-access ha-state-icon{display:block;width:18px;height:18px;--mdc-icon-size:18px;color:inherit}.fixture-access button[data-active="true"]{color:var(--primary-text-color,#edf2eb);border-color:var(--state-active-color,#ffd66b);background:color-mix(in srgb,var(--state-active-color,#ffd66b) 18%,var(--card-background-color,#202923))}.fixture-access button[data-unavailable="true"]{opacity:.65;color:var(--disabled-text-color,#9aa29e);border-style:dashed}.fixture-access button[data-colored="true"]{border-color:var(--custom-color);color:var(--custom-color)}.fixture-access button[data-colored="true"] .fixture-state{border-color:var(--custom-color)}.fixture-access button[data-display="chip"],.fixture-access button[data-display="value"]{display:inline-flex;align-items:center;gap:6px;width:auto;min-width:0;max-width:220px;height:auto;min-height:var(--marker-size,32px);padding:3px 12px 3px 6px;border-radius:999px;white-space:nowrap}.fixture-access button[data-display="value"]{padding:3px 12px}.fixture-access button[data-display="chip"]::before,.fixture-access button[data-display="value"]::before{border-radius:999px;inset:-4px}.fixture-access .custom-text{display:flex;flex-direction:column;align-items:flex-start;min-width:0;text-align:left;line-height:1.15}.fixture-access button[data-display="value"] .custom-text{align-items:center;text-align:center}.fixture-access .custom-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;font:500 10px/1.2 system-ui;color:var(--secondary-text-color,#b9c2bc)}.fixture-access .custom-text .fixture-state{position:static;transform:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;padding:0;min-width:0;border:0;background:none;color:inherit;font:600 clamp(11px,calc(var(--marker-size,32px) * .42),17px)/1.2 system-ui}.fixture-access button[data-colored="true"] .custom-text .fixture-state{color:var(--custom-color)}.fixture-access button[data-display="chip"] ha-state-icon{color:var(--custom-color,inherit)}.fixture-state{position:absolute;top:calc(var(--marker-size,32px) - 6px);left:50%;transform:translateX(-50%);padding:1px 4px;min-width:20px;white-space:nowrap;border:1px solid var(--divider-color,#536258);border-radius:6px;background:var(--card-background-color,#202923);color:var(--primary-text-color,#edf2eb);font:600 10px/14px system-ui;pointer-events:none}.fixture-access button[data-moving="true"] .fixture-state{color:var(--primary-color,#aacaab)}dialog{box-sizing:border-box;width:min(360px,calc(100vw - 32px));border:1px solid var(--divider-color,#536258);border-radius:var(--ha-dialog-border-radius,16px);padding:24px;background:var(--ha-card-background,var(--card-background-color,#202923));color:var(--primary-text-color,#edf2eb);font:14px system-ui;box-shadow:0 12px 40px #0005}dialog::backdrop{background:var(--mdc-dialog-scrim-color,#0008)}dialog h2{font-size:20px;margin:0 0 8px}dialog p{color:var(--secondary-text-color,#aebbb2);line-height:1.5}dialog label{display:grid;gap:8px;margin:18px 0}dialog .confirm{background:var(--primary-color,#aacaab);color:var(--text-primary-color,#101715);border-color:var(--primary-color,#aacaab)}dialog input{width:100%;min-height:32px;box-sizing:border-box}dialog .close{margin-top:12px}.daylight-switch{position:absolute;top:12px;right:12px;z-index:1;box-sizing:border-box;display:inline-flex;height:44px;padding:3px;color:var(--primary-text-color,#edf2eb);background-color:var(--card-background-color,#202923);border:1px solid var(--divider-color,#536258);border-radius:8px;box-shadow:0 2px 8px #0006}.daylight-switch button{position:relative;z-index:1;display:grid;place-items:center;width:40px;height:36px;min-height:0;padding:0;border:0;border-radius:6px;color:inherit;transition:color .2s}.daylight-switch button[aria-checked="true"]{color:var(--text-primary-color,#101715)}.daylight-switch button:focus-visible{outline:2px solid var(--primary-color,#aacaab);outline-offset:1px}.daylight-switch svg{width:20px;height:20px}.daylight-thumb{position:absolute;top:3px;left:3px;width:40px;height:36px;border-radius:6px;background:var(--primary-color,#aacaab);transition:transform .22s cubic-bezier(.3,.7,.3,1)}.daylight-switch[data-mode="day"] .daylight-thumb{transform:translateX(40px)}.daylight-switch[data-mode="night"] .daylight-thumb{transform:translateX(80px)}@media(prefers-reduced-motion:reduce){.daylight-thumb,.daylight-switch button{transition:none}}[hidden]{display:none!important}.card-top{display:none;align-items:center;gap:12px;min-width:0;box-sizing:border-box}.card-top:has(header:not([hidden])),.card-top:has(.daylight-switch:not([hidden])){display:flex;padding:12px 16px}.card-top header{padding:0;flex:1;min-width:0;overflow-wrap:anywhere;font-size:16px;line-height:1.4}.card-top .daylight-switch{position:relative;top:auto;right:auto;flex-shrink:0;margin-left:auto;box-shadow:none}.card-top.card-top:has(header[hidden]){position:absolute;top:12px;right:12px;z-index:1;padding:0}.fixture-access button{min-width:var(--marker-size,32px);min-height:var(--marker-size,32px);width:var(--marker-size,32px);height:var(--marker-size,32px)}.fixture-access button::before{inset:min(-4px,calc((var(--marker-size,32px) - 46px)/2))}.fixture-state{top:calc(var(--marker-size,32px) - 6px);font-size:11px;line-height:16px}.fixture-tray{display:flex;flex-direction:column;gap:8px;padding:12px}.fixture-tray:empty{display:none}.fixture-tray button{display:flex;align-items:center;gap:12px;min-height:44px;text-align:left;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923)}.fixture-tray ha-state-icon{width:var(--marker-size,32px);height:var(--marker-size,32px);--mdc-icon-size:var(--marker-size,32px)}.fixture-tray ha-state-icon svg{width:100%;height:100%;fill:currentColor}.fixture-tray .fixture-state{position:static;transform:none;margin-left:auto;font:inherit;white-space:nowrap}.fixture-name{flex:1}.fixture-tray button[data-unavailable="true"]{opacity:.65}.fixture-tray button[data-active="true"] ha-state-icon{color:var(--state-active-color,#ffd66b)}.fixture-access button{display:grid;place-items:center;padding:0;--marker-glyph-size:clamp(12px,calc(var(--marker-size,32px) - 14px),24px)}.fixture-access ha-state-icon{width:var(--marker-glyph-size);height:var(--marker-glyph-size);--mdc-icon-size:var(--marker-glyph-size)}.fixture-access button svg{display:block;width:var(--marker-glyph-size);height:var(--marker-glyph-size)}.fixture-access .fixture-state{top:calc(var(--marker-size,32px) - 2px);font-size:clamp(9px,calc(var(--marker-size,32px) - 15px),11px);line-height:14px}.fixture-access ha-state-icon,.fixture-tray ha-state-icon{display:flex;align-items:center;justify-content:center;line-height:0;font-size:0;flex-shrink:0}.fixture-ac-icon{display:flex;align-items:center;justify-content:center;flex-shrink:0;line-height:0}.fixture-access .fixture-ac-icon{width:var(--marker-glyph-size);height:var(--marker-glyph-size)}.fixture-tray .fixture-ac-icon{width:var(--marker-size,32px);height:var(--marker-size,32px)}.fixture-ac-icon svg{display:block;width:100%;height:100%;fill:currentColor}.fixture-tray button[data-active="true"] .fixture-ac-icon{color:var(--state-active-color,#ffd66b)}.card-controls{position:absolute;right:12px;bottom:max(12px,env(safe-area-inset-bottom));left:12px;z-index:2;display:flex;flex-direction:row-reverse;flex-wrap:wrap-reverse;align-items:center;gap:8px;pointer-events:none}.card-controls>*{pointer-events:auto;flex-shrink:0}.card-controls>button{display:grid;place-items:center;box-sizing:border-box;width:44px;height:44px;min-height:44px;padding:10px;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923);box-shadow:0 2px 8px #0006}.card-controls>button svg{width:22px;height:22px}.model-refresh:disabled{opacity:.5;cursor:wait}.camera-move[aria-pressed="true"],.camera-floor-plan[aria-pressed="true"]{color:var(--text-primary-color,#101715);background:var(--primary-color,#aacaab);border-color:var(--primary-color,#aacaab)}.floor-switch{display:flex;gap:2px;box-sizing:border-box;height:44px;max-width:100%;padding:3px;overflow-x:auto;scrollbar-width:none;background:var(--card-background-color,#202923);border:1px solid var(--divider-color,#536258);border-radius:8px;box-shadow:0 2px 8px #0006}.floor-switch button{flex-shrink:0;height:36px;min-height:0;min-width:44px;padding:0 12px;border:0;border-radius:6px;font:500 14px system-ui;white-space:nowrap;color:var(--primary-text-color,#edf2eb)}.floor-switch button:hover{background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 10%,transparent)}.floor-switch button[aria-pressed="true"]{background:var(--primary-color,#aacaab);color:var(--text-primary-color,#101715)}.floor-switch button:focus-visible{outline:2px solid var(--primary-color,#aacaab);outline-offset:-2px}.panel-toggles{position:absolute;top:12px;left:12px;z-index:3;display:flex;gap:8px}[data-tone="locked"]{--tone:var(--state-lock-locked-color,#43a047)}[data-tone="unlocked"]{--tone:var(--state-lock-unlocked-color,#e5533d)}[data-tone="jammed"]{--tone:var(--state-lock-jammed-color,#e5533d)}[data-tone="moving"]{--tone:var(--state-lock-locking-color,#ff9800)}[data-tone="light"]{--tone:var(--state-light-active-color,#ffc107);--tone-ink:#1c1c1c}[data-tone="open"]{--tone:var(--state-cover-active-color,#9c27b0)}[data-tone="cool"]{--tone:var(--state-climate-cool-color,#2196f3)}[data-tone="heat"]{--tone:var(--state-climate-heat-color,#ff5722)}[data-tone="dry"]{--tone:var(--state-climate-dry-color,#ff9800)}[data-tone="fan_only"]{--tone:var(--state-climate-fan_only-color,#00bcd4)}[data-tone="auto"]{--tone:var(--state-climate-auto-color,#4caf50)}[data-tone="cleaning"]{--tone:var(--state-vacuum-active-color,#009688)}.fixture-access button[data-tone]{color:var(--tone-ink,#fff);border-color:var(--tone);background:var(--tone)}.fixture-tray button[data-tone] ha-state-icon,.fixture-tray button[data-tone] .fixture-ac-icon{color:var(--tone)}.fixture-tray button[data-tone] .fixture-state{color:var(--tone);border-color:var(--tone)}.light-panel-toggle{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;width:auto;height:44px;min-height:44px;padding:0 14px 0 11px;font:500 14px system-ui;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923);box-shadow:0 2px 8px #0006}.light-panel-toggle svg{flex-shrink:0;width:20px;height:20px}.light-panel-toggle[aria-expanded="true"]{color:var(--text-primary-color,#101715);background:var(--primary-color,#aacaab);border-color:var(--primary-color,#aacaab)}.light-panel{position:absolute;top:64px;left:12px;bottom:68px;z-index:3;display:flex;flex-direction:column;box-sizing:border-box;width:min(300px,calc(100% - 24px));max-height:calc(100% - 132px);height:fit-content;overflow:hidden;color:var(--primary-text-color,#edf2eb);background:var(--ha-card-background,var(--card-background-color,#202923));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--divider-color,#536258);border-radius:12px;box-shadow:0 4px 16px #0008;font:14px/1.4 system-ui}.light-panel>h2{display:flex;align-items:center;gap:8px;margin:0;padding:10px 8px 10px 14px;font:600 15px system-ui;border-bottom:1px solid var(--divider-color,#536258)}.light-panel>h2>span:first-child{flex:1}.light-panel>h2 .light-room-count{font-weight:400}.light-panel>h2 [role="switch"]{margin-right:2px}.light-panel .panel-close{min-height:36px;width:36px;padding:0;border:0;font-size:20px;line-height:1}.light-rooms{overflow-y:auto;overscroll-behavior:contain;padding:4px 0}.light-room+.light-room{border-top:1px solid color-mix(in srgb,var(--divider-color,#536258) 60%,transparent)}.light-room-head,.light-row{display:flex;align-items:center;gap:6px;padding:0 10px 0 4px}.light-room-head>button:first-child,.light-row>button:first-child{display:flex;flex:1;align-items:center;gap:8px;min-width:0;min-height:44px;padding:4px 6px;border:0;border-radius:8px;text-align:left}.light-room-head>button:first-child:hover,.light-row>button:first-child:hover{background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 8%,transparent)}.light-room-title{flex:1;min-width:0;font-weight:600;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.3}.light-room-count{flex-shrink:0;color:var(--secondary-text-color,#aebbb2);font-size:12px}.light-chevron{flex-shrink:0;width:16px;transition:transform .15s}.light-room-head>button[aria-expanded="true"] .light-chevron{transform:rotate(90deg)}.light-list{margin:0 0 6px;padding:0;list-style:none}.light-row{padding-left:22px}.light-row>button:first-child{min-height:40px}.light-row ha-state-icon,.light-row .light-glyph{display:flex;flex-shrink:0;width:20px;height:20px;--mdc-icon-size:20px;color:var(--secondary-text-color,#aebbb2)}.light-row .light-glyph svg{width:100%;height:100%;fill:currentColor}.light-row[data-on="true"] ha-state-icon,.light-row[data-on="true"] .light-glyph{color:var(--state-active-color,#ffd66b)}.light-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.light-row[data-unavailable="true"] .light-name{color:var(--disabled-text-color,#9aa29e)}.light-panel button[role="switch"]{position:relative;flex-shrink:0;width:40px;min-height:24px;height:24px;padding:0;border-radius:12px;background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 35%,transparent);border:0}.light-panel button[role="switch"]::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0006;transition:left .15s}.light-panel button[role="switch"][aria-checked="true"]{background:var(--state-active-color,#ffd66b)}.light-panel[data-kind="shade"] button[role="switch"][aria-checked="true"]{background:var(--state-cover-active-color,#9c27b0)}.light-panel[data-kind="shade"] .light-row[data-on="true"] ha-state-icon{color:var(--state-cover-active-color,#9c27b0)}.light-row{flex-wrap:wrap}.light-position{flex-shrink:0;margin-left:auto;padding-left:8px;color:var(--secondary-text-color,#aebbb2);font-size:12px}.light-dim{flex-basis:100%;box-sizing:border-box;width:auto;height:28px;margin:-4px 0 6px 34px;accent-color:var(--state-active-color,#ffd66b);cursor:pointer}.light-panel button[role="switch"][aria-checked="true"]::after{left:19px}.light-panel button[role="switch"]:disabled{opacity:.4;cursor:default}.light-panel button[role="switch"][aria-busy="true"]{opacity:.7;cursor:progress}.fixture-access button[data-highlight="true"]{outline:3px solid var(--primary-color,#aacaab);outline-offset:2px;z-index:1}.fixture-access .room-group{position:absolute;display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;width:auto;min-width:0;height:34px;min-height:34px;padding:0 6px 0 10px;border-radius:17px;background:var(--card-background-color,#202923);color:var(--primary-text-color,#edf2eb);border:1px solid var(--divider-color,#536258);font:600 13px/1 system-ui;white-space:nowrap;transform:translate(-50%,-50%);box-shadow:0 2px 8px #0006;z-index:2}.fixture-access .room-group::before{content:"";position:absolute;inset:-5px;border-radius:22px}.fixture-access .room-group .group-count{display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:11px;background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 14%,transparent);font-size:12px}.fixture-access .room-group[data-active="true"] .group-count{background:var(--state-light-active-color,#ffc107);color:#1c1c1c}.fixture-access .room-group[data-highlight="true"]{outline:3px solid var(--primary-color,#aacaab);outline-offset:2px}.room-tags{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}.room-tags .room-tag{position:absolute;display:inline-flex;align-items:center;gap:calc(var(--room-tag-size,30px)*.2);box-sizing:border-box;height:var(--room-tag-size,30px);min-height:var(--room-tag-size,30px);padding:0 calc(var(--room-tag-size,30px)*.37) 0 calc(var(--room-tag-size,30px)*.27);border-radius:calc(var(--room-tag-size,30px)/2);transform:translate(-50%,6px);white-space:nowrap;pointer-events:auto;color:var(--primary-text-color,#edf2eb);background:color-mix(in srgb,var(--card-background-color,#202923) 92%,transparent);border:1px solid var(--divider-color,#536258);box-shadow:0 2px 8px #0006;font:500 calc(var(--room-tag-size,30px)*.4)/1 system-ui}.room-tags .room-tag::before{content:"";position:absolute;inset:-8px -4px}.room-tags .room-tag svg{width:calc(var(--room-tag-size,30px)*.47);height:calc(var(--room-tag-size,30px)*.47);flex-shrink:0;opacity:.8}.room-tags .room-tag[data-manual="true"]{transform:translate(-50%,-50%)}.room-tags .room-tag .room-tag-count{display:grid;place-items:center;min-width:calc(var(--room-tag-size,30px)*.6);height:calc(var(--room-tag-size,30px)*.6);padding:0 calc(var(--room-tag-size,30px)*.17);box-sizing:border-box;border-radius:calc(var(--room-tag-size,30px)*.3);background:var(--state-light-active-color,#ffc107);color:#1c1c1c;font-size:calc(var(--room-tag-size,30px)*.37);font-weight:600}.room-tags .room-tag:hover{background:var(--card-background-color,#202923);border-color:var(--primary-color,#aacaab)}.room-nav{position:absolute;top:12px;left:50%;z-index:3;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:8px}.room-nav .room-step{display:grid;place-items:center;flex-shrink:0;box-sizing:border-box;width:44px;height:44px;min-height:44px;padding:0;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923);box-shadow:0 2px 8px #0006}.room-nav .room-step svg{width:22px;height:22px}.room-back{display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;height:44px;min-height:44px;flex:0 0 auto;width:clamp(150px,calc(100cqw - 404px),260px);justify-content:center;padding:0 16px 0 10px;white-space:nowrap;color:var(--text-primary-color,#101715);background:var(--primary-color,#aacaab);border-color:var(--primary-color,#aacaab);box-shadow:0 2px 8px #0006;font:600 14px/1 system-ui}.room-back svg{width:20px;height:20px;flex-shrink:0}.room-back>span:not(.room-back-name){flex-shrink:0}.room-back .room-back-name{min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:400;opacity:.85;padding-left:8px;border-left:1px solid color-mix(in srgb,currentColor 35%,transparent)}.room-back .room-back-name:empty{display:none}@container card-root (max-width:520px){.card-controls{right:8px;left:8px;bottom:max(8px,env(safe-area-inset-bottom));gap:6px}.card-controls>button{width:44px;height:44px;min-height:44px;padding:10px;position:relative;background:color-mix(in srgb,var(--card-background-color,#202923) 88%,transparent);box-shadow:0 1px 4px #0004;border-color:color-mix(in srgb,var(--divider-color,#536258) 60%,transparent)}.card-controls>button::before,.light-panel-toggle::before{content:"";position:absolute;inset:-5px}.card-controls>button svg,.light-panel-toggle svg{width:20px;height:20px;opacity:.85}.panel-toggles{top:8px;left:8px;gap:6px}.floor-switch{height:44px;padding:3px;background:color-mix(in srgb,var(--card-background-color,#202923) 88%,transparent);box-shadow:0 1px 4px #0004;border-color:color-mix(in srgb,var(--divider-color,#536258) 60%,transparent)}.floor-switch button{height:36px;min-width:44px;padding:0 12px;font:500 14px system-ui}.card-top.card-top:has(header[hidden]){top:8px;right:8px}.daylight-switch{height:44px;padding:3px;background:color-mix(in srgb,var(--card-background-color,#202923) 88%,transparent);box-shadow:0 1px 4px #0004;border-color:color-mix(in srgb,var(--divider-color,#536258) 60%,transparent)}.daylight-switch button{width:40px;height:36px}.daylight-switch svg{width:20px;height:20px}.daylight-thumb{top:3px;left:3px;width:40px;height:36px}.daylight-switch[data-mode="day"] .daylight-thumb{transform:translateX(40px)}.daylight-switch[data-mode="night"] .daylight-thumb{transform:translateX(80px)}.light-panel{top:60px;left:8px;bottom:62px;width:min(300px,calc(100% - 16px));max-height:calc(100% - 122px)}.room-nav{top:60px;gap:6px}.room-nav .room-step{width:44px;height:44px;min-height:44px;position:relative;background:color-mix(in srgb,var(--card-background-color,#202923) 88%,transparent);box-shadow:0 1px 4px #0004;border-color:color-mix(in srgb,var(--divider-color,#536258) 60%,transparent)}.room-nav .room-step::before{content:"";position:absolute;inset:-5px}.room-nav .room-step svg{width:22px;height:22px}.room-back{height:44px;min-height:44px;width:clamp(130px,calc(100cqw - 132px),200px);padding:0 12px 0 8px;font:600 12px/1 system-ui;box-shadow:0 1px 4px #0004}.room-back svg{width:16px;height:16px}}.reload-menu{position:absolute;bottom:calc(100% + 8px);z-index:4;display:flex;flex-direction:column;gap:2px;box-sizing:border-box;width:min(250px,calc(100vw - 32px));padding:6px;color:var(--primary-text-color,#edf2eb);background:var(--ha-card-background,var(--card-background-color,#202923));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--divider-color,#536258);border-radius:12px;box-shadow:0 4px 16px #0008;pointer-events:auto}.reload-menu button{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border:0;border-radius:8px;text-align:left;color:inherit;font:500 15px/1.25 system-ui}.reload-menu button:hover{background:color-mix(in srgb,var(--primary-text-color,#edf2eb) 8%,transparent)}.reload-menu button:disabled{opacity:.5;cursor:wait}.reload-menu svg{flex-shrink:0;width:22px;height:22px}.reload-menu small{display:block;margin-top:2px;color:var(--secondary-text-color,#aebbb2);font:400 12px/1.3 system-ui}.model-refresh[aria-expanded="true"]{color:var(--text-primary-color,#101715);background:var(--primary-color,#aacaab);border-color:var(--primary-color,#aacaab)}.undo-offer{position:absolute;z-index:4;animation:undo-in .2s cubic-bezier(.2,.7,.2,1)}.undo-offer button{position:relative;display:flex;align-items:center;gap:6px;box-sizing:border-box;height:44px;min-height:44px;padding:0 12px 0 10px;overflow:hidden;color:var(--primary-text-color,#edf2eb);background:color-mix(in srgb,var(--card-background-color,#202923) 88%,transparent);border-color:color-mix(in srgb,var(--divider-color,#536258) 60%,transparent);box-shadow:0 1px 4px #0004;font:500 14px system-ui;white-space:nowrap}.undo-offer svg{flex-shrink:0;width:20px;height:20px}.undo-offer[data-small] button{width:44px;justify-content:center;padding:0}.undo-offer[data-small] button span{display:none}.undo-offer button::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--primary-color,#aacaab);transform-origin:left;animation:undo-left 6s linear forwards}@keyframes undo-left{to{transform:scaleX(0)}}.undo-what{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}:host([adjusting]) .undo-offer{display:none}.notice-toast{position:absolute;left:50%;bottom:72px;z-index:6;transform:translateX(-50%);display:flex;align-items:center;gap:4px;box-sizing:border-box;max-width:calc(100% - 24px);padding:4px 4px 4px 16px;border-radius:10px;color:var(--card-background-color,#fff);background:var(--primary-text-color,#212121);box-shadow:0 4px 16px #0006;font:500 14px/1.3 system-ui;animation:undo-in .2s cubic-bezier(.2,.7,.2,1)}.notice-toast span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@keyframes undo-in{from{opacity:0;transform:translate(-50%,8px)}}@media(prefers-reduced-motion:reduce){.notice-toast,.undo-offer{animation:none}}.fixture-access button{--activity:var(--info-color,#039be5)}.marker-activity,.marker-activity-tip{display:none}.fixture-access button[data-activity="true"]{border-color:var(--activity);animation:activity-ring 1.8s ease-out infinite}@keyframes activity-ring{0%{box-shadow:0 2px 8px #0006,0 0 0 0 color-mix(in srgb,var(--activity) 70%,transparent)}100%{box-shadow:0 2px 8px #0006,0 0 0 12px transparent}}.fixture-access button[data-activity="true"] .marker-activity{position:absolute;top:-6px;left:calc(100% - 12px);display:flex;align-items:center;justify-content:center;gap:2px;box-sizing:border-box;min-width:18px;height:18px;padding:0 3px;border-radius:9px;background:var(--activity);color:#fff;box-shadow:0 0 0 2px var(--card-background-color,#202923);font:700 10px/1 system-ui;pointer-events:none}.marker-activity ha-state-icon{display:flex;width:12px;height:12px;--mdc-icon-size:12px;--marker-glyph-size:12px;color:#fff}@media(hover:hover){.fixture-access button[data-activity="true"]:hover .marker-activity-tip,.fixture-access button[data-activity="true"]:focus-visible .marker-activity-tip{position:absolute;bottom:calc(100% + 10px);left:50%;z-index:3;display:flex;flex-direction:column;gap:4px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:240px;padding:7px 10px;border-radius:8px;background:var(--card-background-color,#202923);border:1px solid var(--divider-color,#536258);box-shadow:0 4px 12px #0007;color:var(--primary-text-color,#edf2eb);font:500 12px/1.3 system-ui;text-align:left;white-space:nowrap;pointer-events:none}}.marker-activity-tip span{display:flex;align-items:center;gap:6px;overflow:hidden;text-overflow:ellipsis}.marker-activity-tip span::before{content:"";flex-shrink:0;width:6px;height:6px;border-radius:50%;background:var(--activity);animation:activity-pulse 1.6s ease-in-out infinite}@keyframes activity-pulse{0%,100%{opacity:1}50%{opacity:.35}}@media(prefers-reduced-motion:reduce){.fixture-access button[data-activity="true"],.marker-activity-tip span::before{animation:none!important}}.fixture-access button[data-holding="true"]::after{content:"";position:absolute;inset:-5px;border-radius:50%;pointer-events:none;background:conic-gradient(var(--primary-color,#aacaab) calc(var(--hold,0)*1turn),transparent 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));animation:hold-fill var(--hold-ms,350ms) linear forwards}@property --hold{syntax:"<number>";inherits:false;initial-value:0}@keyframes hold-fill{to{--hold:1}}@media(prefers-reduced-motion:reduce){.fixture-access button[data-holding="true"]::after{animation:none;--hold:1}}.icon-leaders{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.icon-leaders line{stroke:var(--primary-text-color,#edf2eb);stroke-opacity:.8;stroke-width:1.5}.icon-leaders circle{fill:var(--primary-text-color,#edf2eb);stroke:#0009;stroke-width:1}.house-summary{position:absolute;top:12px;left:50%;z-index:3;transform:translateX(-50%);display:flex;align-items:center;gap:2px;box-sizing:border-box;max-width:calc(100% - 24px);height:44px;padding:3px;overflow-x:auto;scrollbar-width:none;border-radius:22px;color:var(--primary-text-color,#edf2eb);background:var(--card-background-color,#202923);border:1px solid var(--divider-color,#536258);box-shadow:0 2px 8px #0006}.house-summary::-webkit-scrollbar{display:none}.house-summary button{display:inline-flex;flex-shrink:0;align-items:center;gap:6px;height:36px;min-height:0;padding:0 12px 0 10px;border:0;border-radius:18px;font:500 13px/1 system-ui;white-space:nowrap;color:inherit}.house-summary button:hover{background:color-mix(in srgb,currentColor 10%,transparent)}.house-summary svg{flex-shrink:0;width:18px;height:18px;fill:currentColor;opacity:.7}.house-summary button[data-tone] svg{fill:var(--tone);opacity:1}.house-summary[data-below]{left:12px;right:12px;transform:none;max-width:none;width:fit-content;margin:0 auto;height:auto;flex-wrap:wrap;justify-content:center;border-radius:16px}@container card-root (max-width:520px){.house-summary[data-below]{left:8px;right:8px}.house-summary button{height:30px;padding:0 9px 0 7px;font-size:12.5px;gap:5px}.house-summary svg{width:16px;height:16px}}:host([adjusting]) .fixture-access,:host([adjusting]) .room-tags,:host([adjusting]) .house-summary,:host([adjusting]) .panel-toggles,:host([adjusting]) .card-controls,:host([adjusting]) .room-nav,:host([adjusting]) .daylight-switch,:host([adjusting]) .light-panel{display:none!important}:host([adjusting]) .scene{outline:2px solid var(--primary-color,#aacaab);outline-offset:-2px}.adjust-bar{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));z-index:6;transform:translateX(-50%);display:flex;flex-direction:column;gap:10px;box-sizing:border-box;width:min(560px,calc(100% - 24px));padding:12px;border-radius:14px;color:var(--primary-text-color,#edf2eb);background:var(--ha-card-background,var(--card-background-color,#202923));border:1px solid var(--divider-color,#536258);box-shadow:0 4px 16px #0008;font:14px/1.35 system-ui}.adjust-bar p{display:flex;flex-direction:column;gap:2px;margin:0;text-align:center}.adjust-bar p span{color:var(--secondary-text-color,#aebbb2);font-size:13px}.adjust-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.adjust-actions button{flex:1 1 auto;min-height:44px;padding:0 14px;font:500 14px system-ui;white-space:nowrap}.adjust-actions .primary{color:var(--text-primary-color,#101715);background:var(--primary-color,#aacaab);border-color:var(--primary-color,#aacaab)}.notice-toast{padding:12px 16px}</style><ha-card><div class="card-top"><header hidden></header><div class="daylight-switch" role="radiogroup" aria-label="Time of day" hidden></div></div><div class="scene"><div class="backdrop" aria-hidden="true"></div><div class="message" role="status"><span>Connecting to 3D Rooms…</span><progress max="1" aria-label="Loading progress" hidden></progress><button hidden>Retry</button></div></div></ha-card>`;
    feelPresses(this.shadowRoot);
    this._container = this.shadowRoot.querySelector(".scene");
    this._message = this.shadowRoot.querySelector(".message");
    this._daylightSwitch = this.shadowRoot.querySelector(".daylight-switch");
    // Auto, Day and Night side by side; a highlight slides onto the chosen one.
    const thumb = document.createElement("span");
    thumb.className = "daylight-thumb";
    this._daylightSwitch.append(thumb);
    for (const [mode, { label, hint, icon }] of Object.entries(
      DAYLIGHT_MODES,
    )) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.mode = mode;
      button.setAttribute("role", "radio");
      button.setAttribute("aria-label", label);
      button.title = `${label} — ${hint}`;
      button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`;
      button.onclick = () => this._chooseDaylight(mode);
      this._daylightSwitch.append(button);
    }
    // Arrow keys move the choice, as in any radio group.
    this._daylightSwitch.onkeydown = (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
        event.key
      ];
      if (!step) return;
      event.preventDefault();
      const mode = nextDaylightMode(this._daylightSwitch.value, step);
      this._chooseDaylight(mode);
      this._daylightSwitch.querySelector(`[data-mode="${mode}"]`)?.focus();
    };
    this._showDaylightMode("auto");
    this.shadowRoot.querySelector(".message button").onclick = () =>
      this._load();
    // Bottom-right toolbar, right to left: fullscreen (added by CardLayout),
    // reload, reset view, camera movement, floors. Floors wrap above on phones.
    this._controls = document.createElement("div");
    this._controls.className = "card-controls";
    this._container.append(this._controls);
    this._refresh = document.createElement("button");
    this._refresh.type = "button";
    this._refresh.className = "model-refresh";
    this._refresh.setAttribute("aria-label", "More");
    this._refresh.setAttribute("aria-haspopup", "menu");
    this._refresh.setAttribute("aria-expanded", "false");
    this._refresh.title = "More: reload, edit";
    this._refresh.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    // Less-used actions share one menu: Reload model, Edit in 3D Rooms (for
    // administrators) and, on the full-screen page, Reload page.
    this._refresh.onclick = () => this._setReloadMenu(!this._reloadMenu);
    this._resetCamera = document.createElement("button");
    this._resetCamera.type = "button";
    this._resetCamera.className = "camera-reset";
    this._resetCamera.setAttribute("aria-label", "Reset view");
    this._resetCamera.title = "Reset view to the card framing";
    this._resetCamera.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h4.5v-6h4v6h4.5V9.5"/></svg>';
    this._resetCamera.hidden = true;
    this._resetCamera.onclick = () => this._resetView();
    this._moveCamera = document.createElement("button");
    this._moveCamera.type = "button";
    this._moveCamera.className = "camera-move";
    this._moveCamera.setAttribute("aria-label", "Move camera");
    this._moveCamera.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/></svg>';
    this._moveCamera.hidden = true;
    this._moveCamera.onclick = () => this._setCameraMovement(!this._cameraFree);
    // Switch between the saved 3D camera and a top-down floor plan.
    this._floorPlanButton = document.createElement("button");
    this._floorPlanButton.type = "button";
    this._floorPlanButton.className = "camera-floor-plan";
    this._floorPlanButton.setAttribute("aria-label", "Floor plan");
    this._floorPlanButton.setAttribute("aria-pressed", "false");
    this._floorPlanButton.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h7M10 3v13M14 12h7M14 12v9"/></svg>';
    this._floorPlanButton.hidden = true;
    this._floorPlanButton.onclick = () => this._setFloorPlan(!this._floorPlan);
    // Administrators can open this card's room or saved view in the manager.
    this._editButton = document.createElement("button");
    this._editButton.type = "button";
    this._editButton.className = "card-edit";
    this._editButton.hidden = true;
    this._editButton.setAttribute("aria-label", "Edit in 3D Rooms");
    this._editButton.title =
      "Edit in 3D Rooms — opens this view in the editor in a new tab";
    this._editButton.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    this._editButton.onclick = () => this._openEditor();
    // Editing lives in the More menu; the button only records whether it can.
    this._controls.append(
      this._refresh,
      this._resetCamera,
      this._moveCamera,
      this._floorPlanButton,
    );
    // Top-left Lights and Shades buttons; the panel opens just below them.
    this._panelToggles = document.createElement("div");
    this._panelToggles.className = "panel-toggles";
    this._panelButtons = {};
    this._panelIcons = {};
    for (const [kind, label, title, icon] of [
      [
        "light",
        "Room lights",
        "Room lights — switch each room's lights",
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 21h6v-1H9v1Zm3-19a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2Zm2.85 11.1-.85.6V16h-4v-2.3l-.85-.6a5 5 0 1 1 5.7 0Z"/></svg>',
      ],
      [
        "shade",
        "Room shades",
        "Room shades — open or close each room's shades",
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3h18v2H3zm1 4h16v2H4zm0 4h16v2H4zm0 4h16v2H4zm7 4h2v3h-2z"/></svg>',
      ],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "light-panel-toggle";
      button.dataset.panel = kind;
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-expanded", "false");
      button.title = title;
      // Icon and word: a bulb and some lines alone did not say what they open.
      button.innerHTML = `${icon}<span class="toggle-label">${kind === "shade" ? "Shades" : "Lights"}</span>`;
      this._panelIcons[kind] = icon;
      button.hidden = true;
      button.onclick = () =>
        this._setLightPanel(this._panelKind === kind ? null : kind);
      this._panelButtons[kind] = button;
      this._panelToggles.append(button);
    }
    this._lightsButton = this._panelButtons.light;
    this._container.append(this._panelToggles);
    // At a glance: lights on, doors open, locked, anything busy.
    this._summary = document.createElement("div");
    this._summary.className = "house-summary";
    this._summary.setAttribute("role", "group");
    this._summary.setAttribute("aria-label", "At a glance");
    this._summary.hidden = true;
    this._container.append(this._summary);
    // Room focus: a button in front of each room of a house or floor view,
    // and a way back from the room on its own.
    this._roomTags = document.createElement("div");
    this._roomTags.className = "room-tags";
    this._container.append(this._roomTags);
    this._roomBack = document.createElement("button");
    this._roomBack.type = "button";
    this._roomBack.className = "room-back";
    this._roomBack.hidden = true;
    this._roomBack.title = "Back to the house view";
    this._roomBack.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>House</span><span class="room-back-name"></span>';
    this._roomBack.onclick = () => this._exitRoom();
    // Previous and next room, either side of the back button.
    this._roomNav = document.createElement("div");
    this._roomNav.className = "room-nav";
    this._roomNav.hidden = true;
    this._roomSteps = [-1, 1].map((delta) => {
      const step = document.createElement("button");
      step.type = "button";
      step.className = "room-step";
      step.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${delta < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"}"/></svg>`;
      step.onclick = () => this._stepRoom(delta);
      return step;
    });
    this._roomNav.append(
      this._roomSteps[0],
      this._roomBack,
      this._roomSteps[1],
    );
    this._container.append(this._roomNav);
    // Shown while a room or floor that is not ready is prepared (`_showView`).
    this._switchOverlay = document.createElement("div");
    this._switchOverlay.className = "switching";
    this._switchOverlay.hidden = true;
    this._switchOverlay.setAttribute("role", "status");
    this._switchOverlay.innerHTML =
      '<span class="switching-pill"><span class="spinner" aria-hidden="true"></span><span class="switching-label"></span></span>';
    this._switchLabel = this._switchOverlay.querySelector(".switching-label");
    this._container.append(this._switchOverlay);
    this._switching = false;
    this._focus = null;
    this._panelKind = null;
    this._panelRooms = { light: [], shade: [] };
    this._expandedRooms = new Set();
    this._pendingRooms = new Set();
    this._floorSwitch = document.createElement("div");
    this._floorSwitch.className = "floor-switch";
    this._floorSwitch.setAttribute("role", "group");
    this._floorSwitch.setAttribute("aria-label", "Floor");
    this._floorSwitch.hidden = true;
    this._controls.append(this._floorSwitch);
    this._floors = [];
    this._views = [];
    this._floor = null;
    this._generation = 0;
    // Crowded house views: room chips, and the room opened to its real icons.
    this._groupChips = new Map();
    this._openGroup = null;
    this._groupOf = new Map();
    this.shadowRoot.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this._adjusting) {
        this._endAdjust("cancel");
        return;
      }
      if (
        event.key === "Escape" &&
        this._focus &&
        !this._openGroup &&
        !event
          .composedPath()
          .some(
            (el) =>
              el?.tagName === "DIALOG" ||
              el?.classList?.contains("light-panel"),
          )
      ) {
        this._exitRoom();
        return;
      }
      if (
        this._focus &&
        (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
        !event
          .composedPath()
          .some(
            (el) =>
              el?.tagName === "DIALOG" ||
              el?.tagName === "INPUT" ||
              el?.tagName === "SELECT" ||
              el?.classList?.contains("light-panel"),
          )
      ) {
        event.preventDefault();
        this._stepRoom(event.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      if (event.key === "Escape" && this._openGroup) {
        const room = this._openGroup;
        this._openGroup = null;
        this._positionButtons();
        this._groupChips.get(room)?.focus();
      }
    });
    this._container.addEventListener("pointerdown", (event) => {
      if (
        this._openGroup &&
        !event
          .composedPath()
          .some((el) => el?.dataset?.control || el?.dataset?.groupRoom)
      ) {
        this._openGroup = null;
        this._positionButtons();
      }
    });
  }
  setConfig(config) {
    if (
      config.saved_view !== undefined &&
      (typeof config.saved_view !== "string" ||
        !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(config.saved_view))
    )
      throw new Error("Choose a valid saved view ID.");
    if (
      this._sourceConfig?.model !== config.model ||
      this._sourceConfig?.saved_view !== config.saved_view
    )
      this._floor = null;
    this._sourceConfig = { ...config };
    if (
      config.model !== undefined &&
      (typeof config.model !== "string" ||
        !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(config.model))
    )
      throw new Error("Choose a model ID, for example kitchen.");
    if (
      config.height !== undefined &&
      config.height !== "auto" &&
      (!Number.isFinite(config.height) ||
        config.height < 180 ||
        config.height > 1600)
    )
      throw new Error(
        "Card height must be auto or between 180 and 1600 pixels.",
      );
    if (
      config.zoom !== undefined &&
      (!Number.isFinite(config.zoom) || config.zoom < 0.01 || config.zoom > 100)
    )
      throw new Error("Zoom must be between 0.01 and 100.");
    for (const key of ["tilt", "heading"])
      if (config[key] !== undefined && !Number.isFinite(config[key]))
        throw new Error(`${key} must be a number.`);
    if (config.tilt !== undefined && (config.tilt < 0 || config.tilt > 180))
      throw new Error("Tilt must be between 0 and 180 degrees.");
    if (config.view !== undefined && !["front", "floor"].includes(config.view))
      throw new Error("Choose front or floor view.");
    validateBackground(config);
    if (config.quality !== undefined && !QUALITIES.includes(config.quality))
      throw new Error("Quality must be auto, high or low.");
    for (const key of [
      "floor_selector",
      "camera_controls",
      "light_panel",
      "shade_panel",
      "summary",
      "spread_icons",
      "room_focus",
      "edit_button",
      "floor_plan_button",
    ])
      if (config[key] !== undefined && typeof config[key] !== "boolean")
        throw new Error(`${key} must be true or false.`);
    const camera =
      config.camera === undefined
        ? undefined
        : validateCameraSnapshot(config.camera);
    if (
      camera &&
      ((config.view || "front") === "floor") !==
        (camera.projection === "orthographic")
    )
      throw new Error("Saved camera projection must match the selected view.");
    this._config = {
      height: 500,
      view: "front",
      tilt: camera?.tilt ?? (config.view === "floor" ? 0 : 28),
      heading: camera?.heading ?? 0,
      zoom: camera?.referenceZoom ?? 1,
      interactive: false,
      ...config,
      markers: validateMarkers(config.markers),
      camera,
    };
    // Card setting is the starting point; the toolbar toggle overrides it this session.
    this._cameraFree = !!this._config.interactive;
    this._cameraTouched = false;
    // The floor plan toggle is remembered per view in this browser.
    this._restoreFloorPlan();
    this._applyHeight();
    this._applyBackdrop();
    const title = this.shadowRoot.querySelector("header");
    title.textContent = config.title || "";
    title.hidden = !config.title || config.show_title === false;
    this._reload = true;
    if (this._hass && this.isConnected) this._load();
  }
  set hass(hass) {
    this._hass = hass;
    this._robotDialog?.update();
    if (!this._config || !this.isConnected) return;
    if (this._reload || !this._view) {
      if (!this._loading) this._load();
      else this._earlyStates();
    } else if (this._earlyModel) this._earlyStates();
    else this._states();
  }
  getCardSize() {
    return Math.ceil(
      ((typeof this._config?.height === "number" ? this._config.height : 500) +
        markerTrayHeight(this._config?.markers, this._model?.controls)) /
        50,
    );
  }
  getGridOptions() {
    return {
      columns: 12,
      rows: Math.ceil(
        ((typeof this._config?.height === "number"
          ? this._config.height
          : 500) +
          markerTrayHeight(this._config?.markers, this._model?.controls)) /
          56,
      ),
      min_columns: 6,
      min_rows: 4,
    };
  }
  _applyHeight() {
    if (this._layout) this._layout.update();
    else
      this._container.style.height =
        this._config?.height === "auto"
          ? "500px"
          : `${this._config?.height || 500}px`;
  }
  connectedCallback() {
    // A tap outside the open lights or shades panel closes it.
    this._outsidePanel ??= (event) => {
      const path = event.composedPath();
      if (
        this._reloadMenu &&
        !path.includes(this._reloadMenu) &&
        !path.includes(this._refresh)
      )
        this._setReloadMenu(false);
      if (!this._lightPanel) return;
      if (
        path.includes(this._lightPanel) ||
        path.includes(this._panelToggles) ||
        path.includes(this._undoOffer) ||
        path.some((node) => node instanceof HTMLDialogElement)
      )
        return;
      this._setLightPanel(null);
    };
    document.addEventListener("pointerdown", this._outsidePanel, true);
    this._layout = new CardLayout(this);
    this._applyHeight();
    if (this.hasAttribute("fill-page")) {
      this._refresh.setAttribute("aria-label", "Reload");
      this._refresh.setAttribute("aria-haspopup", "menu");
      this._refresh.setAttribute("aria-expanded", "false");
      this._refresh.title = "Reload the page or the room model";
    }
    if (this._hass && this._config) this._load();
  }
  disconnectedCallback() {
    this._robotDialog?.close();
    document.removeEventListener("pointerdown", this._outsidePanel, true);
    this._setReloadMenu(false);
    this._layout?.dispose();
    this._layout = null;
    ++this._generation;
    clearInterval(this._keepalive);
    this._unsubModels?.();
    this._unsubModels = null;
    this._unsubEffects?.();
    this._unsubEffects = null;
    this._dialog?.remove();
    clearTimeout(this._coverTimer);
    clearTimeout(this._warmTimer);
    clearTimeout(this._lostTimer);
    clearTimeout(this._pictureTimer);
    clearTimeout(this._cameraTimer);
    this._pictureTimer = null;
    this._switching = false;
    this._switchOverlay.hidden = true;
    this._view?.dispose();
    this._view = null;
    this._standIn = null;
    this._afterLoad = null;
    this.toggleAttribute?.("over-picture", false);
    this._loading = false;
  }
  /** Download the rooms again, skipping the copies kept on this device. */
  async _refreshModels() {
    if (this._loading || !this._hass) return;
    clearSceneDownloads(this._hass);
    clearSceneAssets(sceneOwner(this._hass));
    await this._load({ fresh: true });
  }
  _setReloadMenu(open) {
    if (!open) {
      if (!this._reloadMenu) return;
      this._reloadMenu.remove();
      this._reloadMenu = null;
      this._refresh.setAttribute("aria-expanded", "false");
      return;
    }
    if (this._reloadMenu) return;
    const menu = document.createElement("div");
    menu.className = "reload-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "More");
    const items = [
      ...(this.hasAttribute("fill-page")
        ? [
            [
              "reload-page",
              "Reload page",
              "Start the page again",
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>',
              () => location.reload(),
            ],
          ]
        : []),
      [
        "reload-model",
        "Reload model",
        "Download the room again and keep it on this device",
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="M12 12v9M12 12l8-4.5M12 12 4 7.5"/></svg>',
        () => this._refreshModels(),
      ],
      ...(this._view?.model && !this._preview
        ? [
            [
              "adjust-view",
              "Adjust view",
              "Move, zoom and tilt the house, and keep it on this device",
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>',
              () => this._startAdjust(),
            ],
          ]
        : []),
      ...(this._editButton.hidden
        ? []
        : [
            [
              "edit-view",
              "Edit in 3D Rooms",
              "Change this view in the sidebar",
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
              () => this._openEditor(),
            ],
          ]),
    ];
    for (const [name, label, hint, icon, action] of items) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = name;
      item.setAttribute("role", "menuitem");
      item.innerHTML = `${icon}<span>${label}<small>${hint}</small></span>`;
      if (name === "reload-model") item.disabled = this._loading;
      item.onclick = () => {
        this._setReloadMenu(false);
        action();
      };
      menu.append(item);
    }
    menu.addEventListener("keydown", (event) => {
      const buttons = [...menu.querySelectorAll("button:not(:disabled)")];
      const at = buttons.indexOf(this.shadowRoot.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        this._setReloadMenu(false);
        this._refresh.focus();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        buttons[(at + step + buttons.length) % buttons.length]?.focus();
      }
    });
    // Line the menu up with the button's right edge, above the toolbar.
    const right =
      this._controls.clientWidth -
      (this._refresh.offsetLeft + this._refresh.offsetWidth);
    menu.style.right = `${Math.max(0, right)}px`;
    this._controls.append(menu);
    this._reloadMenu = menu;
    this._refresh.setAttribute("aria-expanded", "true");
    menu.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  async _load({ fresh = false } = {}) {
    if (!this._config || !this._hass) return;
    const generation = ++this._generation;
    // Fetch the 3D engine alongside the room download; errors surface below.
    loadSceneView().catch(() => {});
    this._loading = true;
    this._contextLost = false;
    // The full-screen page keeps its button: Reload page works while loading.
    this._refresh.disabled = !this.hasAttribute("fill-page");
    this._container.setAttribute("aria-busy", "true");
    this._reload = false;
    clearInterval(this._keepalive);
    // The update subscription outlives loads: changes made while a room is
    // loading must not be missed. Previews and the add-on have no events.
    if (this._config.preview_url || this._config.addon) {
      this._unsubModels?.();
      this._unsubModels = null;
    }
    this._changedDuringLoad = false;
    this._message.hidden = false;
    this._message.querySelector("span").textContent = "Opening your room…";
    this._message.querySelector("button").hidden = true;
    this._message.querySelector("button").textContent = "Retry";
    this._setProgress(0, { restart: true });
    this._settled("loading");
    // A saved view's thumbnail stands in for the room while it downloads.
    if (!this._view) this._showLoadingPreview(this._cachedThumbnail());
    // A room that cannot be shown from a copy kept on the device is
    // downloaded once more before an error is shown.
    let gotScenes = false,
      retryFresh = false;
    try {
      if (this._sourceConfig?.saved_view) {
        const components = await this._hass.callWS(
          savedViewRequest(this._sourceConfig.saved_view),
        );
        if (generation !== this._generation) return;
        const thumbnail = components.find(
          (c) => c.id === this._sourceConfig.saved_view,
        )?.thumbnail;
        if (thumbnail) {
          this._cacheThumbnail(thumbnail);
          if (!this._view) this._showLoadingPreview(thumbnail);
        }
        this._config = resolveSavedView(this._sourceConfig, components);
        this._config.markers = validateMarkers(this._config.markers);
        this._restoreFloorPlan();
        if (!this._cameraTouched) this._cameraFree = !!this._config.interactive;
        this._applyHeight();
        const title = this.shadowRoot.querySelector("header");
        title.textContent = this._config.title || "";
        title.hidden = !this._config.title || this._config.show_title === false;
      }
      if (!this._config.model) {
        this._message.querySelector("span").textContent =
          "Choose a room in the visual editor.";
        this._setProgress(null);
        return;
      }
      const connection = await connectModel(
        this._hass,
        this._config,
        location.origin,
      );
      if (generation !== this._generation) return;
      if (connection.session)
        document.cookie = `ingress_session=${connection.session};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === "https:" ? ";Secure" : ""}`;
      const {
        model,
        configured,
        floors,
        views,
        sceneURL,
        layers,
        release,
        assetCache,
      } = await connection.load({
        fresh,
        onModel: (plan) => {
          if (generation === this._generation) this._showEarlyPanels(plan);
        },
        onProgress: (progress) => {
          if (generation !== this._generation) return;
          const { value, text } = loadProgress(progress);
          this._message.querySelector("span").textContent = text;
          if (value !== undefined)
            this._setProgress(loadPosition("fetch", value));
        },
      });
      if (generation !== this._generation) {
        release?.();
        return;
      }
      gotScenes = true;
      this._setProgress(loadPosition("prepare", 0));
      this._message.querySelector("span").textContent =
        "Preparing the 3D view…";
      await new Promise(requestAnimationFrame);
      if (generation !== this._generation) {
        release?.();
        return;
      }
      const { SceneView } = await loadSceneView();
      if (generation !== this._generation) {
        release?.();
        return;
      }
      this._view?.dispose();
      this._view = new SceneView(this._container, (id) => this._pick(id), {
        markers: false,
        interactive: this._cameraFree,
        ...this._cameraOptions(),
        // The saved camera frames the configured view; other floors frame their own rooms.
        cameraModel: this._config.model,
        // A framing saved on this device (Adjust view) comes first.
        // In the iOS app, how the room was left comes before that.
        deviceCamera: (model, aspect, plan) =>
          this._leftCamera(model, aspect, plan) ||
          readDeviceCamera(
            globalThis.localStorage,
            this._deviceCameraKey(model, aspect, plan),
          ),
        // Keep the model clear of the toolbar drawn over the bottom of the card.
        frameInset: () => this._toolbarInset(),
        quality: this._config.quality,
        transparent: needsTransparentCanvas(this._background()),
        // Drawn once, below, when its floor, states and daylight are in place.
        holdFirstFrame: true,
        // The full-screen page and the iOS app show the room at once and add
        // its shadows a moment later.
        shadowsAfter: this.hasAttribute("fill-page"),
        onPrepare: (fraction) => {
          if (generation === this._generation)
            this._setProgress(loadPosition("prepare", fraction));
        },
        groundShadow: groundShadowEnabled(this._config),
        onRender: () => {
          this._positionButtons();
          this._notePicture();
        },
        // Double-tapping a room of a house or floor opens that room.
        onRoomDoubleTap: (room) => {
          if (this._config?.room_focus !== false) this._focusRoom(room);
        },
        // The browser dropped the 3D context: say so and offer a reload.
        onContextLost: () => {
          this._contextLost = true;
          this._message.querySelector("span").textContent =
            "The 3D view stopped. Your browser paused its graphics.";
          this._setProgress(null);
          this._message.querySelector("button").textContent = "Reload 3D view";
          this._message.querySelector("button").hidden = false;
          this._message.hidden = false;
          this._graphicsLost();
        },
        onContextRestored: () => {
          if (!this._contextLost) return;
          this._contextLost = false;
          this._message.hidden = true;
          this._graphicsRestored();
        },
        onCameraChange: ({ source }) => {
          if (source !== "orbit") return;
          if (this._keepsCamera()) this._noteCamera();
          if (this._cameraMoved) return;
          this._cameraMoved = true;
          this._syncCameraButtons();
        },
      });
      if (model.houseView) {
        for (const dialog of this.shadowRoot.querySelectorAll("dialog"))
          dialog.remove();
      }
      const view = this._view;
      this._openAsLeft = this._keepsCamera();
      this._openedAsLeft = false;
      // The whole house is loaded once; show the chosen or configured view of it.
      const chosen = () =>
        selectHouseView(views || [], configured || model, this._floor);
      const opening = chosen();
      // A dashboard keeps the decoded room for its next card. The full-screen
      // page has only this one, so it skips copying every mesh and texture.
      const keepDecoded = !this.hasAttribute("fill-page");
      try {
        await (layers
          ? view.loadLayers(
              model,
              keepDecoded
                ? layers
                : layers.map((layer) => ({ ...layer, assetCache: undefined })),
              { show: opening },
            )
          : view.load(model, sceneURL, keepDecoded ? assetCache : undefined));
      } finally {
        release?.();
      }
      // A finger on an icon that is about to be replaced: let it finish.
      for (let i = 0; this._pressing && i < 20; i++)
        await new Promise((done) => setTimeout(done, 50));
      if (generation !== this._generation) return;
      // Icons known to be behind a wall stay hidden until that is checked anew.
      const covered = this._standIn?.coveredMarkers();
      this._standIn = null;
      this._views = views || [];
      this._floors = floors || [];
      // Usually already showing; another floor may have been picked meanwhile.
      let shown = chosen();
      if (shown !== view.model && !view.setHouseView(shown)) shown = model;
      if (this._floor && shown.id !== this._floor) this._floor = null;
      this._model = shown;
      this._earlyModel = null;
      this._focus = null;
      this._cameraMoved = this._openedAsLeft;
      this._syncFloorSwitch();
      this._syncCameraButtons();
      this._previewStates = new Map();
      this._buildAccess();
      if (covered) this._covered = covered;
      this._syncRoomTags();
      this._preview = connection.preview;
      this._signature = null;
      this._states();
      view.showFirstFrame();
      this._settled("shown");
      view.addShadows().then(() => {
        if (generation !== this._generation) return;
        if (this._showsOpeningView()) {
          this._rememberCamera();
          this._settled("complete");
        }
        this._notePicture();
        // The page has its one room: give the decoders' memory back, so that
        // iOS is less likely to drop the page while the app is away.
        if (this.hasAttribute("fill-page") && !this._loading)
          view.releaseDecoders();
      });
      this._syncDaylightSwitch();
      this._syncEditButton();
      this._message.hidden = true;
      this._hideLoadingPreview();
      this._warmViews();
      if (
        !this._preview &&
        !this._config.addon &&
        !this._unsubModels &&
        this._hass.connection?.subscribeEvents
      ) {
        const unsubscribe = await subscribeUpdates(this._hass.connection, () =>
          this._modelsEvent(),
        );
        // Keep one subscription: drop this one if the card left the page or
        // another load subscribed meanwhile.
        if (!this.isConnected || this._unsubModels) unsubscribe();
        else this._unsubModels = unsubscribe;
      }
      if (generation !== this._generation) return;
      this._watchLightEffects();
      if (connection.session)
        this._keepalive = setInterval(async () => {
          if (document.hidden || !this.isConnected) return;
          try {
            await this._hass.callWS({
              type: "supervisor/api",
              endpoint: "/ingress/validate_session",
              method: "post",
              data: { session: connection.session },
            });
          } catch {
            this._load();
          }
        }, 60000);
    } catch (error) {
      if (generation !== this._generation) return;
      if (gotScenes && !fresh && !this._config.preview_url) {
        console.warn("3D Rooms: reloading the room after an error", error);
        retryFresh = true;
      } else {
        this._message.querySelector("span").textContent =
          error.message || "Could not display this model.";
        this._message.querySelector("button").hidden = false;
        this._message.hidden = false;
        this._setProgress(null);
        this._endStandIn();
        this._settled("failed");
      }
    } finally {
      if (generation === this._generation) {
        this._loading = false;
        this._refresh.disabled = false;
        this._container.setAttribute("aria-busy", "false");
        const next = this._afterLoad;
        this._afterLoad = null;
        if (!this._standIn && !retryFresh) next?.();
        else this._afterLoad = next;
        this._recheckAfterLoad();
      }
    }
    if (retryFresh) await this._refreshModels();
  }
  _thumbnailKey() {
    return `three-d-rooms:thumbnail:${this._sourceConfig?.saved_view}`;
  }
  /** Per-browser copy, so a revisit shows the picture before any request. */
  _cachedThumbnail() {
    if (!this._sourceConfig?.saved_view) return undefined;
    try {
      return localStorage.getItem(this._thumbnailKey()) || undefined;
    } catch {
      return undefined;
    }
  }
  _cacheThumbnail(value) {
    try {
      if (
        value.length <= 150000 &&
        localStorage.getItem(this._thumbnailKey()) !== value
      )
        localStorage.setItem(this._thumbnailKey(), value);
    } catch {}
  }
  _showLoadingPreview(src) {
    if (!src?.startsWith("data:image/jpeg;base64,")) return;
    let image = this._container.querySelector(".loading-preview");
    if (!image) {
      image = document.createElement("img");
      image.className = "loading-preview";
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      this._container.prepend(image);
    }
    image.classList.remove("fading");
    if (image.getAttribute("src") !== src) image.src = src;
    this._message.classList.add("over-preview");
  }
  _hideLoadingPreview() {
    this._message.classList.remove("over-preview");
    const image = this._container.querySelector(".loading-preview");
    if (!image) return;
    // The iOS app fades its own picture over the page: two fades at once ghost.
    if (globalThis.webkit?.messageHandlers?.room) return image.remove();
    image.classList.add("fading");
    setTimeout(() => image.remove(), 320);
  }
  /**
   * One-shot light effects (blink, breathe, …) leave no lasting state, so
   * they are picked up from the service call itself and played in the room.
   */
  async _watchLightEffects() {
    if (
      this._unsubEffects ||
      this._effectsPending ||
      this._preview ||
      this._config?.addon ||
      !this._hass?.connection?.subscribeEvents
    )
      return;
    this._effectsPending = true;
    try {
      const unsubscribe = await this._hass.connection.subscribeEvents(
        (event) => {
          this._lightEffectCalled(event?.data);
          this._vacuumAreasCalled(event?.data);
        },
        "call_service",
      );
      if (!this.isConnected || this._unsubEffects) unsubscribe();
      else this._unsubEffects = unsubscribe;
    } catch {
      // Without the event the room still follows the reported effect.
    } finally {
      this._effectsPending = false;
    }
  }
  _lightEffectCalled(call) {
    const effect = call?.service_data?.effect;
    if (
      call?.domain !== "light" ||
      call.service !== "turn_on" ||
      typeof effect !== "string" ||
      !this._model ||
      !this._view
    )
      return;
    const targets = [call.service_data.entity_id].flat().filter(Boolean);
    for (const control of this._model.controls)
      if (
        control.type === "light" &&
        targets.includes(this._model.bindings?.[control.id])
      )
        this._view.triggerLightEffect(control.id, effect);
  }
  /**
   * "Clean by area" names Home Assistant areas; each 3D room can be linked to
   * one. Send the vacuum's robot to the rooms of the chosen areas, in order.
   */
  _vacuumAreasCalled(call) {
    if (
      call?.domain !== "vacuum" ||
      call.service !== "clean_area" ||
      !this._model ||
      !this._view
    )
      return;
    const data = call.service_data || {},
      targets = [data.entity_id].flat().filter(Boolean),
      areas = [data.cleaning_area_id].flat().filter(Boolean);
    const rooms = vacuumRooms(this._model, areas);
    for (const control of this._model.controls)
      if (
        control.type === "vacuum" &&
        targets.includes(this._model.bindings?.[control.id])
      )
        this._view.setVacuumRooms(control.id, rooms);
  }
  /** Rooms changed: check now, or once the current load has finished. */
  _modelsEvent() {
    if (this._loading) this._changedDuringLoad = true;
    else this._modelsChanged();
  }
  _recheckAfterLoad() {
    if (!this._changedDuringLoad || !this.isConnected) return;
    this._changedDuringLoad = false;
    this._modelsChanged();
  }
  /** True when the room has a button that opens it on its own. */
  _roomFocusable(room) {
    return !![...(this._roomTags?.children || [])].some(
      (tag) => tag.dataset.room === room,
    );
  }
  /** Height of the card's bottom toolbar over the scene, plus a little air. */
  _toolbarInset() {
    const controls = this._controls,
      height = this._container?.clientHeight || 0;
    if (!controls || !height || !controls.offsetHeight) return 0;
    return Math.max(0, height - controls.offsetTop + 8);
  }
  _syncFloorSwitch() {
    const group = this._floorSwitch;
    if (!group) return;
    group.hidden =
      (this._floors?.length || 0) < 2 || this._config?.floor_selector === false;
    if (group.hidden) return;
    const key = JSON.stringify(this._floors);
    if (group.dataset.options !== key) {
      group.replaceChildren(
        ...this._floors.map((floor) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.floor = floor.id;
          button.textContent = floor.floorId === null ? "All" : floor.label;
          button.title =
            floor.floorId === null ? "Whole house" : `Show ${floor.label}`;
          if (floor.floorId === null)
            button.setAttribute("aria-label", "Whole house");
          button.onclick = () => this._selectFloor(floor.id);
          return button;
        }),
      );
      group.dataset.options = key;
    }
    for (const button of group.children)
      button.setAttribute(
        "aria-pressed",
        String(!this._focus && button.dataset.floor === this._model?.id),
      );
  }
  /**
   * Show another floor of the already loaded house without downloading or
   * rebuilding it. Session-only: the saved card and room never change.
   */
  _selectFloor(id) {
    if (id === this._model?.id && !this._focus) return;
    if (this._loading) return this._whenReady(() => this._selectFloor(id));
    const target = this._views.find((view) => view.id === id);
    if (!target || !this._floors.some((floor) => floor.id === id)) return;
    this._showView(target, target.title, () => {
      this._floor = id === this._config?.model ? null : id;
      // A new floor is a new scope: frame its rooms, even after orbiting.
      if (!this._view?.setHouseView(target, { render: false })) {
        this._load();
        return;
      }
      this._cameraMoved = false;
      this._model = target;
      this._focus = null;
      this._buildAccess();
      this._signature = null;
      this._states();
      this._syncFloorSwitch();
      this._syncRoomTags();
      this._syncCameraButtons();
    });
  }
  /**
   * Show `target`, another view of the loaded house. A view whose shaders are
   * not built yet would freeze the page while the graphics driver compiles
   * them (seconds for a big room), so they are built first behind a spinner;
   * that work runs off the page's thread, so the spinner keeps turning.
   * Views prepared by `_warmViews` switch at once.
   */
  _showView(target, label, apply) {
    // A floor or room, or back from one: framed anew.
    this._openAsLeft = false;
    const view = this._view;
    if (!view || this._switching) return;
    if (view.isHouseViewPrepared?.(target) ?? true) {
      apply();
      return;
    }
    this._switching = true;
    this._switchLabel.textContent = `Opening ${label || "view"}…`;
    this._switchOverlay.hidden = false;
    this._container.setAttribute("aria-busy", "true");
    const generation = this._generation;
    // Let the spinner appear before the compile call starts. A hidden page
    // never draws a frame, so do not wait for one for long.
    new Promise((done) => {
      requestAnimationFrame(() => done());
      setTimeout(done, 150);
    })
      .then(() => view.prepareHouseView(target))
      .catch(() => {})
      .then(() => {
        this._switching = false;
        this._switchOverlay.hidden = true;
        if (!this._loading) this._container.setAttribute("aria-busy", "false");
        if (
          generation === this._generation &&
          view === this._view &&
          !this._loading
        )
          apply();
      });
  }
  /**
   * Build the shaders of every room and floor view in the background, one at
   * a time, so that opening one later is instant (see `_showView`).
   */
  _warmViews() {
    clearTimeout(this._warmTimer);
    const view = this._view,
      generation = this._generation;
    if (!view?.prepareHouseView || !this._model?.houseView) return;
    const bases = [
        this._model,
        ...this._views.filter((v) => v !== this._model),
      ],
      targets = [];
    if (this._config?.room_focus !== false)
      for (const base of bases)
        for (const { room } of focusableRooms(base)) {
          const target = this._roomTarget(base, room);
          if (target) targets.push(target);
        }
    if (this._config?.floor_selector !== false) targets.push(...bases);
    const next = async () => {
      if (generation !== this._generation || view !== this._view) return;
      if (this._loading || this._switching || document.hidden) {
        this._warmTimer = setTimeout(next, 1000);
        return;
      }
      const target = targets.shift();
      if (!target) return;
      if (!view.isHouseViewPrepared(target))
        await view.prepareHouseView(target);
      this._warmTimer = setTimeout(next, 100);
    };
    this._warmTimer = setTimeout(next, 800);
  }
  /**
   * Move the loading bar to `value` (0 to 1); `null` hides it. Within one load
   * it only moves forward.
   */
  _setProgress(value, { restart = false } = {}) {
    const bar = this._message.querySelector("progress");
    bar.hidden = value === null;
    if (value === null || (!restart && value <= bar.value)) return;
    bar.value = value;
    const updating = this._updating?.querySelector("progress");
    if (updating) updating.value = value;
    this.dispatchEvent(
      new CustomEvent("three-d-rooms-progress", { detail: { value } }),
    );
  }
  /**
   * The graphics stopped (iOS ends them for an app in the background). They
   * usually come back in a moment: until then this counts as loading.
   */
  _graphicsLost() {
    this._settled("loading");
    clearTimeout(this._lostTimer);
    this._lostTimer = setTimeout(() => {
      if (this._contextLost) this._settled("failed");
    }, 6000);
  }
  /**
   * Pictures decoded by the graphics process are gone with it, and what used
   * them would stay black: read the room again. Not over and over on a device
   * that keeps running out of memory.
   */
  _graphicsRestored() {
    clearTimeout(this._lostTimer);
    if (Date.now() - (this._restoredAt ?? 0) < 30000)
      return this._settled("shown");
    this._restoredAt = Date.now();
    clearSceneAssets(sceneOwner(this._hass));
    this._load();
  }
  /**
   * Something was drawn: tell the page once it is still and the room looks as
   * it will on the next visit (its opening view, nothing open over it), which
   * is worth a new picture. Waits for a dialog to close; at most every 8 s.
   */
  _notePicture() {
    if (!this.hasAttribute("fill-page") || this._pictureTimer) return;
    this._pictureTimer = setTimeout(
      () => {
        this._pictureTimer = null;
        if (!this.isConnected || !this._view) return;
        this._takePicture();
      },
      Math.max(2000, 8000 - (Date.now() - (this._picturedAt ?? 0))),
    );
  }
  _takePicture() {
    if (!this._showsOpeningView()) return this._notePicture();
    this._picturedAt = Date.now();
    this._rememberCamera();
    this._settled("picture");
  }
  /** The iOS app opens a room as it was left, so that it matches its picture. */
  _keepsCamera() {
    return this.hasAttribute("keep-camera");
  }
  _leftCameraKey(model, aspect, plan) {
    return this._deviceCameraKey(model, aspect, plan, true);
  }
  /** How the room was left, while it opens like that and until it is framed anew. */
  _leftCamera(model, aspect, plan) {
    if (!this._openAsLeft || model?.focusRoom || this._floor) return undefined;
    const camera = readDeviceCamera(
      globalThis.localStorage,
      this._leftCameraKey(model, aspect, plan),
    );
    if (camera) this._openedAsLeft = true;
    return camera;
  }
  /** Turned or zoomed: once that stops, take a picture of it. */
  _noteCamera() {
    clearTimeout(this._cameraTimer);
    this._cameraTimer = setTimeout(
      () => {
        if (this.isConnected && this._view) this._takePicture();
      },
      Math.max(600, 2000 - (Date.now() - (this._picturedAt ?? 0))),
    );
  }
  /**
   * Written only together with a picture: leaving before one is taken keeps
   * the previous picture and the camera that belongs to it.
   */
  _rememberCamera() {
    if (!this._keepsCamera()) return;
    this._rememberLayout();
    const saved = writeDeviceCamera(
      globalThis.localStorage,
      this._leftCameraKey(),
      this._cameraMoved ? this._view.captureView?.()?.camera : undefined,
    );
    this._openAsLeft = saved && this._cameraMoved;
  }
  /** Where the icons are in that picture, for `_goLive` on the next visit. */
  _rememberLayout() {
    const markers = this._config?.markers || {},
      positions = {};
    for (const [room, button] of Object.entries(markers._rooms || {}))
      if (button.position) positions[room] = button.position;
    let layout;
    try {
      layout = captureLayout(this._view, {
        width: this._container.clientWidth,
        height: this._container.clientHeight,
        moved: this._cameraMoved,
        controls: (this._model?.controls || []).map(({ id }) => ({
          id,
          offset: markerSettings(markers, id).offset,
        })),
        positions: Object.values(markers._entities || {})
          .map((raw) => customEntitySettings(raw, markers._defaults).position)
          .filter(Boolean),
        rooms: positions,
        covered: this._covered,
      });
    } catch {
      // Without it, the icons simply wait for the room.
    }
    writeLayout(globalThis.localStorage, this._leftCameraKey(), layout);
  }
  /** What places the icons: the 3D scene or, until it is ready, its last layout. */
  get _scene() {
    return this._standIn || this._view;
  }
  /**
   * In the iOS app, with its picture of the room on screen: lay the real icons
   * and buttons over that picture, so that devices work while the room loads.
   */
  _goLive({ floors, views }) {
    const model = this._earlyModel;
    if (!this.hasAttribute("picture-ready") || this._floor || !model) return;
    const layout = readLayout(
      globalThis.localStorage,
      this._leftCameraKey(
        model,
        undefined,
        this._cameraOptions().mode === "floor",
      ),
      this._container.clientWidth,
      this._container.clientHeight,
    );
    if (!layout) return;
    this._standIn = layoutScene(layout);
    this._views = views || [];
    this._floors = floors || [];
    this._model = model;
    this._focus = null;
    this._cameraMoved = layout.moved;
    this._previewStates = new Map();
    this._syncFloorSwitch();
    this._syncCameraButtons();
    this._syncDaylightSwitch();
    this._syncEditButton();
    this._buildAccess();
    this._covered = this._standIn.coveredMarkers();
    this._syncRoomTags();
    this._states();
    this._positionButtons();
    this._watchPresses();
    this._showUpdating();
    this.setAttribute("over-picture", "");
    this._settled("live");
  }
  /**
   * Takes over from the app's own box, which would lie on top of messages and
   * open controls.
   */
  _showUpdating() {
    this._updating?.remove();
    const box = document.createElement("div");
    box.className = "updating";
    box.setAttribute("role", "status");
    box.innerHTML =
      '<span>Updating your room…</span><progress max="1" aria-label="Loading progress"></progress>';
    box.querySelector("progress").value =
      this._message.querySelector("progress").value;
    this._container.append(box);
    this._updating = box;
  }
  /** The room could not be shown: nothing is left to lay icons over. */
  _endStandIn() {
    if (!this._standIn) return;
    this._standIn = null;
    this._afterLoad = null;
    this._model = null;
    for (const part of this.shadowRoot.querySelectorAll(
      ".fixture-access,.fixture-tray",
    ))
      part.remove();
    this._floors = [];
    this._syncFloorSwitch();
    this._syncCameraButtons();
    this._syncDaylightSwitch();
    this._roomTags.replaceChildren();
    delete this._roomTags.dataset.rooms;
    this._syncSummary();
  }
  /** Needs the 3D room: do it as soon as that is there. */
  _whenReady(action) {
    if (!this._standIn) return;
    this._afterLoad = action;
    this._notice("Opens as soon as the room is ready");
  }
  _watchPresses() {
    if (this._pressWatch) return;
    this._pressWatch = true;
    const press = (on) => () => (this._pressing = on);
    this.shadowRoot.addEventListener("pointerdown", press(true), true);
    for (const type of ["pointerup", "pointercancel"])
      this.shadowRoot.addEventListener(type, press(false), true);
  }
  _showsOpeningView() {
    return (
      this.isConnected &&
      !!this._view &&
      !this._view.shadowsLater &&
      !this._loading &&
      !this._switching &&
      !this._contextLost &&
      !this._focus &&
      !this._floor &&
      !this._adjusting &&
      (!this._cameraMoved ||
        (this._keepsCamera() && this._view.options?.mode !== "dollhouse")) &&
      !document.hidden &&
      !this.shadowRoot.querySelector("dialog[open],[aria-expanded=true]")
    );
  }
  /** Tells the page the room is drawn, or that an error is shown instead. */
  _settled(state) {
    if (["shown", "failed", "loading"].includes(state)) {
      this._updating?.remove();
      this._updating = null;
    }
    if (this.hasAttribute("over-picture")) {
      if (state === "failed") this.removeAttribute("over-picture");
      if (state === "shown") {
        // The live room fades in over the picture.
        this.setAttribute("over-picture", "leaving");
        setTimeout(() => {
          // Unless the room loads again already.
          if (this.getAttribute("over-picture") === "leaving")
            this.removeAttribute("over-picture");
        }, 320);
      }
    }
    this.dispatchEvent(
      new CustomEvent("three-d-rooms-settled", { detail: { state } }),
    );
  }
  /** The view of one room, framed at the angle the view chose for it. */
  _roomTarget(base, room) {
    const target = roomFocusView(base, room),
      chosen = this._config?.markers?._rooms?.[room];
    if (target && (chosen?.heading !== undefined || chosen?.tilt !== undefined))
      target.focusFrame = { heading: chosen.heading, tilt: chosen.tilt };
    return target;
  }
  /** Show one room of the loaded house on its own. Session-only. */
  _focusRoom(roomId) {
    if (this._standIn) return this._whenReady(() => this._focusRoom(roomId));
    if (this._loading || !this._view || this._focus) return;
    const base = this._model,
      target = this._roomTarget(base, roomId);
    if (!target) return;
    this._showView(target, target.title, () => {
      if (!this._view.setHouseView(target, { render: false })) return;
      this._focus = { base, room: roomId };
      this._showModel(target);
      this._roomBack.focus();
    });
  }
  /** Back from a focused room to the house or floor it came from. */
  _exitRoom() {
    const focus = this._focus;
    if (!focus || this._loading || !this._view) return;
    this._showView(focus.base, focus.base.title, () => {
      if (!this._view.setHouseView(focus.base, { render: false })) {
        this._load();
        return;
      }
      this._focus = null;
      this._showModel(focus.base);
      this._roomTags
        .querySelector(`[data-room="${CSS.escape(focus.room)}"]`)
        ?.focus();
    });
  }
  /** Go to the previous (-1) or next (1) room of the house or floor. */
  _stepRoom(delta) {
    const focus = this._focus,
      members = focus?.base.members || [];
    if (!focus || this._loading || !this._view || members.length < 2) return;
    const at = members.findIndex((m) => m.model === focus.room),
      next = members[(at + delta + members.length) % members.length].model,
      target = this._roomTarget(focus.base, next);
    if (!target) return;
    this._showView(target, target.title, () => {
      if (!this._view.setHouseView(target, { render: false })) return;
      focus.room = next;
      this._showModel(target);
    });
  }
  _showModel(model) {
    this._openGroup = null;
    this._cameraMoved = false;
    this._model = model;
    this._buildAccess();
    this._signature = null;
    this._states();
    this._syncRoomTags();
    this._syncCameraButtons();
    this._syncFloorSwitch();
  }
  _syncRoomTags() {
    const rooms =
        this._config?.room_focus === false || !this._scene
          ? []
          : focusableRooms(this._model),
      key = JSON.stringify(rooms);
    if (this._roomTags.dataset.rooms !== key) {
      this._roomTags.dataset.rooms = key;
      this._roomTags.replaceChildren(
        ...rooms.map(({ room, title }) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "room-tag";
          button.dataset.room = room;
          button.hidden = true;
          button.title = `Show ${title} on its own`;
          button.setAttribute("aria-label", `Show ${title} on its own`);
          button.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span class="room-tag-name"></span><span class="room-tag-count" hidden></span>';
          button.querySelector(".room-tag-name").textContent = title;
          this._wireRoomTag(button, room);
          return button;
        }),
      );
    }
    this._syncRoomTagStates();
    const focused = !!this._focus;
    this._syncSummary();
    this._roomBack.hidden = !focused;
    this._roomNav.hidden = !focused;
    if (focused) {
      const members = this._focus.base.members,
        at = members.findIndex((m) => m.model === this._focus.room);
      this._roomSteps.forEach((step, i) => {
        const other =
            members[(at + (i ? 1 : -1) + members.length) % members.length],
          title = shortRoomTitle(roomTitleOf(this._focus.base, other.model));
        step.hidden = members.length < 2;
        step.title = `${i ? "Next" : "Previous"} room · ${title}`;
        step.setAttribute("aria-label", step.title);
      });
      const name = this._model.title || "";
      this._roomBack.querySelector(".room-back-name").textContent = name;
      this._roomBack.setAttribute(
        "aria-label",
        `Back to the house view from ${name}`,
      );
    }
    this._positionRoomTags();
  }
  /** A room's light devices (for its button's count). */
  _roomLightsOf(roomId) {
    return roomLights(this._model).find(
      (r) => r.id === roomId && r.lights.length,
    );
  }
  /** Tap opens the room; hovering or focusing outlines it in the house. */
  _wireRoomTag(button, room) {
    button.onclick = () => this._focusRoom(room);
    const outline = (on) => this._view?.highlightRoom?.(on ? room : null);
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") outline(true);
    });
    button.addEventListener("pointerleave", () => outline(false));
    button.addEventListener("focus", () => outline(true));
    button.addEventListener("blur", () => outline(false));
  }
  /** Show how many of each room's lights are on on its button. */
  _syncRoomTagStates() {
    const tags = [...(this._roomTags?.children || [])];
    if (!tags.length) return;
    const rooms = new Map(roomLights(this._model).map((r) => [r.id, r])),
      states = this._lightStates || new Map();
    for (const tag of tags) {
      const room = rooms.get(tag.dataset.room),
        on = room ? roomLightSummary(room, states).on : 0,
        count = tag.querySelector(".room-tag-count");
      tag.dataset.active = String(on > 0);
      if (!count) continue;
      count.hidden = on === 0;
      count.textContent = on;
      count.title = `${on} on`;
    }
  }
  /**
   * Keep each room button in front of its room as the camera moves, at the
   * spot the room chose, and only while the room's own setting says so.
   */
  _positionRoomTags() {
    const tags = [...(this._roomTags?.children || [])];
    if (!tags.length) return;
    const buttons = this._config?.markers?._rooms || {},
      positions = Object.fromEntries(
        Object.entries(buttons)
          .filter(([, b]) => b.position)
          .map(([room, b]) => [room, b.position]),
      ),
      points = new Map(
        (this._scene?.roomFrontPoints?.(positions) || []).map((p) => [
          p.room,
          p,
        ]),
      );
    // Keep buttons on the card and above the bottom toolbar.
    const width = this._container?.clientWidth || 0,
      lowest = Math.max(
        40,
        (this._controls?.offsetTop || this._container?.clientHeight || 0) - 44,
      );
    const items = [];
    for (const tag of tags) {
      const point = points.get(tag.dataset.room);
      const show =
        !!point?.visible &&
        roomButtonShows(
          buttons[tag.dataset.room]?.mode || "auto",
          point.exposure ?? 1,
          tag.dataset.shown === "true",
        );
      tag.dataset.shown = String(show);
      tag.dataset.manual = String(!!point?.manual);
      // A room shown as one chip of icons opens from that chip instead.
      const chip = this._groupChips?.get(tag.dataset.room);
      tag.hidden = !show || (!!chip && !chip.hidden);
      if (!show) continue;
      const size = buttons[tag.dataset.room]?.size ?? 30;
      tag.style.setProperty("--room-tag-size", size + "px");
      const w = tag.offsetWidth || 80,
        half = w / 2 + 8;
      items.push({
        tag,
        w,
        h: size,
        fixed: point.manual,
        // A placed button is centred on its spot; others hang below the edge.
        offset: point.manual ? -size / 2 : 6,
        x:
          width > 2 * half
            ? Math.max(half, Math.min(width - half, point.x))
            : point.x,
        y:
          Math.max(8, Math.min(lowest, point.y)) +
          (point.manual ? -size / 2 : 6),
      });
    }
    const ys = spreadButtons(items);
    // A room button must not sit on a device icon or room chip: tapping one
    // would hit the other. Move it down past them.
    const box = this._container?.getBoundingClientRect?.(),
      obstacles = [
        ...(box
          ? this.shadowRoot.querySelectorAll(".fixture-access button")
          : []),
      ]
        .filter((b) => !b.hidden && b.offsetWidth)
        .map((b) => {
          const r = b.getBoundingClientRect();
          return {
            left: r.left - box.left - 4,
            right: r.right - box.left + 4,
            top: r.top - box.top - 4,
            bottom: r.bottom - box.top + 4,
          };
        });
    // A placed button keeps its spot on wide cards; on phone-sized or touch
    // cards it gives way too, since its spot was chosen at another size.
    const compact =
      width < 600 || !!globalThis.matchMedia?.("(pointer: coarse)").matches;
    items.forEach((item, i) => {
      if (item.fixed && !compact) return;
      const left = item.x - item.w / 2,
        right = item.x + item.w / 2;
      for (let step = 0; step < 6; step++) {
        const y = ys[i],
          hit = obstacles.find(
            (o) =>
              left < o.right &&
              o.left < right &&
              y < o.bottom &&
              o.top < y + item.h,
          );
        if (!hit || hit.bottom + item.h > lowest) break;
        ys[i] = hit.bottom;
      }
      obstacles.push({
        left,
        right,
        top: ys[i],
        bottom: ys[i] + item.h,
      });
    });
    items.forEach((item, i) => {
      item.tag.style.left = item.x + "px";
      item.tag.style.top = Math.min(lowest, ys[i] - item.offset) + "px";
    });
  }
  /** The manager page that edits this card's saved view, or its room. */
  _editorURL() {
    const model = this._config?.model,
      saved = this._sourceConfig?.saved_view;
    if (!model) return null;
    const query = new URLSearchParams({ model });
    if (saved) {
      query.set("tab", "views");
      query.set("saved_view", saved);
    }
    // Only ids the manager's own route accepts are passed on.
    const route = roomRoute(query);
    if (!route.has("model")) return null;
    const path = `/three_d_rooms?${route}`;
    return this._hass?.hassUrl?.(path) ?? path;
  }
  _openEditor() {
    const url = this._editorURL();
    if (url) window.open(url, "_blank", "noopener");
  }
  /** The manager is for administrators and for real Home Assistant, not previews. */
  _syncEditButton() {
    this._editButton.hidden = !(
      this._view &&
      this._hass?.user?.is_admin &&
      !this._preview &&
      !this._config?.addon &&
      this._config?.edit_button !== false &&
      this._editorURL()
    );
  }
  /** Session-only camera controls; the saved card framing never changes. */
  _syncCameraButtons() {
    const shown = !!this._scene && this._config?.camera_controls !== false;
    this._moveCamera.hidden = !shown;
    this._moveCamera.setAttribute("aria-pressed", String(!!this._cameraFree));
    this._moveCamera.title = this._cameraFree
      ? "Camera movement on — drag to orbit, pinch or scroll to zoom. Click to lock."
      : "Camera locked. Click to allow moving the camera.";
    this._resetCamera.hidden =
      !shown || (!this._cameraFree && !this._cameraMoved);
    // A card saved as a floor plan has no other camera to switch to.
    const plan = this._floorPlanButton;
    if (!plan) return;
    plan.hidden =
      !this._scene ||
      this._config?.floor_plan_button === false ||
      this._config?.view === "floor";
    plan.setAttribute("aria-pressed", String(!!this._floorPlan));
    plan.title = this._floorPlan
      ? "Floor plan on — click to go back to the 3D view"
      : "Show the floor plan from above";
  }
  /**
   * The scene camera options: the card's saved framing, or the top-down floor
   * plan (the editor's Floor plan preset) while the toggle is on.
   */
  _cameraOptions() {
    const config = this._config || {};
    if (this._floorPlan && config.view !== "floor")
      return {
        mode: "floor",
        view: "floor",
        tilt: 0,
        heading: this._floorPlanHeading ?? config.heading ?? 0,
        zoom: 1,
        camera: undefined,
      };
    return {
      mode: config.view,
      view: config.view,
      tilt: config.tilt,
      heading: config.heading,
      zoom: config.zoom ?? 1,
      camera: config.camera,
    };
  }
  /**
   * The toggle is saved on the saved view, for everyone (like the time of
   * day on a room). A card showing a room without a saved view remembers it
   * in this browser instead.
   */
  _savesFloorPlanOnView() {
    return !!this._sourceConfig?.saved_view && !this._config?.addon;
  }
  _floorPlanKey() {
    const config = this._sourceConfig || {},
      id = config.saved_view || config.model;
    return id ? `three-d-rooms:floor-plan:${id}` : null;
  }
  /** Read the remembered toggle (and its heading) into this card. */
  _restoreFloorPlan() {
    this._floorPlan = false;
    this._floorPlanHeading = undefined;
    if (this._config?.floor_plan_button === false) return;
    let value;
    if (this._savesFloorPlanOnView()) value = this._config?.floorPlan;
    else
      try {
        const key = this._floorPlanKey();
        value = key && JSON.parse(localStorage.getItem(key));
      } catch {
        // Private mode or blocked storage: the card starts in 3D.
      }
    if (!value || typeof value !== "object") return;
    this._floorPlan = true;
    if (Number.isFinite(value.heading)) this._floorPlanHeading = value.heading;
  }
  async _rememberFloorPlan() {
    const value = this._floorPlan
      ? { heading: (Math.round(this._floorPlanHeading * 100) / 100) % 360 }
      : null;
    if (!this._savesFloorPlanOnView()) {
      try {
        const key = this._floorPlanKey();
        if (!key) return;
        if (value) localStorage.setItem(key, JSON.stringify(value));
        else localStorage.removeItem(key);
      } catch {
        // Private mode or full storage: the choice lasts until the page closes.
      }
      return;
    }
    // Previews in the card editor never change the saved view.
    if (this._preview || !this._hass?.callWS) return;
    const config = this._config,
      previous = config.floorPlan;
    if (value) config.floorPlan = value;
    else delete config.floorPlan;
    try {
      await this._hass.callWS({
        type: "three_d_rooms/request",
        operation: "view-floor-plan",
        data: { id: this._sourceConfig.saved_view, floorPlan: value },
      });
    } catch (error) {
      if (config !== this._config) return;
      if (previous) config.floorPlan = previous;
      else delete config.floorPlan;
      this._restoreFloorPlan();
      this._showFloorPlan();
      this.shadowRoot.querySelector(".fixture-feedback")?.remove();
      const message = document.createElement("div");
      message.className = "fixture-feedback";
      message.setAttribute("role", "alert");
      message.textContent =
        error?.message || "Could not save the floor plan for this view.";
      this._container?.append(message);
      setTimeout(() => message.remove(), 5000);
    }
  }
  /** Compass heading (degrees) of the camera around its target. */
  _viewHeading() {
    const position = this._view?.camera?.position,
      target = this._view?.orbit?.target;
    const x = position && target ? position.x - target.x : 0,
      z = position && target ? position.z - target.z : 0;
    // Straight above, there is no direction to keep: use the saved one.
    if (Math.hypot(x, z) < 1e-6) return this._config?.heading ?? 0;
    return ((Math.atan2(x, z) * 180) / Math.PI + 360) % 360;
  }
  /** Floors, rooms and reloads keep it; it is saved on the view. */
  _setFloorPlan(enabled) {
    if (this._standIn)
      return this._whenReady(() => this._setFloorPlan(enabled));
    if (!this._view?.model || this._config?.view === "floor") return;
    this._floorPlan = !!enabled;
    // Look down from the side the camera faces now, so the plan keeps the
    // 3D view's orientation instead of turning to face north.
    if (this._floorPlan) this._floorPlanHeading = this._viewHeading();
    this._showFloorPlan();
    this._rememberFloorPlan();
  }
  /** Point the loaded scene's camera at the plan or the saved framing. */
  _showFloorPlan() {
    this._openAsLeft = false;
    if (this._view?.model) {
      const { mode, ...camera } = this._cameraOptions();
      Object.assign(this._view.options, camera);
      this._view.setView(mode);
      this._cameraMoved = false;
    }
    this._syncCameraButtons();
  }
  /**
   * Where this device keeps its own framing of what is shown: per card,
   * view (house, floor or room), 3D or plan, and portrait or landscape.
   */
  _deviceCameraKey(model = this._view?.model, aspect, plan, last = false) {
    const config = this._sourceConfig || {},
      box = this._container?.getBoundingClientRect?.();
    return deviceCameraKey({
      card: config.saved_view || config.model,
      view:
        model && `${model.id}${model.focusRoom ? `:${model.focusRoom}` : ""}`,
      plan: plan ?? this._view?.options?.mode === "floor",
      aspect: aspect ?? (box?.width || 1) / Math.max(box?.height || 1, 1),
      last,
    });
  }
  _hasDeviceCamera() {
    return !!readDeviceCamera(globalThis.localStorage, this._deviceCameraKey());
  }
  /**
   * Adjust view: the camera moves freely (drag to turn, pinch or scroll to
   * zoom, two fingers or right-drag to move) while device icons and buttons
   * step aside; Save keeps the framing on this device.
   */
  _startAdjust() {
    if (!this._view?.model || this._adjusting) return;
    this._adjusting = { wasFree: !!this._cameraFree };
    this._setReloadMenu(false);
    this._setLightPanel?.(null);
    this._view.setInteractive(true);
    this.toggleAttribute("adjusting", true);
    const bar = document.createElement("div");
    bar.className = "adjust-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Adjust view");
    const touch = globalThis.matchMedia?.("(pointer: coarse)").matches;
    bar.innerHTML = `<p><strong>Adjust view</strong><span>${
      touch
        ? "Drag to turn · pinch to zoom · two fingers to move"
        : "Drag to turn · scroll to zoom · right-drag to move"
    }</span></p><div class="adjust-actions"><button type="button" data-adjust="cancel">Cancel</button><button type="button" data-adjust="forget">Use the view's framing</button><button type="button" data-adjust="save" class="primary">Save for this device</button></div>`;
    bar.querySelector('[data-adjust="forget"]').hidden =
      !this._hasDeviceCamera();
    for (const button of bar.querySelectorAll("[data-adjust]"))
      button.onclick = () => this._endAdjust(button.dataset.adjust);
    this._container.append(bar);
    this._adjustBar = bar;
    bar.querySelector(".primary").focus({ preventScroll: true });
  }
  /** Leave Adjust view: `save`, `forget` (back to the view's framing) or `cancel`. */
  _endAdjust(action = "cancel") {
    if (!this._adjusting) return;
    const { wasFree } = this._adjusting;
    const key = this._deviceCameraKey();
    let notice;
    if (action === "save") {
      const camera = this._view?.captureView?.()?.camera;
      notice = writeDeviceCamera(globalThis.localStorage, key, camera)
        ? "View saved on this device"
        : "Could not save the view on this device";
    } else if (action === "forget") {
      writeDeviceCamera(globalThis.localStorage, key, undefined);
      notice = "Back to the view's framing";
    }
    this._adjusting = null;
    this._openAsLeft = false;
    this._adjustBar?.remove();
    this._adjustBar = null;
    this.toggleAttribute("adjusting", false);
    this._view?.setInteractive(wasFree);
    // Saved: stay where it is. Otherwise frame the device's (or view's) framing.
    if (action !== "save") this._view?.reset();
    this._cameraMoved = false;
    if (this._keepsCamera()) this._noteCamera();
    this._syncCameraButtons();
    this._positionButtons?.();
    if (notice) this._notice(notice);
  }
  /** A short message at the bottom of the card. */
  _notice(text) {
    if (!this._container) return;
    clearTimeout(this._noticeTimer);
    this._noticeToast?.remove();
    const toast = document.createElement("div");
    toast.className = "notice-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = "<span></span>";
    toast.querySelector("span").textContent = text;
    this._container.append(toast);
    const bar = this._controlsBounds();
    if (bar) toast.style.bottom = `${Math.round(bar.above)}px`;
    this._noticeToast = toast;
    this._noticeTimer = setTimeout(() => toast.remove(), 3000);
  }
  _setCameraMovement(enabled) {
    this._cameraFree = !!enabled;
    this._cameraTouched = true;
    this._view?.setInteractive(this._cameraFree);
    this._syncCameraButtons();
  }
  _resetView() {
    if (this._standIn) return this._whenReady(() => this._resetView());
    if (!this._view) return;
    this._openAsLeft = false;
    this._view.reset();
    this._cameraMoved = false;
    if (this._keepsCamera()) this._noteCamera();
    this._syncCameraButtons();
  }
  _background() {
    return this._config?.background || DEFAULT_BACKGROUND;
  }
  /** Paint the backdrop for the chosen preset and the current time of day. */
  _applyBackdrop(sun) {
    const layer = this.shadowRoot.querySelector(".backdrop");
    if (!layer || !this._config) return;
    const time = tone(
      effectiveElevation(
        this._model?.daylight?.mode,
        sun ?? this._hass?.states?.[this._model?.daylight?.entity || "sun.sun"],
      ),
    );
    paintBackdrop(layer, this._config, time);
  }
  _syncDaylightSwitch() {
    const daylight = this._model?.daylight;
    this._daylightSwitch.hidden = !daylight || !!this._preview;
    if (daylight) this._showDaylightMode(daylight.mode);
  }
  /** Slide the highlight onto the current time-of-day option. */
  _showDaylightMode(mode) {
    const group = this._daylightSwitch,
      shown = DAYLIGHT_MODES[mode] ? mode : "auto";
    group.value = shown;
    if (group.dataset) group.dataset.mode = shown;
    for (const button of group.querySelectorAll?.("button") || []) {
      const chosen = button.dataset.mode === shown;
      button.setAttribute("aria-checked", String(chosen));
      button.tabIndex = chosen ? 0 : -1;
    }
  }
  _chooseDaylight(mode) {
    if (mode !== this._daylightSwitch.value) this._setDaylight(mode);
  }
  /** Daylight is saved with the room; a failed save restores the old mode. */
  async _setDaylight(mode) {
    const daylight = this._model?.daylight;
    if (!daylight || this._preview) return;
    const previous = daylight.mode;
    const apply = (value) => {
      daylight.mode = value;
      this._showDaylightMode(value);
      this._signature = null;
      this._states();
    };
    apply(mode);
    try {
      const result = await this._hass.callWS({
        type: "three_d_rooms/request",
        operation: "daylight",
        data: { model: this._model.id, mode, entity: daylight.entity },
      });
      daylight.mode = result.daylight.mode;
    } catch (error) {
      apply(previous);
      this.shadowRoot.querySelector(".fixture-feedback")?.remove();
      const message = document.createElement("div");
      message.className = "fixture-feedback";
      message.setAttribute("role", "alert");
      message.textContent =
        error.message || "Could not save the time of day for this room.";
      this._container.append(message);
      setTimeout(() => message.remove(), 5000);
    }
  }
  /** Reload only when the room itself changed, not for a daylight-only edit. */
  async _modelsChanged() {
    const generation = this._generation;
    try {
      if (this._sourceConfig?.saved_view) {
        const components = await this._hass.callWS({
          type: "three_d_rooms/request",
          operation: "components",
        });
        if (generation !== this._generation) return;
        const resolved = resolveSavedView(this._sourceConfig, components);
        // Compare markers as the card holds them (validated on load).
        resolved.markers = validateMarkers(resolved.markers);
        // Someone switched the floor plan: follow it without reloading.
        const rest = ({ floorPlan, ...config }) => JSON.stringify(config);
        if (rest(resolved) !== rest(this._config)) {
          this._load();
          return;
        }
        if (
          JSON.stringify(resolved.floorPlan) !==
          JSON.stringify(this._config.floorPlan)
        ) {
          if (resolved.floorPlan) this._config.floorPlan = resolved.floorPlan;
          else delete this._config.floorPlan;
          this._restoreFloorPlan();
          this._showFloorPlan();
        }
      }
      const models = await this._hass.callWS({
        type: "three_d_rooms/request",
        operation: "models",
      });
      // A focused room is derived from the house view it came from.
      const shown = this._focus?.base ?? this._model;
      const next = models.find(
        (m) => m.id === (shown?.id ?? this._config?.model),
      );
      const rest = ({ daylight, ...model }) => JSON.stringify(model);
      // A house card holds all its floors, so any changed floor needs a reload.
      const loaded = this._views?.length ? this._views : [shown];
      const unchanged = loaded.every((view) => {
        const fresh = models.find((m) => m.id === view?.id);
        return fresh && rest(fresh) === rest(view);
      });
      if (
        generation === this._generation &&
        next &&
        shown &&
        unchanged &&
        rest(next) === rest(shown) &&
        !!next.daylight === !!shown.daylight
      ) {
        if (next.daylight)
          shown.daylight = this._model.daylight = next.daylight;
        this._syncDaylightSwitch();
        this._signature = null;
        this._states();
        return;
      }
    } catch {}
    if (generation === this._generation) this._load();
  }
  _buildAccess() {
    this._covered = new Set();
    this.shadowRoot.querySelector(".fixture-access")?.remove();
    this.shadowRoot.querySelector(".fixture-tray")?.remove();
    const access = document.createElement("div");
    access.className = "fixture-access";
    const tray = document.createElement("div");
    tray.className = "fixture-tray";
    for (const control of this._model.controls) {
      if (control.hidden) continue;
      const device = deviceForControl(this._model, control.id);
      if (
        control.lightGroupPrimary === false ||
        (device && device.height !== control.id)
      )
        continue;
      // A device not connected to Home Assistant does nothing on a dashboard;
      // previews (the view editor) still show it so it can be placed.
      if (!this._preview && !this._model.bindings?.[control.id]) continue;
      const button = document.createElement("button");
      const label = device?.label || deviceLabel(control, "light");
      button.dataset.control = control.id;
      const presentation = markerSettings(this._config.markers, control.id);
      button.style.setProperty("--marker-size", presentation.size + "px");
      button.setAttribute(
        "aria-label",
        control.type !== "light"
          ? `Control ${label}`
          : `Toggle ${label}. Hold, or press Shift+Enter, for more info.`,
      );
      button.title =
        control.type !== "light"
          ? `${label}: value controls`
          : `${label}: click to toggle, hold for more info`;
      // Keep the viewer’s AC glyph; HA resolves other device and state icons.
      // Light-DOM SVG is a fallback for standalone previews without HA elements.
      // A view may choose its own icon; HA then draws it in place of the state icon.
      // A view's own icon, else the room's icon, else HA's state icon.
      // Separate icons for the on and off state are applied on every update.
      const customIcon = stateIconName(presentation, control, false);
      const anyCustom =
        customIcon || stateIconName(presentation, control, true);
      const icon = document.createElement(
        control.type === "climate" && !anyCustom ? "span" : "ha-state-icon",
      );
      if (control.type === "climate" && !anyCustom)
        icon.className = "fixture-ac-icon";
      if (customIcon) icon.icon = customIcon;
      icon.setAttribute("aria-hidden", "true");
      // Light-DOM fallback for previews outside HA; HA draws every mdi: name itself.
      icon.innerHTML = markerGlyph(control, customIcon);
      icon.dataset.glyph = customIcon || "";
      const badge = document.createElement("span");
      badge.className = "fixture-state";
      badge.setAttribute("aria-hidden", "true");
      badge.hidden = !presentation.show_label;
      button.append(icon);
      if (presentation.placement === "tray") {
        const name = document.createElement("span");
        name.className = "fixture-name";
        name.textContent = label;
        button.append(name);
      }
      button.append(badge);
      let timer,
        origin,
        held = false;
      const cancel = () => {
        clearTimeout(timer);
        origin = null;
        holdRing(button, false);
      };
      button.ownFeel = true;
      button.onpointerdown = (event) => {
        if (event.button !== 0) return;
        held = false;
        origin = [event.clientX, event.clientY];
        button.setPointerCapture(event.pointerId);
        holdRing(button, true);
        const hold = () => {
          held = true;
          holdRing(button, false);
          feel("medium");
          this._pick(control.id);
        };
        // A page busy loading the room may notice late that the finger left.
        timer = setTimeout(() => {
          if (this._loading) timer = setTimeout(hold, 60);
          else hold();
        }, HOLD_MS);
      };
      button.onpointermove = (event) => {
        if (
          origin &&
          Math.hypot(event.clientX - origin[0], event.clientY - origin[1]) > 8
        ) {
          held = true;
          cancel();
        }
      };
      button.onpointerup = cancel;
      button.onpointercancel = () => {
        held = true;
        cancel();
      };
      button.onlostpointercapture = cancel;
      button.oncontextmenu = (event) => event.preventDefault();
      button.onclick = () => {
        if (!held) {
          feel("light");
          this._toggle(control.id);
        }
        held = false;
      };
      button.setAttribute("aria-keyshortcuts", "Shift+Enter F2");
      button.onkeydown = (event) => {
        if (event.key === "F2" || (event.shiftKey && event.key === "Enter")) {
          event.preventDefault();
          this._pick(control.id);
        }
      };
      if (presentation.visible)
        (presentation.placement === "tray" ? tray : access).append(button);
    }
    this._buildCustomEntities(access);
    this._container.append(access);
    this.shadowRoot.querySelector("ha-card").append(tray);
    this._groupChips = new Map();
    this._openGroup = null;
    this._positionButtons();
    this._buildLightPanel();
  }
  /**
   * The view's extra entities (`markers._entities`): any entity, as an icon
   * at the spot the view chose. Tap toggles what can be toggled (or presses
   * buttons and scenes) and opens Home Assistant's dialog for the rest;
   * holding always opens the dialog.
   */
  _buildCustomEntities(access) {
    const entries = Object.entries(this._config?.markers?._entities || {});
    for (const [id, raw] of entries) {
      const options = customEntitySettings(
        raw,
        this._config?.markers?._defaults,
      );
      if (!options.visible) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.custom = id;
      button.dataset.display = options.display;
      button.hidden = true;
      button.style.setProperty("--marker-size", options.size + "px");
      const icon = document.createElement("ha-state-icon");
      icon.setAttribute("aria-hidden", "true");
      const firstIcon = stateIconName(options, {}, false);
      if (firstIcon) icon.icon = firstIcon;
      icon.innerHTML = `<svg viewBox="0 0 24 24">${
        (firstIcon && markerIconPath(firstIcon)) ||
        '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-2 5h3v6h1.5v2h-5v-2H11v-4h-1Z"/>'
      }</svg>`;
      const badge = document.createElement("span");
      badge.className = "fixture-state";
      badge.setAttribute("aria-hidden", "true");
      if (options.display === "icon") {
        badge.hidden = !options.show_state;
        button.append(icon, badge);
      } else {
        // A chip (icon, name and value) or the value alone, as a pill.
        const text = document.createElement("span"),
          label = document.createElement("span");
        text.className = "custom-text";
        label.className = "custom-name";
        label.setAttribute("aria-hidden", "true");
        label.hidden = !options.show_name;
        text.append(label, badge);
        if (options.display === "chip") button.append(icon);
        button.append(text);
      }
      let timer,
        origin,
        held = false;
      const cancel = () => {
        clearTimeout(timer);
        origin = null;
        holdRing(button, false);
      };
      button.ownFeel = true;
      button.onpointerdown = (event) => {
        if (event.button !== 0) return;
        held = false;
        origin = [event.clientX, event.clientY];
        button.setPointerCapture(event.pointerId);
        holdRing(button, true);
        const hold = () => {
          held = true;
          holdRing(button, false);
          feel("medium");
          this._moreInfo(options.entity);
        };
        // A page busy loading the room may notice late that the finger left.
        timer = setTimeout(() => {
          if (this._loading) timer = setTimeout(hold, 60);
          else hold();
        }, HOLD_MS);
      };
      button.onpointermove = (event) => {
        if (
          origin &&
          Math.hypot(event.clientX - origin[0], event.clientY - origin[1]) > 8
        ) {
          held = true;
          cancel();
        }
      };
      button.onpointerup = cancel;
      button.onpointercancel = () => {
        held = true;
        cancel();
      };
      button.onlostpointercapture = cancel;
      button.oncontextmenu = (event) => event.preventDefault();
      button.onclick = () => {
        if (!held) {
          feel("light");
          this._tapCustom(id);
        }
        held = false;
      };
      button.setAttribute("aria-keyshortcuts", "Shift+Enter F2");
      button.onkeydown = (event) => {
        if (event.key === "F2" || (event.shiftKey && event.key === "Enter")) {
          event.preventDefault();
          this._moreInfo(options.entity);
        }
      };
      access.append(button);
    }
  }
  _moreInfo(entityId) {
    if (this._preview || !entityId) return;
    if (this._layout?.fullscreen) {
      document
        .exitFullscreen()
        .then(() => this._moreInfo(entityId))
        .catch(() => {});
      return;
    }
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }
  async _tapCustom(id) {
    const options = this._config?.markers?._entities?.[id];
    if (!options || this._preview) return;
    const tap = customEntityTap(options.entity),
      entity = this._hass?.states?.[options.entity];
    if (!tap || !entity) {
      this._moreInfo(options.entity);
      return;
    }
    if (entity.state === "unavailable") return;
    this._pendingCustom ||= new Set();
    if (this._pendingCustom.has(id)) return;
    this._pendingCustom.add(id);
    const button = this.shadowRoot.querySelector(`[data-custom="${id}"]`);
    button?.setAttribute("aria-busy", "true");
    this.shadowRoot.querySelector(".fixture-feedback")?.remove();
    try {
      await this._hass.callService(tap.domain, tap.service, {
        entity_id: options.entity,
      });
    } catch {
      const message = document.createElement("div");
      message.className = "fixture-feedback";
      message.setAttribute("role", "alert");
      message.textContent = "Could not change it. Try again.";
      this._container.append(message);
      feel("failure");
    } finally {
      this._pendingCustom.delete(id);
      button?.removeAttribute("aria-busy");
    }
  }
  /** Keep the extra entities on their spots as the camera moves. */
  _positionCustomEntities(width, height) {
    const entities = this._config?.markers?._entities || {},
      shownRooms = this._model?.houseView ? this._scene?.roomBoxes : null;
    for (const button of this.shadowRoot.querySelectorAll("[data-custom]")) {
      const raw = entities[button.dataset.custom];
      if (!raw) continue;
      const options = customEntitySettings(
          raw,
          this._config?.markers?._defaults,
        ),
        point = this._scene?.screenPoint?.(options.position);
      button.hidden =
        !point?.visible || !customEntityShown(options, shownRooms);
      if (button.hidden) continue;
      if (options.display !== "icon") {
        // Pills are wider than tall: centred on their spot, kept inside.
        const w = button.offsetWidth || options.size,
          h = button.offsetHeight || options.size;
        button.style.left =
          Math.max(0, Math.min(width - w, point.x - w / 2)) + "px";
        button.style.top =
          Math.max(0, Math.min(height - h, point.y - h / 2)) + "px";
        continue;
      }
      const layout = markerLayout(
        point,
        { size: options.size, show_label: options.show_state },
        width,
        height,
      );
      button.style.left = layout.left + "px";
      button.style.top = layout.top + "px";
    }
  }
  /** State, icon and words of the extra entities. */
  _customEntityStates() {
    const entities = this._config?.markers?._entities || {},
      format = this._hass?.formatEntityState?.bind(this._hass);
    for (const button of this.shadowRoot.querySelectorAll("[data-custom]")) {
      const raw = entities[button.dataset.custom];
      if (!raw) continue;
      const options = customEntitySettings(
        raw,
        this._config?.markers?._defaults,
      );
      const entity = this._preview
          ? undefined
          : this._hass?.states?.[options.entity],
        look = this._preview
          ? {
              active: false,
              unavailable: false,
              badge: "",
              description: options.entity,
            }
          : customEntityState(entity, format, options),
        name =
          options.name || entity?.attributes?.friendly_name || options.entity,
        tap = customEntityTap(options.entity);
      button.dataset.active = String(look.active);
      button.dataset.unavailable = String(look.unavailable);
      button.title = `${name}: ${look.description}${tap ? " · hold for more info" : ""}`;
      button.setAttribute(
        "aria-label",
        `${name}, ${look.description}${tap ? ". Tap to switch, hold for more info." : ". Opens more info."}`,
      );
      const icon = button.querySelector("ha-state-icon");
      if (icon)
        icon.dataset.defaultIcon = customEntityDefaultIcon(
          options.entity,
          entity,
        );
      if (icon && entity) {
        icon.hass = this._hass;
        icon.stateObj = entity;
        // Its own icon for the current look, else Home Assistant's.
        const named = stateIconName(options, {}, look.active);
        if (icon.icon !== named) icon.icon = named;
      }
      button.querySelector(".fixture-state").textContent =
        options.display === "icon" ? look.badge : look.value || look.badge;
      const label = button.querySelector(".custom-name");
      if (label) label.textContent = name;
      if (look.color) button.style.setProperty("--custom-color", look.color);
      else button.style.removeProperty("--custom-color");
      button.dataset.colored = String(!!look.color);
    }
  }
  /** Room shades: covers the loaded scene animates as roller shades. */
  _isShade(control) {
    if (this._view?.fixtures && !this._standIn)
      return !!this._view.fixtures
        .get(control.id)
        ?.coverNodes?.some((node) => node?.userData?.rollerShade);
    // Before the 3D model is in: the shades seen on the last visit, or, the
    // first time, covers Home Assistant itself calls shades or blinds.
    const known = this._knownShades();
    if (known) return known.includes(control.id);
    const entity =
      this._hass?.states?.[this._panelModel?.bindings?.[control.id]];
    return SHADE_CLASSES.has(entity?.attributes?.device_class);
  }
  _shadeKey(model = this._panelModel) {
    return model?.id && `three-d-rooms:shades:${model.id}`;
  }
  _knownShades() {
    try {
      const value = JSON.parse(localStorage.getItem(this._shadeKey()));
      return Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }
  _rememberShades(ids) {
    try {
      const key = this._shadeKey();
      if (key) localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      // Private mode or full storage: shades simply show once the room loads.
    }
  }
  /** The model the panels act on: the loaded one, or the one still downloading. */
  get _panelModel() {
    return this._model || this._earlyModel;
  }
  /**
   * The room list is known before the 3D download finishes: show the Lights
   * and Shades buttons right away so they work while the room loads.
   */
  _showEarlyPanels({ model, configured, floors, views }) {
    if (this._preview || !model?.controls) return;
    if (this._view && !this.hasAttribute("picture-ready")) return;
    this._earlyModel = selectHouseView(
      views || [],
      configured || model,
      this._floor,
    );
    this._goLive({ floors, views });
    if (this._standIn || this._view) return;
    this._earlyStates();
    this._buildLightPanel();
  }
  /** Live light and shade states for the panels while the room downloads. */
  _earlyStates() {
    if (this._standIn) return this._states();
    const model = this._earlyModel;
    if (!model || !this._hass) return;
    const states = new Map();
    for (const control of model.controls) {
      const entity = this._hass.states?.[model.bindings?.[control.id]];
      if (control.type === "cover") states.set(control.id, coverState(entity));
      else if (control.type === "light")
        states.set(control.id, {
          on: entity?.state === "on",
          unavailable:
            !entity || ["unavailable", "unknown"].includes(entity.state),
        });
    }
    this._lightStates = states;
    this._syncLightPanel(states);
  }
  /** Wording for the open panel's kind. */
  _panelWords(kind = this._panelKind || "light") {
    return kind === "shade"
      ? {
          title: "Shades",
          noun: "shades",
          one: "shade",
          on: "open",
          turnOn: "Open",
          turnOff: "Close",
        }
      : {
          title: "Lights",
          noun: "lights",
          one: "light",
          on: "on",
          turnOn: "Turn on",
          turnOff: "Turn off",
        };
  }
  /** Rebuild the Lights/Shades panel for the shown room, house or floor. */
  _buildLightPanel() {
    this._panelRooms = {
      light:
        this._config?.light_panel === false ? [] : roomLights(this._panelModel),
      shade:
        this._config?.shade_panel === false
          ? []
          : roomDevices(this._panelModel, "shade", (c) => this._isShade(c)),
    };
    // Remember which covers are shades, for the panels of the next visit.
    if (
      this._view?.fixtures &&
      !this._standIn &&
      this._model &&
      !this._model.focusRoom
    )
      this._rememberShades(
        this._panelRooms.shade.flatMap((room) => room.lights.map((l) => l.id)),
      );
    // Rooms and devices not connected to Home Assistant have nothing to
    // switch: leave them out (previews keep them).
    if (!this._preview)
      for (const kind of Object.keys(this._panelRooms))
        this._panelRooms[kind] = this._panelRooms[kind]
          .map((room) => ({
            ...room,
            lights: room.lights.filter((light) => light.entityId),
          }))
          .filter((room) => room.lights.length);
    for (const [kind, button] of Object.entries(this._panelButtons))
      button.hidden = !this._panelRooms[kind].length;
    if (this._panelKind && !this._panelRooms[this._panelKind].length)
      this._panelKind = null;
    const kind = this._panelKind;
    this._rooms = this._panelRooms[kind || "light"];
    for (const [k, button] of Object.entries(this._panelButtons))
      button.setAttribute("aria-expanded", String(k === kind));
    this._lightPanel?.remove();
    this._lightPanel = null;
    if (!kind) return;
    const words = this._panelWords(kind);
    for (const room of this._rooms)
      if (this._rooms.length === 1) this._expandedRooms.add(kind + room.id);
    const panel = document.createElement("div");
    panel.className = "light-panel";
    panel.dataset.kind = kind;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", `Room ${words.noun}`);
    panel.innerHTML =
      '<h2><span></span><span class="light-room-count"></span><button type="button" role="switch" data-room-switch=""></button><button type="button" class="panel-close">×</button></h2><div class="light-rooms"></div>';
    panel.querySelector("h2 span").textContent = words.title;
    panel
      .querySelector('h2 [role="switch"]')
      .setAttribute("aria-label", `All ${words.noun}`);
    panel
      .querySelector(".panel-close")
      .setAttribute("aria-label", `Close ${words.noun}`);
    panel.querySelector('h2 [role="switch"]').onclick = async () => {
      if (await this._confirmAllLights()) this._toggleRoomLights("");
    };
    panel.querySelector(".panel-close").onclick = () =>
      this._setLightPanel(null);
    panel.onkeydown = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      this._setLightPanel(null);
      this._panelButtons[kind].focus();
    };
    const list = panel.querySelector(".light-rooms");
    for (const room of this._rooms) {
      const section = document.createElement("section");
      section.className = "light-room";
      section.dataset.room = room.id;
      const head = document.createElement("div");
      head.className = "light-room-head";
      const expand = document.createElement("button");
      expand.type = "button";
      expand.innerHTML =
        '<svg class="light-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg><span class="light-room-title"></span><span class="light-room-count"></span>';
      expand.querySelector(".light-room-title").textContent = room.title;
      const key = kind + room.id,
        expanded = this._expandedRooms.has(key);
      expand.setAttribute("aria-expanded", String(expanded));
      const all = document.createElement("button");
      all.type = "button";
      all.setAttribute("role", "switch");
      all.dataset.roomSwitch = room.id;
      all.setAttribute("aria-label", `All ${room.title} ${words.noun}`);
      all.onclick = () => this._toggleRoomLights(room.id);
      head.append(expand, all);
      const devices = document.createElement("ul");
      devices.className = "light-list";
      devices.hidden = !expanded;
      expand.onclick = () => {
        const open = devices.hidden;
        devices.hidden = !open;
        expand.setAttribute("aria-expanded", String(open));
        if (open) this._expandedRooms.add(key);
        else this._expandedRooms.delete(key);
      };
      for (const device of room.lights) {
        const row = document.createElement("li");
        row.className = "light-row";
        row.dataset.light = device.id;
        const name = document.createElement("button");
        name.type = "button";
        name.title = `${device.label}: details`;
        const icon = document.createElement("ha-state-icon");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = this._panelIcons[kind];
        const label = document.createElement("span");
        label.className = "light-name";
        label.textContent = device.label;
        name.append(icon, label);
        name.onclick = () => this._pick(device.id);
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-label", device.label);
        toggle.onclick = () =>
          kind === "shade"
            ? this._toggleShade(device.id)
            : this._toggle(device.id);
        row.append(name, toggle);
        // Shades say how far open they are; dimmable lights get a slider.
        if (kind === "shade") {
          const position = document.createElement("span");
          position.className = "light-position";
          label.after(position);
        } else if (device.entityId?.startsWith("light.")) {
          const dim = document.createElement("input");
          dim.type = "range";
          dim.className = "light-dim";
          dim.min = "1";
          dim.max = "100";
          dim.setAttribute("aria-label", `${device.label} brightness`);
          dim.onchange = () => this._setBrightness(device, Number(dim.value));
          row.append(dim);
        }
        // Point at the device's marker in the room while hovering its row.
        const highlight = (on) => {
          for (const marker of this.shadowRoot.querySelectorAll(
            "[data-control]",
          ))
            if (marker.dataset.control === device.id)
              marker.dataset.highlight = String(on);
          // A grouped icon is pointed out through its room chip.
          const room = this._groupOf?.get(device.id);
          if (room && this._groupChips.get(room))
            this._groupChips.get(room).dataset.highlight = String(on);
        };
        row.onpointerenter = () => highlight(true);
        row.onpointerleave = () => highlight(false);
        row.addEventListener("focusin", () => highlight(true));
        row.addEventListener("focusout", () => highlight(false));
        devices.append(row);
      }
      section.append(head, devices);
      list.append(section);
    }
    this._lightPanel = panel;
    this._container.append(panel);
    this._syncLightPanel();
  }
  /** The All switch affects every room shown, so it asks first. */
  _confirmAllLights() {
    const everything = allLights(this._rooms || []),
      states = this._lightStates || new Map(),
      { on, available } = roomLightSummary(everything, states),
      turnOn = on === 0,
      words = this._panelWords(),
      plural = (n) => (n === 1 ? words.one : words.noun);
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.className = "confirm-all-lights";
    dialog.innerHTML =
      '<form method="dialog"><h2></h2><p></p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button value="cancel" autofocus>Cancel</button><button value="ok" class="confirm"></button></div></form>';
    dialog.querySelector("h2").textContent =
      `${turnOn ? words.turnOn : words.turnOff} all ${words.noun}?`;
    dialog.querySelector("p").textContent = turnOn
      ? `This will ${words.turnOn.toLowerCase()} ${available} ${plural(available)} in ${this._rooms.length === 1 ? this._rooms[0].title : "every room shown"}. Hidden devices are not changed.`
      : `This will ${words.turnOff.toLowerCase()} the ${on} ${plural(on)} that ${on === 1 ? "is" : "are"} ${words.on}. Hidden devices are not changed.`;
    dialog.querySelector(".confirm").textContent = turnOn
      ? `${words.turnOn} all`
      : `${words.turnOff} all`;
    this.shadowRoot.append(dialog);
    return new Promise((resolve) => {
      dialog.addEventListener("close", () => {
        resolve(dialog.returnValue === "ok");
        dialog.remove();
      });
      dialog.showModal();
    });
  }
  /** Open one kind of panel, or close it with null. */
  _setLightPanel(kind) {
    this._panelKind = kind === true ? "light" : kind || null;
    this._buildLightPanel();
  }
  /** Reflect live (or preview) states in the panel's switches. */
  _syncLightPanel(states = this._lightStates) {
    const panel = this._lightPanel;
    if (!panel || !states) return;
    const words = this._panelWords(),
      isOn = PANEL_KINDS[this._panelKind || "light"].isOn,
      everything = allLights(this._rooms),
      total = roomLightSummary(everything, states),
      master = panel.querySelector('h2 [role="switch"]');
    panel.querySelector("h2 .light-room-count").textContent = total.available
      ? `${total.on} ${words.on}`
      : "";
    master.setAttribute("aria-checked", String(total.on > 0));
    master.disabled =
      !total.available || (!this._preview && !everything.entities.length);
    master.title = `${total.on ? words.turnOff : words.turnOn} all ${words.noun}`;
    for (const room of this._rooms) {
      const section = [...panel.querySelectorAll("[data-room]")].find(
        (s) => s.dataset.room === room.id,
      );
      if (!section) continue;
      const summary = roomLightSummary(room, states);
      section.querySelector(".light-room-count").textContent = summary.available
        ? `${summary.on} of ${summary.available} ${words.on}`
        : room.entities.length || this._preview
          ? "Unavailable"
          : "Not connected";
      const all = section.querySelector("[data-room-switch]");
      all.setAttribute("aria-checked", String(summary.on > 0));
      all.disabled =
        !summary.available || (!this._preview && !room.entities.length);
      all.title = `${summary.on ? words.turnOff : words.turnOn} all ${room.title} ${words.noun}`;
      for (const row of section.querySelectorAll("[data-light]")) {
        const device = room.lights.find((l) => l.id === row.dataset.light),
          state = states.get(device.id) || {},
          entity = this._hass?.states?.[device.entityId],
          unavailable = !!state.unavailable || !device.entityId,
          on = !unavailable && isOn(state);
        row.dataset.on = String(on);
        row.dataset.unavailable = String(unavailable);
        const toggle = row.querySelector('[role="switch"]');
        toggle.setAttribute("aria-checked", String(on));
        toggle.disabled = unavailable && !this._preview;
        const dim = row.querySelector(".light-dim");
        if (dim) {
          const modes = entity?.attributes?.supported_color_modes || [];
          dim.hidden =
            !on ||
            (!!entity && modes.length > 0 && modes.every((m) => m === "onoff"));
          if (
            document.activeElement !== dim &&
            this.shadowRoot.activeElement !== dim
          )
            dim.value = String(
              Math.max(1, Math.round(((state.brightness ?? 255) / 255) * 100)),
            );
        }
        const position = row.querySelector(".light-position");
        if (position) {
          const value = state.position ?? state.motionPosition;
          position.textContent =
            unavailable || typeof value !== "number"
              ? ""
              : value <= 0
                ? "Closed"
                : value >= 100
                  ? "Open"
                  : `${Math.round(value)}% open`;
        }
        const icon = row.querySelector("ha-state-icon");
        if (icon && entity) {
          icon.hass = this._hass;
          icon.stateObj = entity;
        }
      }
    }
  }
  /** Open a closed shade, close an open one. */
  async _toggleShade(id) {
    const states = this._lightStates || new Map(),
      open = PANEL_KINDS.shade.isOn(states.get(id) || {});
    const model = this._panelModel;
    if (this._preview) {
      this._previewStates.set(id, { position: open ? 0 : 100 });
      this._states();
      return;
    }
    const entityId = model.bindings[id];
    const entity = this._hass.states?.[entityId];
    if (
      !entityId?.startsWith("cover.") ||
      !entity ||
      ["unavailable", "unknown"].includes(entity.state)
    )
      return;
    const before = snapshotEntities([entityId], this._hass.states);
    try {
      await this._hass.callService(
        "cover",
        open ? "close_cover" : "open_cover",
        { entity_id: entityId },
      );
      this._offerUndo(
        () =>
          `${deviceLabel(model.controls.find((c) => c.id === id) || {}, "Shade")} ${open ? "closed" : "opened"}`,
        before,
      );
    } catch {
      this._panelFeedback("Could not move the shade. Try again.");
    }
  }
  /** Dim one light from the Lights panel (preview cards only show it). */
  async _setBrightness(device, percent) {
    if (this._preview) {
      const state = this._previewStates.get(device.id) || { on: true };
      this._previewStates.set(device.id, {
        ...state,
        on: true,
        brightness: Math.round((percent / 100) * 255),
      });
      this._states();
      return;
    }
    try {
      await this._hass.callService("light", "turn_on", {
        entity_id: device.entityId,
        brightness_pct: percent,
      });
    } catch {
      this._panelFeedback(`Could not dim ${device.label}. Try again.`);
    }
  }
  /**
   * After a change to several devices, or a shade: a small Undo button in the
   * free part of the bottom bar for a few seconds. It puts every device back
   * as it was just before. One light needs none: tapping it again undoes it.
   */
  _offerUndo(text, before) {
    if (!this._container) return;
    // The switch has already happened: an offer that cannot show must never
    // be reported as a failed switch.
    try {
      this._closeUndo();
      if (!before?.length) return;
      if (typeof text === "function") text = text();
      const offer = document.createElement("div");
      offer.className = "undo-offer";
      offer.setAttribute("role", "status");
      offer.innerHTML =
        '<span class="undo-what"></span><button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Undo</span></button>';
      offer.querySelector(".undo-what").textContent = text;
      const button = offer.querySelector("button");
      button.title = text;
      button.setAttribute("aria-label", `Undo: ${text}`);
      button.onclick = async () => {
        this._closeUndo();
        try {
          await Promise.all(
            restoreCommands(before).map((call) =>
              this._hass.callService(...call),
            ),
          );
        } catch {
          this._panelFeedback("Could not undo. Try again.");
        }
      };
      this._undoOffer = offer;
      this._container.append(offer);
      this._placeUndo(offer);
      this._undoTimer = setTimeout(() => this._closeUndo(), UNDO_MS);
    } catch {
      this._closeUndo();
    }
  }
  /** The first few taps teach the hold: a tap switches, a hold opens the details. */
  _teachHold() {
    try {
      if (takeHoldTip(globalThis.localStorage))
        this._notice("Tip: hold an icon for its details");
    } catch {
      // The switch worked; only its tip could not show.
    }
  }
  _closeUndo() {
    clearTimeout(this._undoTimer);
    this._undoOffer?.remove();
    this._undoOffer = null;
  }
  /**
   * The bottom buttons, which sit higher on phones without a home button and
   * take two rows on narrow screens: where they start, how much of their
   * lowest row is free, and the heights level with and just above them.
   */
  _controlsBounds() {
    const bar = this._controls?.getBoundingClientRect?.(),
      host = this._container?.getBoundingClientRect?.();
    if (!bar || !host) return null;
    const items = [...this._controls.children]
      .map((child) => child.getBoundingClientRect())
      .filter((r) => r.width);
    const bottom = Math.max(bar.bottom, ...items.map((r) => r.bottom)),
      top = Math.min(bar.bottom, ...items.map((r) => r.top)),
      lowest = items.filter((r) => r.bottom > bottom - 22);
    return {
      left: bar.left - host.left,
      free: Math.min(bar.right, ...lowest.map((r) => r.left)) - bar.left - 6,
      level: host.bottom - bottom,
      above: host.bottom - top + 8,
    };
  }
  /** Beside the lowest row of buttons; without its word, or above, when narrow. */
  _placeUndo(offer) {
    const bar = this._controlsBounds();
    if (!bar) return;
    offer.style.left = `${Math.round(bar.left)}px`;
    offer.style.bottom = `${Math.round(bar.level)}px`;
    if (offer.offsetWidth <= bar.free) return;
    offer.dataset.small = "";
    if (offer.offsetWidth <= bar.free) return;
    delete offer.dataset.small;
    offer.style.bottom = `${Math.round(bar.above)}px`;
  }
  _panelFeedback(text) {
    this.shadowRoot.querySelector(".fixture-feedback")?.remove();
    const message = document.createElement("div");
    message.className = "fixture-feedback";
    message.setAttribute("role", "alert");
    message.textContent = text;
    this._container.append(message);
    feel("failure");
    setTimeout(() => message.remove(), 5000);
  }
  /** One switch per room: anything on/open turns all off/closed, else on/open. */
  async _toggleRoomLights(roomId, given) {
    const room =
      given ||
      (roomId === ""
        ? this._rooms?.length && allLights(this._rooms)
        : this._rooms?.find((r) => r.id === roomId));
    if (!room || this._pendingRooms.has(roomId)) return;
    const states = this._lightStates || new Map();
    const words = this._panelWords(room.kind);
    if (this._preview) {
      const on = roomLightSummary(room, states).on === 0;
      for (const device of room.lights) {
        if (room.kind === "shade") {
          this._previewStates.set(device.id, { position: on ? 100 : 0 });
          continue;
        }
        const control = this._model.controls.find((c) => c.id === device.id);
        const state = this._previewStates.get(device.id) || {
          on: true,
          brightness: 255,
          rgb: hexToRgb(control?.color || "#fff0d4"),
        };
        this._previewStates.set(device.id, { ...state, on });
      }
      this._states();
      return;
    }
    const { calls, turnOn } = roomLightCommands(
      room,
      states,
      this._hass.states,
    );
    if (!calls.length) return;
    const before = snapshotEntities(
      calls.flatMap(([, , data]) => data.entity_id),
      this._hass.states,
    );
    this._pendingRooms.add(roomId);
    const all = [
      ...(this._lightPanel?.querySelectorAll("[data-room-switch]") || []),
    ].find((b) => b.dataset.roomSwitch === roomId);
    all?.setAttribute("aria-busy", "true");
    this.shadowRoot.querySelector(".fixture-feedback")?.remove();
    try {
      await Promise.all(calls.map((call) => this._hass.callService(...call)));
      if (before.length === 1 && room.kind !== "shade") {
        this._closeUndo();
        return;
      }
      this._offerUndo(() => {
        const count = before.length,
          what =
            count === 1
              ? room.lights.find(
                  (l) =>
                    this._panelModel?.bindings?.[l.id] === before[0].entityId,
                )?.label || `1 ${words.one}`
              : `${roomId ? `${room.title} ` : ""}${count} ${words.noun}`;
        return `${what} ${turnOn ? (room.kind === "shade" ? "opened" : "turned on") : room.kind === "shade" ? "closed" : "turned off"}`;
      }, before);
    } catch {
      this._panelFeedback(
        roomId
          ? `Could not change the ${room.title} ${words.noun}. Try again.`
          : `Could not change the ${words.noun}. Try again.`,
      );
    } finally {
      this._pendingRooms.delete(roomId);
      all?.removeAttribute("aria-busy");
    }
  }
  /**
   * Icons of devices that lie under another room of the house (a light below
   * the bedroom's floor) do not show. Worked out once the camera has stopped
   * moving, from what the scene actually draws.
   */
  _scheduleCoverCheck() {
    clearTimeout(this._coverTimer);
    if (!this._model?.houseView || this._model.focusRoom) {
      if (this._covered?.size) this._covered = new Set();
      return;
    }
    this._coverTimer = setTimeout(() => this._checkCovered(), 150);
  }
  _checkCovered() {
    if (!this._scene?.coveredMarkers || !this._model) return;
    const entries = [];
    for (const button of this.shadowRoot.querySelectorAll("[data-control]")) {
      const id = button.dataset.control,
        settings = markerSettings(this._config?.markers, id);
      if (settings.placement === "tray" || !settings.visible) continue;
      const room = this._model.controls.find((c) => c.id === id)?.sourceModel;
      if (room) entries.push({ id, room, offset: settings.offset });
    }
    let covered;
    try {
      covered = this._scene.coveredMarkers(entries);
    } catch {
      // Without the check, icons simply show as they did before.
      covered = new Set();
    }
    const key = (set) => [...set].sort().join("|");
    if (key(covered) === key(this._covered || new Set())) return;
    this._covered = covered;
    this._positionButtons(true);
  }
  _positionButtons(afterCoverCheck = false) {
    const width = this._container.clientWidth,
      height = this._container.clientHeight,
      items = [];
    for (const button of this.shadowRoot.querySelectorAll("[data-control]")) {
      const settings = markerSettings(
        this._config?.markers,
        button.dataset.control,
      );
      if (settings.placement === "tray") {
        button.hidden = !settings.visible;
        continue;
      }
      const point = this._scene?.fixtureScreenPosition(
        button.dataset.control,
        settings.offset,
      );
      button.hidden =
        !settings.visible ||
        !point?.visible ||
        !!this._covered?.has(button.dataset.control);
      if (!point) continue;
      const layout = markerLayout(point, settings, width, height);
      button.style.left = layout.left + "px";
      button.style.top = layout.top + "px";
      if (!button.hidden)
        items.push({
          id: button.dataset.control,
          room: this._model?.controls.find(
            (c) => c.id === button.dataset.control,
          )?.sourceModel,
          x: layout.left + settings.size / 2,
          y: layout.top + settings.size / 2,
          size: settings.size,
          button,
        });
    }
    this._groupIcons(items, width, height);
    this._positionCustomEntities(width, height);
    this._spreadIcons();
    if (this._summaryWidth !== width) {
      this._summaryWidth = width;
      this._placeSummary();
    }
    this._positionRoomTags();
    if (!afterCoverCheck) this._scheduleCoverCheck();
  }
  /**
   * Icons that would sit on each other are pushed apart a little; each moved
   * icon keeps a dot on its real spot with a line to it (shared/spread-icons).
   */
  _spreadIcons() {
    const access = this.shadowRoot.querySelector(".fixture-access");
    if (!access) return;
    const buttons = [
      ...access.querySelectorAll("button[data-control], button[data-custom]"),
    ];
    for (const button of buttons) button.style.translate = "";
    const shown =
      this._config?.spread_icons === false
        ? []
        : buttons.filter((b) => !b.hidden && b.style.left);
    const items = shown.map((button) => {
      const size = button.offsetWidth || 32;
      return {
        x: parseFloat(button.style.left) + size / 2,
        y: parseFloat(button.style.top) + size / 2,
        r: size / 2,
      };
    });
    const offsets = spreadIcons(items);
    let leaders = access.querySelector(".icon-leaders");
    const lines = [];
    offsets.forEach(({ dx, dy }, i) => {
      if (Math.hypot(dx, dy) < 2) return;
      shown[i].style.translate = `${dx}px ${dy}px`;
      const { x, y } = items[i];
      lines.push(
        `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}"/><circle cx="${x}" cy="${y}" r="3.5"/>`,
      );
    });
    if (!lines.length) {
      leaders?.remove();
      return;
    }
    if (!leaders) {
      leaders = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      leaders.setAttribute("class", "icon-leaders");
      leaders.setAttribute("aria-hidden", "true");
      access.prepend(leaders);
    }
    leaders.innerHTML = lines.join("");
  }
  /**
   * Centre the at-a-glance bar at the top; where it would cover the Lights,
   * Shades or time-of-day buttons, move it just below them (and let its
   * chips wrap onto a second line).
   */
  _placeSummary() {
    const bar = this._summary;
    if (!bar || bar.hidden || !this._container) return;
    delete bar.dataset.below;
    bar.style.top = "";
    bar.style.marginTop = "";
    const box = bar.getBoundingClientRect(),
      host = this._container.getBoundingClientRect();
    let below = 0;
    for (const other of [
      this._panelToggles,
      this.shadowRoot.querySelector(".daylight-switch"),
    ]) {
      if (!other || other.hidden || !other.offsetParent) continue;
      for (const item of other.matches(".panel-toggles")
        ? other.children
        : [other]) {
        if (item.hidden) continue;
        const r = item.getBoundingClientRect();
        if (
          r.left < box.right &&
          r.right > box.left &&
          r.top < box.bottom &&
          r.bottom > box.top
        )
          below = Math.max(below, r.bottom - host.top);
      }
    }
    if (!below) return;
    bar.dataset.below = "";
    // `below` already includes the notch space the buttons keep clear of.
    bar.style.marginTop = "0px";
    bar.style.top = `${Math.round(below + 8)}px`;
  }
  /**
   * The at-a-glance bar: lights on, doors and windows open, locks, and a
   * robot or AC that is busy, for the shown house or floor. A tap opens the
   * Lights panel or that device. Hidden in a single room, on previews and
   * with `summary: false`.
   */
  _syncSummary() {
    const bar = this._summary;
    if (!bar) return;
    const chips =
      this._config?.summary === false ||
      this._preview ||
      this._focus ||
      !this._model ||
      !this._hass
        ? []
        : houseSummary(this._model, this._hass.states, this._summaryExtras());
    bar.hidden = !chips.length;
    const key = JSON.stringify(chips);
    if (bar.dataset.key === key) return this._placeSummary();
    bar.dataset.key = key;
    bar.replaceChildren(
      ...chips.map((chip) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.kind = chip.kind;
        if (chip.tone) button.dataset.tone = chip.tone;
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${summaryIcon(chip)}</svg><span></span>`;
        button.querySelector("span").textContent = chip.text;
        const lights = chip.kind === "light";
        button.title = lights
          ? "Show the lights of each room"
          : chip.ids.length === 1
            ? "Open its details"
            : chip.text;
        button.onclick = () => {
          if (lights) {
            if (!this._panelButtons?.light?.hidden)
              this._setLightPanel("light");
          } else if (chip.ids[0]?.startsWith("entity:"))
            this._moreInfo(chip.ids[0].slice(7));
          else if (chip.ids.length === 1) this._pick(chip.ids[0]);
        };
        return button;
      }),
    );
    this._placeSummary();
  }
  /** The view's extra entities shown in the current house, floor or room. */
  _summaryExtras() {
    const entities = this._config?.markers?._entities || {},
      shownRooms = this._model?.houseView ? this._scene?.roomBoxes : null;
    return Object.values(entities).filter((raw) =>
      customEntityShown(
        customEntitySettings(raw, this._config?.markers?._defaults),
        shownRooms,
      ),
    );
  }
  /**
   * House and floor views: a room whose icons overlap shows one chip; the
   * chip shows that room's icons in their real places until you tap
   * elsewhere or press Escape.
   */
  _groupIcons(items, width, height) {
    this._groupChips ||= new Map();
    // Only rooms set to "Group this room's icons" in their settings group.
    const overlap = 0.9;
    const grouping = new Set(
      this._model?.houseView && !this._model.focusRoom
        ? (this._model.members || [])
            .filter((m) => m.groupIcons)
            .map((m) => m.model)
        : [],
    );
    const enabled = grouping.size > 0;
    items = items.filter((item) => grouping.has(item.room));
    const open = this._openGroup;
    const groups = enabled
      ? groupMarkers(items, { open: new Set(open ? [open] : []), overlap })
      : [];
    // The open room shows its icons where they really are; tapping elsewhere
    // (or Escape) groups it again. Once its icons no longer overlap it stays
    // ungrouped on its own.
    if (open && !(enabled && roomCrowded(items, open, overlap)))
      this._openGroup = null;
    this._groupOf = new Map();
    const shown = new Set();
    for (const group of groups) {
      shown.add(group.room);
      for (const id of group.ids) {
        this._groupOf.set(id, group.room);
        const item = items.find((i) => i.id === id);
        if (item) item.button.hidden = true;
      }
      let chip = this._groupChips.get(group.room);
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.className = "room-group";
        chip.dataset.groupRoom = group.room;
        chip.onclick = () => {
          // One chip per room: where rooms can be opened on their own, the
          // chip opens the room, which shows its icons with room to tap them.
          if (this._roomFocusable(group.room)) {
            this._focusRoom(group.room);
            return;
          }
          this._openGroup = this._openGroup === group.room ? null : group.room;
          this._positionButtons();
          if (this._openGroup)
            [
              ...this.shadowRoot.querySelectorAll(
                ".fixture-access [data-control]",
              ),
            ]
              .find(
                (b) =>
                  !b.hidden &&
                  this._model?.controls.find((c) => c.id === b.dataset.control)
                    ?.sourceModel === group.room,
              )
              ?.focus();
        };
        this.shadowRoot.querySelector(".fixture-access")?.append(chip);
        this._groupChips.set(group.room, chip);
      }
      const members = this._model.controls.filter((c) =>
          group.ids.includes(c.id),
        ),
        active = members.filter(
          (c) =>
            this.shadowRoot.querySelector(
              `.fixture-access [data-control="${CSS.escape(c.id)}"]`,
            )?.dataset.active === "true",
        ).length,
        title = shortRoomTitle(
          this._model.controls.find((c) => c.sourceModel === group.room)
            ?.roomTitle || "Room",
        );
      chip.hidden = false;
      chip.style.left = group.x + "px";
      chip.style.top = group.y + "px";
      chip.dataset.active = String(active > 0);
      chip.innerHTML =
        '<span class="group-name"></span><span class="group-count"></span>';
      chip.querySelector(".group-name").textContent = title;
      chip.querySelector(".group-count").textContent = group.ids.length;
      chip.setAttribute(
        "aria-label",
        `${title}: ${group.ids.length} devices${active ? `, ${active} on` : ""}. ${this._roomFocusable(group.room) ? "Open the room" : "Show them"}`,
      );
      chip.title = `${title} — ${group.ids.length} devices${active ? `, ${active} on` : ""}`;
    }
    for (const [room, chip] of this._groupChips)
      if (!shown.has(room)) chip.hidden = true;
  }
  async _toggle(id) {
    const model = this._panelModel;
    const control = model?.controls.find((c) => c.id === id);
    if (!control || control.hidden) return;
    if (control.type === "button") {
      await this._pressPreset(control);
      return;
    }
    // Only lights switch on a tap. Every other device (climate, locks,
    // covers, desks, robot vacuums, and any type added later) opens its
    // dialog, so a tap can never start or toggle it by accident.
    // (Controls without a type are lights, as everywhere else.)
    if ((control.type ?? "light") !== "light") {
      this._pick(id);
      return;
    }
    if (this._preview) {
      const state = this._previewStates.get(id) || {
        on: true,
        brightness: 255,
        rgb: hexToRgb(control.color || "#fff0d4"),
      };
      this._previewStates.set(id, { ...state, on: !state.on });
      this._states();
      return;
    }
    const entityId = model.bindings[id];
    const entity = this._hass.states?.[entityId];
    if (!entity || ["unavailable", "unknown"].includes(entity.state)) return;
    this._pendingToggles ||= new Set();
    if (this._pendingToggles.has(id)) return;
    this._pendingToggles.add(id);
    const button = [...this.shadowRoot.querySelectorAll("[data-control]")].find(
      (b) => b.dataset.control === id,
    );
    button?.setAttribute("aria-busy", "true");
    this.shadowRoot.querySelector(".fixture-feedback")?.remove();
    try {
      const domain = entityId.split(".")[0];
      await this._hass.callService(
        ["light", "switch", "input_boolean", "fan"].includes(domain)
          ? domain
          : "homeassistant",
        "toggle",
        { entity_id: entityId },
      );
      this._closeUndo();
      this._teachHold();
    } catch {
      const message = document.createElement("div");
      message.className = "fixture-feedback";
      message.setAttribute("role", "alert");
      message.textContent = "Could not change the light. Try again.";
      this._container.append(message);
      feel("failure");
    } finally {
      this._pendingToggles.delete(id);
      button?.removeAttribute("aria-busy");
    }
  }
  async _pressPreset(control) {
    if (this._preview || !this._model.bindings[control.id]) {
      this._pick(control.id);
      return;
    }
    const entity = this._hass.states?.[this._model.bindings[control.id]];
    if (actionState(entity).unavailable) return;
    this._pendingPresets ||= new Set();
    if (this._pendingPresets.has(control.id)) return;
    this._pendingPresets.add(control.id);
    try {
      await this._hass.callWS({
        type: "three_d_rooms/request",
        operation: "command",
        data: { model: this._model.id, controlId: control.id, action: "press" },
      });
    } catch {
      const message = document.createElement("div");
      message.className = "fixture-feedback";
      message.setAttribute("role", "alert");
      message.textContent = "Could not run the preset. Try again.";
      this._container.append(message);
    } finally {
      this._pendingPresets.delete(control.id);
    }
  }
  _pick(id) {
    if (this._layout?.fullscreen) {
      document
        .exitFullscreen()
        .then(() => this._pick(id))
        .catch(() => {});
      return;
    }
    const control = this._panelModel.controls.find((c) => c.id === id);
    if (!control || control.hidden) return;
    const desk = deviceForControl(this._panelModel, id);
    if (desk) {
      this._deskDialog(desk);
      return;
    }
    const entityId = this._panelModel.bindings[id];
    if (!this._preview && entityId && control.type === "vacuum") {
      this._vacuumDialog(control, entityId);
      return;
    }
    if (!this._preview && entityId) {
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    if (control.type === "climate") {
      this._dialog?.remove();
      const dialog = document.createElement("dialog");
      this._dialog = dialog;
      dialog.innerHTML =
        '<form method="dialog"><h2>Air conditioner</h2><p>Connect this AC to its climate entity in 3D Rooms → Devices. The mapped device opens Home Assistant controls for temperature, mode and fan features.</p><button>Close</button></form>';
      this.shadowRoot.append(dialog);
      dialog.showModal();
      return;
    }
    if (control.type === "button") {
      this._dialog?.remove();
      const dialog = document.createElement("dialog");
      this._dialog = dialog;
      dialog.innerHTML =
        '<form method="dialog"><h2></h2><p>Connect this preset to its button, script or scene in 3D Rooms → Devices.</p><button>Close</button></form>';
      dialog.querySelector("h2").textContent = deviceLabel(control);
      this.shadowRoot.append(dialog);
      dialog.showModal();
      return;
    }
    if (control.type === "number") {
      this._numberPreview(control);
      return;
    }
    if (control.type === "lock") {
      this._lockPreview(control);
      return;
    }
    if (control.type === "vacuum") {
      this._vacuumPreview(control);
      return;
    }
    if (control.type === "cover") {
      this._coverPreview(control);
      return;
    }
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.innerHTML = `<form method="dialog"><h2></h2><p></p><div class="preview-controls"><button type="button" role="switch">On</button><label>Brightness<input type="range" min="1" max="255"></label><label>Color<input type="color"></label><label>Temperature<input type="range" min="2000" max="6500" step="100"></label></div><button class="close">Close</button></form>`;
    dialog.querySelector("h2").textContent = deviceLabel(control, "Room light");
    dialog.querySelector("p").textContent = this._preview
      ? "Local preview · no real device commands"
      : "Connect this light to an entity in 3D Rooms → Model settings.";
    dialog.querySelector(".preview-controls").hidden = !this._preview;
    const state = {
      ...(this._previewStates.get(id) || {
        on: true,
        brightness: 255,
        rgb: hexToRgb(control.color || "#fff0d4"),
      }),
    };
    const toggle = dialog.querySelector('[role="switch"]');
    const brightness = dialog.querySelector('[type="range"]');
    const color = dialog.querySelector('[type="color"]');
    const temperature = dialog.querySelectorAll('[type="range"]')[1];
    const update = () => {
      toggle.textContent = state.on ? "On" : "Off";
      toggle.setAttribute("aria-checked", String(state.on));
      toggle.setAttribute("aria-label", "Light power");
      this._previewStates.set(id, { ...state });
      this._states();
    };
    brightness.value = state.brightness;
    color.value =
      "#" +
      state.rgb
        .map((v) => Math.round(v).toString(16).padStart(2, "0"))
        .join("");
    temperature.value = state.colorTempKelvin || 3000;
    toggle.onclick = () => {
      state.on = !state.on;
      update();
    };
    brightness.oninput = () => {
      state.brightness = Number(brightness.value);
      update();
    };
    color.oninput = () => {
      state.rgb = hexToRgb(color.value);
      update();
    };
    temperature.oninput = () => {
      state.colorTempKelvin = Number(temperature.value);
      state.rgb = kelvinToRgb(state.colorTempKelvin);
      color.value =
        "#" + state.rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
      update();
    };
    if (this._preview) update();
    dialog.addEventListener("close", () => dialog.remove());
    this.shadowRoot.append(dialog);
    dialog.showModal();
  }
  _deskDialog(device) {
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.className = "dm";
    dialog.dataset.desk = device.id;
    dialog.innerHTML = DESK_HTML;
    dialog.querySelector("h2").textContent = device.label;
    const macros = dialog.querySelector(".dm-macros");
    for (const [index, id] of device.macros.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dm-round";
      button.dataset.macro = id;
      button.setAttribute("aria-label", "Macro " + (index + 1));
      const disc = document.createElement("span"),
        icon = document.createElement("ha-state-icon"),
        label = document.createElement("span");
      disc.className = "dm-disc";
      icon.setAttribute("aria-hidden", "true");
      disc.append(icon);
      button.append(disc, label);
      macros.append(button);
      button.onclick = () => this._deskCommand(id, "press");
    }
    dialog.querySelector("[data-desk-macros-section]").hidden =
      !device.macros.length;
    for (const button of dialog.querySelectorAll("[data-action]"))
      button.onclick = () =>
        this._deskCommand(device.motion, button.dataset.action);
    // Large vertical height slider: drag or use the arrow keys, then the
    // desk is sent the new height once.
    const slider = dialog.querySelector(".dm-slider");
    let keyTimer;
    const range = () => dialog._deskRange;
    const show = (value) => this._showDeskHeight(value);
    const send = (value) =>
      this._deskCommand(device.height, "set_value", value);
    slider.onpointerdown = (event) => {
      if (slider.getAttribute("aria-disabled") === "true" || !range()) return;
      event.preventDefault();
      slider.setPointerCapture(event.pointerId);
      slider.classList.add("dm-dragging");
      dialog._deskDragging = true;
      const at = (e) =>
        heightAt(e.clientY, slider.getBoundingClientRect(), range());
      dialog._deskValue = at(event);
      show(dialog._deskValue);
      slider.onpointermove = (e) => {
        dialog._deskValue = at(e);
        show(dialog._deskValue);
      };
      slider.onpointerup = slider.onpointercancel = (e) => {
        slider.onpointermove =
          slider.onpointerup =
          slider.onpointercancel =
            null;
        slider.classList.remove("dm-dragging");
        dialog._deskDragging = false;
        if (e.type === "pointerup") send(dialog._deskValue);
        else this._updateDeskDialog();
      };
    };
    slider.onkeydown = (event) => {
      const r = range();
      if (!r || slider.getAttribute("aria-disabled") === "true") return;
      const big = Math.max(r.step, (r.max - r.min) / 10);
      const delta = {
        ArrowUp: r.step,
        ArrowRight: r.step,
        ArrowDown: -r.step,
        ArrowLeft: -r.step,
        PageUp: big,
        PageDown: -big,
      }[event.key];
      const target =
        event.key === "Home"
          ? r.min
          : event.key === "End"
            ? r.max
            : delta === undefined
              ? undefined
              : (dialog._deskValue ?? r.min) + delta;
      if (target === undefined) return;
      event.preventDefault();
      dialog._deskDragging = true;
      dialog._deskValue = snapHeight(target, r);
      show(dialog._deskValue);
      clearTimeout(keyTimer);
      keyTimer = setTimeout(() => {
        dialog._deskDragging = false;
        send(dialog._deskValue);
      }, 500);
    };
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      clearTimeout(keyTimer);
      dialog.remove();
    });
    // Phones: drag the sheet down to dismiss it, like the other dialogs.
    enableSheetDrag(dialog, { top: ".sheet-grab, .dm-head" });
    this.shadowRoot.append(dialog);
    this._updateDeskDialog();
    dialog.showModal();
    focusSheet(dialog);
  }
  _showDeskHeight(value) {
    const dialog = this._dialog,
      r = dialog?._deskRange;
    if (!r) return;
    const known = Number.isFinite(value);
    dialog.querySelector(".dm-fill").style.height =
      heightRatio(value, r) * 100 + "%";
    dialog.querySelector(".dm-big").textContent = known
      ? `${value} ${r.unit}`
      : "—";
    const slider = dialog.querySelector(".dm-slider");
    slider.setAttribute("aria-valuemin", r.min);
    slider.setAttribute("aria-valuemax", r.max);
    if (known) {
      slider.setAttribute("aria-valuenow", value);
      slider.setAttribute("aria-valuetext", `${value} ${r.unit}`);
    } else slider.removeAttribute("aria-valuenow");
  }
  async _deskCommand(id, action, value) {
    const control = this._model.controls.find((c) => c.id === id);
    if (this._preview) {
      if (control.type === "number") this._previewStates.set(id, { value });
      this._states();
      return;
    }
    const buttons =
      this._dialog?.querySelectorAll('button[type="button"]') || [];
    buttons.forEach((b) => (b.disabled = true));
    try {
      await this._hass.callWS({
        type: "three_d_rooms/request",
        operation: "command",
        data: {
          model: this._model.id,
          controlId: id,
          action,
          ...(value === undefined ? {} : { value }),
        },
      });
    } catch (error) {
      const host = this._dialog?.querySelector("[data-desk-error]");
      if (host)
        host.textContent =
          error.message || "Could not change the desk. Try again.";
    } finally {
      this._updateDeskDialog();
    }
  }
  _updateDeskDialog() {
    const dialog = this._dialog;
    if (!dialog?.dataset?.desk) return;
    const device = this._model.devices?.find(
      (d) => d.id === dialog.dataset.desk,
    );
    if (!device) return;
    const height = this._model.controls.find((c) => c.id === device.height),
      entity = this._hass.states?.[this._model.bindings[height.id]],
      reported = this._preview
        ? this._previewStates.get(height.id) || { value: height.defaultValue }
        : numberState(entity, height);
    dialog._deskRange = {
      min: Math.max(height.min, entity?.attributes?.min ?? height.min),
      max: Math.min(height.max, entity?.attributes?.max ?? height.max),
      step: Math.max(height.step, entity?.attributes?.step || height.step),
      unit: height.unit,
    };
    dialog
      .querySelector(".dm-slider")
      .setAttribute("aria-disabled", String(!!reported.unavailable));
    dialog.querySelector("[data-desk-status]").textContent =
      reported.unavailable
        ? "Unavailable"
        : reported.value === undefined
          ? "Height unknown"
          : `Height ${reported.value} ${height.unit}`;
    if (!dialog._deskDragging) {
      dialog._deskValue = reported.value;
      this._showDeskHeight(reported.value);
    }
    const cover = this._hass.states?.[this._model.bindings[device.motion]],
      features = this._preview
        ? { open: true, close: true, stop: true }
        : coverFeatures(cover),
      unavailable = !this._preview && coverState(cover).unavailable;
    for (const button of dialog.querySelectorAll("[data-action]"))
      button.disabled = unavailable || !features[button.dataset.action];
    for (const button of dialog.querySelectorAll("[data-macro]")) {
      const id = button.dataset.macro,
        e = this._hass.states?.[this._model.bindings[id]],
        name = macroName(this._model, device, id);
      button.querySelector("span:last-child").textContent =
        name || "Name macro";
      button.setAttribute(
        "aria-label",
        name || "Macro " + (device.macros.indexOf(id) + 1),
      );
      const icon = button.querySelector("ha-state-icon");
      icon.hass = this._hass;
      icon.stateObj = e || {
        entity_id: "button.preview",
        state: "unknown",
        attributes: { icon: "mdi:gesture-tap-button" },
      };
      button.disabled = !this._preview && actionState(e).unavailable;
    }
  }
  _numberPreview(control) {
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.innerHTML =
      '<form method="dialog"><h2></h2><p></p><label>Height <output></output><input type="range" aria-label="Desk height"></label><button>Close</button></form>';
    dialog.querySelector("h2").textContent = deviceLabel(control);
    dialog.querySelector("p").textContent = this._preview
      ? "Local preview · no real device commands"
      : "Connect this height to a number or input number entity in 3D Rooms → Devices.";
    const input = dialog.querySelector("input");
    Object.assign(input, {
      min: control.min,
      max: control.max,
      step: control.step,
      value:
        this._previewStates?.get(control.id)?.value ?? control.defaultValue,
      disabled: !this._preview,
    });
    const update = () => {
      dialog.querySelector("output").textContent =
        input.value + " " + control.unit;
      if (this._preview) {
        this._previewStates.set(control.id, { value: Number(input.value) });
        this._states();
      }
    };
    input.oninput = update;
    update();
    dialog.addEventListener("close", () => dialog.remove());
    this.shadowRoot.append(dialog);
    dialog.showModal();
  }
  _coverPreview(control) {
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.innerHTML =
      '<form method="dialog"><h2></h2><p></p><label>Opening <output></output><input type="range" min="0" max="100" step="1" aria-label="Shade opening"></label><button>Close</button></form>';
    dialog.querySelector("h2").textContent = deviceLabel(control);
    dialog.querySelector("p").textContent = this._preview
      ? "Local preview · no real device commands"
      : "Connect this shade to a cover entity in 3D Rooms → Model settings.";
    const input = dialog.querySelector("input");
    input.disabled = !this._preview;
    input.value =
      this._previewStates.get(control.id)?.position ??
      control.defaultPosition ??
      0;
    const update = () => {
      dialog.querySelector("output").textContent = input.value + "% open";
      if (this._preview) {
        this._previewStates.set(control.id, { position: Number(input.value) });
        this._states();
      }
    };
    input.oninput = update;
    update();
    dialog.addEventListener("close", () => dialog.remove());
    this.shadowRoot.append(dialog);
    dialog.showModal();
  }
  /**
   * Something going on at the robot (the dock washing or drying the mop):
   * its extra on/off controls that are on mark its icon on the room.
   */
  _vacuumActivity(button, control) {
    const hass = this._hass;
    const entityId = this._model.bindings?.[control.id];
    if (this._preview || !hass || !control.entities?.length) {
      delete button.dataset.activity;
      return;
    }
    // Entity categories: Home Assistant's frontend has them; the full-screen
    // page asks the entity registry once.
    if (!hass.entities && this._entityCategories === undefined) {
      this._entityCategories = null;
      hass
        .callWS?.({ type: "config/entity_registry/list_for_display" })
        .then((registry) => {
          const names = registry?.entity_categories || {};
          this._entityCategories = Object.fromEntries(
            (registry?.entities || [])
              .filter((e) => e.ec !== undefined && names[e.ec])
              .map((e) => [e.ei, names[e.ec]]),
          );
          this._states();
        })
        .catch(() => {});
    }
    const categoryOf = (id) =>
      hass.entities?.[id]?.entity_category ??
      this._entityCategories?.[id] ??
      null;
    const on = vacuumActivity(control.entities, hass.states, categoryOf, [
      entityId,
      control.map,
    ]);
    if (!on.length) {
      delete button.dataset.activity;
      return;
    }
    button.dataset.activity = "true";
    let badge = button.querySelector(".marker-activity");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "marker-activity";
      badge.setAttribute("aria-hidden", "true");
      // What is going on, shown on hover (desktop only, through CSS).
      const tip = document.createElement("span");
      tip.className = "marker-activity-tip";
      tip.setAttribute("aria-hidden", "true");
      button.append(badge, tip);
    }
    // One small icon per running control, the same icon its row shows in
    // the robot's dialog.
    const icons = [...badge.querySelectorAll("ha-state-icon")];
    while (icons.length > on.length) icons.pop().remove();
    while (icons.length < on.length) {
      const icon = document.createElement("ha-state-icon");
      badge.append(icon);
      icons.push(icon);
    }
    on.forEach((id, i) => {
      const entity = hass.states[id];
      icons[i].hass = hass;
      icons[i].dataset.defaultIcon = entityRowIcon(entity);
      icons[i].stateObj = entity;
    });
    const prefix = hass.states[entityId]?.attributes?.friendly_name || "";
    const names = on.map((id) => {
      let name = hass.states[id]?.attributes?.friendly_name || id;
      if (prefix && name.startsWith(`${prefix} `))
        name = name.slice(prefix.length + 1);
      return name;
    });
    const tip = button.querySelector(".marker-activity-tip");
    tip.replaceChildren(
      ...names.map((name) => {
        const line = document.createElement("span");
        line.textContent = name;
        return line;
      }),
    );
    // The hover card says it; the browser's own tooltip would repeat it.
    button.removeAttribute("title");
    button.setAttribute(
      "aria-label",
      `${button.getAttribute("aria-label")}. ${names.join(", ")}`,
    );
  }
  /**
   * A robot vacuum always opens this card's own dialog, on dashboards and
   * the full-screen page alike: Home Assistant's vacuum controls plus the
   * extra entities chosen for it in 3D Rooms (mop mode, dock, maintenance).
   */
  async _vacuumDialog(control, entityId) {
    const { openMoreInfo } = await import("./more-info.mjs");
    this._robotDialog?.close();
    const dialog = openMoreInfo({
      host: this.shadowRoot,
      getHass: () => this._hass,
      entityId,
      extras: (control.entities || []).filter(
        (id) => id !== entityId && id !== control.map,
      ),
      map: control.map || "",
      // Inside Home Assistant its own dialog shows Settings, Related, …; the
      // full-screen page has no such dialog and opens them in a new tab.
      openHaView: this.hasAttribute("fill-page")
        ? null
        : (id, view) =>
            this.dispatchEvent(
              new CustomEvent("hass-more-info", {
                detail: { entityId: id, view },
                bubbles: true,
                composed: true,
              }),
            ),
      onError: (error) => console.error(error),
    });
    this._robotDialog = dialog;
    dialog.dialog.addEventListener("close", () => {
      if (this._robotDialog === dialog) this._robotDialog = null;
    });
  }
  /** Preview (no Home Assistant): play the robot's states in the room. */
  _vacuumPreview(control) {
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.innerHTML =
      '<form method="dialog"><h2></h2><p></p><div class="preview-controls"><button type="button" data-vacuum="cleaning">Start</button><button type="button" data-vacuum="paused">Pause</button><button type="button" data-vacuum="returning">Dock</button></div><button>Close</button></form>';
    dialog.querySelector("h2").textContent = deviceLabel(control);
    dialog.querySelector("p").textContent = this._preview
      ? "Local preview · no real device commands"
      : "Connect this robot to its vacuum entity in 3D Rooms → Devices. The mapped vacuum opens Home Assistant's own vacuum controls, including cleaning by area.";
    for (const button of dialog.querySelectorAll("[data-vacuum]")) {
      button.disabled = !this._preview;
      button.onclick = () => {
        this._previewStates.set(
          control.id,
          vacuumState({
            entity_id: "vacuum.preview",
            state: button.dataset.vacuum,
          }),
        );
        this._states();
      };
    }
    dialog.addEventListener("close", () => dialog.remove());
    this.shadowRoot.append(dialog);
    dialog.showModal();
  }
  _lockPreview(control) {
    this._dialog?.remove();
    const dialog = document.createElement("dialog");
    this._dialog = dialog;
    dialog.innerHTML =
      '<form method="dialog"><h2></h2><p></p><div class="preview-controls"><button type="button" data-lock="unlock">Unlock</button><button type="button" data-lock="lock">Lock</button></div><button>Close</button></form>';
    dialog.querySelector("h2").textContent = deviceLabel(control);
    dialog.querySelector("p").textContent = this._preview
      ? "Local preview · no real device commands"
      : "Connect this lock to its lock entity in 3D Rooms → Devices. The mapped lock opens Home Assistant's own lock controls.";
    for (const button of dialog.querySelectorAll("[data-lock]")) {
      button.disabled = !this._preview;
      button.onclick = () => {
        const locked = button.dataset.lock === "lock";
        this._previewStates.set(control.id, {
          locked,
          label: locked ? "Locked" : "Unlocked",
          unavailable: false,
        });
        this._states();
      };
    }
    dialog.addEventListener("close", () => dialog.remove());
    this.shadowRoot.append(dialog);
    dialog.showModal();
  }
  _states() {
    if (!this._model || !this._scene) return;
    const states = new Map();
    for (const control of this._model.controls) {
      const entity = this._hass.states?.[this._model.bindings[control.id]];
      if (control.type === "climate") {
        states.set(control.id, climateState(entity));
        continue;
      }
      if (control.type === "vacuum") {
        states.set(
          control.id,
          this._preview
            ? this._previewStates?.get(control.id) ||
                vacuumState({
                  entity_id: "vacuum.preview",
                  state: "docked",
                })
            : vacuumState(entity),
        );
        continue;
      }
      if (control.type === "lock") {
        states.set(
          control.id,
          this._preview
            ? this._previewStates?.get(control.id) || {
                locked: true,
                label: "Locked",
                unavailable: false,
              }
            : lockState(entity),
        );
        continue;
      }
      if (control.type === "button") {
        states.set(
          control.id,
          this._preview ? { unavailable: false } : actionState(entity),
        );
        continue;
      }
      if (control.type === "number") {
        states.set(
          control.id,
          this._preview
            ? this._previewStates?.get(control.id) || {
                value: control.defaultValue,
              }
            : numberState(entity, control),
        );
        continue;
      }
      if (control.type === "cover") {
        states.set(
          control.id,
          this._preview
            ? this._previewStates?.get(control.id) || {
                position: control.defaultPosition ?? 0,
              }
            : coverState(entity),
        );
        continue;
      }
      states.set(
        control.id,
        this._preview
          ? this._previewStates?.get(control.id) || {
              on: true,
              brightness: 255,
              rgb: hexToRgb(control.color || "#fff0d4"),
            }
          : {
              on: entity?.state === "on",
              unavailable:
                !entity || ["unavailable", "unknown"].includes(entity.state),
              brightness: entity?.attributes?.brightness ?? 255,
              ...entityAppearance(entity, control.color),
            },
      );
    }
    this._updateDeskDialog();
    this._lightStates = states;
    this._syncLightPanel(states);
    this._syncRoomTagStates();
    this._customEntityStates();
    this._syncSummary();
    for (const button of this.shadowRoot.querySelectorAll("[data-control]")) {
      const id = button.dataset.control;
      const control = this._model.controls.find((c) => c.id === id);
      const entity = this._hass.states?.[this._model.bindings[id]];
      const appearance = markerAppearance(
        control,
        entity,
        states.get(id),
        this._preview,
      );
      button.dataset.active = String(appearance.active);
      button.dataset.moving = String(appearance.moving);
      button.dataset.unavailable = String(appearance.unavailable);
      applyMarkerTone(button, appearance);
      const label =
        deviceForControl(this._model, id)?.label || deviceLabel(control);
      button.title = `${label}: ${appearance.description}`;
      button.setAttribute(
        "aria-label",
        `${control.type !== "light" ? "Control" : "Toggle"} ${label}, ${appearance.description}${control.type !== "light" ? "" : ". Hold, or press Shift+Enter, for more info."}`,
      );
      button.setAttribute("aria-disabled", String(appearance.unavailable));
      if (control.type !== "light") button.removeAttribute("aria-pressed");
      else button.setAttribute("aria-pressed", String(appearance.active));
      const icon = button.querySelector("ha-state-icon");
      if (icon) {
        icon.hass = this._hass;
        icon.stateObj = appearance.stateObj;
        // Own icon for the current state, else Home Assistant's state icon.
        const named = stateIconName(
          markerSettings(this._config.markers, id),
          control,
          appearance.active,
        );
        if (icon.icon !== named) icon.icon = named;
        // Keep the fallback glyph in step: a state left on Default must show
        // the device's glyph even when the other state has its own icon.
        if ((icon.dataset.glyph ?? "") !== (named || "")) {
          icon.innerHTML = markerGlyph(control, named);
          icon.dataset.glyph = named || "";
        }
      }
      button.querySelector(".fixture-state").textContent = appearance.badge;
      if (control.type === "vacuum") this._vacuumActivity(button, control);
    }
    // Only the icons are there yet; the scene gets the states once it is ready.
    if (this._standIn) return;
    const sun = this._preview
      ? undefined
      : this._hass.states?.[this._model.daylight?.entity || "sun.sun"];
    const signature = JSON.stringify([
      [...states],
      this._model.daylight?.mode,
      sun?.state,
      sun?.attributes?.elevation,
    ]);
    if (signature !== this._signature) {
      this._signature = signature;
      this._applyBackdrop(sun);
      this._view.setStates(states);
      this._view.setDaylight?.(this._model.daylight?.mode ?? "night", sun);
    }
    this._syncVacuumRooms(states);
  }
  /**
   * A robot with a current-room sensor drives to the 3D room it reports (the
   * room's Home Assistant area, through the vacuum's own room-to-area
   * mapping, or a matching name). It keeps the last room while the sensor
   * says nothing, and hides while it cleans a room this view does not show.
   */
  _syncVacuumRooms(states) {
    if (this._preview || !this._view?.vacuumVisual) return;
    this._vacuumLive ||= new WeakMap();
    this._vacuumNames ||= new Map();
    for (const control of this._model.controls) {
      if (control.type !== "vacuum" || !control.currentRoom) continue;
      const visual = this._view.vacuumVisual(control.id),
        entityId = this._model.bindings?.[control.id];
      if (!visual || !entityId) continue;
      const name =
        currentRoomName(this._hass.states?.[control.currentRoom]) ??
        this._vacuumNames.get(control.currentRoom) ??
        null;
      if (name) this._vacuumNames.set(control.currentRoom, name);
      const registry = this._vacuumRegistry(entityId, name);
      const where = vacuumRoomFor(this._model, name, registry || {}),
        status = states.get(control.id)?.state,
        out = !["docked", "returning"].includes(status),
        key = JSON.stringify([where, status, !!registry]);
      if (this._vacuumLive.get(visual) === key) continue;
      this._vacuumLive.set(visual, key);
      this._view.setVacuumAway(control.id, out && !!where?.away);
      // Home or on its way there: the robot finds its own way back.
      if (out && where?.room && visual.room !== where.room)
        this._view.setVacuumRooms(control.id, [where.room]);
    }
  }
  /**
   * What Home Assistant knows about a vacuum's rooms: its segments, their
   * areas and all areas. Fetched once and again (at most each minute) when
   * a room name is not found in it. Undefined until loaded.
   */
  _vacuumRegistry(entityId, name) {
    this._vacuumRegistries ||= new Map();
    const cached = this._vacuumRegistries.get(entityId);
    const known =
      cached?.data &&
      (!name ||
        cached.data.segments.some((s) => s?.name === name) ||
        cached.data.areas.some((a) => a?.name === name));
    if (
      !this._hass?.callWS ||
      cached?.pending ||
      (cached && (known || Date.now() - cached.at < 60000))
    )
      return cached?.data;
    const entry = { ...cached, pending: true, at: Date.now() };
    this._vacuumRegistries.set(entityId, entry);
    Promise.all([
      this._hass
        .callWS({ type: "config/entity_registry/get", entity_id: entityId })
        .catch(() => null),
      this._hass.callWS({ type: "config/area_registry/list" }).catch(() => []),
    ]).then(([reg, areas]) => {
      const options = reg?.options?.vacuum || {};
      entry.data = {
        segments: Array.isArray(options.last_seen_segments)
          ? options.last_seen_segments
          : [],
        mapping: options.area_mapping || {},
        areas: Array.isArray(areas) ? areas : [],
      };
      entry.pending = false;
      entry.at = Date.now();
      if (this.isConnected && this._model && this._view) this._states();
    });
    return cached?.data;
  }
}
if (!customElements.get("three-d-rooms-card"))
  customElements.define("three-d-rooms-card", ThreeDRoomsCard);
else if (customElements.get("three-d-rooms-card") !== ThreeDRoomsCard)
  // Another copy registered first, usually an old dashboard resource
  // (/hacsfiles/… or /local/…): dashboards then run that older card.
  console.warn(
    "3D Rooms: an older 3D Rooms card was loaded before this one, so dashboards use it. Remove the 3D Rooms entry from Settings → Dashboards → Resources (Home Assistant Repairs offers to), then reload.",
  );
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "three-d-rooms-card"))
  window.customCards.push({
    type: "three-d-rooms-card",
    name: "3D Rooms",
    description:
      "Your room in perspective, with live lighting and controls on the modeled fixtures.",
    preview: true,
  });
