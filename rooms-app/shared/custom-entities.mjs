// Extra entities of a saved view: any Home Assistant entity, shown as an icon
// on the card at a spot the view chose, like the room buttons. Stored in the
// view's markers as `_entities: { [id]: { entity, position, ... } }`. They are
// presentation only: they never change the room's devices or connections.
import { isMarkerIcon } from "./marker-icons.mjs";

export const CUSTOM_ENTITY_LIMIT = 48;
export const CUSTOM_ENTITY_SIZES = { min: 24, max: 64, standard: 32 };
export const ENTITY_ID_PATTERN = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,79}$/;
/** How an extra entity is drawn: its icon (state under it), a chip, or text. */
export const CUSTOM_ENTITY_DISPLAYS = ["icon", "chip", "value"];
export const CUSTOM_ENTITY_RULE_LIMIT = 12;
export const CUSTOM_ENTITY_RULE_TESTS = ["is", "above", "below"];
const ATTRIBUTE_PATTERN = /^[a-zA-Z0-9_]{1,64}$/;
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
const VALUE_KEYS = [
  "display",
  "show_name",
  "attribute",
  "precision",
  "unit",
  "rules",
];

/**
 * Value rules: `[{ test: "is"|"above"|"below", value, text?, color? }]`,
 * checked in order; the first that matches gives its text (`{value}` is the
 * formatted value) and colour.
 */
function validateRules(rules) {
  if (!Array.isArray(rules) || rules.length > CUSTOM_ENTITY_RULE_LIMIT)
    throw new Error(
      `Use at most ${CUSTOM_ENTITY_RULE_LIMIT} value rules for one entity.`,
    );
  return rules.map((rule) => {
    if (
      !rule ||
      typeof rule !== "object" ||
      Array.isArray(rule) ||
      Object.keys(rule).some(
        (key) => !["test", "value", "text", "color"].includes(key),
      ) ||
      !CUSTOM_ENTITY_RULE_TESTS.includes(rule.test)
    )
      throw new Error("Invalid value rule.");
    if (rule.test === "is") {
      if (
        typeof rule.value !== "string" ||
        !rule.value.length ||
        rule.value.length > 64
      )
        throw new Error("A value rule needs a state of at most 64 characters.");
    } else if (typeof rule.value !== "number" || !Number.isFinite(rule.value))
      throw new Error("Above and below rules need a number.");
    if (
      rule.text !== undefined &&
      (typeof rule.text !== "string" || rule.text.length > 40)
    )
      throw new Error("A value rule's text must be at most 40 characters.");
    if (rule.color !== undefined && !COLOR_PATTERN.test(rule.color))
      throw new Error("A value rule's colour must look like #ff9800.");
    const text = rule.text?.trim();
    if (!text && !rule.color)
      throw new Error("A value rule needs a text, a colour or both.");
    return {
      test: rule.test,
      value: rule.value,
      ...(text ? { text } : {}),
      ...(rule.color ? { color: rule.color.toLowerCase() } : {}),
    };
  });
}

/**
 * `{ [id]: { entity, position, room?, name?, icon?, size?, show_state? } }`.
 * `position` is a point in the view's own metres; `room` is the house-view
 * room it belongs to, so it hides with that room; `size`, `visible` and
 * `show_state` override the view's device defaults (`_defaults`: size,
 * visible, show_label) and are stored only when set on the entity itself.
 */
