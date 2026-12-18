import type { revPaint } from "./residence-court.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import survey from "./village-survey.json" with { type: "json" };

// Westmount and the Ring Road berm stay on their existing grades.
export const villageCut = [
  [-873.2, -397.3],
  [-264, -397.3],
  [-264, -142],
  [-764, -142],
  [-824, -174],
  [-873.2, -218],
];
const planes = villageCut.map(([x, z], i) => {
  const [a, b] = villageCut[(i + 1) % villageCut.length];
  return (u: number, v: number) => (a - x) * (v - z) - (b - z) * (u - x);
});

// The few strips that cross the survey boundary end on its level border.
// Preserve the original station indices for the Ring Road approach cuts.
export function outsideVillage(a: number[], b: number[]) {
  if (
    Math.min(a[0], b[0]) > -264 ||
    Math.max(a[0], b[0]) < -873.2 ||
    Math.min(a[1], b[1]) > -142 ||
    Math.max(a[1], b[1]) < -397.3
  )
    return [a, b];
  const start = planes.every((d) => d(...(a as [number, number])) >= 0);
  const end = planes.every((d) => d(...(b as [number, number])) >= 0);
  if (start && end) return;
  if (!start && !end) return [a, b];
  const [p, q] = start ? [a, b] : [b, a];
  let t = 1;
  for (const d of planes) {
    const m = d(...(p as [number, number])),
      n = d(...(q as [number, number]));
    if (n < 0) t = Math.min(t, m / (m - n));
  }
  const lip = p.map((v: number, i: number) => v + (q[i] - v) * t);
  return start ? [lip, b] : [a, lip];
}

// X, Z and height in campus metres. Shared edge vertices make each walk
// and bending kerb part of the lawn mesh, with no overlaid paving.
const points: number[][] = [],
  cells = new Map<number, number[][]>();
const tile = (x: number) => Math.floor(x / 14);
const key = (i: number, j: number) => i * 64 + j;
for (let n = 0; n < survey.points.length; n += 3)
  points.push(survey.points.slice(n, n + 3));
const surfaces = Object.entries(survey).filter(([k]) => k !== "points");
for (const [, indices] of surfaces) {
  for (let n = 0; n < indices.length; n += 3) {
    const a = points[indices[n]],
      b = points[indices[n + 1]],
      c = points[indices[n + 2]];
    const lo = tile(Math.min(a[0], b[0], c[0])),
      hi = tile(Math.max(a[0], b[0], c[0]));
    const top = tile(Math.min(a[1], b[1], c[1])),
      end = tile(Math.max(a[1], b[1], c[1]));
    for (let i = lo; i <= hi; i++) {
      for (let j = top; j <= end; j++) {
        const id = key(i, j);
        if (!cells.has(id)) cells.set(id, []);
        cells.get(id)!.push(a, b, c);
      }
    }
  }
}
export function villageGrade(x: number, z: number) {
  if (x > -264 || x < -873.2 || z < -397.3 || z > -142) return;
  const cell = cells.get(key(tile(x), tile(z)));
  if (!cell) return;
  for (let n = 0; n < cell.length; n += 3) {
    const [a, b, y] = cell[n],
      [u, v, h] = cell[n + 1],
      [p, q, k] = cell[n + 2];
    const l = (x - a) * (q - b) - (p - a) * (z - b);
    if (l < -1e-8) continue;
    const r = (u - a) * (z - b) - (v - b) * (x - a);
    if (r < -1e-8) continue;
    const d = (u - a) * (q - b) - (p - a) * (v - b);
    if (l + r <= d + 1e-8) return y + (l * (h - y) + r * (k - y)) / d;
  }
  return undefined;
}
export function villageGround(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  rev: ReturnType<typeof revPaint>,
) {
  const pos = points.map(([x, z, y]) => [x, y - 0.018, z]);
  for (const [kind, indices] of surfaces) {
    // The community floor and courtyard stairs replace this cut in the lawn.
    if (kind === "inside") continue;
    const paint = kind === "pickup";
    const mat = paint ? rev.material : kind === "shore" ? tx.ballast : tx[kind];
    for (let n = 0; n < indices.length; n += 3) {
      const a = indices[n],
        c = indices[n + 1],
        d = indices[n + 2];
      const corners = [points[a], points[c], points[d]];
      b.face(
        [pos[a], pos[c], pos[d]],
        mat,
        paint ? corners.map(rev.uv) : corners,
        [0, 2, 1],
      );
    }
  }
}
