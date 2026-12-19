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

interface Room {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  // A recess beside the main rectangle, as left, right, near and far.
  annex?: number[];
  // The seats next to an aisle, found on first use.
  ends?: AisleSeat[];
  range?: number;
  tiered?: undefined;
}
// The fields that tell the layouts apart. Each layout has one of them.
type Layout = "runs" | "table" | "benches" | "desks";
type Without<K extends Layout> = { [P in K]?: undefined };

// Fixed rows of desks in banks, on the first and second floors.
export interface FlatRoom extends Room, Without<Layout> {
  rows: number[];
  banks: number[][];
  chair: number;
  lights: number[][];
  free?: number[][];
  loose?: boolean;
  camera?: boolean;
}
export interface LabRoom extends Room, Without<"runs" | "table" | "benches"> {
  desks: number[][];
  portals?: [string, number, number, number, number, number][];
  computer?: string;
  lamps?: number[][];
}
// Runs of tables, some on low tiers.
interface Runs extends Room, Without<"table" | "benches" | "desks"> {
  runs: number[][];
  lights?: number[][];
  luminaires?: number[];
  loose?: boolean;
  split?: number;
}
export type RunRoom = Runs &
  (
    | { breaks: number[]; rise: number }
    | { breaks?: undefined; rise?: undefined }
  );
// One table, and the chairs along each edge clockwise from the front.
export type Table = [
  x: number,
  z: number,
  width: number,
  depth: number,
  front: number,
  right: number,
  back: number,
  left: number,
];
export interface TableRoom extends Room, Without<"runs" | "benches" | "desks"> {
  table: Table;
  luminaires?: number[];
  pieces?: number;
}
// Rows of chairs either side of a centre aisle, and benches on one wall.
export interface BenchRoom extends Room, Without<"runs" | "table" | "desks"> {
  rows: [number, number][];
  benches: number[];
}
export type SeminarRoom = TableRoom | RunRoom | BenchRoom;
// One teaching room on any floor of MC.
export type McRoom = FlatRoom | LabRoom | SeminarRoom;
