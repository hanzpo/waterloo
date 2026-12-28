import { $, mouseFirst, touchUI } from "./page.ts";

const controlList = {
  walk: [
    ["W A S D", "Move"],
    ["Shift", "Run"],
    ["Space", "Jump"],
    ["C", "Crouch or switch transit view"],
    ["F", "Use, enter, exit"],
    ["R Click", "Punch"],
    ["G", "Wave"],
    ["J", "Jetpack"],
    ["Tab", "Items"],
    ["↑", "Phone"],
    ["/", "Chat"],
    ["M", "Map"],
    ["Esc", "Unlock cursor or pause"],
  ],
  car: [
    ["W", "Drive"],
    ["S", "Reverse"],
    ["A D", "Steer"],
    ["Space", "Brake"],
    ["E", "Horn"],
    ["[ ]", "Change station"],
    ["0", "Radio on or off"],
    ["V", "Game sound"],
    ["F", "Get out"],
  ],
  jet: [
    ["Space", "Fly up"],
    ["W A S D", "Steer"],
    ["J", "Take off jetpack"],
  ],
  board: [
    ["W", "Ride"],
    ["A D", "Steer"],
    ["S", "Brake"],
    ["F", "Get off"],
  ],
};
type Kind = keyof typeof controlList;
let timer: ReturnType<typeof setTimeout>;

const keyCaps = (keys: string) =>
  keys
    .split(" ")
    .map((k) => "<kbd>" + k + "</kbd>")
    .join("");
const row = ([keys, label]: string[]) =>
  "<dt>" + keyCaps(keys) + "</dt><dd>" + label + "</dd>";
const touchHelp =
  "<p>Slide your left thumb to move. Slide farther to run. Drag anywhere else to look around.</p>";

// Each list shows by itself only once on this device.
export function help(kind: Kind, again = false) {
  if (touchUI.matches && kind !== "walk") return;
  const box = $("help");
  if (box.dataset.kind === kind) return;
  const seen: string[] = JSON.parse(
    localStorage.getItem("seenControls") || "[]",
  );
  if (!again && seen.includes(kind)) return;
  box.dataset.kind = kind;
  box.innerHTML =
    (touchUI.matches
      ? touchHelp
      : "<dl>" + controlList[kind].map(row).join("") + "</dl>") +
    (mouseFirst.matches && "requestPointerLock" in $("game")
      ? ""
      : "<button>Got it</button>");
  box.hidden = false;
  const done = () => {
    clearTimeout(timer);
    box.hidden = true;
    delete box.dataset.kind;
    if (!seen.includes(kind))
      localStorage.setItem("seenControls", JSON.stringify([...seen, kind]));
  };
  box.querySelector("button")?.addEventListener("click", done);
  clearTimeout(timer);
  timer = setTimeout(done, 15000);
}
