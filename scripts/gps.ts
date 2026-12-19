// Makes the road and path network of the phone's GPS. OpenStreetMap gives the
// lines, the names and the one-way rules. The game's own map adds the lines
// that only it has. Each line is then tested against the walls and the ground
// of the real scene: it goes around what a hand-made place puts in the way, or
// it goes out. Run it after the streets or a hand-made place change.
import { createReadStream, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import type { CityTile } from "../src/types.ts";
import { offlineWorld } from "./offline-world.ts";
import { cityExtent } from "../src/city-extent.ts";
import { cityLayout } from "../src/city-layout.ts";
import { tileSize } from "../src/city-plan.ts";
import { kinds } from "../src/gps-route.ts";
import { groundY } from "../src/ground-height.ts";
import { parkStops, streetStops } from "../src/map-view.ts";
import { parkTile } from "../src/park-city.ts";
import { arrival, iconTowers, places } from "../src/places.ts";

type P = [x: number, z: number];
interface Edge {
  a: number;
  b: number;
  kind: number;
  name: string;
  one: boolean;
  round: boolean;
  walk: boolean;
  drive: boolean;
  pts: P[];
}
interface Way {
  pts: P[];
  kind: number;
  name: string;
  one: boolean;
  round: boolean;
  drive: boolean;
}

const source = process.argv[2] || ".refs/city.geojsonseq";
const json = <V>(file: string): V =>
  JSON.parse(
    readFileSync(new URL("../public/" + file, import.meta.url), "utf8"),
  );
const project = ([lon, lat]: number[]): P => {
  const x = (lon + 80.544) * 80930,
    z = (43.471 - lat) * 111120;
  return [0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z];
};
const gap = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const [x0, z0, x1, z1] = cityExtent;
const within = ([x, z]: P) => x > x0 && x < x1 && z > z0 && z < z1;

const { highway, main, street, lane, path, steps } = kinds;
const kindOf: Record<string, number> = {
  motorway: highway,
  motorway_link: highway,
  trunk: main,
  trunk_link: main,
  primary: main,
  primary_link: main,
  secondary: main,
  secondary_link: main,
  tertiary: main,
  tertiary_link: main,
  unclassified: street,
  residential: street,
  living_street: street,
  service: lane,
  track: path,
  footway: path,
  path,
  cycleway: path,
  pedestrian: path,
  steps,
};
const drivable = (kind: number) => kind <= lane;

// The lines of OpenStreetMap. Ways meet where they share a point.
const ways: Way[] = [];
for await (const line of createInterface({ input: createReadStream(source) })) {
  const text = line.replace("\x1e", "").trim();
  if (!text) continue;
  const { geometry, properties: tags } = JSON.parse(text);
  const kind = kindOf[tags.highway];
  if (kind === undefined || geometry.type !== "LineString") continue;
  if (tags.area === "yes" || tags.indoor === "yes") continue;
  const pts: P[] = geometry.coordinates.map(project);
  if (!pts.every(within)) continue;
  const round = tags.junction === "roundabout" || tags.junction === "circular",
    back = tags.oneway === "-1";
  if (back) pts.reverse();
  ways.push({
    pts,
    kind,
    name: (tags.name ?? "").replace(/[^\p{L}\p{N}\p{P}\s]/gu, "").trim(),
    one:
      drivable(kind) &&
      (round ||
        back ||
        tags.oneway === "yes" ||
        (kind === highway && tags.oneway !== "no")),
    round,
    drive:
      drivable(kind) &&
      tags.access !== "no" &&
      tags.service !== "emergency_access" &&
      tags.motor_vehicle !== "no",
  });
}
console.log(ways.length, "ways in OpenStreetMap");

const nodes: P[] = [],
  ids = new Map<string, number>();
function nodeAt(p: P) {
  const key = Math.round(p[0] * 20) + "," + Math.round(p[1] * 20);
  let id = ids.get(key);
  if (id === undefined) {
    id = nodes.length;
    ids.set(key, id);
    nodes.push(p);
  }
  return id;
}
const uses = new Map<number, number>();
for (const { pts } of ways)
  pts.forEach((p, i) => {
    const id = nodeAt(p),
      end = i === 0 || i === pts.length - 1;
    uses.set(id, (uses.get(id) ?? 0) + (end ? 2 : 1));
  });
let edges: Edge[] = [];
function cut({ pts, ...way }: Way) {
  let from = 0;
  for (let i = 1; i < pts.length; i++) {
    if (i < pts.length - 1 && uses.get(nodeAt(pts[i]))! < 2) continue;
    const a = nodeAt(pts[from]),
      b = nodeAt(pts[i]);
    if (a !== b || i - from > 2)
      edges.push({ a, b, ...way, walk: true, pts: pts.slice(from, i + 1) });
    from = i;
  }
}
ways.forEach(cut);

// Segments by 20 m cell, to find the line that is nearest to a point.
const cell = 20;
let index = new Map<string, [edge: Edge, i: number][]>();
function put(edge: Edge) {
  for (let i = 1; i < edge.pts.length; i++) {
    const [p, q] = [edge.pts[i - 1], edge.pts[i]],
      n = Math.ceil(gap(p, q) / cell) + 1,
      seen = new Set<string>();
    for (let k = 0; k <= n; k++) {
      const key =
        Math.floor((p[0] + ((q[0] - p[0]) * k) / n) / cell) +
        "," +
        Math.floor((p[1] + ((q[1] - p[1]) * k) / n) / cell);
      if (seen.has(key)) continue;
      seen.add(key);
      const list = index.get(key);
      if (list) list.push([edge, i]);
      else index.set(key, [[edge, i]]);
    }
  }
}
edges.forEach(put);
interface Near {
  edge: Edge;
  i: number;
  p: P;
  d: number;
}
function nearest(p: P, most: number, fits = (_: Edge) => true) {
  let best: Near | undefined;
  const reach = Math.ceil(most / cell),
    cx = Math.floor(p[0] / cell),
    cz = Math.floor(p[1] / cell);
  for (let u = cx - reach; u <= cx + reach; u++)
    for (let v = cz - reach; v <= cz + reach; v++)
      for (const [edge, i] of index.get(u + "," + v) ?? []) {
        if (!fits(edge)) continue;
        const a = edge.pts[i - 1],
          b = edge.pts[i],
          dx = b[0] - a[0],
          dz = b[1] - a[1];
        const t = Math.min(
            1,
            Math.max(
              0,
              ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) /
                (dx * dx + dz * dz || 1),
            ),
          ),
          at: P = [a[0] + dx * t, a[1] + dz * t],
          d = gap(p, at);
        if (d <= most && d < (best?.d ?? Infinity))
          best = { edge, i, p: at, d };
      }
  return best;
}