export function validateCustomEntities(value) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length > CUSTOM_ENTITY_LIMIT
  )
    throw new Error(
      `Use at most ${CUSTOM_ENTITY_LIMIT} extra entities in one view.`,
    );
  const clean = {};
  for (const [id, options] of Object.entries(value)) {
    if (
      !ID_PATTERN.test(id) ||
      ["constructor", "prototype"].includes(id) ||
      !options ||
      typeof options !== "object" ||
      Array.isArray(options) ||
      Object.keys(options).some(
        (key) =>
          ![
            "entity",
            "position",
            "room",
            "name",
            "icon",
            "icon_off",
            "size",
            "show_state",
            "visible",
            ...VALUE_KEYS,
          ].includes(key),
      )
    )
      throw new Error("Invalid extra entity settings.");
    if (
      typeof options.entity !== "string" ||
      options.entity.length > 255 ||
      !ENTITY_ID_PATTERN.test(options.entity)
    )
      throw new Error("Choose a Home Assistant entity such as sensor.hallway.");
    if (
      !Array.isArray(options.position) ||
      options.position.length !== 3 ||
      options.position.some((v) => !Number.isFinite(v) || Math.abs(v) > 1000)
    )
      throw new Error("An extra entity position must be three numbers.");
    if (options.room !== undefined && !ID_PATTERN.test(options.room))
      throw new Error("Invalid room for an extra entity.");
    if (
      options.name !== undefined &&
      (typeof options.name !== "string" || options.name.length > 80)
    )
      throw new Error("An extra entity name must be at most 80 characters.");
    if (options.icon_off !== undefined && !isMarkerIcon(options.icon_off))
      throw new Error(
        "Choose a Home Assistant icon such as mdi:thermometer or local:front-door.",
      );
    if (options.icon !== undefined && !isMarkerIcon(options.icon))
      throw new Error(
        "Choose a Home Assistant icon such as mdi:thermometer or local:front-door.",
      );
    if (
      options.size !== undefined &&
      (!Number.isInteger(options.size) ||
        options.size < CUSTOM_ENTITY_SIZES.min ||
        options.size > CUSTOM_ENTITY_SIZES.max)
    )
      throw new Error(
        `An extra entity size must be ${CUSTOM_ENTITY_SIZES.min}–${CUSTOM_ENTITY_SIZES.max} pixels.`,
      );
    if (
      options.show_state !== undefined &&
      typeof options.show_state !== "boolean"
    )
      throw new Error("Showing the state must be true or false.");
    if (options.visible !== undefined && typeof options.visible !== "boolean")
      throw new Error("Visibility must be true or false.");
    if (
      options.display !== undefined &&
      !CUSTOM_ENTITY_DISPLAYS.includes(options.display)
    )
      throw new Error("Show an extra entity as an icon, a chip or a value.");
    if (
      options.show_name !== undefined &&
      typeof options.show_name !== "boolean"
    )
      throw new Error("Showing the name must be true or false.");
    if (
      options.attribute !== undefined &&
      (typeof options.attribute !== "string" ||
        !ATTRIBUTE_PATTERN.test(options.attribute))
    )
      throw new Error("Choose an attribute such as current_temperature.");
    if (
      options.precision !== undefined &&
      (!Number.isInteger(options.precision) ||
        options.precision < 0 ||
        options.precision > 4)
    )
      throw new Error("Decimals must be 0–4.");
    if (
      options.unit !== undefined &&
      (typeof options.unit !== "string" || options.unit.length > 16)
    )
      throw new Error("A unit must be at most 16 characters.");
    const rules =
      options.rules === undefined ? undefined : validateRules(options.rules);
    const name = options.name?.trim();
    clean[id] = {
      entity: options.entity,
      position: [...options.position],
      ...(options.room ? { room: options.room } : {}),
      ...(name ? { name } : {}),
      ...(options.icon ? { icon: options.icon } : {}),
      ...(options.icon_off ? { icon_off: options.icon_off } : {}),
      ...(options.size !== undefined ? { size: options.size } : {}),
      ...(options.show_state !== undefined
        ? { show_state: options.show_state }
        : {}),
      ...(options.visible !== undefined ? { visible: options.visible } : {}),
      ...(options.display && options.display !== "icon"
        ? { display: options.display }
        : {}),
      ...(options.show_name !== undefined
        ? { show_name: options.show_name }
        : {}),
      ...(options.attribute ? { attribute: options.attribute } : {}),
      ...(options.precision !== undefined
        ? { precision: options.precision }
        : {}),
      // An empty unit is kept: it hides Home Assistant's unit.
      ...(options.unit !== undefined ? { unit: options.unit.trim() } : {}),
      ...(rules?.length ? { rules } : {}),
    };
  }
  return clean;
}

