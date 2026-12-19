import type { Turn } from "./gps-route.ts";
import type { MapPlace } from "./large-map.ts";
import type { Player } from "./motion.ts";
import { distance } from "./places.ts";

const lines = {
  straight: "M12 21V4M6 10l6-6 6 6",
  turn: "M7 21V12a4 4 0 0 1 4-4h8M14 3l5 5-5 5",
  slight: "M9 21v-6.5L17.5 6M10.5 5.5H18V13",
  sharp: "M7 21V4l10.5 10.5M18 7.5V15h-7.5",
  back: "M17 21V9A5 5 0 0 0 7 9v8M3 13l4 4 4-4",
};
const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

function icon({ type, angle }: Turn) {
  if (type === "roundabout")
    return svg(
      `<circle cx="12" cy="12" r="4"/><path d="M12 22v-6"/><path d="M12 8V2M9 5l3-3 3 3" transform="rotate(${Math.round(angle / 15) * 15} 12 12)"/>`,
    );
  const [first, side = first] = type.split(" ");
  const line =
    type === "back"
      ? lines.back
      : first === "slight"
        ? lines.slight
        : first === "sharp"
          ? lines.sharp
          : lines.turn;
  return svg(
    `<path d="${line}"${side === "left" ? ' transform="matrix(-1 0 0 1 24 0)"' : ""}/>`,
  );
}

const ordinals = ["", "first", "second", "third", "fourth", "fifth", "sixth"];
function words({ type, name, exit }: Turn) {
  if (type === "roundabout")
    return name || "Take the " + (ordinals[exit!] ?? "next") + " exit";
  if (name) return name;
  if (type === "back") return "Make a U-turn";
  return (
    (type.startsWith("slight") ? "Keep " : "Turn ") + type.split(" ").at(-1)
  );
}

function length(metres: number) {
  if (metres >= 1000) return (metres / 1000).toFixed(1) + " km";
  const step = metres > 300 ? 50 : metres > 30 ? 10 : 5;
  return Math.max(step, Math.round(metres / step) * step) + " m";
}

// The card at the top of the screen: the next turn, how far it is, and the
// place at the end. Close to the place, an arrow points straight at it.
export function gpsCard(box: HTMLElement) {
  box.innerHTML =
    "<i></i><div><strong></strong><span></span></div><p><b></b><em></em></p>";
  const $ = (key: string) => box.querySelector<HTMLElement>(key)!;
  const art = $("i"),
    far = $("strong"),
    street = $("span"),
    end = $("p"),
    name = $("b"),
    left = $("em");
  const shown = new Map<HTMLElement, string>();
  function put(at: HTMLElement, text: string, html = false) {
    if (shown.get(at) === text) return;
    shown.set(at, text);
    if (html) at.innerHTML = text;
    else at.textContent = text;
  }
  const pointer = svg('<path class="fill" d="M12 2.5 19 21l-7-4-7 4Z"/>');

  return (
    target: MapPlace | null,
    player: Player,
    yaw: number,
    next: { left: number; turn: Turn | undefined; metres: number } | null,
  ) => {
    box.hidden = !target;
    if (!target) return;
    const straight = distance(target, player),
      rise = (target.y ?? player.y) - player.y,
      floor = rise > 1.85 ? "Upstairs" : rise < -1.85 ? "Downstairs" : "";
    const direct = !next || next.left < 12 || straight < 12;
    end.hidden = direct;
    if (direct) {
      const angle =
        Math.atan2(target.x - player.x, -(target.z - player.z)) + yaw;
      put(art, pointer, true);
      art.style.rotate = Math.round((angle * 180) / Math.PI) + "deg";
      put(far, length(straight));
      put(
        street,
        floor ? target.name + ", " + floor.toLowerCase() : target.name,
      );
      return;
    }
    const { turn } = next;
    art.style.rotate = "";
    put(art, turn ? icon(turn) : svg(`<path d="${lines.straight}"/>`), true);
    put(far, length(next.metres));
    put(street, turn ? words(turn) : "Go straight");
    put(name, target.name);
    put(left, length(next.left));
  };
}