// Joins the network at a point of a line, which splits the line there.
function join({ edge, i, p }: Near) {
  for (const end of [edge.a, edge.b]) if (gap(nodes[end], p) < 1.5) return end;
  const id = nodes.length;
  nodes.push(p);
  const rest = { ...edge, a: id, pts: [p, ...edge.pts.slice(i)] };
  edge.b = id;
  edge.pts = [...edge.pts.slice(0, i), p];
  edges.push(rest);
  for (const list of index.values())
    for (const item of list) if (item[0] === edge && item[1] >= i) item[1] = -1;
  for (const [key, list] of index) {
    const kept = list.filter(([, k]) => k > 0);
    if (kept.length !== list.length) index.set(key, kept);
  }
  put({ ...edge, pts: edge.pts.slice(0, 1) });
  const tail = edge.pts.length - 1,
    [m, n] = [edge.pts[tail - 1], edge.pts[tail]];
  for (let k = 0, c = Math.ceil(gap(m, n) / cell) + 1; k <= c; k++) {
    const key =
      Math.floor((m[0] + ((n[0] - m[0]) * k) / c) / cell) +
      "," +
      Math.floor((m[1] + ((n[1] - m[1]) * k) / c) / cell);
    const list = index.get(key) ?? [];
    if (!list.some(([e, s]) => e === edge && s === tail))
      list.push([edge, tail]);
    index.set(key, list);
  }
  put(rest);
  return id;
}

