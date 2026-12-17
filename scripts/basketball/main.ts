import { loadBasketball } from "../../src/basketball-motion.ts";
import { Basketball, type Play, type Result } from "../../src/basketball.ts";
import type { Flight } from "../../src/basketball-flight.ts";
import type { Move } from "../../src/basketball-motion.ts";
import { setup } from "./scene.ts";
import { pac } from "./court.ts";
import { courtAudio } from "./sound.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const buttons: [title: string, items: [key: string, id: string][]][] = [
  [
    "Pass",
    [
      ["F", "chest"],
      ["B", "bounce"],
      ["O", "overhead"],
    ],
  ],
  [
    "Finish",
    [
      ["Space", "jumper"],
      ["I", "pullup"],
      ["L", "layup"],
      ["K", "dunk"],
    ],
  ],
  [
    "Possession",
    [
      ["J", "idle"],
      ["M", "walk"],
      ["Y", "sizeup"],
      ["N", "protect"],
      ["U", "hold"],
    ],
  ],
  [
    "Handle",
    [
      ["C", "quick"],
      ["X", "switch"],
      ["V", "wrap"],
      ["Z", "pound"],
      ["H", "split"],
    ],
  ],
  [
    "Attack",
    [
      ["W", "102_13"],
      ["A", "102_03"],
      ["D", "102_04"],
      ["Q", "102_11"],
      ["E", "102_15"],
      ["S", "102_31"],
      ["G", "102_20"],
      ["T", "102_29"],
    ],
  ],
];
const groups = [
  "Handles",
  "Attacking",
  "Passing",
  "Finishing",
  "Footwork",
  "Defense",
];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text: string) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};

