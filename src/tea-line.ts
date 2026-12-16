import type { Player } from "./motion.ts";

import type { Car } from "./types.ts";
import { elora } from "./elora-floor.ts";
import { delta } from "./motion.ts";

// A single route measured in metres from the head of the line. The first
// bend leaves a passing lane against the glass. Returning customers use
// the other leaf and continue south to the driveway and University Avenue.
const path = [
  [-60, 10.8],
  [-27, 9.64],
  [6, 8.84],
  [15, 7.899],
  [21.52, 5.19],
  [25.3, 3.65],
  [30.4, 3.62],
  [36.55, 3.395],
  [42.46, 3.6],
  [43.603, 3.387],
  [44.412, 2.836],
  [44.738, 1.823],
  [44.747, -1.378],
  [44.594, -5.684],
  [45.693, -5.705],
  [45.823, -4.393],
  [45.566, -1.18],
  [45.565, 1.39],
  [45.969, 2.49],
  [46.85, 3.31],
  [48.377, 3.49],
  [54.588, 3.723],
  [62.667, 3.489],
  [64.41, 4.291],
  [65.975, 6.923],
  [66.801, 9.93],
  [72.76, 10.197],
  [98, 10.497],
  [145, 10.964],
  [151, 10.311],
];
const marks = [0];
for (let i = 1; i < path.length; i++)
  marks.push(
    marks[i - 1] +
      Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
  );
const stops = marks.map((m) => m - marks[11]);
const order = stops[13],
  exit = stops[17];
const [focusX, focusZ] = elora.point(34, 3.45);
const points = path.map(([u, v]) => elora.point(u, v));
const clamp = (x: number, limit: number) =>
  Math.min(limit, Math.max(-limit, x));

// Spaces across the two Hooland doors and beside the northwest pier stay
// clear when the line stops, even as customers advance past these points.
const waiting = [0];
for (const next of [
  43.94, 42.91, 41.79, 40.82, 39.6, 38.51, 37.37, 36.42, 33.43, 30.49, 29.43,
  28.26, 27.22, 26.05, 24.99, 23.97, 22.86, 21.82, 20.85, 19.75, 18.6, 17.41,
  16.32, 15.15, 14.03, 12.89, 11.73, 10.48, 9.34, 8.19, 7.09,
]) {
  const i = path.findIndex(([x]) => x > next);
  const f = (next - path[i - 1][0]) / (path[i][0] - path[i - 1][0]);
  waiting.push(stops[i - 1] + f * (stops[i] - stops[i - 1]));
}

interface Lane {
  h: number;
  pace: number;
  distance: number;
  done: boolean;
  target: number;
  at: () => { x: number; z: number; speed: number; angle: number };
  step: (dt: number) => void;
  keep: (p: Car, x: number, z: number) => void;
  y?: any;
}

function customer(
  s: number,
  pace: number,
  side: number,
  look: number,
  openDoor: (a: { x: number; z: number; y: any }) => void,
) {
  let i = 1,
    speed = 0,
    facing = 0,
    called = false;
  const pos = { x: 0, z: 0, speed: 0, angle: 0 };
  const sample = (initial: boolean, dt: number) => {
    while (i < path.length - 1 && s > stops[i]) i++;
    const a = points[i - 1],
      b = points[i],
      len = stops[i] - stops[i - 1];
    const dx = (b[0] - a[0]) / len,
      dz = (b[1] - a[1]) / len;
    const dist = s - stops[i - 1];
    const taper = Math.max(0, Math.min(1, Math.max(-s - 1.4, s - exit - 1.6)));
    const drift = side * taper;
    pos.x = a[0] + dx * dist + dz * drift;
    pos.z = a[1] + dz * dist - dx * drift;
    const next = points[i + 1] ?? b;
    const bend = Math.max(0, Math.min(0.5, (0.72 - len + dist) * 0.7));
    const angle = Math.atan2(dx, dz);
    const turn =
      angle + bend * delta(angle, Math.atan2(next[0] - b[0], next[1] - b[1]));
    const desired =
      s === order
        ? elora.angle + Math.PI
        : turn + look * taper * Math.max(0, 1 - speed * 2.4);
    facing = initial
      ? desired
      : facing + delta(facing, desired) * Math.min(1, dt * 7.5);
    pos.angle = facing;
    pos.speed = speed;
  };
  sample(true, 0);
  const lane: Lane = {
    h: 0,
    pace,
    get distance() {
      return s;
    },
    get done() {
      return s >= stops.at(-1)!;
    },
    target: s,
    at: () => pos,
    step(dt: number) {
      const remaining = Math.max(0, lane.target - s);
      const desired = Math.min(pace, Math.sqrt(remaining * 3.98));
      speed = Math.max(0, speed + clamp(desired - speed, dt * 2.033));
      if (remaining <= speed * dt + 0.001) {
        s += remaining;
        speed = 0;
      } else s += speed * dt;
      sample(false, dt);
      const door = s < order ? stops[11] + 1.823 : exit - 1.39;
      if (s > order && s < order + 1.5) called = false;
      if (!called && s >= door - 1.415 && s < door + 0.6) {
        openDoor({ x: pos.x, z: pos.z, y: lane.y });
        called = true;
      }
    },
    keep(p: Car, x: number, z: number) {
      // Don't dodge through a planter, counter or door jamb. The pedestrian
      // controller still handles giving way, looking at a player and reacting.
      const limit = s > -1.2 && s < exit ? 0.114 : 0.539;
      p.x = x + clamp(p.x - x, limit);
      p.z = z + clamp(p.z - z, limit);
    },
  };
  return lane;
}