// Lines that the game's map has and OpenStreetMap does not.
const own: { pts: P[]; kind: number }[] = [];
for (const [name, pts] of json<{ paths: [string, P[]][] }>("campus.json").paths)
  if (kindOf[name] !== undefined) own.push({ pts, kind: kindOf[name] });
for (const key of json<{ tiles: string[] }>("city/index.json").tiles) {
  const [x, z] = key.split("_").map((n) => +n * tileSize),
    raw = json<CityTile>(`city/t/${key}.json`);
  for (const [cls, ...row] of cityLayout(key, parkTile(key, raw)).r) {
    const pts: P[] = [];
    for (let i = 0; i + 1 < row.length; i += 2)
      pts.push([x + row[i] / 10, z + row[i + 1] / 10]);
    const kind =
      cls === 0
        ? highway
        : cls < 4
          ? main
          : cls === 4
            ? street
            : cls === 5
              ? lane
              : path;
    own.push({ pts, kind });
  }
}
let extra = 0;
function addPiece(pts: P[], kind: number) {
  let length = 0;
  for (let i = 1; i < pts.length; i++) length += gap(pts[i - 1], pts[i]);
  if (length < 8) return;
  const end = (p: P) => {
    const near = nearest(p, 7);
    if (near) return join(near);
    nodes.push(p);
    return nodes.length - 1;
  };
  const a = end(pts[0]),
    b = end(pts.at(-1)!);
  if (a === b) return;
  const edge: Edge = {
    a,
    b,
    kind,
    name: "",
    one: false,
    round: false,
    walk: true,
    drive: drivable(kind),
    pts: [nodes[a], ...pts.slice(1, -1), nodes[b]],
  };
  edges.push(edge);
  put(edge);
  extra++;
}
for (const { pts, kind } of own) {
  let piece: P[] = [];
  for (let i = 1; i < pts.length; i++) {
    const n = Math.max(1, Math.ceil(gap(pts[i - 1], pts[i]) / 4));
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const p: P = [
        pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * k) / n,
        pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * k) / n,
      ];
      if (!nearest(p, 4)) piece.push(p);
      else {
        if (piece.length > 1) addPiece(piece, kind);
        piece = [];
      }
    }
  }
  if (piece.length > 1) addPiece(piece, kind);
}
console.log(extra, "lines only in the game");

const { world } = await offlineWorld({ cityArea: cityExtent });
const { walls } = world;
console.log("scene ready");
function blocked(x: number, z: number, y: number, r: number) {
  for (const s of walls.near(x, z)) {
    if (s.vehicle || s.contact || y < s.lowY || y > s.highY) continue;
    const t = Math.min(
      1,
      Math.max(
        0,
        ((x - s.x) * s.dx + (z - s.z) * s.dz) /
          (s.dx * s.dx + s.dz * s.dz || 1),
      ),
    );
    if (Math.hypot(x - s.x - s.dx * t, z - s.z - s.dz * t) < r + s.r)
      return true;
  }
  return false;
}

const foot = { r: 0.4, rise: 0.6, shifts: [0, 0.7, -0.7, 1.4, -1.4] },
  wheels = { r: 1.1, rise: 0.5, shifts: [0, 1.2, -1.2, 2.4, -2.4] };
type Body = typeof foot;
const stride = 0.5;

