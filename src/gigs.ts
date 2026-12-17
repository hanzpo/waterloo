import map from "./gig-stops.json" with { type: "json" };

// The driving and delivery gigs. The server and the browser share the stops,
// the distances and the fares.
export type GigKind = "ride" | "food";
export interface Trip {
  kind: GigKind;
  from: string;
  to: string;
  at: number;
}
interface Point {
  x: number;
  z: number;
}

// Kinds of shop whose food can be delivered.
export const paidKinds = new Set(["kitchen", "noodle", "oven", "pub", "tea"]);

// Where a car stops for a place, where a person waits at the kerb, and where
// they wait at the door.
export const stops = new Map(
  Object.entries(map.stops as Record<string, number[]>).map(
    ([id, [x, z, u, v, s, t]]) => [
      id,
      { car: { x, z }, kerb: { x: u, z: v }, door: { x: s, z: t } },
    ],
  ),
);
export const counters = new Map(
  Object.entries(map.counters as Record<string, number[]>).map(
    ([key, [x, z]]): [string, Point] => [key, { x, z }],
  ),
);

const rates = {
  ride: { base: 5, metre: 0.015 },
  food: { base: 5, metre: 0.018 },
};
// No car in the game is faster than this, in metres each second.
const topSpeed = 45;
const tips = [0, 0, 0, 0, 0.1, 0.2];

// In a straight line, or undefined if there is no such trip.
export function tripLength(kind: string, from: string, to: string) {
  const start =
      kind === "ride"
        ? stops.get(from)?.car
        : kind === "food"
          ? counters.get(from)
          : undefined,
    end = stops.get(to)?.[kind === "ride" ? "car" : "door"];
  if (!start || !end || (kind === "ride" && from === to)) return;
  return Math.hypot(end.x - start.x, end.z - start.z);
}
export const fare = (kind: GigKind, metres: number) =>
  Math.round((rates[kind].base + rates[kind].metre * metres) * 4) / 4;
export const tipFor = (pay: number, stars: number) =>
  Math.round(pay * tips[stars] * 4) / 4;
export const leastTime = (metres: number) => (metres / topSpeed) * 1000;

export const labelPay = 0.5;
export const labelLimit = 24;
export const labelRest = 25000;