/**
 * Settings of one extra entity: its own choices, else the view's device
 * defaults (`markers._defaults`), else the standard look.
 */
export function customEntitySettings(options = {}, defaults = {}) {
  const display = options.display || "icon";
  return {
    ...options,
    display,
    // A chip shows the name unless told not to; the others only when asked.
    show_name: options.show_name ?? display === "chip",
    size: options.size ?? defaults?.size ?? CUSTOM_ENTITY_SIZES.standard,
    show_state: options.show_state ?? defaults?.show_label ?? true,
    visible: options.visible ?? defaults?.visible ?? true,
  };
}

/** Which of an entity's look settings are its own (not the view's defaults). */
export const CUSTOM_ENTITY_LOOK_KEYS = ["visible", "show_state", "size"];

/** A short new id that is not used yet. */
export function newCustomEntityId(existing = {}) {
  for (let n = 1; ; n++) if (!(`e${n}` in existing)) return `e${n}`;
}

const TOGGLES = new Set([
  "light",
  "switch",
  "input_boolean",
  "fan",
  "automation",
  "script",
  "siren",
  "humidifier",
]);
const PRESSES = { button: "press", input_button: "press", scene: "turn_on" };

/**
 * What a tap does for an entity: `{ domain, service }` to call, or null to
 * open Home Assistant's more-info dialog (sensors, climate, locks, covers…,
 * whose controls need more than one tap or should be confirmed).
 */
export function customEntityTap(entityId) {
  const domain = String(entityId || "").split(".")[0];
  if (TOGGLES.has(domain))
    return { domain, service: domain === "script" ? "turn_on" : "toggle" };
  if (PRESSES[domain]) return { domain, service: PRESSES[domain] };
  return null;
}

const ACTIVE = new Set([
  "on",
  "open",
  "opening",
  "closing",
  "home",
  "playing",
  "heat",
  "cool",
  "heat_cool",
  "auto",
  "dry",
  "fan_only",
  "cleaning",
  "detected",
]);

/** State words without Home Assistant's formatter (full-screen page, tests). */
function plainState(stateObj) {
  const { state, attributes = {} } = stateObj;
  if (attributes.device_class === "timestamp") {
    const at = new Date(state);
    if (!Number.isNaN(at.getTime())) {
      const sameDay = at.toDateString() === new Date().toDateString();
      return at.toLocaleString(undefined, {
        ...(sameDay ? {} : { weekday: "short" }),
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }
  const unit = attributes.unit_of_measurement;
  return unit ? `${state} ${unit}` : String(state).replace(/_/g, " ");
}

const CURRENCY = /^[A-Z]{3}$/;

/** A number with fixed decimals in the browser's locale, plus its unit. */
function formatNumber(number, precision, unit, currency) {
  const digits =
    precision === undefined
      ? {}
      : { minimumFractionDigits: precision, maximumFractionDigits: precision };
  if (currency)
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        ...digits,
      }).format(number);
    } catch {
      // Not a currency the browser knows: a plain number and its code.
    }
  const text = new Intl.NumberFormat(undefined, digits).format(number);
  return unit ? `${text} ${unit}` : text;
}

/** The first of an entity's value rules that matches its raw value. */
export function customEntityRule(rules, raw) {
  const number = typeof raw === "number" ? raw : Number(raw);
  const numeric = raw !== "" && raw !== null && Number.isFinite(number);
  return (
    (rules || []).find((rule) =>
      rule.test === "is"
        ? String(raw ?? "").toLowerCase() === rule.value.toLowerCase()
        : numeric &&
          (rule.test === "above" ? number > rule.value : number < rule.value),
    ) || null
  );
}

