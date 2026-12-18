import { inCabin, riding } from "./activity.ts";
import { activity, game, p } from "./game.ts";
import { help } from "./key-help.ts";
import { $, plain } from "./page.ts";
import { heading } from "./player-camera.ts";
import { holding } from "./session.ts";
import { placeName } from "./whereabouts.ts";

let place = "",
  timer: ReturnType<typeof setTimeout>;
const seen = new Map<string, number>();

function announce(text: string) {
  const box = $("location"),
    now = performance.now();
  if (text !== place) {
    place = text;
    // Location and announcement have different lifetimes. A return trip can
    // reach the same room before the announcement can show again.
    box.dataset.current = text;
    if (now - (seen.get(text) ?? -Infinity) > 30000) {
      box.textContent = text;
      box.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(() => box.classList.remove("show"), 4000);
    }
  }
  seen.set(text, now);
}

export function drawHud() {
  game.map.tick(heading());
  announce(plain(placeName(p)));
  if (p.car) help("car");
  else if (p.board) help("board");
  const aboard = inCabin(p),
    driving = !!(p.board || p.car),
    busy = riding(p);
  $("rideCamera").hidden = !aboard;
  if (!aboard) $("rideCamera").ariaPressed = "false";
  for (const id of ["jump", "crouch", "items", "cell"]) $(id).hidden = busy;
  $("strike").hidden = busy || activity() === "lift" || holding(p);
  $("brake").hidden = $("speed").hidden = !driving;
  if (driving)
    $("speed").textContent =
      (p.car?.reverse ? "R  " : "") + Math.round(p.speed * 3.6) + " km/h";
}

let drawn = 0;
// Draws in the next frame in place of the next tenth of a second.
export const soon = () => (drawn = -100);
export function due(now: number) {
  if (now - drawn <= 100) return false;
  drawn = now;
  return true;
}

let shownHealth = -1;
export function drawHealth() {
  const value = Math.ceil(p.health);
  if (value === shownHealth) return;
  shownHealth = value;
  $("health").style.setProperty("--hp", String(value / 100));
  $("health").classList.toggle("low", value < 30);
}
