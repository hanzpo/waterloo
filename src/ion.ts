import type { Object3D } from "three";
import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Bone } from "three";
import type { SceneMesh } from "./types.ts";
import type { Player } from "./motion.ts";
import type { Edge } from "./types.ts";

import type { Group } from "three";
import type { railLine } from "./rail.ts";

import { Vector3 } from "three";
import { asset } from "./asset.ts";
import { streetLine, streetRun, uptownDwell } from "./ion-uptown-route.ts";
import { allenLine } from "./ion-allen-route.ts";
import { ionModel } from "./ion-model.ts";
import {
  articulated,
  displacement,
  halfLength,
  campusDwell,
  parkDwell,
  parkTime as parkArrival,
  cruise,
  ramp,
} from "./rail.ts";
import { trainCode } from "./ride-code.ts";

export const headway = 106,
  northArrival = 64;
// Keep the UW crossing times fixed as the running lines extend beyond Uptown.
const approach = northArrival / 2 + 3 * headway;
const mod = (a: number, n: number) => a - Math.floor(a / n) * n;
export const gateTime = (t: number) =>
  mod(t + headway / 2, headway) - headway / 2;
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// The integral of a smooth speed change covers the distance at the mean
// of the endpoint speeds. Fit the open stretches to the schedule, holding
// the approach speeds fixed through switches, tight curves and UW gates.
function leg(from: number, to: number, marks: any) {
  let slow = 0,
    fast = 22;
  for (let j = 0; j < 40; j++) {
    const speed = (slow + fast) / 2;
    let duration = 0;
    for (let i = 1; i < marks.length; i++) {
      const [a, u = speed] = marks[i - 1],
        [b, v = speed] = marks[i];
      duration += (2 * (b - a)) / (u + v);
    }
    if (duration > to - from) slow = speed;
    else fast = speed;
  }
  let t = from;
  for (let i = 0; i < marks.length; i++) {
    const row = marks[i];
    row[1] ??= fast;
    if (i) {
      const [a, u] = marks[i - 1];
      t += (2 * (row[0] - a)) / (u + row[1]);
    }
    row[2] = t;
  }
  return (phase: number) => {
    if (phase <= from) return marks[0][0];
    if (phase >= to) return marks.at(-1)[0];
    let i = 1;
    while (phase > marks[i][2] && i < marks.length - 1) i++;
    const [a, u, start] = marks[i - 1],
      [, v, stop] = marks[i];
    const span = stop - start;
    const f = (phase - start) / span;
    return a + span * (u * f + (v - u) * f ** 3 * (1 - f / 2));
  };
}

function northRun(line: any, south: boolean, start: number) {
  // GRT 301 trips 168 and 299. Adjust the King leg for a 36 s cab
  // change without altering the running times either side of Research.
  const research = south ? -127.5 : -122.5;
  const northfield = south ? -330 : -350;
  const half = south ? 17.5 : 12.5;
  const { conestoga: c, northfield: n, research: r, station: uw } = line;
  const king = leg(start + 18, northfield - half, [
    [c, 0],
    [c + 21, 4.2],
    [c + 166, 4.2],
    [c + 246, 8.5],
    [line.kingTurn - 125, 8.5],
    [line.kingTurn - 45, 4.2],
    [line.kingTurn + 45, 4.2],
    [line.kingTurn + 125],
    [n - 565],
    [n - 430, 12.5],
    [line.northfieldTurn - 131, 12.5],
    [line.northfieldTurn - 38, 5.7],
    [n - 30, 5.7],
    [n, 0],
  ]);
  const spur = leg(northfield + half, research - 10, [
    [n, 0],
    [n + 78],
    [r - 78],
    [r, 0],
  ]);
  const campus = leg(research + 10, -campusDwell / 2, [
    [r, 0],
    [r + 75],
    [uw - 242],
    [uw - 117, cruise],
    [uw - (cruise * ramp) / 2, cruise],
    [uw, 0],
  ]);
  return {
    times: {
      conestoga: [start, 18],
      northfield: [northfield, half],
      research: [research, 10],
    },
    distance: (t: number) =>
      t < northfield ? king(t) : t < research ? spur(t) : campus(t),
    stop: (t: number) =>
      t < northfield - half
        ? "conestoga"
        : t < research - 10
          ? "northfield"
          : "research",
  };
}