/**
 * The value text of an extra entity, from its own value settings
 * (`attribute`, `precision`, `unit`, `rules`), else Home Assistant's
 * formatter, else plain words. Returns `{ text, color }`.
 */
export function customEntityValue(stateObj, format, options = {}) {
  const attributes = stateObj.attributes || {},
    attribute = options.attribute,
    raw = attribute ? attributes[attribute] : stateObj.state,
    number = typeof raw === "number" ? raw : Number(raw),
    numeric =
      raw !== "" &&
      raw !== null &&
      raw !== undefined &&
      Number.isFinite(number),
    haUnit = attribute ? undefined : attributes.unit_of_measurement,
    unit = options.unit ?? haUnit;
  let text;
  if (numeric && options.precision !== undefined)
    text = formatNumber(
      number,
      options.precision,
      unit,
      options.unit === undefined &&
        attributes.device_class === "monetary" &&
        CURRENCY.test(haUnit || "")
        ? haUnit
        : undefined,
    );
  else if (attribute) {
    if (raw === undefined || raw === null) text = "—";
    else if (numeric) text = formatNumber(number, undefined, unit);
    else if (typeof raw === "object") text = JSON.stringify(raw);
    else text = String(raw).replace(/_/g, " ");
  } else {
    try {
      text = format?.(stateObj);
    } catch {
      text = undefined;
    }
    if (!text) text = plainState(stateObj);
    // Another unit: swap it in Home Assistant's text, or, where its text
    // puts the unit elsewhere (currencies), write the number again.
    if (options.unit !== undefined && haUnit)
      text = text.endsWith(haUnit)
        ? (text.slice(0, -haUnit.length).trim() + " " + unit).trim()
        : numeric
          ? formatNumber(number, undefined, unit)
          : text;
  }
  const rule = customEntityRule(options.rules, raw);
  if (rule?.text) text = rule.text.replace(/\{value\}/g, text);
  return { text, color: rule?.color || null };
}

/**
 * How an extra entity looks: `{ active, unavailable, badge, description,
 * value, color }`. `format(stateObj)` is Home Assistant's own state formatter
 * when available; `options` are the entity's value settings.
 */
export function customEntityState(stateObj, format, options = {}) {
  if (!stateObj)
    return {
      active: false,
      unavailable: true,
      badge: "?",
      description: "not found",
      value: "?",
      color: null,
    };
  const unavailable = ["unavailable", "unknown"].includes(stateObj.state);
  const { text, color } = customEntityValue(stateObj, format, options);
  const domain = stateObj.entity_id.split(".")[0];
  return {
    active:
      !unavailable &&
      (domain === "lock"
        ? stateObj.state === "locked"
        : ACTIVE.has(stateObj.state) && domain !== "sensor"),
    unavailable,
    badge: text.length > 14 ? text.slice(0, 13) + "…" : text,
    description: text,
    // Chips and value labels have room for more, and ellipsis in CSS.
    value: text.length > 40 ? text.slice(0, 39) + "…" : text,
    color,
  };
}

/**
 * Whether an extra entity shows in the loaded view: one tied to a room shows
 * only while that room is shown (a floor or a single room can hide it).
 */
export function customEntityShown(options, shownRooms) {
  if (options.visible === false) return false;
  // `options` are the settings with the view's defaults applied.
  if (!options.room || !shownRooms) return true;
  return shownRooms.has(options.room);
}

