import { groundY } from "./ground-height.ts";

// Where water is deep enough to wade, swim and sink in. The scene draws only
// the surface, so the bed is worked out from the distance to the shore.
type Ground = (x: number, z: number, height: number) => number;
// Pairs of a distance from the shore and the height above the surface there.
type Profile = readonly (readonly [number, number])[];
interface Pool {
  edges: number[][];
  level: (x: number, z: number) => number | undefined;
  profile: Profile;
  // What crosses above the water, such as a footbridge.
  deck: (x: number, z: number, height: number) => number | undefined;
}
export interface Depth {
  top: number;
  bed: number;
}

const size = 40;
const cells = new Map<number, Pool[]>();
const key = (x: number, z: number) =>
  Math.floor(x / size) * 100003 + Math.floor(z / size);
const pond: Profile = [
  [0, 0],
  [0.6, -0.2],
  [5, -2.9],
];

function* touched(pool: Pool) {
  let x0 = Infinity,
    z0 = Infinity,
    x1 = -Infinity,
    z1 = -Infinity;
  for (const [x, z] of pool.edges) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }
  for (let x = Math.floor(x0 / size); x * size <= x1; x++)
    for (let z = Math.floor(z0 / size); z * size <= z1; z++)
      yield x * 100003 + z;
}

// The sides of a closed shape. A side with `false` is a cut through the
// water, not a shore.
export const sides = (
  ring: readonly (readonly number[])[],
  shore: (a: readonly number[], b: readonly number[]) => boolean = () => true,
) =>
  ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return [a[0], a[1], b[0] - a[0], b[1] - a[1], +shore(a, b)];
  });

export function addWater(
  edges: number[][],
  level: number | Pool["level"],
  { profile = pond, deck = groundY }: Partial<Pool> = {},
) {
  const pool: Pool = {
    edges,
    level: typeof level === "number" ? () => level : level,
    profile,
    deck,
  };
  for (const k of touched(pool)) {
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k)!.push(pool);
  }
  return pool;
}
export function removeWater(pool: Pool) {
  for (const k of touched(pool)) {
    const left = cells.get(k)?.filter((p) => p !== pool);
    if (left?.length) cells.set(k, left);
    else cells.delete(k);
  }
}

// The distance from the shore, or a negative number on land.
function fromShore({ edges }: Pool, x: number, z: number) {
  let inside = false,
    least = Infinity;
  for (const [a, b, dx, dz, shore] of edges) {
    const u = x - a,
      v = z - b;
    if (v < 0 !== v - dz < 0 && u < (dx * v) / dz) inside = !inside;
    if (!shore) continue;
    const t = Math.max(
      0,
      Math.min(1, (u * dx + v * dz) / (dx * dx + dz * dz || 1)),
    );
    least = Math.min(least, (u - dx * t) ** 2 + (v - dz * t) ** 2);
  }
  return inside ? Math.sqrt(least) : -1;
}
function below(profile: Profile, d: number) {
  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, w] = profile[i];
    if (d < b) return y + ((w - y) * (d - a)) / (b - a);
  }
  return profile.at(-1)![1];
}

// The water under feet at this height, or nothing on land and on a bridge.
export function waterAt(x: number, z: number, height: number): Depth | null {
  const near = cells.get(key(x, z));
  if (!near) return null;
  for (const pool of near) {
    const d = fromShore(pool, x, z);
    if (d < 0) continue;
    const top = pool.level(x, z);
    if (top === undefined) continue;
    const deck = pool.deck(x, z, height);
    if (deck !== undefined && deck > top + 0.25 && height > deck - 0.7)
      return null;
    return { top, bed: top + below(pool.profile, d) };
  }
  return null;
}

// Whether any of these triangles covers a point, for streets that cross the
// water at the height of the land.
export interface Paving {
  position: ArrayLike<number>;
  index: ArrayLike<number>;
}
export function paving(sheets: Paving[], ring: readonly (readonly number[])[]) {
  const xs = ring.map(([x]) => x),
    zs = ring.map(([, z]) => z);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs);
  const grid = new Map<number, number[][]>(),
    step = 6;
  for (const { position, index } of sheets)
    for (let i = 0; i < index.length; i += 3) {
      const t = [0, 1, 2].flatMap((k) => {
        const at = index[i + k] * 3;
        return [position[at], position[at + 2]];
      });
      const left = Math.max(x0, Math.min(t[0], t[2], t[4])),
        right = Math.min(x1, Math.max(t[0], t[2], t[4])),
        near = Math.max(z0, Math.min(t[1], t[3], t[5])),
        far = Math.min(z1, Math.max(t[1], t[3], t[5]));
      if (left > right || near > far) continue;
      for (let x = Math.floor(left / step); x * step <= right; x++)
        for (let z = Math.floor(near / step); z * step <= far; z++) {
          const k = x * 100003 + z;
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k)!.push(t);
        }
    }
  return (x: number, z: number) =>
    !!grid
      .get(Math.floor(x / step) * 100003 + Math.floor(z / step))
      ?.some(([a, b, c, d, e, f]) => {
        const p = (c - a) * (z - b) - (d - b) * (x - a),
          q = (e - c) * (z - d) - (f - d) * (x - c),
          r = (a - e) * (z - f) - (b - f) * (x - e);
        return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0);
      });
}

// The ground, or the bed below the water.
export function bedY(
  x: number,
  z: number,
  height: number,
  ground: Ground = groundY,
) {
  return waterAt(x, z, height)?.bed ?? ground(x, z, height);
}

// How deep a person floats: upright with the head out, or flat in a stroke.
export const draught = (speed: number) =>
  1.34 - 0.32 * Math.min(1, Math.max(0, (speed - 0.2) / 0.9));

// Where a person on foot is held up: by the ground or by the water.
export function footY(x: number, z: number, height: number) {
  const water = waterAt(x, z, height);
  return water
    ? Math.max(water.bed, water.top - draught(0))
    : groundY(x, z, height);
}
