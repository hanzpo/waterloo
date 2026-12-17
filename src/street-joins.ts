// Only used for street segments left after the surveyed intersections have
// taken their roads out of the map. Work in metres on the ground plane,
// then drape the resulting pieces once, on the same triangles as the road.
const eps = 1e-6;
const lerp = (
  [x, z]: number[],
  [u, v]: number[],
  f: number,
): [number, number] => [x + (u - x) * f, z + (v - z) * f];
const distance = ([x, z]: number[], [u, v]: number[]) =>
  Math.hypot(u - x, v - z);

// Distance inside one edge. Negative is outside.
type Plane = (p: number[]) => number;

// A convex part of the ground, such as a curb cut.
export interface Area {
  inside: Plane[];
  bounds: number[];
  asphalt: boolean;
}

export interface Strip extends Area {
  p: [number, number][];
  a: number[];
  c: number[];
  da: number[];
  width: number;
  lines: boolean;
  cut: number[][] | undefined;
  paint?: boolean;
  marks?: Mark[];
  rank?: number;
}

export type Mark = [offset: number, style: "yellow" | "white" | "dash"];

export function strip(
  a: number[],
  c: number[],
  da: number[],
  dc: number[],
  width: number,
  lines: boolean,
  asphalt: boolean,
  cut?: number[][],
) {
  const section = (
    [x, z]: number[],
    [dx, dz]: number[],
    side: number,
  ): [number, number] => [
    x + (dz * side * width) / 2,
    z - (dx * side * width) / 2,
  ];
  const p = [
    section(a, da, 1),
    section(c, dc, 1),
    section(c, dc, -1),
    section(a, da, -1),
  ];
  const x = p.map((q) => q[0]),
    z = p.map((q) => q[1]);
  const bounds = [
    Math.min(...x),
    Math.min(...z),
    Math.max(...x),
    Math.max(...z),
  ];
  const inside = p.map(([x, z], i) => {
    const [u, v] = p[(i + 1) % p.length],
      dx = u - x,
      dz = v - z,
      scale = 1 / Math.hypot(dx, dz);
    return ([r, s]: number[]) => ((s - z) * dx - (r - x) * dz) * scale;
  });
  return { p, a, c, da, width, lines, asphalt, cut, bounds, inside } as Strip;
}

// Keep the whole approach together even where a crossing falls on a bend
// or spans several short map segments. Splitting the asphalt only where it
// overlaps also removes coincident faces along the old centreline joins.
function split(
  ring: number[][],
  plane: Plane,
): [[number, number][], [number, number][]] {
  const left: [number, number][] = [],
    right: [number, number][] = [];
  let a = ring.at(-1)!,
    d = plane(a);
  if (Math.abs(d) < eps) d = 0;
  for (const c of ring) {
    let e = plane(c);
    if (Math.abs(e) < eps) e = 0;
    if (d * e < 0) {
      const p = lerp(a, c, d / (d - e));
      left.push(p);
      right.push(p);
    }
    if (e >= 0) left.push(c as [number, number]);
    if (e <= 0) right.push(c as [number, number]);
    a = c;
    d = e;
  }
  return [left, right];
}

function usable(p: number[][]) {
  if (p.length < 3) return false;
  // The renderer consumes float32 attributes. Clipping through a vertex
  // can otherwise leave a sliver that collapses when it reaches the GPU.
  const [x, z] = p[0];
  for (let i = 2; i < p.length; i++) {
    const area =
      (p[i - 1][0] - x) * (p[i][1] - z) - (p[i - 1][1] - z) * (p[i][0] - x);
    if (area > 1e-5) return true;
  }
  return false;
}

function subtract(ring: number[][], other: Area) {
  if (other.inside.some((plane) => ring.every((v) => plane(v) <= eps)))
    return [ring];
  const result: number[][][] = [];
  for (const plane of other.inside) {
    const [inside, outside] = split(ring, plane);
    if (usable(outside)) result.push(outside);
    if (!usable(inside)) return result;
    ring = inside;
  }
  return result;
}

