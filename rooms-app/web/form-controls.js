// Friendlier controls for the icon panels on the model. The native <select>
// stays in the page (hidden) and keeps its value and change events, so the
// editors read and write it exactly as before; these only draw on top:
//   select[data-seg]      → a row of segmented buttons (short label from an
//                           option's data-short, full text as its name)
//   select[data-swatches] → a colour dot that opens a row of colour dots
// Checkboxes use the app's switch style (input[role="switch"]).

// Looked up on first use, so the module also loads outside a browser.
let VALUE;

/** Redraw `paint` whenever code sets the select's value. */
function watchValue(select, paint) {
  VALUE ??= Object.getOwnPropertyDescriptor(
    HTMLSelectElement.prototype,
    "value",
  );
  Object.defineProperty(select, "value", {
    configurable: true,
    get() {
      return VALUE.get.call(this);
    },
    set(value) {
      VALUE.set.call(this, value);
      paint();
    },
  });
}

function choose(select, value) {
  if (select.disabled || select.value === value) return;
  select.value = value;
  select.dispatchEvent(new Event("input", { bubbles: true }));
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Segmented buttons for a short list of choices. */
export function segmentSelect(select) {
  if (select.dataset.enhanced) return;
  select.dataset.enhanced = "true";
  const group = document.createElement("div");
  group.className = "seg";
  group.setAttribute("role", "group");
  const name =
    select.getAttribute("aria-label") ||
    select.closest("label")?.firstChild?.textContent?.trim() ||
    "";
  if (name) group.setAttribute("aria-label", name);
  const paint = () => {
    const options = [...select.options];
    if (group.children.length !== options.length) {
      group.replaceChildren(
        ...options.map((option) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.value = option.value;
          button.textContent = option.dataset.short || option.text;
          if (option.dataset.short) {
            button.title = option.text;
            button.setAttribute("aria-label", option.text);
          }
          button.onclick = () => choose(select, option.value);
          return button;
        }),
      );
    }
    for (const button of group.children) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.value === select.value),
      );
      button.disabled = select.disabled;
    }
  };
  watchValue(select, paint);
  select.addEventListener("change", paint);
  select.classList.add("seg-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  select.after(group);
  paint();
  return group;
}

/** A colour dot that opens a palette of the select's colours. */
export function swatchSelect(select) {
  if (select.dataset.enhanced) return;
  select.dataset.enhanced = "true";
  const wrap = document.createElement("div");
  wrap.className = "swatch-pick";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "swatch-dot";
  toggle.setAttribute("aria-haspopup", "true");
  toggle.setAttribute("aria-expanded", "false");
  const palette = document.createElement("div");
  palette.className = "swatch-palette";
  palette.setAttribute("role", "group");
  palette.setAttribute("aria-label", "Colour");
  palette.hidden = true;
  const close = () => {
    palette.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  };
  const paint = () => {
    const current = [...select.options].find((o) => o.value === select.value);
    toggle.style.setProperty("--swatch", select.value || "transparent");
    toggle.dataset.empty = String(!select.value);
    toggle.title = `Colour: ${current?.text || "None"}`;
    toggle.setAttribute("aria-label", toggle.title);
    palette.replaceChildren(
      ...[...select.options].map((option) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "swatch-dot";
        dot.style.setProperty("--swatch", option.value || "transparent");
        dot.dataset.empty = String(!option.value);
        dot.title = option.text;
        dot.setAttribute("aria-label", option.text);
        dot.setAttribute("aria-pressed", String(option.value === select.value));
        dot.onclick = () => {
          choose(select, option.value);
          close();
          toggle.focus();
        };
        return dot;
      }),
    );
  };
  toggle.onclick = () => {
    const open = palette.hidden;
    palette.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) palette.querySelector('[aria-pressed="true"]')?.focus();
  };
  palette.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    close();
    toggle.focus();
  });
  wrap.addEventListener("focusout", (event) => {
    if (!wrap.contains(event.relatedTarget)) close();
  });
  watchValue(select, paint);
  select.addEventListener("change", paint);
  select.classList.add("seg-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  select.after(wrap);
  wrap.append(toggle, palette);
  paint();
  return wrap;
}

/** Enhance every marked control inside `root`. */
export function enhanceControls(root) {
  // Only real browser selects (tests drive the editors with a fake DOM).
  if (typeof HTMLSelectElement === "undefined") return;
  for (const select of root.querySelectorAll("select[data-seg]"))
    segmentSelect(select);
  for (const select of root.querySelectorAll("select[data-swatches]"))
    swatchSelect(select);
}
