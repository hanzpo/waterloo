import { mouseFirst } from "./page.ts";
import { releaseControls } from "./pads.ts";
import { tone } from "./tones.ts";
import "./phone.css";

export interface Item {
  label: string;
  note?: string;
  // A second line under the label.
  about?: string;
  icon?: string;
  colour?: string;
  badge?: number;
  run: () => void;
}
export interface Line {
  text: string;
  mine?: boolean;
}
// What the phone shows. Everything is read again each time it draws.
export interface Screen {
  title: string;
  items?: () => Item[];
  // Shows the items as icons, three in a row.
  grid?: boolean;
  lines?: () => Line[];
  // Shows when there are no items and no lines.
  empty?: () => string;
  field?: {
    label: string;
    limit: number;
    numeric?: boolean;
    // Returns true if the text was used.
    submit: (text: string) => boolean;
  };
}

const columns = 3,
  redrawTime = 1000,
  notch = 60;
const steps: Record<string, [x: number, y: number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

const markup = `
  <div class="status">
    <svg class="signal" viewBox="0 0 20 14"><path d="M1 13V10M6 13V7M11 13V4M16 13V1"/></svg>
    <span></span><time></time>
    <svg class="battery" viewBox="0 0 26 14"><path d="M1 1h21v12H1ZM24.5 5v4"/><path class="charge" d="M4 4h15v6H4Z"/></svg>
  </div>
  <h2></h2>
  <div class="page"></div>
  <form hidden>
    <input autocomplete="off" spellcheck="false" enterkeyhint="send">
  </form>
  <nav>
    <button class="select" aria-label="Select"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    <button class="back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/></svg></button>
  </nav>`;

const part = (tag: string, className: string, text = "") => {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
};

function entry(item: Item, grid: boolean) {
  const el = part("button", grid ? "app" : "row");
  if (item.icon) {
    const icon = part("i", "icon");
    icon.style.background = item.colour!;
    icon.innerHTML = item.icon;
    el.append(icon);
  }
  if (grid) el.ariaLabel = item.label;
  else {
    const label = part("span", "label", item.label);
    if (item.about) label.append(part("small", "", item.about));
    el.append(label);
  }
  if (item.note) el.append(part("span", "note", item.note));
  if (item.badge) el.append(part("span", "badge", String(item.badge)));
  return el;
}

export function handset(
  root: HTMLElement,
  home: Screen,
  {
    allowed,
    online,
    vehicle,
  }: {
    allowed: () => boolean;
    online: () => boolean;
    vehicle: () => boolean;
  },
) {
  const box = document.createElement("section");
  box.id = "phone";
  box.ariaLabel = "Phone";
  box.inert = true;
  box.innerHTML = markup;
  root.append(box);
  const find = <E extends Element>(key: string) => box.querySelector<E>(key)!;
  const title = find<HTMLElement>("h2"),
    page = find<HTMLElement>(".page"),
    form = find<HTMLFormElement>("form"),
    input = find<HTMLInputElement>("input");
  let stack = [{ screen: home, at: 0 }],
    items: Item[] = [],
    drawn = "",
    drawnAt = 0,
    turned = 0;
  const top = () => stack[stack.length - 1];

  function drawStatus() {
    const now = new Date();
    find(".status span").textContent = now.toLocaleDateString([], {
      weekday: "short",
    });
    find("time").textContent = now.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    find(".signal").classList.toggle("off", !online());
  }
  function mark() {
    const { screen, at } = top();
    const entries = page.querySelectorAll<HTMLElement>("button");
    entries.forEach((el, i) => el.classList.toggle("on", i === at));
    entries[at]?.scrollIntoView({ block: "nearest" });
    title.textContent = screen.grid ? items[at].label : screen.title;
  }
  function draw() {
    drawnAt = performance.now();
    drawStatus();
    const view = top(),
      { screen } = view,
      lines = screen.lines?.() ?? [];
    items = screen.items?.() ?? [];
    view.at = Math.max(0, Math.min(view.at, items.length - 1));
    const empty = items.length || lines.length ? "" : (screen.empty?.() ?? "");
    const next = JSON.stringify([
      stack.length,
      screen.title,
      items,
      lines,
      empty,
    ]);
    if (next === drawn) return;
    drawn = next;
    const scrolled = page.scrollTop;
    page.className = "page" + (screen.grid ? " grid" : "");
    page.replaceChildren(
      ...lines.map(({ text, mine }) =>
        part("p", mine ? "line mine" : "line", text),
      ),
      ...items.map((item, i) => {
        const el = entry(item, !!screen.grid);
        el.onclick = () => {
          view.at = i;
          mark();
          select();
        };
        return el;
      }),
    );
    if (empty) page.append(part("p", "empty", empty));
    page.scrollTop = lines.length ? page.scrollHeight : scrolled;
    mark();
  }

  function enter() {
    const { field } = top().screen;
    drawn = "";
    form.hidden = !field;
    input.value = "";
    page.scrollTop = 0;
    if (field) {
      input.ariaLabel = input.placeholder = field.label;
      input.maxLength = field.limit;
      input.inputMode = field.numeric ? "numeric" : "text";
      if (mouseFirst.matches) input.focus();
    } else input.blur();
    draw();
  }
  function show(screen: Screen) {
    stack.push({ screen, at: 0 });
    enter();
  }
  function open() {
    if (!box.inert || !allowed()) return;
    stack = [{ screen: home, at: 0 }];
    box.inert = false;
    box.classList.add("up", "lit");
    tone(520, 0.08, 0.025);
    enter();
  }
  function close() {
    if (box.inert) return;
    input.blur();
    box.inert = true;
    box.classList.remove("up");
    tone(390, 0.08, 0.025);
  }
  function back() {
    if (stack.length === 1) return close();
    stack.pop();
    tone(440, 0.05, 0.02);
    enter();
  }
  function select() {
    if (top().screen.field) {
      if (input.value.trim()) form.requestSubmit();
      else input.focus();
      return;
    }
    if (!items.length) return;
    tone(660, 0.05, 0.02);
    items[top().at].run();
  }
  function step(x: number, y: number) {
    const view = top();
    if (view.screen.field) {
      page.scrollTop += y * notch;
      return;
    }
    const by = view.screen.grid ? x + y * columns : y;
    const next = view.at + by;
    if (!by || next < 0 || next >= items.length) return;
    view.at = next;
    tone(590, 0.03, 0.015);
    mark();
  }

  // Returns true if the phone used the key.
  function key({ code, repeat }: KeyboardEvent) {
    const way = steps[code];
    if (box.inert) {
      // On foot the arrows belong to the phone. In a vehicle they steer.
      if (!way || vehicle()) return false;
      if (code === "ArrowUp" && !repeat) open();
      return true;
    }
    if (way) step(...way);
    else if (code === "Enter" || code === "NumpadEnter") {
      if (!repeat) select();
    } else if (code === "Backspace" || code === "Escape") {
      if (!repeat) back();
    } else return false;
    return true;
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text && top().screen.field?.submit(text)) input.value = "";
    if (!box.inert) draw();
  };
  input.onfocus = releaseControls;
  input.onkeydown = (e) => {
    e.stopPropagation();
    const leave =
      e.code === "Escape" ||
      (e.code === "Backspace" && !input.value && !e.repeat);
    if (leave) {
      e.preventDefault();
      back();
    } else if (e.code === "ArrowUp" || e.code === "ArrowDown") {
      e.preventDefault();
      step(...steps[e.code]);
    }
  };
  input.onkeyup = (e) => e.stopPropagation();
  // A button must not take the focus, or Space would press it again.
  box.onpointerdown = (e) => {
    if (e.target !== input && e.pointerType === "mouse") e.preventDefault();
  };
  box.onmousedown = (e) => {
    if (e.target !== input) e.preventDefault();
  };
  find<HTMLElement>(".select").onclick = select;
  find<HTMLElement>(".back").onclick = back;

  return {
    open,
    close,
    show,
    back,
    key,
    draw,
    click(button: number) {
      if (button === 2) back();
      else if (button === 0 && !top().screen.field) select();
    },
    scroll(by: number) {
      turned = Math.sign(by) === Math.sign(turned) ? turned + by : by;
      if (Math.abs(turned) < notch) return;
      step(0, Math.sign(turned));
      turned = 0;
    },
    tick(now: number) {
      if (box.inert) return;
      if (!allowed()) close();
      else if (now - drawnAt > redrawTime) draw();
    },
    get shown() {
      return !box.inert;
    },
  };
}
