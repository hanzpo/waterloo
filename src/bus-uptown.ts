import type { BusLine, LineBus } from "./road-types.ts";
import type { Run } from "./ion.ts";
import { campusAspect, campusBars } from "./campus-signals.ts";
import { kingJunctionBars } from "./king-junction-sites.ts";
import {
  junctionAspect,
  universityEastBars,
} from "./king-university-signals.ts";
import { streetSignals } from "./ion-uptown-signals.ts";
import { allenSignals } from "./allen-wire-signals.ts";
import { hospital } from "./hospital-platform.ts";

const { point, dx, dz } = hospital;

function king(key: string, south: number[], north: number[]): Bar[] {
  return [
    [key, 0, ...point(...(south as [number])), dx, dz, 0],
    [key, 0, ...point(...(north as [number])), -dx, -dz, 0],
  ];
}

// Signal, column, stop line, inward normal and distance to clear.
// The northbound King lane meets the Spur rails before the painted line at the square.
const bars: Bar[] = [
  ["erbCaroline", 0, 1003.56, 1341.35, 1, -0.09, 62],
  ["erbCaroline", 1, 1030.45, 1316.29, 0.07, 1, 54],
  ["erbCaroline", 1, 1040.42, 1367.41, -0.07, -1, 71],
  ["erbKing", 0, 1277.4, 1346.9, -0.24, 0.97, 46],
  ["erbKing", 0, 1275.8, 1374.6, 0.24, -0.97, 46],
  ["kingWillis", 0, 1229.8, 1517.1, -0.22, 0.975, 46],
  ["kingWillis", 0, 1227.4, 1545.5, 0.24, -0.97, 46],
  ["kingWilliam", 0, 1172, 1731.7, -0.255, 0.967, 50],
  ["kingWilliam", 0, 1177.6, 1760, -0.398, -0.917, 48],
  ["kingWilliam", 1, 1158.2, 1756, 0.92, -0.39, 50],
  ["carolineWilliam", 0, 1065.3, 1768.7, 0.05, 1, 44],
  ["carolineWilliam", 1, 1087, 1782.6, -0.91, 0.41, 44],
  ["kingJohn", 0, 1322.4, 2101.6, 0.42, 0.91, 46],
  ["kingJohn", 0, 1348.6, 2121.3, -0.42, -0.91, 46],
  ["kingSpur", 0, 1252.92, 1443.37, -0.24, 0.97, 41],
  ["kingSpur", 0, 1242.23, 1490.4, 0.27, -0.96, 44],
  ["kingAllen", 0, 1255.67, 1953.44, 0.42, 0.91, 46],
  ["kingAllenNorth", 0, 1281.24, 1978.85, -0.42, -0.91, 41],
  ["kingUnion", 0, 1422.91, 2272.77, 0.63, 0.78, 0],
  ["kingUnion", 0, 1455.25, 2288.47, -0.63, -0.78, 0],
  ["kingUnion", 1, 1423.07, 2298.64, 0.78, -0.63, 47],
  ["kingUnion", 1, 1461.24, 2266.64, -0.78, 0.63, 48],
  ...king("kingMountHope", [-74.96, -7.31], [-53.19, 10.12]),
  ...king("kingPine", [80.22, -8.21], [113.17, 10.72]),
  ...king("kingHospital", [146.7, -6.8], [176.34, 10.37]),
  ...king("kingGarage", [232.38, -8.3], [256.19, 10.1]),
  ["kingGarage", 1, ...point(248.23, -16.87), dz, -dx, 49],
  ...king("kingKci", [391.66, -8.36], [418.81, 6.36]),
  ...king("kingAgnes", [645.84, -4.59], [668.53, 8.56]),
  ...king("kingWellington", [828.38, -2.1], [875.17, 16.4]),
  ...universityEastBars,
  ...kingJunctionBars,
  ...campusBars,
];

type Bar = [
  key: string,
  column: number,
  x: number,
  z: number,
  dx: number,
  dz: number,
  clear: number,
];

interface Approach {
  key: string;
  column: number;
  at: number;
  clear: number;
  depart: number;
}

const reach = 9,
  size = 64;
