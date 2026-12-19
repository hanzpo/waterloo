import { asset } from "./asset.ts";
import { roadWidths, tileSize } from "./city-plan.ts";

export interface Route {
  points: { x: number; z: number }[];
  widths: number[];
}
type Stop = { x: number; z: number; angle: number };
type Line = { cls: number; src: number; pts: number[][] };
// `way` is 1 for one-way from a to b, -1 for one-way from b to a.
type Edge = { a: number; b: number; cls: number; src: number; way?: number };
export interface Graph {
  xs: number[];
  zs: number[];
  edges: Edge[];
  links: [to: number, cost: number, cls: number][][];
  // The roads a car may drive on from each point: [next point, edge].
  ahead: [to: number, edge: number][][];
}

const campusClass: Record<string, number> = {
  secondary: 2,
  tertiary: 3,
  tertiary_link: 3,
  unclassified: 3,
  residential: 4,
  service: 5,
};
const reach = 450,
  cell = 10,
  step = 2,
  approach = 15;

let campus: Line[] = [];
let oneways: Promise<Map<string, number[][]>> | null = null;
let index: Promise<{ v: string; tiles: Set<string> }> | null = null;
const tileRows = new Map<string, Promise<number[][]>>(),
  graphs = new Map<string, Graph>();

const cost = (cls: number) => (cls === 5 ? 1.4 : 1);
export const lane = (cls: number) => (cls === 5 ? 0 : roadWidths[cls] / 4);

export function roadPaths(paths: [string, number[][]][]) {
  campus = [];
  for (const [kind, pts] of paths) {
    const cls = campusClass[kind];
    if (cls !== undefined && pts.length > 1) campus.push({ cls, src: 0, pts });
  }
  graphs.clear();
}

function tileIndex() {
  index ??= fetch(asset("/city/index.json"))
    .then((r) => r.json())
    .then((i: { v: string; tiles: string[] }) => ({
      v: i.v,
      tiles: new Set(i.tiles),
    }))
    .catch(() => {
      index = null;
      return { v: "", tiles: new Set<string>() };
    });
  return index;
}

// One-way street pieces as [x, z, dx, dz] in grid cells of 10 m.
function oneWays() {
  oneways ??= fetch(asset("/city/oneway.json"))
    .then((r) => r.json())
    .then((lines: number[][]) => {
      const grid = new Map<string, number[][]>();
      for (const flat of lines)
        for (let i = 0; i + 3 < flat.length; i += 2) {
          const [x, z, u, w] = flat.slice(i, i + 4),
            d = Math.hypot(u - x, w - z);
          if (d < 0.01) continue;
          const piece = [x, z, u, w];
          const seen = new Set<string>();
          for (let k = 0; k <= Math.ceil(d / cell); k++) {
            const t = Math.min(1, (k * cell) / d),
              key =
                Math.floor((x + (u - x) * t) / cell) +
                "," +
                Math.floor((z + (w - z) * t) / cell);
            if (seen.has(key)) continue;
            seen.add(key);
            const list = grid.get(key);
            if (list) list.push(piece);
            else grid.set(key, [piece]);
          }
        }
      return grid;
    })
    .catch(() => {
      oneways = null;
      return new Map<string, number[][]>();
    });
  return oneways;
}

// Which way a road piece may be driven, from the one-way street that runs
// along it.
function wayOf(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  grid: Map<string, number[][]>,
) {
  const mx = (ax + bx) / 2,
    mz = (az + bz) / 2,
    l = Math.hypot(bx - ax, bz - az) || 1,
    fx = (bx - ax) / l,
    fz = (bz - az) / l;
  const cx = Math.floor(mx / cell),
    cz = Math.floor(mz / cell);
  let best = 0,
    near = 2;
  for (let i = cx - 1; i <= cx + 1; i++)
    for (let j = cz - 1; j <= cz + 1; j++)
      for (const [x, z, u, w] of grid.get(i + "," + j) ?? []) {
        const at = project(mx, mz, x, z, u, w),
          d = Math.hypot(u - x, w - z),
          dot = (fx * (u - x) + fz * (w - z)) / d;
        if (at.d < near && Math.abs(dot) > 0.8) {
          near = at.d;
          best = Math.sign(dot);
        }
      }
  return best;
}