async function main() {
  const lib = await loadBasketball();
  const view = await setup(document.querySelector("canvas")!, lib);
  const playSound = courtAudio($("sound"));
  const game = new Basketball(lib, {
    ...pac,
    onEvent: (type, speed) => {
      if (playing) playSound(type, speed);
    },
  });
  let selected = "quick",
    playing = true,
    visible: string[] = [],
    lastPlay: Play | null = null,
    lastFlight: Flight | null | undefined = null,
    lastResult: Result | null = null;
  const shortcuts = new Map<string, string>();
  const rows = new Map<string, HTMLButtonElement>();
  const actionRows = new Map<string, HTMLButtonElement>();
  const change = (node: HTMLElement, label: string) => {
    if (node.textContent !== label) node.textContent = label;
  };
  const mark = (node: HTMLElement, state: boolean) =>
    state
      ? node.setAttribute("aria-current", "true")
      : node.removeAttribute("aria-current");
  const duration = (t: number) => t.toFixed(2) + " s";
  function title(clip: Move) {
    if (!$<HTMLInputElement>("mirror").checked) return clip.title;
    const other: Record<string, string> = {
      left: "right",
      right: "left",
      Left: "Right",
      Right: "Left",
    };
    return clip.title.replace(/\b(left|right)\b/gi, (word) => other[word]);
  }
  function run(value: boolean) {
    playing = value;
    $("toggle").setAttribute("aria-label", playing ? "Pause" : "Play");
    $("toggle")
      .querySelector("path")!
      .setAttribute(
        "d",
        playing ? "M4 2h4v16H4zm8 0h4v16h-4z" : "M4 2v16L18 10Z",
      );
  }
  function activate(live: boolean) {
    $("play").setAttribute("aria-pressed", String(live));
    $("review").setAttribute("aria-pressed", String(!live));
    $("practice").hidden = !live;
    $("library").hidden = live;
    $("restart").textContent = live ? "Reset" : "Replay";
    $("outcome").hidden = true;
    lastResult = null;
    view.reset();
    run(true);
  }
  function practice() {
    game.reset();
    activate(true);
  }
  function choose(id: string) {
    selected = id;
    game.review(id, $<HTMLInputElement>("mirror").checked);
    activate(false);
    for (const [name, row] of rows) mark(row, name === id);
    rows.get(id)?.scrollIntoView({ block: "nearest" });
  }
  function list() {
    const query = $<HTMLInputElement>("search").value.trim().toLowerCase();
    $("list").replaceChildren();
    rows.clear();
    visible = [];
    for (const group of groups) {
      const items = [...lib.clips.values()].filter(
        (c) =>
          c.group === group &&
          [c.id, title(c), c.group].join(" ").toLowerCase().includes(query),
      );
      if (!items.length) continue;
      $("list").append(el("h2", group));
      for (const m of items) {
        const row = el("button", title(m));
        row.className = "row";
        row.append(el("span", duration(m.duration)));
        row.addEventListener("click", () => choose(m.id));
        mark(row, m.id === selected);
        $("list").append(row);
        rows.set(m.id, row);
        visible.push(m.id);
      }
    }
    if (!visible.length) $("list").append(el("p", "No moves found"));
  }
  function action(id: string, timed = false, bank = false) {
    if (!game.canRequest(id)) return;
    run(true);
    $("outcome").hidden = true;
    game.request(id, { timed, bank });
  }
  for (const [title, items] of buttons) {
    $("actions").append(el("h2", title));
    for (const [key, id] of items) {
      const button = el(
        "button",
        id === "hold" ? "Pick up ball" : lib.clips.get(id)!.title,
      );
      button.className = "row";
      button.append(el("kbd", key));
      if (key === "Space") {
        button.addEventListener("pointerdown", (event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          action(id, true, event.shiftKey);
        });
        button.addEventListener("lostpointercapture", () => game.releaseShot());
        button.addEventListener("click", (event) => {
          if (!event.detail) action(id);
        });
      } else button.addEventListener("click", () => action(id));
      $("actions").append(button);
      shortcuts.set(key === "Space" ? key : "Key" + key, id);
      actionRows.set(id, button);
    }
  }
  function restart() {
    if (game.live) practice();
    else {
      game.seek(0);
      view.snap();
      run(true);
    }
  }
  function toggle() {
    if (!playing && game.time >= game.duration) game.seek(0);
    run(!playing);
  }
  function step(direction: number) {
    if (!visible.length) return;
    choose(
      visible[
        (visible.indexOf(selected) + direction + visible.length) %
          visible.length
      ],
    );
  }
  $("total").textContent = String(lib.clips.size);
  $("play").addEventListener("click", practice);
  $("review").addEventListener("click", () => choose(selected));
  $("look").addEventListener("click", view.newLooks);
  $("camera").addEventListener("click", view.reset);
  $("restart").addEventListener("click", restart);
  $("toggle").addEventListener("click", toggle);
  $("mirror").addEventListener("change", () => {
    const time = game.time;
    game.review(selected, $<HTMLInputElement>("mirror").checked);
    game.seek(time);
    list();
  });
  $("search").addEventListener("input", list);
  $("speed").addEventListener("change", () => $("speed").blur());
  $("seek").addEventListener("input", () => {
    run(false);
    game.seek(Number($<HTMLInputElement>("seek").value));
  });
  window.addEventListener("keydown", (e) => {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      (e.target as Element).matches("input[type=search],select")
    )
      return;
    if (
      e.code === "Space" &&
      (e.target as Element).matches("input[type=checkbox]")
    )
      return;
    const id = shortcuts.get(e.code);
    if (e.code === "KeyP" || (e.code === "Space" && !game.live)) {
      e.preventDefault();
      if (!e.repeat) toggle();
    } else if (e.code === "KeyR") restart();
    else if (game.live && id) {
      e.preventDefault();
      if (!e.repeat)
        action(id, e.code === "Space", e.code === "Space" && e.shiftKey);
    } else if (!game.live && (e.code === "ArrowDown" || e.code === "ArrowUp")) {
      e.preventDefault();
      step(e.code === "ArrowDown" ? 1 : -1);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" && game.live) game.releaseShot();
  });
  window.addEventListener("blur", () => game.releaseShot());
  function sync() {
    const { play, clip, live } = game;
    if (lastPlay !== play || lastFlight !== play.flight) {
      lastFlight = play.flight;
      $("marks").replaceChildren();
      for (const event of play.events) {
        const tick = el("i", "");
        tick.className = event.type;
        tick.style.left =
          (100 * (event.time - play.start)) / game.duration + "%";
        $("marks").append(tick);
      }
      if (play.shoot)
        $("sweet").style.width =
          (168 * play.halfWindow!) / (play.cue! - play.start) + "%";
      $<HTMLInputElement>("seek").max = String(game.duration);
      for (const [id, row] of actionRows) {
        mark(
          row,
          id === (clip.base ?? clip.id) && (id !== "hold" || game.picked),
        );
        row.disabled = live && !game.canRequest(id);
      }
      lastPlay = play;
    }
    if (game.result && game.result !== lastResult) {
      lastResult = game.result;
      const { error, made, halfWindow } = game.result;
      const label =
        error < -halfWindow ? "Early" : error > halfWindow ? "Late" : "On time";
      $("outcome").textContent = (made ? "Made" : "Missed") + " / " + label;
      $("outcome").hidden = false;
    }
    const name = live ? clip : lib.clips.get(selected)!;
    const receiver = play.arrival && game.clock >= play.arrival;
    change(
      $("title"),
      receiver
        ? "Receive and tuck"
        : live
          ? game.picked && name.held
            ? "Ball picked up"
            : name.title
          : title(name),
    );
    const queued = game.next ? lib.clips.get(game.next.id)!.title : "";
    const source = name.id.includes("_")
      ? "CMU " + name.id
      : name.held || name.sections || name.id === "walk"
        ? "Blended capture"
        : "Video capture";
    change(
      $("tag"),
      !live
        ? source
        : queued
          ? "Next / " + queued
          : "Player " + (game.carrier + 1),
    );
    const meter = game.meter;
    $("aim").hidden = meter == null;
    if (meter !== null) $("needle").style.left = meter * 84 + "%";
    $<HTMLInputElement>("seek").value = String(game.time);
    change($("time"), duration(game.time));
  }
  list();
  $("loading").hidden = true;
  $("info").hidden = false;
  let before = performance.now();
  view.start((now) => {
    const dt = Math.max(0, Math.min(0.084, (now - before) / 1000));
    before = now;
    if (playing) {
      if (!game.live && game.time >= game.duration - 1e-7) {
        if ($<HTMLInputElement>("repeat").checked) {
          game.seek(0);
          view.snap();
        } else if (visible.length) step(1);
        else run(false);
      }
      game.advance(dt * Number($<HTMLSelectElement>("speed").value));
    }
    sync();
    view.render(game, playing ? dt : 1);
  });
}

main().catch((error: Error) => {
  console.error(error);
  $("loading").hidden = false;
  $("loading").textContent = "Could not load practice. " + error.message;
});