// The samples along a line, with the ones that no body of this size can pass.
function trace(pts: P[], body: Body, from: number) {
  const list: { p: P; y: number; ok: boolean }[] = [];
  let y = groundY(...pts[0], from);
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]],
      l = gap(a, b),
      n = Math.max(1, Math.ceil(l / stride)),
      nx = -(b[1] - a[1]) / (l || 1),
      nz = (b[0] - a[0]) / (l || 1);
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const p: P = [
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ];
      const next = groundY(...p, y);
      let ok = false;
      if (Math.abs(next - y) < body.rise)
        ok = body.shifts.some(
          (s) => !blocked(p[0] + nx * s, p[1] + nz * s, next, body.r),
        );
      y = next;
      list.push({ p, y, ok });
    }
  }
  return list;
}

// The way on foot or by car around what stands between two points.
function around(from: P, y: number, to: P, body: Body, most: number) {
  const grid = 0.6,
    key = (i: number, j: number) => i * 4096 + j;
  const at = (i: number, j: number): P => [
    from[0] + i * grid,
    from[1] + j * grid,
  ];
  const goal = [
    Math.round((to[0] - from[0]) / grid),
    Math.round((to[1] - from[1]) / grid),
  ];
  const ahead = (i: number, j: number) =>
    Math.hypot(goal[0] - i, goal[1] - j) * grid;
  const seen = new Map<number, { d: number; y: number; back: number[] | null }>(
    [[key(0, 0), { d: 0, y, back: null }]],
  );
  const open: [cost: number, i: number, j: number][] = [[ahead(0, 0), 0, 0]];
  const done = new Set<number>();
  while (open.length && done.size < 30000) {
    let best = 0;
    for (let k = 1; k < open.length; k++)
      if (open[k][0] < open[best][0]) best = k;
    const [, i, j] = open[best];
    open[best] = open.at(-1)!;
    open.pop();
    const id = key(i, j);
    if (done.has(id)) continue;
    done.add(id);
    const here = seen.get(id)!;
    if (i === goal[0] && j === goal[1]) {
      const line: P[] = [to];
      for (let s = here.back; s; s = seen.get(key(s[0], s[1]))!.back)
        line.push(at(s[0], s[1]));
      return line.reverse();
    }
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        if (!u && !v) continue;
        const d = here.d + Math.hypot(u, v) * grid,
          next = key(i + u, j + v);
        if (d + ahead(i + u, j + v) > most || done.has(next)) continue;
        const was = seen.get(next);
        if (was && was.d <= d) continue;
        const [x, z] = at(i + u, j + v),
          h = groundY(x, z, here.y);
        if (Math.abs(h - here.y) > body.rise || blocked(x, z, h, body.r))
          continue;
        seen.set(next, { d, y: h, back: [i, j] });
        open.push([d + ahead(i + u, j + v), i + u, j + v]);
      }
  }
  return null;
}

function simplify(pts: P[], tolerance: number): P[] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)!],
    l = gap(a, b);
  let worst = 0,
    at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i],
      d = l
        ? Math.abs(
            (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]),
          ) / l
        : gap(p, a);
    if (d > worst) [worst, at] = [d, i];
  }
  if (worst <= tolerance) return [a, b];
  return [
    ...simplify(pts.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(pts.slice(at), tolerance),
  ];
}

// A line that a body can follow from end to end, or nothing.
function fix(pts: P[], body: Body, slack: number): P[] | null {
  let best: ReturnType<typeof trace> | undefined,
    least = Infinity;
  for (const from of [0, 6, -8]) {
    const list = trace(pts, body, from),
      bad = list.filter((s) => !s.ok).length;
    if (!bad) return pts;
    if (bad < least) [best, least] = [list, bad];
  }
  const list = best!,
    out: P[] = [];
  let i = 0;
  while (i < list.length) {
    if (list[i].ok) {
      out.push(list[i++].p);
      continue;
    }
    let j = i;
    while (j < list.length && !list[j].ok) j++;
    // An end can stand in a door, a post or the kerb of a hand-made place.
    if (i === 0 || j === list.length) {
      if ((j - i) * stride > 1.5) return null;
      for (; i < j; i++) out.push(list[i].p);
      continue;
    }
    const [a, b] = [list[i - 1], list[Math.min(j + 1, list.length - 1)]],
      way = around(a.p, a.y, b.p, body, gap(a.p, b.p) * slack + 8);
    if (!way) return null;
    out.push(...way.slice(1));
    i = Math.min(j + 2, list.length);
  }
  return simplify(out, 0.3);
}