const DEVICE_CLASS_ICONS = {
  temperature: "mdi:thermometer",
  humidity: "mdi:water-percent",
  timestamp: "mdi:clock-outline",
  power: "mdi:flash",
  energy: "mdi:lightning-bolt",
  battery: "mdi:battery",
  illuminance: "mdi:brightness-5",
  pressure: "mdi:gauge",
  carbon_dioxide: "mdi:molecule-co2",
  door: "mdi:door",
  garage_door: "mdi:garage",
  garage: "mdi:garage",
  window: "mdi:window-closed",
  motion: "mdi:motion-sensor",
  occupancy: "mdi:home-account",
  moisture: "mdi:water",
  smoke: "mdi:smoke-detector",
};
const DOMAIN_ICONS = {
  sensor: "mdi:eye",
  binary_sensor: "mdi:checkbox-blank-circle-outline",
  switch: "mdi:toggle-switch-variant",
  input_boolean: "mdi:toggle-switch-variant",
  light: "mdi:lightbulb",
  cover: "mdi:window-shutter",
  lock: "mdi:lock",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  media_player: "mdi:cast",
  scene: "mdi:palette",
  script: "mdi:script-text",
  automation: "mdi:robot",
  button: "mdi:gesture-tap-button",
  input_button: "mdi:gesture-tap-button",
  person: "mdi:account",
  device_tracker: "mdi:account",
  camera: "mdi:video",
  vacuum: "mdi:robot-vacuum",
  weather: "mdi:weather-partly-cloudy",
  sun: "mdi:white-balance-sunny",
  number: "mdi:ray-vertex",
  input_number: "mdi:ray-vertex",
  select: "mdi:format-list-bulleted",
  input_select: "mdi:format-list-bulleted",
  alarm_control_panel: "mdi:shield-home",
  water_heater: "mdi:water-boiler",
  humidifier: "mdi:air-humidifier",
  siren: "mdi:bullhorn",
  update: "mdi:package-up",
};

/**
 * A plain icon name for an entity, used only where Home Assistant cannot draw
 * its own (the full-screen page): by device class, else by domain.
 */
export function customEntityDefaultIcon(entityId, stateObj) {
  const domain = String(entityId || "").split(".")[0];
  return (
    DEVICE_CLASS_ICONS[stateObj?.attributes?.device_class] ||
    DOMAIN_ICONS[domain] ||
    "mdi:information-outline"
  );
}

/**
 * Words for an entity's two looks (its icon can differ in each), or null when
 * it has only one (sensors, buttons, scenes…). Active comes first.
 */
export function customEntityStateWords(entityId, stateObj) {
  const domain = String(entityId || "").split(".")[0];
  if (
    [
      "sensor",
      "button",
      "input_button",
      "scene",
      "script",
      "number",
      "input_number",
      "select",
      "input_select",
      "weather",
      "sun",
      "update",
      "camera",
      "input_text",
      "input_datetime",
      "event",
    ].includes(domain)
  )
    return null;
  if (domain === "lock") return ["Locked", "Unlocked"];
  if (["cover", "valve"].includes(domain)) return ["Open", "Closed"];
  if (["person", "device_tracker"].includes(domain)) return ["Home", "Away"];
  if (domain === "media_player") return ["Playing", "Off"];
  if (
    domain === "binary_sensor" &&
    ["door", "window", "garage_door", "opening"].includes(
      stateObj?.attributes?.device_class,
    )
  )
    return ["Open", "Closed"];
  return ["On", "Off"];
}

/**
 * The icon 3D Rooms' dialogs give an entity's row when Home Assistant's own
 * icon element is missing (the full-screen page): a few device classes and
 * domains first, then the extra-entity default.
 */
export function entityRowIcon(entity) {
  const id = entity?.entity_id || "";
  const cls = entity?.attributes?.device_class;
  return (
    {
      battery_charging: "mdi:battery-charging",
      duration: "mdi:timer-outline",
      connectivity: "mdi:check-network-outline",
      problem: "mdi:alert-circle-outline",
      area: "mdi:texture-box",
      running: "mdi:play-circle-outline",
    }[cls] ||
    { time: "mdi:clock-outline", input_datetime: "mdi:clock-outline" }[
      id.split(".")[0]
    ] ||
    customEntityDefaultIcon(id, entity)
  );
}