// Cut the *line* against the whole width of the other carriageway, including
// near its ends. A long road can have several unrelated openings on one side.
function intervals(
  a: number[],
  c: number[],
  others: Iterable<Strip>,
  paint: boolean,
) {
  const gaps: number[][] = [];
  const length = distance(a, c);
  for (const other of others) {
    let first = 0,
      last = 1;
    // A branch often ends precisely on the other centre line. Include
    // that boundary in the paint gap, without breaking straight joins.
    const transverse =
      paint &&
      Math.abs(other.da[0] * (c[1] - a[1]) - other.da[1] * (c[0] - a[0])) >
        length * 0.28;
    const extra = transverse ? 0.05 : 0;
    // At an oblique T one half of the through stripe immediately leaves
    // the end plane of the branch. Project half of its mouth onto that
    // plane so both halves end at the same setback from the corner.
    const endExtra = extra
      ? (other.width *
          Math.abs(other.da[0] * (c[0] - a[0]) + other.da[1] * (c[1] - a[1]))) /
        (2 * length)
      : 0;
    for (let i = 0; i < other.inside.length; i++) {
      const plane = other.inside[i],
        pad = i % 2 ? extra + endExtra : extra,
        d = plane(a) + pad,
        e = plane(c) + pad;
      if (d <= eps && e <= eps) {
        last = -1;
        break;
      }
      if (d < 0) first = Math.max(first, d / (d - e));
      if (e < 0) last = Math.min(last, d / (d - e));
      if (last <= first) break;
    }
    if (last - first > eps) {
      const margin = (paint ? 0.68 : other.asphalt ? 0 : 0.12) / length;
      gaps.push([first - margin, last + margin]);
    }
  }
  const runs: number[][][] = [];
  let begin = 0;
  for (const [left, right] of gaps.sort((a, b) => a[0] - b[0])) {
    if ((left - begin) * length > 0.094)
      runs.push([lerp(a, c, begin), lerp(a, c, left)]);
    begin = Math.max(begin, right);
  }
  if ((1 - begin) * length > 0.094) runs.push([lerp(a, c, begin), c]);
  return runs;
}

function cells([x, z, u, v]: number[], visit: (key: number) => void) {
  for (let i = Math.floor(x / 32); i <= Math.floor(u / 32); i++)
    for (let j = Math.floor(z / 32); j <= Math.floor(v / 32); j++)
      visit(65536 * i + j);
}
function overlaps([x, z, u, v]: number[], [a, c, b, d]: number[]) {
  return x < b - eps && z < d - eps && u > a + eps && v > c + eps;
}

const endKey = ([x, z]: number[]) =>
  Math.round(x * 1000) + "," + Math.round(z * 1000);

// Pair the exposed curb ends at re-entrant corners. Roll the curb around
// a smooth return and fill only the new crescent of asphalt. If a walk
// interrupts the curb, the ends stay separate and the crossing stays open.
function returns(
  edges: number[][][],
  surface: Options["surface"],
  curb: (run: number[][]) => void,
) {
  const ends = new Map<string, number[][]>(),
    arcs: [number, number][][] = [];
  for (const e of edges) ends.set(endKey(e[1]), e);
  for (const edge of edges) {
    const [p, c] = edge,
      incoming = ends.get(endKey(p));
    if (!incoming || incoming === edge) continue;
    const a = incoming[0],
      l = distance(a, p),
      r = distance(c, p);
    const cross =
      ((p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0])) / (l * r);
    if (cross > -0.43) continue;
    const run = Math.min(2.36, 0.436 * l, 0.436 * r);
    if (run < 0.34) continue;
    const start = lerp(p, a, run / l),
      end = lerp(p, c, run / r);
    const arc = [start];
    for (let j = 1; j < 5; j++) {
      const t = j / 5;
      arc.push(lerp(lerp(start, p, t), lerp(p, end, t), t));
    }
    arc.push(end);
    incoming[1] = start;
    edge[0] = end;
    surface([p, ...arc], true);
    arcs.push(arc);
  }
  // One continuous sweep shares the mitres across arc and straight edges.
  connect(edges.concat(arcs), curb);
}

