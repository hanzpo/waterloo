import { ShapeUtils, Vector2 } from "three";

// Positive on the inner side of one edge of a clearing.
export type Edge = (p: number[]) => number;

// Clip each paving triangle on a surveyed grade break. Keeping the same
// breaklines in both surfaces prevents the paths vanishing into the hill.
export function halves(ring: number[][], offset: (p: number[]) => number) {
  if (!ring.length) return [[], []];
  const a: number[][] = [],
    b: number[][] = [];
  let p = ring.at(-1)!,
    s = offset(p);
  for (const q of ring) {
    const h = offset(q);
    if (s * h < 0) {
      const f = s / (s - h),
        r = [p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])];
      for (let i = 2; i < p.length; i++) r.push(p[i] + f * (q[i] - p[i]));
      a.push(r);
      b.push(r);
    }
    if (h >= 0) a.push(q);
    if (h <= 0) b.push(q);
    p = q;
    s = h;
  }
  return [a, b];
}
// Trim the apron at the four sides of a sunken drive *after* expanding the
// centreline to its full width. A curved approach can leave two pieces.
// The first and third corners of a clearing are its north-west and south-east.
export type Cut = readonly (number[] | null)[];
export function outsideCut(points: number[][], cut: Cut) {
  const [[west, north], , [east, south]] = cut as number[][];
  return outside(points, [
    ([x]: number[]) => x - west,
    ([x]: number[]) => east - x,
    ([, z]: number[]) => z - north,
    ([, z]: number[]) => south - z,
  ]);
}
export function outside(points: number[][], boundaries: Edge[]) {
  const patches: number[][][] = [];
  let inside = points;
  for (const distance of boundaries) {
    const [next, outer] = halves(inside, distance);
    if (outer.length >= 3) patches.push(outer);
    if (next.length < 3) break;
    inside = next;
  }
  return patches;
}

export function cutPlanes(rings: number[][][]) {
  return rings.map((ring) =>
    ring.map(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return ([a, c]: number[]) => (u - x) * (c - z) - (v - z) * (a - x);
    }),
  );
}

export const triangles = (points: number[][]) =>
  ShapeUtils.triangulateShape(
    points.map(([x, z]) => new Vector2(x, z)),
    [],
  ).map((tri) => tri.map((i) => points[i]));

// The parts of a convex piece that none of the clearings cover.
export function carve(ring: number[][], clearings: Edge[][]) {
  let pieces = [ring];
  for (const edges of clearings)
    pieces = pieces.flatMap((piece) =>
      edges.some((d) => piece.every((p) => d(p) <= 0))
        ? [piece]
        : outside(piece, edges),
    );
  return pieces;
}

// The vertex buffer uses floats. Both fans leave out the slivers that
// collapse or reverse when two points round to the same location.
export function fan(ring: number[][]) {
  const index: number[] = [];
  for (let i = 2; i < ring.length; i++)
    if (faceArea(ring[0], ring[i - 1], ring[i]) < 0) index.push(0, i - 1, i);
  return index;
}
export function reverseFan(ring: number[][]) {
  const index: number[] = [];
  for (let i = 2; i < ring.length; i++)
    if (faceArea(ring[0], ring[i - 1], ring[i]) > 0) index.push(0, i, i - 1);
  return index;
}

export function faceArea(a: number[], c: number[], d: number[]) {
  const x = Math.fround(a[0]),
    z = Math.fround(a[1]);
  return (
    (Math.fround(c[0]) - x) * (Math.fround(d[1]) - z) -
    (Math.fround(d[0]) - x) * (Math.fround(c[1]) - z)
  );
}
