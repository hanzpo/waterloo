// The Plaza retaining wall has two surfaces at the same plan station.
// Clip each finish to the actual lane triangles and interpolate their
// vertices, preserving both sides of the step and the shared diagonal.
import type { Build } from "./build.ts";
import type { Edge } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { drape, halves } from "./paving.ts";
import { alleyCut, sections, plazaStair } from "./plaza-grade.ts";

export function plazaFace(
  b: Build,
  p: [number, number, number][] | number[][],
  h: number,
  m: MeshStandardMaterial,
) {
  const faces: number[] = [];
  for (let i = 2; i < p.length; i++) {
    const [x, , z] = p[0],
      [u, , v] = p[i - 1],
      [r, , s] = p[i];
    if ((u - x) * (s - z) - (r - x) * (v - z) > 1e-8) faces.push(0, i, i - 1);
  }
  if (faces.length)
    b.face(
      p.map(([x, y, z]) => [x, y + h, z]),
      m,
      p.map(([x, , z]) => [x, z]),
      faces,
    );
}

export function plazaSlab(
  b: Build,
  ring: [number[], number[], number[], number[]] | [number, number][],
  h: number,
  m: MeshStandardMaterial,
) {
  // Ordinary street draping stops at the cut for the retaining wall.
  drape(b, ring, h, m);
  const x0 = Math.min(...ring.map((p) => p[0])),
    x1 = Math.max(...ring.map((p) => p[0]));
  const z0 = Math.min(...ring.map((p) => p[1])),
    z1 = Math.max(...ring.map((p) => p[1]));
  if (
    x1 <= alleyCut[0][0] ||
    x0 >= alleyCut[2][0] ||
    z1 <= alleyCut[0][1] ||
    z0 >= alleyCut[2][1]
  )
    return;
  // The applied strips and pads are convex, ordered clockwise on the map.
  const edges = ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return ([a, , c]: number[]) => (u - x) * (c - z) - (v - z) * (a - x);
  });
  function triangle(
    a: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
  ) {
    let p = [a, c, d];
    for (const edge of edges) {
      [p as any] = halves(p, edge);
      if (p.length < 3) return;
    }
    plazaFace(b, p, h, m);
  }
  for (let i = 1; i < sections.length; i++) {
    const l = sections[i - 1],
      r = sections[i];
    if (r[0][0] <= x0 || l[0][0] >= x1) continue;
    for (const k of [0, 1, 3, 4]) {
      if (k === 3 && l[k][0] >= plazaStair.start && r[k][0] <= plazaStair.end)
        continue;
      if (
        Math.min(l[k][2], r[k][2]) >= z1 ||
        Math.max(l[k + 1][2], r[k + 1][2]) <= z0
      )
        continue;
      triangle(l[k], r[k], r[k + 1]);
      triangle(l[k], r[k + 1], l[k + 1]);
    }
  }
}