const cell = (x: number, z: number) =>
  Math.floor(x / size) + "," + Math.floor(z / size);
const cells = new Map<string, Bar[]>();
for (const bar of bars) {
  const [, , x, z] = bar;
  const near = new Set<string>();
  for (const a of [-reach, reach])
    for (const b of [-reach, reach]) near.add(cell(x + a, z + b));
  for (const key of near) {
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(bar);
  }
}

const approaches = new WeakMap<object, Approach[]>();
function locate(line: BusLine) {
  const result: Approach[] = [];
  const { x, z, arc } = line;
  for (let i = 0; i + 1 < x.length; i++) {
    const near = cells.get(cell(x[i], z[i]));
    if (!near) continue;
    for (const [key, column, u, v, dx, dz, clear] of near) {
      const a = u - x[i],
        b = v - z[i];
      if (Math.abs(a) > reach || Math.abs(b) > reach) continue;
      const start = a * dx + b * dz;
      const end = (u - x[i + 1]) * dx + (v - z[i + 1]) * dz;
      if (start < 0 || end >= 0 || Math.abs(a * dz - b * dx) > 5) continue;
      const length = arc[i + 1] - arc[i];
      if (start - end < length * 0.7) continue;
      let at = arc[i] + (length * start) / (start - end) - 7;
      // The front door must reach a near-side pad even if the bike rack
      // extends onto the stripe. Finish the stop before obeying the light.
      let j = i;
      while (j && arc[j] > at) j--;
      let depart = line.time[j];
      for (const stop of line.stops) {
        const pad = arc[stop.sample];
        if (Math.abs(at - pad) < 4) {
          at = pad + 0.005;
          depart = stop.arrival + stop.hold;
          break;
        }
      }
      result.push({ key, column, at, clear, depart });
    }
  }
  approaches.set(line, result);
  return result;
}

function controls(bus: LineBus, trips: Run[]) {
  if (!trips?.[0]?.line?.allenAt) return;
  return approaches.get(bus.line) ?? locate(bus.line);
}

function light(bar: Approach, clock: number, trips: Run[]) {
  const state =
    campusAspect(bar.key, clock) ??
    junctionAspect(bar.key, clock) ??
    allenSignals(clock, trips)[bar.key] ??
    streetSignals(clock, trips)[bar.key];
  return state[bar.column];
}

// A player can arrive while a bus due on the far side would still be
// waiting. Place it at the last approach knot before it becomes visible.
export function queueUptownBus(bus: LineBus, clock: number, trips: Run[]) {
  const list = controls(bus, trips);
  if (!list) return;
  bus.stoppingAt = undefined;
  for (const bar of list) {
    const distance = bus.travel - bar.at;
    if (distance <= 0 || distance > bar.clear || light(bar, clock, trips) === 2)
      continue;
    const { lap } = bus.line;
    const delay = clock - bus.phase - bar.depart;
    bus.delay = delay - lap * Math.floor(delay / lap);
    bus.line.sample(bus, clock);
    return;
  }
}

export function uptownBusSpeed(bus: LineBus, clock: number, trips: Run[]) {
  const list = controls(bus, trips);
  if (!list) return Infinity;
  let gap = Infinity,
    stop: Approach | undefined;
  for (const bar of list) {
    const d = bar.at - bus.travel;
    if (d < -0.1 || d > 68 || d >= gap) continue;
    const aspect = light(bar, clock, trips);
    if (aspect === 2) continue;
    // A bus first seen on amber can already be slowing down. One just
    // leaving a near-side stop can still wait for the next green.
    if (
      aspect === 1 &&
      bus.step > 0 &&
      bus.v > Math.max(0.14, 1.8 * bus.step) &&
      bus.stoppingAt !== bar &&
      d <= (bus.v * bus.v) / 5.2 + bus.v * 0.2
    )
      continue;
    gap = d;
    stop = bar;
  }
  bus.stoppingAt = stop;
  if (!stop) return Infinity;
  const remaining = Math.max(0, gap);
  return Math.max(
    Math.sqrt(3.4 * remaining),
    Math.min(bus.v - 2.65 * (bus.step ?? 0), Math.sqrt(5.6 * remaining)),
  );
}
