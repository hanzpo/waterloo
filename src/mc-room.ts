import type { AisleSeat } from "./types.ts";
import type { Frame } from "./plan.ts";

export interface McSeat {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  u?: number;
  v?: number;
  start?: boolean;
  facing?: number;
  bench?: boolean;
  desk?: number;
  side?: number;
  approach?: number[];
}

export type DeskSeat = McSeat & {
  u: number;
  v: number;
  desk: number;
  side: number;
};

// One teaching room on any floor of MC. The layout decides which of the
// furniture fields it has.
export interface McRoom {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  // A recess beside the main rectangle, as left, right, near and far.
  annex?: number[];
  // The seats next to an aisle, found on first use.
  ends?: AisleSeat[];
  rows?: number[] | number[][];
  banks?: number[][];
  free?: number[][];
  chair?: number;
  runs?: number[][];
  breaks?: number[];
  rise?: number;
  loose?: boolean;
  split?: number;
  desks?: number[][];
  portals?: [string, number, number, number, number, number][];
  computer?: string;
  lamps?: number[][];
  table?: number[];
  pieces?: number;
  benches?: number[];
  lights?: number[][];
  luminaires?: number[];
  camera?: boolean;
  range?: number;
  tiered?: undefined;
}

export type FlatRoom = Omit<McRoom, "rows"> & {
  rows: number[];
  banks: number[][];
  chair: number;
  lights: number[][];
};
export type RunRoom = McRoom & { runs: number[][]; lights: number[][] };
export type LabRoom = McRoom & { desks: number[][] };
