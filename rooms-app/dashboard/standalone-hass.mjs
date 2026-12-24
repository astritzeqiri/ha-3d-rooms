import { callService } from "home-assistant-js-websocket";

/**
 * The few `hass` members the card reads, built from a bare websocket
 * connection so the card can run outside the Home Assistant frontend.
 * `onChange` receives a fresh object whenever states or connectivity change,
 * as the frontend does, because the card refreshes in its `hass` setter.
 */
export function createStandaloneHass({
  auth,
  connection,
  user,
  config,
  origin,
  onChange,
  fetcher = (...args) => fetch(...args),
  // Home Assistant's words for a state (`hass.formatEntityState`).
  formatEntityState,
  language,
  // Answers already asked for while the page starts (see `prefetchWS`).
  prefetched,
}) {
  let states = {};
  let connected = true;
  const build = () => ({
    states,
    user,
    config,
    auth,
    connection,
    connected,
    language,
    ...(formatEntityState ? { formatEntityState } : {}),
    callWS: (message) =>
      prefetched?.take(message) ?? connection.sendMessagePromise(message),
    callService: (domain, service, data, target) =>
      callService(connection, domain, service, data, target),
    hassUrl: (path = "") => new URL(path, origin).toString(),
    fetchWithAuth: async (path, init = {}) => {
      if (auth.expired) await auth.refreshAccessToken();
      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${auth.accessToken}`);
      return fetcher(new URL(path, origin), { ...init, headers });
    },
  });
  const push = () => onChange(build());
  return {
    build,
    setStates(next) {
      states = next;
      push();
    },
    // New translations arrived: redraw with their words.
    refresh: push,
    setConnected(value) {
      if (connected === value) return;
      connected = value;
      push();
    },
  };
}

/**
 * Asks Home Assistant for what the card will request first, before the card
 * exists. Each answer is handed out once: later requests, such as a reload
 * after an edit, always ask again.
 */
export function prefetchWS(connection, messages) {
  const answers = new Map();
  for (const message of messages) {
    // Named before sending: the connection adds its own `id` to the message.
    const key = JSON.stringify(message),
      answer = connection.sendMessagePromise(message);
    // Whoever takes it sees the failure; nobody may, so keep it quiet here.
    answer.catch(() => {});
    answers.set(key, answer);
  }
  return {
    take(message) {
      const key = JSON.stringify(message),
        answer = answers.get(key);
      answers.delete(key);
      return answer;
    },
  };
}

/** The saved login of this Home Assistant, shared with its own frontend. */
export const tokenStore = (storage) => ({
  loadTokens() {
    try {
      return JSON.parse(storage.getItem("hassTokens"));
    } catch {
      return null;
    }
  },
  saveTokens(tokens) {
    try {
      if (tokens) storage.setItem("hassTokens", JSON.stringify(tokens));
      else storage.removeItem("hassTokens");
    } catch {
      /* Private browsing: the login just will not be remembered. */
    }
  },
});
