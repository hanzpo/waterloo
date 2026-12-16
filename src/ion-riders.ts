import { boardingCentre, deck, length, location, point } from "./island.ts";
import { ionDoors } from "./ion-model.ts";
import { campusDwell } from "./rail.ts";

export const doorStations = ionDoors.map((d) => boardingCentre + d.center);
export const doorsOpen = 2.16,
  doorsWarn = campusDwell - 3.86,
  gatherLead = 62,
  gatherLast = 9,
  walkLane = 1.8,
  inside = 2.95;

const platformSide = (direction: number) => (direction > 0 ? -1 : 1);
export const platformPoint = (direction: number, s: number, r: number) =>
  point(s, platformSide(direction) * r);
export const platformEnds = [
  { s: 0, lane: 5, point: point(0, 0) },
  { s: length, lane: length - 5, point: point(length, 0) },
];

export function trackFacing(direction: number) {
  const [x, z] = platformPoint(direction, 30, 0),
    [u, v] = platformPoint(direction, 30, 1);
  return Math.atan2(u - x, v - z);
}

// Inside an open car the floor is level with the boarding deck.
export function carFloor(x: number, z: number) {
  const [s, r] = location(x, z);
  return s > 0 && s < length && Math.abs(r) > 2.1 ? deck : undefined;
}

// Keep anyone who steps aside on the deck clear of the platform edge.
export function keepOnDeck(p: { x: number; z: number }, x: number, z: number) {
  const [s, r] = location(x, z);
  if (s < 0 || s > length || Math.abs(r) > 2.1) return;
  const [u, v] = location(p.x, p.z);
  if (Math.abs(v) <= 1.95) return;
  [p.x, p.z] = point(u, Math.sign(v) * 1.95);
}

// The parts of a train run that matter to people on the platform.
export interface Trip {
  direction: number;
  stop: string | null;
  seconds: number;
  cycle: number;
  accepting: boolean;
  warning?: boolean;
  open?: number;
  until(stop: string): number;
}

function serviceAt(trip: Trip): { arriving: number; dwell: number | null } {
  if (trip.stop === "uw")
    return { arriving: 0, dwell: campusDwell - trip.seconds };
  return { arriving: trip.until("uw"), dwell: null };
}

export function nextService(trips: Trip[], direction: number) {
  let best: { arriving: number; dwell: number | null; trip: Trip } | null =
      null,
    when = Infinity;
  for (const trip of trips) {
    if (trip.direction !== direction) continue;
    const at = serviceAt(trip);
    if (at.dwell !== null) return { trip, ...at };
    if (at.arriving < when) {
      when = at.arriving;
      best = { trip, ...at };
    }
  }
  return best;
}

export const alightAt = (i: number) => doorsOpen + 0.45 + 0.85 * i;
export const boardAt = (i: number) => doorsOpen + 4.3 + 0.9 * i;
export const canBoard = (dwell: number, walk: number) =>
  dwell + walk < doorsWarn - 0.4;

export function waitingSpots(direction: number) {
  const spots: {
    x: number;
    z: number;
    s: number;
    door: number;
    direction: number;
  }[] = [];
  for (const s of doorStations)
    for (const [ds, r] of [
      [-1.6, 1.15],
      [1.7, 1.4],
      [-2.5, 1.3],
      [0.95, 1.1],
      [2.6, 1.2],
    ]) {
      const along = s + ds * Math.sign(s - boardingCentre);
      const [x, z] = platformPoint(direction, along, r);
      spots.push({ x, z, s: along, door: s, direction });
    }
  return spots;
}