function rows(key: string, v: string) {
  let list = tileRows.get(key);
  if (!list) {
    list = fetch(`/city/t/${key}.json?v=${v}`)
      .then((r) => r.json())
      .then((t: { r?: number[][] }) => t.r ?? [])
      .catch(() => {
        tileRows.delete(key);
        return [];
      });
    tileRows.set(key, list);
  }
  return list;
}

function nearKeys(x: number, z: number, tiles: Set<string>) {
  const keys: string[] = [];
  for (
    let i = Math.floor((x - reach) / tileSize);
    i <= Math.floor((x + reach) / tileSize);
    i++
  )
    for (
      let j = Math.floor((z - reach) / tileSize);
      j <= Math.floor((z + reach) / tileSize);
      j++
    ) {
      const dx = Math.max(i * tileSize - x, 0, x - (i + 1) * tileSize),
        dz = Math.max(j * tileSize - z, 0, z - (j + 1) * tileSize),
        key = i + "_" + j;
      if (Math.hypot(dx, dz) <= reach && tiles.has(key)) keys.push(key);
    }
  return keys;
}

function project(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
) {
  const dx = bx - ax,
    dz = bz - az,
    l2 = dx * dx + dz * dz || 1,
    t = Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / l2)),
    x = ax + dx * t,
    z = az + dz * t;
  return { t, x, z, d: Math.hypot(px - x, pz - z) };
}

function build(lines: Line[], ones: Map<string, number[][]>): Graph {
  const xs: number[] = [],
    zs: number[] = [],
    ids = new Map<string, number>();
  const node = (x: number, z: number) => {
    const key = Math.round(x * 5) + "," + Math.round(z * 5);
    let id = ids.get(key);
    if (id === undefined) {
      id = xs.length;
      ids.set(key, id);
      xs.push(x);
      zs.push(z);
    }
    return id;
  };
  const ways: { cls: number; src: number; ids: number[] }[] = [];
  for (const { cls, src, pts } of lines) {
    const list: number[] = [];
    for (const [x, z] of pts) {
      const id = node(x, z);
      if (list.at(-1) !== id) list.push(id);
    }
    if (list.length > 1) ways.push({ cls, src, ids: list });
  }
  const uses = new Int32Array(xs.length);
  for (const w of ways) for (const id of w.ids) uses[id]++;
  const segs: Edge[] = [],
    grid = new Map<string, number[]>();
  for (const w of ways)
    for (let k = 1; k < w.ids.length; k++) {
      const a = w.ids[k - 1],
        b = w.ids[k],
        s = segs.length;
      segs.push({ a, b, cls: w.cls, src: w.src });
      for (
        let i = Math.floor(Math.min(xs[a], xs[b]) / cell);
        i <= Math.floor(Math.max(xs[a], xs[b]) / cell);
        i++
      )
        for (
          let j = Math.floor(Math.min(zs[a], zs[b]) / cell);
          j <= Math.floor(Math.max(zs[a], zs[b]) / cell);
          j++
        ) {
          const key = i + "," + j,
            list = grid.get(key);
          if (list) list.push(s);
          else grid.set(key, [s]);
        }
    }
  const splits = new Map<number, { t: number; id: number }[]>(),
    extra: Edge[] = [],
    seen = new Int32Array(segs.length).fill(-1);
  for (const w of ways)
    for (const end of [w.ids[0], w.ids.at(-1)!]) {
      if (uses[end] !== 1) continue;
      const px = xs[end],
        pz = zs[end];
      let best = -1,
        hit: ReturnType<typeof project> | null = null;
      for (
        let i = Math.floor((px - 6) / cell);
        i <= Math.floor((px + 6) / cell);
        i++
      )
        for (
          let j = Math.floor((pz - 6) / cell);
          j <= Math.floor((pz + 6) / cell);
          j++
        )
          for (const s of grid.get(i + "," + j) ?? []) {
            if (seen[s] === end) continue;
            seen[s] = end;
            const seg = segs[s];
            if (seg.a === end || seg.b === end) continue;
            const at = project(
              px,
              pz,
              xs[seg.a],
              zs[seg.a],
              xs[seg.b],
              zs[seg.b],
            );
            if (at.d > (seg.src !== w.src ? 6 : 3) || (hit && at.d >= hit.d))
              continue;
            best = s;
            hit = at;
          }
      if (!hit) continue;
      const seg = segs[best],
        length = Math.hypot(xs[seg.b] - xs[seg.a], zs[seg.b] - zs[seg.a]),
        along = hit.t * length;
      let target: number;
      if (along < 0.5) target = seg.a;
      else if (length - along < 0.5) target = seg.b;
      else {
        target = node(hit.x, hit.z);
        const list = splits.get(best);
        if (list) list.push({ t: hit.t, id: target });
        else splits.set(best, [{ t: hit.t, id: target }]);
      }
      if (target !== end)
        extra.push({ a: end, b: target, cls: seg.cls, src: w.src });
    }
  const edges: Edge[] = [];
  segs.forEach((seg, s) => {
    const list = splits.get(s);
    if (!list) {
      edges.push({ ...seg });
      return;
    }
    list.sort((p, q) => p.t - q.t);
    let from = seg.a;
    for (const { id } of list) {
      if (id !== from) edges.push({ ...seg, a: from, b: id });
      from = id;
    }
    if (from !== seg.b) edges.push({ ...seg, a: from });
  });
  edges.push(...extra);
  const links: Graph["links"] = Array.from({ length: xs.length }, () => []);
  // The search runs back from the stop, so a link from b to a is a way to
  // drive from a to b.
  for (const edge of edges) {
    const { a, b, cls } = edge,
      c = Math.hypot(xs[b] - xs[a], zs[b] - zs[a]) * cost(cls);
    edge.way = wayOf(xs[a], zs[a], xs[b], zs[b], ones);
    if (edge.way <= 0) links[a].push([b, c, cls]);
    if (edge.way >= 0) links[b].push([a, c, cls]);
  }
  const ahead: Graph["ahead"] = Array.from({ length: xs.length }, () => []);
  edges.forEach(({ a, b, way }, e) => {
    if (way! >= 0) ahead[a].push([b, e]);
    if (way! <= 0) ahead[b].push([a, e]);
  });
  return { xs, zs, edges, links, ahead };
}

