import data from "./stair-steps.json" with { type: "json" };
import { groundY } from "./ground-height.ts";

// The ground under most outdoor stairs is a slope through the backs of the
// steps. Here the steps are the ones that the scene draws, for what stands
// on them: tyres, a car's floor and the feet of walkers.
const size = 4;
interface Flight {
  x: number;
  z: number;
  ux: number;
  uz: number;
  left: number;
  right: number;
  low: number;
  // Pairs of a distance along the flight and the height there.
  marks: number[];
}
type Row = [
  x: number,
  z: number,
  ux: number,
  uz: number,
  left: number,
  right: number,
  low: number,
  marks: number[],
];
const cells = new Map<number, Flight[]>();
const key = (x: number, z: number) =>
  Math.floor(x / size) * 100003 + Math.floor(z / size);
for (const [x, z, ux, uz, left, right, low, marks] of data as Row[]) {
  const flight = { x, z, ux, uz, left, right, low, marks };
  const first = marks[0],
    last = marks.at(-2)!;
  const seen = new Set<number>();
  for (let u = first; u < last + 1; u += 1)
    for (let w = left; w < right + 1; w += 1) {
      const a = Math.min(u, last),
        b = Math.min(w, right);
      const k = key(x + ux * a - uz * b, z + uz * a + ux * b);
      if (seen.has(k)) continue;
      seen.add(k);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k)!.push(flight);
    }
}

export function stepY(x: number, z: number, height: number) {
  const ground = groundY(x, z, height);
  const flights = cells.get(key(x, z));
  if (!flights) return ground;
  for (const f of flights) {
    const dx = x - f.x,
      dz = z - f.z;
    const w = dz * f.ux - dx * f.uz;
    if (w < f.left || w > f.right) continue;
    const u = dx * f.ux + dz * f.uz;
    const { marks } = f;
    if (u < marks[0] || u > marks.at(-2)! + 0.2) continue;
    let i = 0;
    while (i + 2 < marks.length && marks[i + 2] <= u) i += 2;
    if (Math.abs(marks[i + 1] - ground) < 0.26) return marks[i + 1];
  }
  return ground;
}
