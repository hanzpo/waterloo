import data from "./basketball-tracks.json" with { type: "json" };

// The timing of one clip. The scripts in scripts/basketball write the data.
export interface Track {
  duration: number;
  speed?: number;
  facing?: number;
  left?: string;
  base?: string;
  finish?: string;
  spin?: boolean;
  release?: number;
  receive?: number;
  takeoff?: number;
  landing?: number;
  contacts?: [time: number, hand: string][];
  beats?: number[][];
  support?: number[];
  hand?: number[];
  palm?: number[];
  path?: number[];
}

export const tracks = data as unknown as Record<string, Track>;