export async function graphAt(x: number, z: number) {
  const { v, tiles } = await tileIndex(),
    keys = nearKeys(x, z, tiles),
    id = keys.join("|") + "#" + campus.length;
  const known = graphs.get(id);
  if (known) return known;
  const lines = campus.slice();
  const [ones, loaded] = await Promise.all([
    oneWays(),
    Promise.all(keys.map((key) => rows(key, v))),
  ]);
  keys.forEach((key, k) => {
    const [ox, oz] = key.split("_").map((n) => +n * tileSize);
    for (const [cls, ...flat] of loaded[k]) {
      if (cls < 1 || cls > 5) continue;
      const pts: number[][] = [];
      for (let i = 0; i + 1 < flat.length; i += 2)
        pts.push([ox + flat[i] / 10, oz + flat[i + 1] / 10]);
      lines.push({ cls, src: 1, pts });
    }
  });
  const graph = build(lines, ones);
  if (graphs.size > 2) graphs.delete(graphs.keys().next().value!);
  graphs.set(id, graph);
  return graph;
}

function smooth(points: { x: number; z: number }[], passes: number) {
  for (let pass = 0; pass < passes; pass++) {
    const copy = points.map((p) => ({ ...p }));
    for (let i = 1; i < points.length - 1; i++) {
      points[i].x = (copy[i - 1].x + 2 * copy[i].x + copy[i + 1].x) / 4;
      points[i].z = (copy[i - 1].z + 2 * copy[i].z + copy[i + 1].z) / 4;
    }
  }
}

