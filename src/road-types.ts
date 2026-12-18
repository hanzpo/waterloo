import type { Matrix4 } from "three";
import type { busLine } from "./bus-line.ts";
import type { createBus } from "./bus-model.ts";
import type { createCar } from "./car-model.ts";
import type { Shell } from "./hull.ts";
import type { WallEdge } from "./motion.ts";
import type { lane, timetable } from "./traffic.ts";
import type { Spot } from "./types.ts";

// One mark that a hit leaves on a bus, in the frame of the bus.
export interface BusDent {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  speed: number;
  deep: number;
}

export type BusModel = ReturnType<typeof createBus> & {
  route?: number | undefined;
  destination?: string | undefined;
  dents?: BusDent[] | undefined;
};

// What the game's own cars and buses have in common.
interface RoadVehicle extends Spot {
  width: number;
  length: number;
  height: number;
  front: number;
  rear: number;
  v: number;
  steer: number;
  travel: number;
  brake: boolean;
  open: number;
  hold: number;
  dwell: number;
  served: boolean;
  phase: number;
  gone?: boolean | undefined;
  range?: number | undefined;
  slope?: Matrix4 | undefined;
  edge?: WallEdge | null | undefined;
  shell?: Shell | undefined;
  push?:
    | {
        x: number;
        z: number;
        turn: number;
        vx: number;
        vz: number;
        w: number;
      }
    | null
    | undefined;
  jolt?: { x: number; z: number; vx: number; vz: number } | null | undefined;
  dents?: BusDent[] | undefined;
  halt?: number | undefined;
  honk?: number | undefined;
  yield?: ((closing: number) => unknown) | undefined;
}

// Cars and buses on Ring Road follow one lane and a timetable for the lap.
interface OnLoop extends RoadVehicle {
  id: number;
  lane: ReturnType<typeof lane>;
  table: ReturnType<typeof timetable>;
  cruise: number;
  accel: number;
  u: number;
  offset: number;
  wait: number;
  stuck: number;
  hard: boolean;
  started: boolean;
  code?: undefined;
  line?: undefined;
}

export interface LoopCar extends OnLoop {
  kind: "car";
  mesh?: ReturnType<typeof createCar> | null | undefined;
  paint: number;
  label: string;
}

export interface LoopBus extends OnLoop {
  kind: "bus";
  mesh?: BusModel | null | undefined;
}

export type LoopVehicle = LoopCar | LoopBus;

export type BusLine = ReturnType<typeof busLine>;

// A pose further along the route.
export interface Ahead {
  index: number;
  x: number;
  z: number;
  dx: number;
  dz: number;
}

export type BusStop = BusLine["stops"][number];

// A bus on a city route.
export interface LineBus extends RoadVehicle, Ahead {
  kind: "bus";
  code: number;
  line: BusLine;
  mesh?: BusModel | null | undefined;
  delay: number;
  active: boolean;
  late?: boolean | undefined;
  stoppingAt?: object | undefined;
  last: number;
  rate: number;
  step: number;
  nominal: number;
  cap: number;
  blocked: number;
  stop: BusStop | null;
  next: BusStop;
  route: number;
  destination: string;
  // The same bus as the player who has it reports it.
  told?: LineBus | null | undefined;
  real?: LineBus | undefined;
  poses: Ahead[];
  distances: number[];
  reach: number;
  n: number;
}

export type Bus = LoopBus | LineBus;

// Anything that a driver must look out for.
export interface Obstacle {
  x: number;
  z: number;
  y?: number | undefined;
  r: number;
  vx?: number;
  vz?: number;
  angle?: number;
  still?: boolean;
  player?: boolean;
  car?: boolean;
}
