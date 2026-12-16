import type { Player } from "./motion.ts";
import { damp } from "./motion.ts";
import { clamp } from "./scalar.ts";

// Follows a person through a jump or a vault, so the landing fits the fall.
export type Flight = ReturnType<typeof flightState>;
export function flightState(p: Player) {
  let height = p.y,
    fall = 0,
    speed = 0,
    last = "ground";
  const flight = { running: false, landTime: 9, landDepth: 0, step };
  function step(p: Player, dt: number) {
    const rise = dt ? (p.y - height) / dt : 0;
    height = p.y;
    const now = p.state === "jump" || p.state === "vault" ? p.state : "ground";
    if (now === "jump") {
      if (last !== "jump") flight.running = last === "vault" || speed > 2.5;
      fall = damp(fall, rise, 18, dt);
      speed = damp(speed, p.speed, 6, dt);
    } else if (now === "ground") speed = p.speed;
    if (last !== "ground" && last !== now) {
      if (p.state !== "down") {
        flight.landTime = 0;
        flight.landDepth = clamp(-fall / 7, 0.5, 1);
        if (last === "vault") flight.running = true;
      }
      fall = 0;
    }
    last = now;
    flight.landTime += dt;
  }
  return flight;
}
