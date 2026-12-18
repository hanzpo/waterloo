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

type With<K extends keyof Track> = Track & {
  [P in K]-?: Exclude<Track[P], undefined>;
};

function has<K extends keyof Track>(track: Track, keys: K[]): track is With<K> {
  return keys.every((k) => track[k] !== undefined);
}

// The tracks of one kind of clip, sorted once at load.
function kind<K extends keyof Track>(...keys: K[]) {
  const out: Record<string, With<K>> = {};
  for (const [id, track] of Object.entries(tracks))
    if (has(track, keys)) out[id] = track;
  return out;
}

// One named track, checked once at load.
function named<K extends keyof Track>(id: string, ...keys: K[]) {
  const track = tracks[id];
  if (track && has(track, keys)) return track;
  throw Error("Basketball track " + id + " has no " + keys.join(", "));
}

export const dribbleTracks = kind("contacts");
export const palmTracks = kind("palm");
export const handTracks = kind("hand");
export const jumpTracks = kind("takeoff", "landing");
export const releaseTracks = kind("release", "hand");
export const catchTracks = kind("receive", "hand");
export const shotTracks = kind("release", "takeoff", "landing", "hand");
export const runFree = named("runFree", "speed", "support");
export const retreat = named("retreat", "speed");
export const rebound = named("rebound", "palm");
