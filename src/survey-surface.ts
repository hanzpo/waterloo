import type { Material } from "three";
import type { Build } from "./build.ts";

import { ShapeUtils, Vector2 } from "three";

// Grid rows are [z, height at each x station]. Split along the NW/SE diagonal.
// The ground sampler, paving, lawns and stair abutments share the same planes.
export type SurveyTarget = Pick<Build, "face">;

export function surveySurface(xs: number[], rows: number[][]) {
  const west = xs[0],
    east = xs.at(-1)!;
  const north = rows[0][0],
    south = rows.at(-1)![0];
  const cut = [
    [west, north],
    [east, north],
    [east, south],
    [west, south],
  ];
  function height(x: number, z: number) {
    if (x < west || x > east || z < north || z > south) return;
    let i = 1,
      j = 1;
    while (xs[i] < x) i++;
    while (rows[j][0] < z) j++;
    const l = rows[j - 1],
      r = rows[j];
    const u = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
    const v = (z - l[0]) / (r[0] - l[0]);
    return (
      (1 - Math.max(u, v)) * l[i] +
      Math.min(u, v) * r[i + 1] +
      (u > v ? (u - v) * l[i + 1] : (v - u) * r[i])
    );
  }
  function draw(
    b: SurveyTarget,
    outline: number[][],
    material: Material,
    holes: number[][][] = [],
    lift = 0,
  ) {
    const vector = (ring: number[][]) =>
      ring.map((p) => new Vector2(...(p as [number, number])));
    const boundary = vector(outline),
      inner = holes.map(vector);
    const faces = ShapeUtils.triangulateShape(boundary, inner);
    const pts = [...boundary, ...inner.flat()].map((v) => v.toArray());
    function patch(ring: number[][]) {
      if (ring.length < 3) return;
      const [x, z] = ring[0],
        idx: number[] = [];
      for (let i = 2; i < ring.length; i++) {
        const [u, v] = ring[i - 1],
          [a, c] = ring[i];
        if ((u - x) * (c - z) - (a - x) * (v - z) > 1e-7) idx.push(0, i, i - 1);
      }
      if (!idx.length) return;
      b.face(
        ring.map(([x, z]) => [
          x,
          lift +
            height(
              Math.max(west, Math.min(east, x)),
              Math.max(north, Math.min(south, z)),
            )!,
          z,
        ]),
        material,
        ring,
        idx,
      );
    }
    for (const face of faces) {
      const tri = face.map((k) => pts[k]);
      const x = tri.map((p) => p[0]),
        z = tri.map((p) => p[1]);
      const l = Math.min(...x),
        r = Math.max(...x),
        n = Math.min(...z),
        s = Math.max(...z);
      for (let j = 1; j < rows.length; j++) {
        const z0 = rows[j - 1][0],
          z1 = rows[j][0];
        if (z0 >= s || z1 <= n) continue;
        const strip = clip(
          clip(tri, ([, v]: number[]) => v - z0),
          ([, v]: number[]) => z1 - v,
        );
        for (let i = 1; i < xs.length; i++) {
          const x0 = xs[i - 1],
            x1 = xs[i];
          if (x0 >= r || x1 <= l) continue;
          const cell = clip(
            clip(strip, ([u]: number[]) => u - x0),
            ([u]: number[]) => x1 - u,
          );
          if (cell.length < 3) continue;
          const diagonal = ([u, v]: number[]) =>
            (u - x0) * (z1 - z0) - (v - z0) * (x1 - x0);
          patch(clip(cell, diagonal));
          patch(clip(cell, (p: number[]) => -diagonal(p)));
        }
      }
    }
  }
  return { height, cut, draw };
}

function clip(points: number[][], distance: (a: number[]) => number) {
  const ring: number[][] = [];
  if (!points.length) return ring;
  let a = points.at(-1)!,
    d = distance(a);
  for (const b of points) {
    const h = distance(b);
    if (h * d < 0) {
      const f = d / (d - h);
      ring.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    if (h >= 0) ring.push(b);
    a = b;
    d = h;
  }
  return ring;
}

export type SurveyArgs =
  Parameters<ReturnType<typeof surveySurface>["draw"]> extends [
    unknown,
    ...infer Rest,
  ]
    ? Rest
    : never;