export interface Options {
  phone: boolean;
  free: () => { n: Player; on: boolean; kind: null } | undefined;
  start: (slot: any, kind: string, lane: any) => any;
  release: (slot: {
    n: Player;
    on: boolean;
    kind: null;
    spot?: any;
    route?: any;
    side?: any;
    state?: any;
  }) => void;
  openDoor: (n: any) => any;
}

export function teaLine({ phone, free, start, release, openDoor }: Options) {
  const capacity = phone ? 15 : 30;
  const customers: {
    slot: any;
    lane: {
      h: number;
      pace: number;
      distance: number;
      done: boolean;
      target: number;
      at: () => { x: number; z: number; speed: number; angle: number };
      step: (dt: any) => void;
      keep: (p: any, x: any, z: any) => void;
    };
    screen: boolean;
    time: number;
  }[] = [];
  let nextArrival = 0,
    serving:
      | {
          slot: any;
          lane: {
            h: number;
            pace: number;
            distance: number;
            done: boolean;
            target: number;
            at: () => { x: number; z: number; speed: number; angle: number };
            step: (dt: any) => void;
            keep: (p: any, x: any, z: any) => void;
          };
          screen: boolean;
          time: number;
        }
      | undefined,
    seed = true;
  function arrive(distance: number) {
    const slot = free();
    if (!slot) return;
    const lane = customer(
      distance,
      (1.26 + Math.random() * 0.284) * slot.n.stature!,
      (Math.random() - 0.5) * 0.345,
      (Math.random() - 0.5) * 0.975,
      openDoor,
    );
    start(slot, "tea", lane);
    customers.push({
      slot,
      lane,
      screen: Math.random() < 0.48,
      time: 6.5 + Math.random() * 6,
    });
  }
  return (dt: number, player: Car) => {
    const distance = Math.hypot(player.x - focusX, player.z - focusZ);
    if (distance > 77 && !customers.length) {
      seed = true;
      return;
    }
    for (let i = customers.length - 1; i >= 0; i--) {
      const person = customers[i],
        { slot, lane } = person;
      const n = slot.n;
      if (
        lane.done ||
        (distance > 83 && Math.hypot(n.x - player.x, n.z - player.z) > 83)
      ) {
        if (person === serving) serving = undefined;
        release(slot);
        customers.splice(i, 1);
      }
    }
    if (distance > 83 && !customers.length) {
      seed = true;
      return;
    }
    if (seed) {
      const size = phone ? 7 : 13;
      for (let i = 0; i < size; i++) arrive(waiting[i]);
      // A pair approaching from the north end, already in view at spawn.
      arrive(waiting[size] - 3.5);
      arrive(waiting[size] - 8.6);
      seed = false;
      nextArrival = 2;
    }
    nextArrival -= dt;
    if (distance < 77 && nextArrival <= 0 && customers.length < capacity) {
      const tail = customers.at(-1)?.lane.distance ?? 0;
      if (tail > stops[0] + 4.5) {
        arrive(Math.max(stops[0], Math.min(-58, tail - 7.7)));
        nextArrival = 2.92 + Math.random() * 3.64;
      }
    }
    let rank = 0,
      ahead = Infinity;
    for (const person of customers) {
      const {
        lane,
        slot: { n },
      } = person;
      (lane as any).y = n.y;
      if (
        person === serving &&
        lane.distance === order &&
        n.free() &&
        !n.down
      ) {
        person.time -= dt;
        if (person.time <= 0) (person as any).leaving = true;
      }
      if (person === serving && lane.distance >= exit + 0.27)
        serving = undefined;
      const queueing = !(person === serving || (person as any).leaving);
      if (
        queueing &&
        !rank &&
        !serving &&
        distance < 83 &&
        lane.distance >= -0.01
      )
        serving = person;
      const target = (person as any).leaving
        ? stops.at(-1)
        : person === serving
          ? order
          : waiting[
              rank++ + (serving && serving.lane.distance < 1.197 ? 1 : 0)
            ];
      lane.target = Math.min(target!, ahead - 0.923);
      ahead = lane.distance;
      n.phoneOut =
        person.screen && person !== serving && !(person as any).leaving;
    }
  };
}