function connect(edges: number[][][], draw: (run: number[][]) => void) {
  const starts = new Map<string, number[][]>(),
    ends = new Map<string, number[][]>();
  for (const e of edges) {
    starts.set(endKey(e[0]), e);
    ends.set(endKey(e.at(-1)!), e);
  }
  const used = new Set<number[][]>();
  function sweep(e: number[][]) {
    if (used.has(e)) return;
    const run = [...e];
    used.add(e);
    for (;;) {
      const next = starts.get(endKey(run.at(-1)!));
      if (!next || used.has(next)) break;
      const p = run.at(-1)!,
        a = run.at(-2)!,
        c = next[1];
      const dot = (p[0] - a[0]) * (c[0] - p[0]) + (p[1] - a[1]) * (c[1] - p[1]);
      if (dot < -0.33 * distance(a, p) * distance(c, p)) break;
      used.add(next);
      run.push(...next.slice(1));
    }
    draw(run);
  }
  for (const edge of edges) if (!ends.has(endKey(edge[0]))) sweep(edge);
  for (const edge of edges) sweep(edge);
}

export interface Options {
  surface: (p: number[][], asphalt: boolean, cut?: number[][]) => void;
  curb: (edge: number[][]) => void;
  paint: (edge: number[][]) => void;
  mark?: (edge: number[][], style: Mark[1]) => void;
  curbCuts?: Area[];
}

export function joinStreets(
  ribbons: Strip[],
  { surface, curb, paint, mark, curbCuts = [] }: Options,
) {
  const grid = new Map<number, Strip[]>(),
    edges: number[][][] = [],
    stripes: number[][][] = [],
    marks = new Map<Mark[1], number[][][]>();
  // A wide through road keeps its continuous surface. Narrower branches,
  // parking aisles and paths stop at its edge.
  ribbons.sort(
    (a, b) => Number(b.asphalt) - Number(a.asphalt) || b.width - a.width,
  );
  for (const [rank, r] of ribbons.entries()) {
    r.rank = rank;
    cells(r.bounds, (key) => {
      let cell = grid.get(key);
      if (!cell) grid.set(key, (cell = []));
      cell.push(r);
    });
  }
  for (const r of ribbons) {
    const near = new Set<Strip>();
    cells(r.bounds, (key) => {
      for (const q of grid.get(key)!) {
        if (
          q === r ||
          (!q.asphalt && r.asphalt && !r.lines) ||
          !overlaps(r.bounds, q.bounds)
        )
          continue;
        near.add(q);
      }
    });
    let pieces: number[][][] = [r.p];
    for (const q of near) {
      if (q.rank! >= r.rank!) continue;
      pieces = pieces.flatMap((piece) => subtract(piece, q));
      if (!pieces.length) break;
    }
    for (const piece of pieces) surface(piece, r.asphalt, r.cut);
    if (!r.lines || !pieces.length) continue;
    const [a, b, c, d] = r.p;
    const cross: Strip[] = [];
    for (const q of near) {
      if (!q.lines) continue;
      const sine = Math.abs(q.da[0] * r.da[1] - q.da[1] * r.da[0]);
      if (sine > 0.28 || q.rank! < r.rank!) cross.push(q);
    }
    if (r.paint !== false) stripes.push(...intervals(r.a, r.c, cross, true));
    for (const [offset, style] of r.marks ?? []) {
      const t = 0.5 - offset / r.width;
      let list = marks.get(style);
      if (!list) marks.set(style, (list = []));
      list.push(...intervals(lerp(a, d, t), lerp(b, c, t), cross, true));
    }
    // Surface and stripe polygons are clipped when draped. Cut the curb
    // centre lines here, before pairing their ends for the corner returns.
    for (const cut of curbCuts)
      if (overlaps(r.bounds, cut.bounds)) near.add(cut as Strip);
    edges.push(
      ...intervals(a, b, near, false),
      ...intervals(c, d, near, false),
    );
  }
  connect(stripes, paint);
  for (const [style, list] of marks) connect(list, (run) => mark?.(run, style));
  returns(edges, surface, curb);
}
