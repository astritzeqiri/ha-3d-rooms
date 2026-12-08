import { initMarkerEditor } from "./marker-editor.js";
import { initRoomButtonsEditor } from "./room-buttons-editor.js";
import { initEntityMarkersEditor } from "./entity-markers-editor.js";
import { initBackgroundEditor } from "./background-editor.js";
import {
  componentYaml,
  standaloneViewURL,
  validateComponent,
} from "../shared/component.mjs";
import { viewThumbnail, viewThumbnailArt } from "./view-thumbnail.js";
import { roomName } from "../shared/workspace.mjs";

/** Edit the camera in the same scene that will be saved to the dashboard. */
export function initDashboardEditor({
  api,
  model,
  scene,
  toast,
  preview,
  onOpen = () => {},
  onClose = () => {},
  beforeOpen = () => {},
  entityFor,
  resolveIcon,
  entities = () => [],
  standalone = false,
}) {
  const $ = (id) => document.getElementById(id);
  const panel = $("dashboard-panel");
  const markerEditor = initMarkerEditor({
    model,
    scene,
    onChange: update,
    entityFor,
    resolveIcon,
    // One icon's tools at a time: a device closes an extra entity's.
    onSelect: () => extraEntities?.deselect(),
  });
  // The full-screen page shows the saved view, so only a saved view has one.
  const fullscreen = $("fullscreen-open");
  const syncFullscreen = () => {
    fullscreen.hidden = !standalone || !saved;
  };
  fullscreen.onclick = () =>
    window.open(
      standaloneViewURL(draftId, location.origin),
      "_blank",
      "noopener",
    );
  const backgroundEditor = initBackgroundEditor({
    viewport: $("viewport"),
    scene,
    onChange: update,
  });
  const roomButtons = initRoomButtonsEditor({
    viewport: $("viewport"),
    scene,
    model,
    onChange: () => update(),
  });
  const extraEntities = initEntityMarkersEditor({
    viewport: $("viewport"),
    host: $("dashboard-entity-settings"),
    scene,
    model,
    entities,
    resolveIcon,
    onChange: () => update(),
    defaults: () => markerEditor.read()._defaults,
    onSelect: () => markerEditor.deselect(),
  });
  // Device marker settings plus the view's room buttons (`_rooms`) and extra
  // entities (`_entities`).
  const readMarkers = () => {
    // eslint-disable-next-line no-unused-vars
    const { _rooms, _entities, ...markers } = markerEditor.read();
    const rooms = roomButtons.read(),
      extra = extraEntities.read();
    return {
      ...markers,
      ...(rooms ? { _rooms: rooms } : {}),
      ...(extra ? { _entities: extra } : {}),
    };
  };
  let current,
    draftId,
    thumbnail,
    thumbnailArt,
    busy = false,
    applying = false,
    saved = false,
    savedSnapshot,
    baseline,
    // What Reset changes returns to, and whether its confirmation shows.
    resetTarget,
    confirmingReset = false;
  const fields = ["heading", "tilt", "zoom"];
  const read = () =>
    validateComponent(
      {
        schemaVersion: 1,
        id: draftId,
        title: $("dashboard-title").value,
        ...(!$("dashboard-show-title").checked ? { show_title: false } : {}),
        ...($("dashboard-quality").value !== "auto"
          ? { quality: $("dashboard-quality").value }
          : {}),
        height:
          $("dashboard-height-mode").value === "auto"
            ? "auto"
            : Number($("dashboard-height").value),
        ...(thumbnail ? { thumbnail } : {}),
        ...(thumbnailArt ? { thumbnailArt } : {}),
        ...backgroundEditor.read(),

        ...(Object.keys(readMarkers()).length
          ? { markers: readMarkers() }
          : {}),
        layers: [{ model: model().id, ...current }],
      },
      [model().id],
    );
  function update() {
    if (panel.hidden || !current) return;
    // Extra entities follow the view's device defaults.
    extraEntities.paint();
    $("dashboard-error").textContent = "";
    try {
      $("dashboard-yaml").value = componentYaml(read());
    } catch (e) {
      $("dashboard-error").textContent = e.message;
      $("dashboard-yaml").value = "";
    }
    const unchanged = !!(
      saved &&
      $("dashboard-yaml").value &&
      JSON.stringify(read()) === savedSnapshot
    );
    // Nothing left to reset: leave the confirmation.
    if (unchanged) confirmingReset = false;
    const state = confirmingReset
      ? "confirm"
      : unchanged
        ? "saved"
        : saved
          ? "changed"
          : "new";
    $("dashboard-save-state").textContent =
      state === "confirm"
        ? saved
          ? "Reset to the last saved version?"
          : "Reset to how this view started?"
        : unchanged
          ? "Saved view"
          : saved
            ? "Unsaved changes"
            : "Not saved yet";
    // The sticky save bar shows at a glance whether there is work to save.
    const saveState = $("dashboard-save-state");
    if (saveState.dataset) {
      saveState.dataset.state = state;
      saveState.dataset.detail =
        state === "confirm"
          ? saved
            ? "The view goes back to how it was last saved."
            : "The view goes back to how it was when you opened it."
          : "";
    }
    // Preview shows the saved view, so only once there is nothing unsaved.
    $("preview-dashboard").hidden = !preview || state !== "saved";
    $("reset-dashboard").hidden = state !== "changed" && state !== "new";
    $("reset-cancel").hidden = state !== "confirm";
    $("reset-confirm").hidden = state !== "confirm";
    $("save-dashboard-component").hidden = state === "confirm";
    $("use-saved-view").hidden = !unchanged;
    $("save-dashboard-component").classList.toggle("primary", !unchanged);
  }
  function sync(event = {}) {
    if (panel.hidden || applying || !scene()?.model) return;
    // Turning one room to choose its angle must not change the view's camera.
    if (roomButtons.previewing()) return;
    // Resizing changes only the rendered fit, never the authored camera.
    if (event.source === "resize") {
      update();
      return;
    }
    if (!current?.camera || ["orbit", "preset"].includes(event.source)) {
      const captured = scene().captureView();
      if (!captured) return;
      current = captured;
      Object.assign(scene().options, current);
    }
    $("dashboard-view").value = current.view;
    window.dispatchEvent(
      new CustomEvent("rooms-view-camera", { detail: { view: current.view } }),
    );
    for (const key of fields) {
      const input = $("dashboard-" + key);
      // Keep an in-progress decimal intact while the user is typing.
      if (document.activeElement !== input) input.value = current[key];
      const range = $("dashboard-" + key + "-range");
      if (key === "zoom") {
        range.min = Math.min(0.25, current.zoom);
        range.max = Math.max(3, Math.ceil(current.zoom));
      }
      range.value = current[key];
    }
    update();
  }
  function apply() {
    if (panel.hidden || !current || applying) return;
    const inputs = fields.map((key) => $("dashboard-" + key));
    if (inputs.some((input) => !input.validity.valid)) {
      $("dashboard-error").textContent =
        "Enter valid rotation, tilt and zoom values.";
      $("dashboard-yaml").value = "";
      return;
    }
    const mode = $("dashboard-view").value;
    if (mode === "floor" && current.view !== mode) {
      scene().setFloorPlan();
      sync({ source: "preset" });
      return;
    }
    applying = true;
    try {
      current = {
        ...current,
        view: mode,
        camera: current.view === mode ? current.camera : undefined,
        heading: Number($("dashboard-heading").value),
        tilt: Number($("dashboard-tilt").value),
        zoom: Number($("dashboard-zoom").value),
      };
      Object.assign(scene().options, current);
      scene().setView(mode);
    } finally {
      applying = false;
    }
    sync();
  }
  function dirty() {
    if (panel.hidden || !baseline) return false;
    try {
      return JSON.stringify(read()) !== baseline;
    } catch {
      return true;
    }
  }
  function close({ force = false } = {}) {
    if (panel.hidden) return true;
    if (busy) {
      toast("Wait for this view to finish saving.");
      return false;
    }
    if (!force && dirty() && !confirm("Discard unsaved view changes?"))
      return false;
    scene().options.onCameraChange = undefined;
    markerEditor.close();
    backgroundEditor.close();
    fullscreen.hidden = true;
    roomButtons.close();
    extraEntities.close();
    chromeWatch?.disconnect();
    panel.hidden = true;
    document.body.classList.remove("dashboard-editing");
    $("viewport").style.height = "";
    $("dashboard").setAttribute("aria-expanded", "false");
    const url = new URL(location.href);
    url.searchParams.delete("saved_view");
    history.replaceState(null, "", url);
    window.dispatchEvent(new CustomEvent("rooms-route-change"));
    onClose();
    return true;
  }
  $("dashboard").setAttribute("aria-controls", "dashboard-panel");
  $("dashboard").setAttribute("aria-expanded", "false");
  function open(
    component,
    {
      draft = false,
      reframe = false,
      baselineSnapshot,
      savedSnapshot: priorSavedSnapshot,
      force = false,
      // Reset: reload this view's settings without closing the editor, so
      // the room keeps its canvas size and the saved camera applies exactly.
      inPlace = false,
    } = {},
  ) {
    inPlace &&= !panel.hidden;
    if (!inPlace && !panel.hidden && !close({ force })) return false;
    confirmingReset = false;
    if (inPlace) {
      markerEditor.close();
      backgroundEditor.close();
      roomButtons.close();
      extraEntities.close();
    } else beforeOpen();
    if (!scene()?.model) {
      toast("Wait for the room to finish loading.");
      return;
    }
    if (component && component.layers[0].model !== model().id)
      throw new Error("Choose the view’s room first.");
    const fromLibrary = document.body.dataset?.roomTab === "views";
    panel.hidden = false;
    document.body.classList.add("dashboard-editing");
    // A room picked in My home outlines it; that outline is not part of a view.
    scene()?.highlightRoom?.(null);
    // A library opened directly has never laid out its hidden room canvas.
    if ((!component || reframe) && fromLibrary && !inPlace)
      scene().fitFloor?.();
    current =
      component && !reframe
        ? structuredClone(component.layers[0])
        : scene().captureView();
    if (!current) {
      panel.hidden = true;
      document.body.classList.remove("dashboard-editing");
      toast("Wait for the room to finish loading.");
      return;
    }
    draftId = component?.id || crypto.randomUUID();
    thumbnail = component?.thumbnail;
    thumbnailArt = component?.thumbnailArt;
    saved = !!component && !draft;
    syncFullscreen();
    savedSnapshot = saved ? JSON.stringify(component) : undefined;
    $("dashboard-title").value =
      component?.title || `${roomName(model())} overview`;
    $("dashboard-show-title").checked = component
      ? component.show_title !== false
      : false;
    $("dashboard-quality").value = component?.quality || "auto";
    // Auto keeps a pixel height too, for switching back to Fixed.
    $("dashboard-height-mode").value =
      component?.height === "auto" ? "auto" : "fixed";
    $("dashboard-height").value =
      (Number.isInteger(component?.height) ? component.height : undefined) ??
      Math.max(
        180,
        Math.min(
          1600,
          Math.round($("viewport").getBoundingClientRect().height),
        ),
      );
    if (!inPlace) $("dashboard-advanced").open = false;
    scene().options.allowRotate = true;
    applying = true;
    Object.assign(scene().options, current);
    scene().setView(current.view);
    scene().options.onCameraChange = sync;
    $("dashboard").setAttribute("aria-expanded", "true");
    $("dashboard-controls").hidden = false;
    showHeight();
    backgroundEditor.open(component);
    markerEditor.open(component?.markers);
    roomButtons.open(component?.markers);
    extraEntities.open(component?.markers);
    applying = false;
    sync();
    baseline = baselineSnapshot || JSON.stringify(read());
    if (saved) savedSnapshot = priorSavedSnapshot || baseline;
    // Reset returns to the last saved version, or to this starting point.
    resetTarget = {
      component: JSON.parse(saved ? savedSnapshot : baseline),
      draft: !saved,
    };
    update();
    $("dashboard-panel-title").textContent = saved
      ? "Edit saved view"
      : "Create dashboard view";
    onOpen();
    const url = new URL(location.href);
    if (component && !draft) url.searchParams.set("saved_view", component.id);
    else url.searchParams.delete("saved_view");
    history.replaceState(null, "", url);
    window.dispatchEvent(new CustomEvent("rooms-route-change"));
    if (saved) cachePreview();
    // Focus the panel, not the Name field: typing must not rename the view.
    if (!inPlace) $("dashboard-panel-title")?.focus?.({ preventScroll: true });
    return true;
  }

  $("preview-dashboard").hidden = true;
  $("preview-dashboard").onclick = async () => {
    try {
      if (!$("dashboard-form").reportValidity()) return;
      sync();
      await preview(read());
    } catch (error) {
      $("dashboard-error").textContent = error.message;
    } finally {
      $("preview-dashboard").focus({ preventScroll: true });
    }
  };
  // Reset changes asks first; Yes, reset reopens the last saved version
  // (or, for a new view or draft, how it was when it was opened).
  $("reset-dashboard").onclick = () => {
    confirmingReset = true;
    update();
    $("reset-cancel").focus({ preventScroll: true });
  };
  $("reset-cancel").onclick = () => {
    confirmingReset = false;
    update();
    $("reset-dashboard").focus({ preventScroll: true });
  };
  $("reset-confirm").onclick = () => {
    if (busy || !resetTarget) return;
    const { component, draft } = resetTarget;
    confirmingReset = false;
    const opened = open(structuredClone(component), { draft, inPlace: true });
    if (opened) toast("Changes reset.");
    else update();
  };
  $("dashboard-preset").onchange = () => {
    if (!$("dashboard-preset").value) return;
    scene().setCameraPreset($("dashboard-preset").value);
    sync({ source: "preset" });
    $("dashboard-preset").value = "";
  };
  $("close-dashboard").onclick = () => {
    close();
  };
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  });
  for (const key of fields) {
    $("dashboard-" + key).oninput = apply;
    $("dashboard-" + key).onchange = sync;
    $("dashboard-" + key + "-range").oninput = (e) => {
      $("dashboard-" + key).value = e.target.value;
      apply();
    };
  }
  $("dashboard-view").onchange = apply;
  $("dashboard-title").oninput = update;
  $("dashboard-show-title").onchange = update;
  $("dashboard-quality").onchange = update;
  // Fixed shows the editor at the card's pixel height; Auto leaves the editor
  // its normal size, as the card will fill whatever space it is given.
  function showHeight() {
    const auto = $("dashboard-height-mode").value === "auto";
    $("dashboard-height").hidden = auto;
    $("dashboard-height-note").hidden = !auto;
    const input = $("dashboard-height");
    $("viewport").style.height =
      auto || !input.validity.valid ? "" : `${input.value}px`;
    if (auto) fitAuto();
    watchChrome();
  }
  /**
   * Auto: the editor's viewport takes the screen height left under the
   * sticky preview column (less the tools above and the hints below it), so
   * the space beside the settings is used. Narrow layouts keep their own size.
   */
  function fitAuto() {
    if (panel.hidden || $("dashboard-height-mode").value !== "auto") return;
    const viewport = $("viewport"),
      column = viewport.closest(".room-preview"),
      top = parseFloat(getComputedStyle(column).top) || 0,
      chrome = column.offsetHeight - viewport.offsetHeight,
      room = window.innerHeight - top - chrome - 12;
    if (Number.isFinite(room))
      viewport.style.height = `${Math.max(340, Math.round(room))}px`;
  }
  window.addEventListener("resize", fitAuto);
  // The tools above and the hints below the viewport come and go (the device
  // bar appears when a device is picked): fit again when they change size.
  let chromeWatch;
  function watchChrome() {
    chromeWatch?.disconnect();
    chromeWatch = undefined;
    if (typeof ResizeObserver !== "function") return;
    const viewport = $("viewport"),
      column = viewport.closest(".room-preview");
    if (!column?.children) return;
    chromeWatch = new ResizeObserver(fitAuto);
    for (const child of column.children)
      if (child !== viewport && !child.contains(viewport))
        chromeWatch.observe(child);
  }
  $("dashboard-height").oninput = () => {
    showHeight();
    update();
  };
  $("dashboard-height-mode").onchange = () => {
    showHeight();
    update();
  };
  $("dashboard-form").onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    $("save-dashboard-component").disabled = true;
    try {
      sync();
      thumbnail = captureThumbnail() || thumbnail;
      // Not kept from an earlier save: an old picture could show a stale room.
      thumbnailArt = captureThumbnailArt();
      const snapshot = read();
      await api("components", {
        method: "PUT",
        body: JSON.stringify(snapshot),
      });
      saved = true;
      syncFullscreen();
      savedSnapshot = JSON.stringify(snapshot);
      baseline = savedSnapshot;
      resetTarget = { component: structuredClone(snapshot), draft: false };
      confirmingReset = false;
      cachePreview();
      update();
      window.dispatchEvent(
        new CustomEvent("rooms-view-saved", { detail: snapshot }),
      );
      $("dashboard-save-state").textContent =
        JSON.stringify(read()) === JSON.stringify(snapshot)
          ? "Saved view"
          : "Unsaved changes";
      toast(
        "View saved. Choose it in Saved views or the Home Assistant card editor.",
      );
    } catch (error) {
      $("dashboard-error").textContent = error.message;
    } finally {
      busy = false;
      $("save-dashboard-component").disabled = false;
    }
  };
  $("copy-dashboard").onclick = async () => {
    try {
      await navigator.clipboard.writeText(componentYaml(read()));
      toast("Dashboard configuration copied.");
    } catch {
      $("dashboard-yaml").closest("details").open = true;
      $("dashboard-yaml").select();
      toast("Select and copy the configuration.");
    }
  };
  function captureThumbnail() {
    try {
      const view = scene();
      view.render();
      return viewThumbnail(
        view.renderer.domElement,
        undefined,
        backgroundEditor.thumbnailFill(),
      );
    } catch {
      return undefined;
    }
  }
  function captureThumbnailArt() {
    try {
      const view = scene();
      view.render();
      return viewThumbnailArt(view.renderer.domElement);
    } catch {
      return undefined;
    }
  }
  function cachePreview() {
    try {
      const view = scene();
      view.render();
      localStorage.setItem(
        `3d-rooms-view-preview-v2:${draftId}`,
        viewThumbnail(
          view.renderer.domElement,
          undefined,
          backgroundEditor.thumbnailFill(),
        ),
      );
    } catch {
      /* Thumbnails are optional and remain private to this browser. */
    }
  }
  $("use-saved-view").onclick = () => {
    try {
      window.dispatchEvent(
        new CustomEvent("rooms-view-use", { detail: read() }),
      );
    } catch (error) {
      toast(error.message);
    }
  };
  window.addEventListener("beforeunload", (event) => {
    if (dirty()) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  return {
    close,
    open,
    dirty,
    snapshot: () => ({ component: read(), saved, baseline, savedSnapshot }),
  };
}