const tally = { around: 0, closed: 0, walkOnly: 0 };
const closed: string[] = [];
for (const edge of edges) {
  const drive = edge.drive && fix(edge.pts, wheels, 1.4),
    walk = edge.kind === highway ? null : drive || fix(edge.pts, foot, 2.5);
  if (edge.drive && !drive) tally.walkOnly++;
  if (edge.drive && !drive && edge.kind <= street) {
    const m = edge.pts[edge.pts.length >> 1];
    console.log("no cars at", m.map(Math.round).join(" "), edge.name);
  }
  edge.drive = !!drive;
  edge.walk = !!walk;
  const line = drive || walk;
  if (!line) {
    tally.closed++;
    const m = edge.pts[edge.pts.length >> 1];
    closed.push(
      [Math.round(m[0]), Math.round(m[1]), edge.kind, edge.name].join(" "),
    );
    continue;
  }
  if (line !== edge.pts) {
    tally.around++;
    edge.pts = [nodes[edge.a], ...line.slice(1, -1), nodes[edge.b]];
  }
}
console.log(tally);
edges = edges.filter((e) => e.drive || e.walk);

// Keep the part of each network where every point can reach every other.
function main_(n: number, next: number[][], back: number[][]) {
  const order: number[] = [],
    seen = new Uint8Array(n);
  const visit = (root: number, links: number[][], into: number[]) => {
    const stack: [number, number][] = [[root, 0]];
    seen[root] = 1;
    while (stack.length) {
      const top = stack.at(-1)!;
      if (top[1] < links[top[0]].length) {
        const to = links[top[0]][top[1]++];
        if (!seen[to]) {
          seen[to] = 1;
          stack.push([to, 0]);
        }
      } else {
        into.push(top[0]);
        stack.pop();
      }
    }
  };
  for (let i = 0; i < n; i++) if (!seen[i]) visit(i, next, order);
  seen.fill(0);
  let best: number[] = [];
  for (const i of order.reverse())
    if (!seen[i]) {
      const group: number[] = [];
      visit(i, back, group);
      if (group.length > best.length) best = group;
    }
  return new Set(best);
}
function keep(mode: "walk" | "drive") {
  const next: number[][] = nodes.map(() => []),
    back: number[][] = nodes.map(() => []);
  for (const e of edges) {
    if (!e[mode]) continue;
    next[e.a].push(e.b);
    back[e.b].push(e.a);
    if (mode === "drive" && e.one) continue;
    next[e.b].push(e.a);
    back[e.a].push(e.b);
  }
  const inside = main_(nodes.length, next, back);
  let out = 0;
  for (const e of edges)
    if (e[mode] && !(inside.has(e.a) && inside.has(e.b))) {
      e[mode] = false;
      out++;
    }
  console.log(mode, inside.size, "points,", out, "lines cut off");
}
keep("walk");
keep("drive");

// Link the real door of each place to the paths.
index = new Map();
edges.filter((e) => e.walk).forEach(put);
let links = 0;
const doors = new Set<number>();
const alone: string[] = [];
for (const place of [...places, ...iconTowers, ...parkStops, ...streetStops]) {
  const door = arrival(place),
    p: P = [door.x, door.z],
    near = nearest(p, 90, (e) => e.walk);
  if (!near) {
    alone.push(place.id);
    continue;
  }
  if (near.d < 2) {
    doors.add(join(near));
    continue;
  }
  const way = [0, 6]
    .map((h) => around(p, groundY(...p, h), near.p, foot, near.d * 2.5 + 15))
    .find(Boolean);
  if (!way) {
    if (near.d > 12) alone.push(place.id + " " + Math.round(near.d) + " m");
    continue;
  }
  const b = join(near);
  nodes.push(p);
  const edge: Edge = {
    a: nodes.length - 1,
    b,
    kind: path,
    name: "",
    one: false,
    round: false,
    walk: true,
    drive: false,
    pts: simplify([...way.slice(0, -1), nodes[b]], 0.3),
  };
  edges.push(edge);
  put(edge);
  doors.add(edge.a);
  links++;
}
console.log(links, "doors linked. Not linked:", alone.join(", ") || "none");
edges = edges.filter((e) => e.drive || e.walk);