const cabHold = 4;
// Every train uses the Conestoga platform beside the mall.
const mallSide = -1;

function kingRun(
  line: any,
  street: { start: number; time: number; distance: (phase: any) => any },
  south: boolean,
  end: number,
) {
  const start = street.distance(approach);
  const at = line.allen;
  // Follow the 20 s and 30 s stops on trips 168 and 299. The southbound
  // train negotiates two right-angle turns between Caroline and King.
  const time = south ? 399 : 381;
  const half = south ? 10 : 15;
  const arrive = leg(
    approach,
    time - half,
    south
      ? [
          [start, 4.2],
          [start + 26, 4.2],
          [start + 47],
          [start + 75, 4.5],
          [at - 43, 4.5],
          [at - 26],
          [at, 0],
        ]
      : [[start, 6.2], [start + 14], [at - 24], [at, 0]],
  );
  const visit = south ? 506.5 : 493.5;
  const platform = line.hospital;
  const through = leg(time + half, visit - 12.5, [
    [at, 0],
    [at + 65],
    [platform - 65],
    [platform, 0],
  ]);
  // Change cabs on the west track. The returning train takes the
  // crossover slowly before accelerating toward the island.
  const reverse = leg(
    visit + 12.5,
    end - cabHold,
    south
      ? [
          [platform, 0],
          [platform + 75],
          [line.turnback - 75],
          [line.turnback, 0],
        ]
      : [
          [platform, 0],
          [platform + 58],
          [platform + 135],
          [line.hospitalAt(265), 5.2],
          [line.hospitalAt(320), 5.2],
          [line.turnback, 0],
        ],
  );
  return {
    start,
    times: { allen: [time, half], hospital: [visit, 12.5] },
    stop: (t: number) => (t < (time + visit) / 2 ? "allen" : "hospital"),
    distance: (t: number) =>
      t < time ? arrive(t) : t < visit ? through(t) : reverse(t),
  };
}

function route(base: any, south: boolean, start: number, end: number) {
  const uptown = streetLine(base, south);
  const city = base.conestoga != null;
  const line = city ? allenLine(uptown, south) : uptown;
  const north = city ? northRun(line, south, start) : null;
  const parkTime = parkArrival(line);
  const street = streetRun(uptown, south, parkTime, approach);
  const king = city ? kingRun(line, street, south, end) : null;
  const terminal = south ? "willis" : "square";
  const times = {
    ...north?.times,
    uw: [0, campusDwell / 2],
    park: [parkTime, parkDwell / 2],
    [terminal]: [street.time, uptownDwell / 2],
    ...king?.times,
  };
  const middle = (parkTime + (campusDwell - parkDwell) / 2) / 2;
  return {
    line,
    north,
    king,
    times,
    parkTime,
    terminal,
    uptownTime: street.time,
    solve: articulated(line),
    stop(phase: number) {
      if (north && phase < -campusDwell / 2) return north.stop(phase);
      if (king && phase >= approach) return king.stop(phase);
      return phase > street.start ? terminal : phase > middle ? "park" : "uw";
    },
    distance(phase: number, stop: string, time: number, half: number) {
      if (north && phase < -campusDwell / 2) return north.distance(phase);
      if (king && phase >= approach) return king.distance(phase);
      if (stop === terminal) return street.distance(phase);
      return (
        (stop === "park" ? line.park : line.station) +
        displacement(phase - time, 2 * half)
      );
    },
  };
}

