import type { Building } from "./types.ts";

const walkable = new Set([
  "footway",
  "pedestrian",
  "path",
  "cycleway",
  "steps",
]);

function inside(x: number, z: number, p: number[][]) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i],
      [xj, zj] = p[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)
      c = !c;
  }
  return c;
}

function footprints(buildings: number[][] | Building[]) {
  return buildings
    .map((b) => b[4] as number[][])
    .filter((p) => p?.length > 2)
    .map((p) => {
      let x0 = Infinity,
        z0 = Infinity,
        x1 = -Infinity,
        z1 = -Infinity;
      for (const [x, z] of p) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      }
      return { p, x0, z0, x1, z1 };
    });
}

function covered(shapes: ReturnType<typeof footprints>, x: number, z: number) {
  for (const s of shapes)
    if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && inside(x, z, s.p))
      return true;
  return false;
}

// One graph of the surveyed walks, split at shared vertices. Segments that
// run under a building are dropped, so a route never cuts through a hall.
export function footwayGraph(
  paths: [string, number[][]][],
  buildings: number[][] | Building[] = [],
  exclude: (() => boolean) | ((x: number, z: number) => boolean) = () => false,
) {
  const shapes = footprints(buildings);
  const index = new Map<string, number>(),
    xs: number[] = [],
    zs: number[] = [],
    links: number[][] = [];
  const node = (x: number, z: number) => {
    const key = x + "," + z;
    let i = index.get(key);
    if (i === undefined) {
      i = xs.length;
      index.set(key, i);
      xs.push(x);
      zs.push(z);
      links.push([]);
    }
    return i;
  };
  const open = (ax: number, az: number, bx: number, bz: number) => {
    for (const f of [0.2, 0.5, 0.8]) {
      const x = ax + (bx - ax) * f,
        z = az + (bz - az) * f;
      if (covered(shapes, x, z) || exclude(x, z)) return false;
    }
    return true;
  };
  const join = (u: number, v: number, cost: number) => {
    links[u].push(v, cost);
    links[v].push(u, cost);
  };
  for (const [kind, line] of paths) {
    if (!walkable.has(kind)) continue;
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1],
        [bx, bz] = line[i];
      const d = Math.hypot(bx - ax, bz - az);
      if (d < 1e-3 || !open(ax, az, bx, bz)) continue;
      join(node(ax, az), node(bx, bz), d);
    }
  }
  // Close small survey gaps, without joining two crossings along a road.
  const onRoad = new Set<number>();
  for (const [kind, line] of paths) {
    if (walkable.has(kind)) continue;
    for (const [x, z] of line) {
      const i = index.get(x + "," + z);
      if (i !== undefined) onRoad.add(i);
    }
  }
  const cells = new Map<string, number[]>(),
    cell = (x: number, z: number) =>
      Math.floor(x / 4) + "," + Math.floor(z / 4);
  for (let i = 0; i < xs.length; i++) {
    const key = cell(xs[i], zs[i]);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(i);
  }
  for (let i = 0; i < xs.length; i++) {
    if (links[i].length !== 2) continue;
    let best = -1,
      gap = 3.5;
    const cx = Math.floor(xs[i] / 4),
      cz = Math.floor(zs[i] / 4);
    for (let a = cx - 1; a <= cx + 1; a++)
      for (let b = cz - 1; b <= cz + 1; b++)
        for (const j of cells.get(a + "," + b) ?? []) {
          if (j === i || links[i][0] === j || (onRoad.has(i) && onRoad.has(j)))
            continue;
          const d = Math.hypot(xs[j] - xs[i], zs[j] - zs[i]);
          if (d < gap) {
            gap = d;
            best = j;
          }
        }
    if (best >= 0 && open(xs[i], zs[i], xs[best], zs[best]))
      join(i, best, gap + 0.5);
  }
  const n = xs.length,
    group = new Int32Array(n).fill(-1);
  let largest = -1,
    best = 0;
  for (let s = 0, g = 0; s < n; s++) {
    if (group[s] >= 0) continue;
    const stack = [s];
    group[s] = g;
    let size = 0;
    while (stack.length) {
      const u = stack.pop()!;
      size++;
      const l = links[u];
      for (let k = 0; k < l.length; k += 2)
        if (group[l[k]] < 0) {
          group[l[k]] = g;
          stack.push(l[k]);
        }
    }
    if (size > best) {
      best = size;
      largest = g;
    }
    g++;
  }
  const main: number[] = [];
  for (let i = 0; i < n; i++) if (group[i] === largest) main.push(i);

  function nearest(x: number, z: number) {
    let found = -1,
      d = Infinity;
    for (const i of main) {
      const e = (xs[i] - x) ** 2 + (zs[i] - z) ** 2;
      if (e < d) {
        d = e;
        found = i;
      }
    }
    return found;
  }
  function tree(source: number) {
    const dist = new Float64Array(n).fill(Infinity),
      prev = new Int32Array(n).fill(-1);
    const heap = [[0, source]];
    dist[source] = 0;
    while (heap.length) {
      const [d, u] = pop(heap);
      if (d > dist[u]) continue;
      const l = links[u];
      for (let k = 0; k < l.length; k += 2) {
        const v = l[k],
          w = d + l[k + 1];
        if (w < dist[v]) {
          dist[v] = w;
          prev[v] = u;
          push(heap, [w, v]);
        }
      }
    }
    return { source, dist, prev };
  }
  // From any node back to the root of a tree, as campus points.
  function toRoot(
    { prev, dist }: { prev: Int32Array; dist: Float64Array },
    from: number,
  ) {
    if (!Number.isFinite(dist[from])) return null;
    const out: number[][] = [];
    for (let i = from; i >= 0; i = prev[i]) out.push([xs[i], zs[i]]);
    return out;
  }
  return {
    size: n,
    nodes: main,
    x: xs,
    z: zs,
    nearest,
    tree,
    toRoot,
    shapes,
  };
}

function push(heap: number[][], item: number[]) {
  heap.push(item);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent][0] <= item[0]) break;
    heap[i] = heap[parent];
    i = parent;
  }
  heap[i] = item;
}
function pop(heap: number[][]) {
  const top = heap[0],
    last = heap.pop()!;
  if (heap.length) {
    let i = 0;
    for (;;) {
      const l = 2 * i + 1,
        r = l + 1;
      let m = i,
        v = last[0];
      if (l < heap.length && heap[l][0] < v) {
        m = l;
        v = heap[l][0];
      }
      if (r < heap.length && heap[r][0] < v) m = r;
      if (m === i) break;
      heap[i] = heap[m];
      i = m;
    }
    heap[i] = last;
  }
  return top;
}

export function routeLength(points: number[][]) {
  let d = 0;
  for (let i = 1; i < points.length; i++)
    d += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
  return d;
}
