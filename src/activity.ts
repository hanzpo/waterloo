import type { Player } from "./motion.ts";

// What the player does right now. Exactly one applies, and the first match
// wins: a rider who holds a scooter on the train is on the train.
export type Activity =
  "train" | "bus" | "lift" | "tap" | "seat" | "car" | "board" | "down" | "foot";

export function activityOf(p: Player, lift: unknown): Activity {
  if (p.ion) return "train";
  if (p.bus) return "bus";
  if (lift) return "lift";
  if (p.tap) return "tap";
  if (p.seated?.kind === "campus") return "seat";
  if (p.car) return "car";
  if (p.board) return "board";
  return p.down ? "down" : "foot";
}

export const inCabin = (p: Player) => !!(p.ion || p.bus);
export const riding = (p: Player) =>
  !!(p.ion || p.bus || p.car || p.board || p.seated);
// The short moves onto and off a board.
export const mounting = (p: Player) =>
  p.state === "mount" || p.state === "dismount";