export interface Run {
  direction: number;
  side: number;
  destination: string;
  phase: number;
  parkTime: any;
  terminal: any;
  uptownTime: any;
  position: Vector3;
  solve: any;
  line: any;
  sample: (clock: number) => void;
  nextStop: () => string | undefined;
  phaseAt: (distance: number) => any;
  until: (stop: string, side?: number) => number;
  wrapped?: boolean;
  cycle?: number;
  code?: number;
  fade?: number;
  cabTurn?: number;
  distance?: any;
  stop?: any;
  open?: number;
  seconds?: number;
  accepting?: boolean;
  warning?: boolean;
  returnTrip?: ReturnType<typeof run>;
  model?: {
    group: Group;
    cars: Bone[];
    update: (
      joints: Vector3[],
      plusX?: number,
      minusX?: number,
      direction?: number,
    ) => void;
  };
  wasWarning?: any;
  speed?: number;
  visible?: boolean;
  d2?: number;
}

function run(
  route: any,
  direction: number,
  index: number,
  start: number,
  end: number,
) {
  const { times, north, terminal, parkTime, uptownTime } = route;
  const order = Object.keys(times).sort(
    (a, b) => direction * (times[a][0] - times[b][0]),
  );
  const period = end - start,
    offset = index * headway;
  return {
    direction,
    side: direction,
    destination: direction > 0 ? "Fairway" : "Conestoga",
    phase: 0,
    parkTime,
    terminal,
    uptownTime,
    position: new Vector3(),
    solve: route.solve,
    line: route.line,
    sample(clock: number) {
      const cycle = Math.floor((clock - offset - start) / period);
      const south = clock - offset - cycle * period;
      const phase = direction > 0 ? south : start + end - south;
      this.wrapped = Math.abs((cycle - this.cycle!) % 2) === 1;
      this.cycle = cycle;
      // A train runs its return trip after each turn. Number the train, so a
      // passenger or a parked scooter keeps one code for good.
      this.code =
        trainCode + 2 * index + (mod(cycle, 2) ^ ((direction < 0) as any));
      this.phase = phase;
      const boundary = Math.min(phase - start, end - phase);
      this.fade = north ? 0 : 1 - ease((boundary - 0.23) / 0.89);
      this.cabTurn =
        north && boundary < cabHold
          ? direction * ease((1 - boundary / cabHold) / 2)
          : 0;
      const stop = route.stop(phase);
      const [time, half] = times[stop];
      this.distance = route.distance(phase, stop, time, half);
      this.line.sample(this.distance, this.position);
      const q = direction * (phase - time);
      this.stop = Math.abs(q) <= half ? stop : null;
      this.side = this.stop === "conestoga" ? mallSide : direction;
      this.open = ease(
        Math.min((q + half - 0.74) / 1.42, (half - q - 1) / 1.55),
      );
      this.seconds = half - q;
      this.accepting = this.open === 1;
      this.warning = this.open > 0 && this.seconds < 3.86;
    },
    nextStop() {
      for (const stop of order)
        if (direction * (times[stop][0] - this.phase) > 0) return stop;
    },
    // Crossing controllers invert the same motion profile once at setup.
    phaseAt(distance: number) {
      if (!north) return;
      const { line } = route;
      let a: number, b: number, section: any;
      if (distance >= route.king.start) {
        if (distance === line.allen) return times.allen[0];
        if (distance === line.hospital) return times.hospital[0];
        a = approach;
        b = end;
        section = route.king;
      } else {
        if (distance < line.conestoga || distance > line.station) return;
        if (distance === line.station) return 0;
        for (const name of ["conestoga", "northfield", "research"])
          if (distance === line[name]) return times[name][0];
        a = start;
        b = -campusDwell / 2;
        section = route.north;
      }
      for (let i = 0; i < 36; i++) {
        const mid = (a + b) / 2;
        if (section.distance(mid) < distance) a = mid;
        else b = mid;
      }
      return (a + b) / 2;
    },
    until(stop: string, side?: number) {
      if (!times[stop]) return Infinity;
      const [time, half] = times[stop];
      const wait = direction * (time - this.phase) - half;
      if (stop === "conestoga" && side && side !== mallSide) return Infinity;
      return mod(wait, period);
    },
  } as Run;
}

