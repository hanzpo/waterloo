// The real top of each wall that was registered with a ceiling far above what
// the scene draws there. scripts/wall-tops.ts measures them.
import saved from "./wall-tops.json" with { type: "json" };

const tops = new Map<number, number>();
for (let i = 0, id = 0; i < saved.length; i += 2) {
  id += saved[i];
  tops.set(id, saved[i + 1] / 10);
}

export function wallKey(
  x: number,
  z: number,
  u: number,
  v: number,
  highY: number,
) {
  let h = 0x811c9dc5;
  for (const n of [x, z, u, v, highY])
    h = Math.imul(h ^ Math.round(n * 50), 0x01000193);
  return h >>> 0;
}
export const wallTop = (
  x: number,
  z: number,
  u: number,
  v: number,
  highY: number,
) => Math.min(highY, tops.get(wallKey(x, z, u, v, highY)) ?? highY);

// The script that measures the walls needs them as they were registered.
export const fullHeight = () => tops.clear();