// A short stub, such as a house path, does not change a route.
const degree = new Map<number, number>();
for (const e of edges)
  for (const id of [e.a, e.b]) degree.set(id, (degree.get(id) ?? 0) + 1);
const span = (e: Edge) =>
  e.pts.reduce((sum, p, i) => sum + (i ? gap(e.pts[i - 1], p) : 0), 0);
edges = edges.filter(
  (e) =>
    e.kind < lane ||
    e.name ||
    span(e) > 30 ||
    ![e.a, e.b].some((id) => degree.get(id) === 1 && !doors.has(id)),
);

// Two lines of one street that meet at a plain point become one line.
const ends = new Map<number, Edge[]>();
for (const e of edges)
  for (const id of [e.a, e.b]) ends.set(id, [...(ends.get(id) ?? []), e]);
const gone = new Set<Edge>();
for (const [id, pair] of ends) {
  const [e, f] = pair;
  if (pair.length !== 2 || e === f || e.a === e.b || f.a === f.b) continue;
  if (
    e.kind !== f.kind ||
    e.name !== f.name ||
    e.one !== f.one ||
    e.round !== f.round ||
    e.walk !== f.walk ||
    e.drive !== f.drive
  )
    continue;
  const [first, second] = e.b === id ? [e, f] : [f, e];
  if (first.b !== id || second.a !== id) {
    if (e.one) continue;
    const turned = first.b === id ? second : first;
    [turned.a, turned.b] = [turned.b, turned.a];
    turned.pts.reverse();
  }
  const [head, tail] = e.b === id ? [e, f] : [f, e];
  if (head.b !== id || tail.a !== id || head.a === tail.b) continue;
  head.b = tail.b;
  head.pts = [...head.pts, ...tail.pts.slice(1)];
  gone.add(tail);
  const list = ends.get(tail.b)!;
  list[list.indexOf(tail)] = head;
}
edges = edges.filter((e) => !gone.has(e));

const used = new Map<number, number>(),
  points: number[] = [],
  names: string[] = [""],
  nameIds = new Map([["", 0]]);
let lastX = 0,
  lastZ = 0;
const dm = (v: number) => Math.round(v * 10);
function save(id: number) {
  let k = used.get(id);
  if (k === undefined) {
    k = used.size;
    used.set(id, k);
    const [x, z] = nodes[id].map(dm);
    points.push(x - lastX, z - lastZ);
    [lastX, lastZ] = [x, z];
  }
  return k;
}
const rows = edges.map((e) => {
  let name = nameIds.get(e.name);
  if (name === undefined) {
    name = names.length;
    names.push(e.name);
    nameIds.set(e.name, name);
  }
  const flags =
    e.kind | (+e.one << 3) | (+e.round << 4) | (+e.walk << 5) | (+e.drive << 6);
  const row = [flags, name, save(e.a), save(e.b)];
  let [x, z] = nodes[e.a].map(dm);
  for (const p of simplify(e.pts, 0.5).slice(1, -1)) {
    const [u, v] = p.map(dm);
    row.push(u - x, v - z);
    [x, z] = [u, v];
  }
  return row;
});
const text = JSON.stringify({ names, nodes: points, edges: rows });
writeFileSync(new URL("../public/city/gps.json", import.meta.url), text);
writeFileSync(process.argv[3] || ".refs/gps-closed.txt", closed.join("\n"));
console.log(used.size, "points,", rows.length, "lines,", text.length, "bytes");