export function timetable(lines: any) {
  const city = lines[0].conestoga != null;
  const services = city ? 11 : 4;
  const end = city ? approach + 2 * headway : approach;
  const start = end - services * headway;
  const routes = lines.map((line: any, i: number) =>
    route(line, !i, start, end),
  );
  const trips: ReturnType<typeof run>[] = [];
  for (let i = 0; i < services; i++) {
    const south = run(routes[0], 1, i, start, end);
    const north = run(routes[1], -1, i, start, end);
    south.returnTrip = north;
    north.returnTrip = south;
    trips.push(south, north);
  }
  return trips;
}

export function ionService(lines: any, group: Group) {
  const trips = timetable(lines);
  const nearest = [null, null];
  let loading: any,
    last = -Infinity;
  function load(
    loader: GLTFLoader | { loadAsync: (path: any) => Promise<GLTF> },
  ) {
    // One model per track. Both share the same decoded parts and atlases.
    return (loading ??= loader
      .loadAsync(asset("/art/ION-504.glb"))
      .then(({ scene }) => {
        for (const direction of [1, -1]) {
          const model = ionModel(scene);
          model.group.visible = false;
          group.add(model.group);
          for (const trip of trips)
            if (trip.direction === direction) trip.model = model;
        }
      }));
  }
  function tick(
    clock: number,
    player: any,
    sound: (a: number, b: number, c: number) => void,
  ) {
    const ride = player?.ion;
    for (const trip of trips) {
      trip.wasWarning = trip.warning;
      const { distance } = trip;
      trip.sample(clock);
      const gone = trip.distance - distance;
      if (clock !== last)
        trip.speed =
          clock - last < 1 && Math.abs(gone) < 30 ? gone / (clock - last) : 0;
      if (trip.model) trip.model.group.visible = false;
      trip.visible = false;
    }
    last = clock;
    if (ride?.trip.wrapped) ride.trip = ride.trip.returnTrip;
    if (!player) return;
    const eye = ride ? ride.trip.position : player;
    // Near the tight King bend two same-direction trips can be in range.
    // Always bind the closer one, including the current passenger's car.
    nearest.fill(null);
    for (const trip of trips) {
      if (!trip.model) continue;
      const { position } = trip;
      const d2 = (eye.x - position.x) ** 2 + (eye.z - position.z) ** 2;
      if (d2 > 200 ** 2) continue;
      const k = trip.direction > 0 ? 0 : 1;
      if (nearest[k] && (nearest[k] as any).d2 <= d2) continue;
      trip.d2 = d2;
      nearest[k] = trip as any;
    }
    for (const trip of nearest) {
      if (!trip) continue;
      const { model, distance, open, direction, side, line, d2 } = trip;
      (trip as any).visible = (model as any).group.visible = true;
      if (
        (model as any).distance !== distance ||
        (model as any).open !== open ||
        (model as any).line !== line
      ) {
        const joints = (trip as any).solve(distance + halfLength);
        (model as any).update(
          joints,
          side > 0 ? open : 0,
          side < 0 ? open : 0,
          direction,
        );
        (model as any).distance = distance;
        (model as any).line = line;
        (model as any).open = open;
      }
      if (
        (trip as any).warning &&
        !(trip as any).wasWarning &&
        d2 < 81 ** 2 &&
        sound
      ) {
        sound(810, 0.84, 0.072);
        sound(1215, 0.69, 0.025);
      }
    }
  }
  return { trips, lines: [trips[0].line, trips[1].line], load, tick };
}