// A lane-centre route for a car that starts a few streets away and stops at
// the right-hand curb nearest to (x, z).
export async function routeTo(
  x: number,
  z: number,
  avoid: { x: number; z: number },
): Promise<{ route: Route; stop: Stop } | null> {
  const { xs, zs, edges, links } = await graphAt(x, z);
  let target: Edge | null = null,
    hit: ReturnType<typeof project> | null = null;
  for (const edge of edges) {
    const { a, b } = edge;
    if (Math.min(xs[a], xs[b]) > x + 45 || Math.max(xs[a], xs[b]) < x - 45)
      continue;
    if (Math.min(zs[a], zs[b]) > z + 45 || Math.max(zs[a], zs[b]) < z - 45)
      continue;
    const at = project(x, z, xs[a], zs[a], xs[b], zs[b]);
    if (at.d <= 45 && (!hit || at.d < hit.d)) {
      target = edge;
      hit = at;
    }
  }
  if (!target || !hit) return null;
  const n = xs.length,
    dist = new Float64Array(n).fill(Infinity),
    prev = new Int32Array(n).fill(-2),
    via = new Int8Array(n);
  const heap: [number, number][] = [];
  const push = (d: number, id: number) => {
    heap.push([d, id]);
    let i = heap.length - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heap[up][0] <= heap[i][0]) break;
      [heap[up], heap[i]] = [heap[i], heap[up]];
      i = up;
    }
  };
  const pop = () => {
    const top = heap[0],
      last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1,
          r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  const length = Math.hypot(
    xs[target.b] - xs[target.a],
    zs[target.b] - zs[target.a],
  );
  for (const [id, d] of [
    [target.a, target.way === -1 ? Infinity : hit.t * length],
    [target.b, target.way === 1 ? Infinity : (1 - hit.t) * length],
  ]) {
    const c = d * cost(target.cls);
    if (c < dist[id]) {
      dist[id] = c;
      prev[id] = -1;
      via[id] = target.cls;
      push(c, id);
    }
  }
  while (heap.length) {
    const [d, id] = pop();
    if (d > dist[id]) continue;
    if (d > 400) break;
    for (const [to, c, cls] of links[id])
      if (d + c < dist[to]) {
        dist[to] = d + c;
        prev[to] = id;
        via[to] = cls;
        push(d + c, to);
      }
  }
  let start = -1,
    far = -1;
  for (let i = 0; i < n; i++) {
    if (dist[i] < 90 || dist[i] > 160) continue;
    const d = Math.hypot(xs[i] - avoid.x, zs[i] - avoid.z);
    if (d > far) {
      far = d;
      start = i;
    }
  }
  if (start < 0)
    for (let i = 0; i < n; i++)
      if (
        dist[i] >= 40 &&
        dist[i] !== Infinity &&
        (start < 0 || dist[i] > dist[start])
      )
        start = i;
  if (start < 0) return null;
  const centre: { x: number; z: number; cls: number }[] = [];
  for (let id = start; id !== -1; id = prev[id])
    centre.push({ x: xs[id], z: zs[id], cls: via[id] });
  centre.push({ x: hit.x, z: hit.z, cls: target.cls });
  const samples: { x: number; z: number; cls: number }[] = [];
  for (let i = 0; i + 1 < centre.length; i++) {
    const a = centre[i],
      b = centre[i + 1],
      d = Math.hypot(b.x - a.x, b.z - a.z),
      k = Math.max(1, Math.round(d / step));
    if (d < 0.01) continue;
    for (let j = 0; j < k; j++)
      samples.push({
        x: a.x + ((b.x - a.x) * j) / k,
        z: a.z + ((b.z - a.z) * j) / k,
        cls: a.cls,
      });
  }
  samples.push(centre.at(-1)!);
  if (samples.length < 2) return null;
  smooth(samples, 3);
  const m = samples.length,
    along = [0];
  for (let i = 1; i < m; i++)
    along.push(
      along[i - 1] +
        Math.hypot(
          samples[i].x - samples[i - 1].x,
          samples[i].z - samples[i - 1].z,
        ),
    );
  const total = along[m - 1],
    width = roadWidths[target.cls],
    curb = Math.max(0, width / 2 - 1.2);
  const points: { x: number; z: number }[] = [],
    widths: number[] = [];
  let fx = 0,
    fz = 1;
  for (let i = 0; i < m; i++) {
    const a = samples[Math.max(0, i - 1)],
      b = samples[Math.min(m - 1, i + 1)],
      dx = b.x - a.x,
      dz = b.z - a.z,
      d = Math.hypot(dx, dz) || 1;
    fx = dx / d;
    fz = dz / d;
    const u = Math.min(
        1,
        Math.max(0, (along[i] - (total - approach)) / approach),
      ),
      blend = u * u * (3 - 2 * u),
      own = lane(samples[i].cls),
      off = own + (curb - own) * blend;
    points.push({ x: samples[i].x - fz * off, z: samples[i].z + fx * off });
    widths.push(roadWidths[samples[i].cls]);
  }
  smooth(points, 2);
  const end = points[m - 1];
  return {
    route: { points, widths },
    stop: { x: end.x, z: end.z, angle: Math.atan2(fx, fz) },
  };
}
