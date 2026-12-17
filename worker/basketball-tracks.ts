import data from "./basketball-tracks.json" with { type: "json" };

// The timing of one clip. The scripts in scripts/basketball write the data.
export interface Track {
  duration: number;
  speed?: number | undefined;
  facing?: number | undefined;
  left?: string | undefined;
  base?: string | undefined;
  finish?: string | undefined;
  spin?: boolean | undefined;
  release?: number | undefined;
  receive?: number | undefined;
  takeoff?: number | undefined;
  landing?: number | undefined;
  contacts?: [time: number, hand: string][] | undefined;
  beats?: number[][];
  support?: number[];
  hand?: number[];
  palm?: number[];
  path?: number[];
}

export const tracks = data as unknown as Record<string, Track>;
