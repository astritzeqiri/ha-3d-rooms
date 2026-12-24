import {
  createConnection,
  getAuth,
  getConfig,
  subscribeEntities,
} from "home-assistant-js-websocket";
import {
  createStandaloneHass,
  prefetchWS,
  tokenStore,
} from "./standalone-hass.mjs";
import {
  createIconResolver,
  defineStateIcon,
  registryIcons,
} from "./standalone-icons.mjs";
import { feelPresses, vibrate } from "./haptics.mjs";
import { openMoreInfo } from "./more-info.mjs";
import { createEntityIconSource } from "../shared/ha-icons.mjs";
import {
  createStateTextSource,
  pageLanguage,
} from "../shared/ha-state-text.mjs";
import { modelsRequest, savedViewRequest } from "../shared/ws-requests.mjs";
import { fitPage } from "./standalone-fit.mjs";
/**
 * Full-screen page for one saved dashboard view, with no Home Assistant
 * chrome. The card bundle is loaded by the page beside this script.
 */
// Size the page before anything is drawn (iOS home-screen apps misreport it).
fitPage();
const status = document.getElementById("status");
const say = (text) => {
  status.hidden = false;
  status.textContent = text;
};
/** The iOS app keeps the room's last picture, with a loading bar, up until it hears that the room is shown. */
const tellApp = (state) =>
  globalThis.webkit?.messageHandlers?.room?.postMessage(state);
const seeThrough = (on) => {
  for (const part of [document.documentElement, document.body])
    part.style.background = on ? "transparent" : "";
};
// The room's own buttons and those of the pop-ups, which lie outside the card.
addEventListener("haptic", ({ detail }) =>
  globalThis.webkit?.messageHandlers?.room
    ? tellApp({ haptic: detail })
    : vibrate(detail),
);
feelPresses(document.body);
async function start() {
  const view = document.body.dataset.view;
  const auth = await getAuth({
    hassUrl: location.origin,
    ...tokenStore(localStorage),
  });
  // Back from the Home Assistant login: leave the one-time code out of the URL.
  const clean = new URL(location.href);
  for (const key of ["auth_callback", "code", "state"])
    clean.searchParams.delete(key);
  history.replaceState(null, "", clean);
  const connection = await createConnection({ auth });
  // Everything the page needs is asked for at once: one round trip to Home
  // Assistant instead of one each, which adds up on a phone away from home.
  const prefetched = prefetchWS(connection, [
    savedViewRequest(view),
    modelsRequest(),
  ]);
  let standalone, latest;
  const firstStates = new Promise((resolve) =>
    subscribeEntities(connection, (states) => {
      latest = states;
      standalone?.setStates(states);
      resolve();
    }),
  );
  // Any signed-in user may open a view (a family member, a wall tablet);
  // device control follows their Home Assistant permissions.
  const [user, registry, config] = await Promise.all([
    connection.sendMessagePromise({ type: "auth/current_user" }),
    connection
      .sendMessagePromise({ type: "config/entity_registry/list_for_display" })
      .catch(() => null),
    getConfig(connection).catch(() => ({})),
    customElements.whenDefined("three-d-rooms-card"),
  ]);
  // Home Assistant draws marker icons with its own elements, which this page
  // lacks. Custom icon sets live in the user's frontend modules: loaded on need.
  const loadModules = async () => {
    const urls = new Set(JSON.parse(document.body.dataset.modules || "[]"));
    try {
      const resources = await connection.sendMessagePromise({
        type: "lovelace/resources",
      });
      for (const r of resources) if (r.type === "module") urls.add(r.url);
    } catch {
      /* Resources are optional. */
    }
    await Promise.allSettled(
      [...urls]
        .filter((url) => !url.includes("/three_d_rooms_static/"))
        .map(
          (url) =>
            import(/* @vite-ignore */ new URL(url, location.origin).href),
        ),
    );
  };
  defineStateIcon({
    resolver: createIconResolver({ loadModules }),
    registryIcon: registryIcons(registry),
    iconFor: createEntityIconSource(connection, registry).iconFor,
  });
  const card = document.createElement("three-d-rooms-card");
  // `height: auto` fills the screen. Home Assistant's more-info dialog is part
  // of its own frontend, so the Edit shortcut to the manager is left out.
  // `?quality=high|low` (the iOS app's Room detail setting) overrides the view.
  const quality = new URL(location.href).searchParams.get("quality");
  card.setConfig({
    saved_view: view,
    height: "auto",
    edit_button: false,
    ...(["high", "low"].includes(quality) ? { quality } : {}),
  });
  card.addEventListener("three-d-rooms-progress", ({ detail }) =>
    tellApp({ progress: detail.value }),
  );
  card.addEventListener("three-d-rooms-settled", ({ detail }) => {
    // Shadows are in: what is on screen now is worth keeping as the picture.
    if (detail.state === "complete") return tellApp({ complete: true });
    // As objects: app builds 11 to 13 read any other word as "failed".
    if (detail.state === "loading") return tellApp({ loading: true });
    // The icons work already, over the app's picture of the room: it goes
    // behind this page, which stays see-through until the room is there.
    if (detail.state === "live") {
      seeThrough(true);
      return requestAnimationFrame(() =>
        requestAnimationFrame(() => tellApp({ live: true })),
      );
    }
    if (detail.state === "picture") {
      // Not with the entity pop-up open over the room.
      if (!document.querySelector("dialog[open]")) tellApp({ picture: true });
      return;
    }
    if (detail.state !== "shown") {
      seeThrough(false);
      return tellApp(detail.state);
    }
    setTimeout(() => seeThrough(false), 320);
    // Two frames later the room, with its shadows, is really on screen.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => tellApp(detail.state)),
    );
  });
  // Sized by the page and kept clear of the iPhone status bar and notch.
  card.setAttribute("fill-page", "");
  // The iOS app shows a picture of the room until it is ready: open it the
  // way it was left, so that the two match.
  if (globalThis.webkit?.messageHandlers?.room)
    card.setAttribute("keep-camera", "");
  // Set by the app (build 16 or newer) when it has that picture.
  if (globalThis.threeDRoomsPicture) card.setAttribute("picture-ready", "");
  // State words as Home Assistant shows them (a door: Open/Closed).
  const language = pageLanguage(localStorage, config, navigator.language);
  let refreshWords = () => {};
  const stateText = createStateTextSource(connection, registry, language, () =>
    refreshWords(),
  );
  standalone = createStandaloneHass({
    auth,
    connection,
    user,
    config,
    language,
    prefetched,
    formatEntityState: (stateObj, state) => stateText.format(stateObj, state),
    origin: location.origin,
    onChange: (hass) => {
      card.hass = hass;
      info?.update();
    },
  });
  // Hold (or a non-toggle tap) asks for the entity's pop-up, which Home
  // Assistant's frontend would show; this page has its own compact one.
  let info;
  card.addEventListener("hass-more-info", (event) => {
    info?.close();
    info = openMoreInfo({
      host: document.body,
      getHass: () => standalone.build(),
      entityId: event.detail.entityId,
      onError: (error) => console.error(error),
    });
  });
  refreshWords = standalone.refresh;
  connection.addEventListener("ready", () => standalone.setConnected(true));
  connection.addEventListener("disconnected", () =>
    standalone.setConnected(false),
  );
  // Show the room only once states exist, so devices never flash as unavailable.
  await firstStates;
  standalone.setStates(latest);
  status.hidden = true;
  document.body.append(card);
}
start().catch((error) => {
  console.error(error);
  tellApp("failed");
  say(
    error?.message ||
      "Could not connect to Home Assistant. Reload to try again.",
  );
});
