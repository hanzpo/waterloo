// Build the town that the cars and the people live in: the road network with
// the tours of the cars, the footpath network, the places and the walks
// between them. Read AGENTS.md for the download.
import { readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\/[\w-]+$/.test(specifier)) specifier += ".js";
    return next(specifier, context);
  },
});
const { byId, places: named } = await import("../src/places.js");
const { tileSize, roadWidths, wayID } = await import("../src/city-plan.js");
const { busLine } = await import("../src/bus-line.js");
const { halls } = await import("./town-halls.mjs");
const { tourLine } = await import("./town-lanes.mjs");

const source = ".refs/town/";
const read = (file) => JSON.parse(readFileSync(file));
const ways = read(source + "roads.json").elements;
const pois = read(source + "pois.json").elements;
const project = ({ lon, lat }) => {
  const x = (lon + 80.544) * 80930,
    z = (43.471 - lat) * 111120;
  return [0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z];
};
let seed = 20177;
const rand = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pack = (points) => {
  let u = 0,
    v = 0;
  return points.flatMap(([x, z]) => {
    const a = Math.round(x * 10),
      b = Math.round(z * 10);
    const step = [a - u, b - v];
    [u, v] = [a, b];
    return step;
  });
};
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  let worst = 0,
    at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = len
      ? Math.abs((points[i][0] - a[0]) * dz - (points[i][1] - a[1]) * dx) / len
      : dist(points[i], a);
    if (d > worst) [worst, at] = [d, i];
  }
  if (worst <= tolerance) return [a, b];
  return [
    ...simplify(points.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(at), tolerance),
  ];
}
class Heap {
  items = [];
  push(cost, value) {
    const { items } = this;
    let i = items.push([cost, value]) - 1;
    while (i && items[(i - 1) >> 1][0] > cost) {
      items[i] = items[(i - 1) >> 1];
      i = (i - 1) >> 1;
    }
    items[i] = [cost, value];
  }
  pop() {
    const { items } = this;
    const top = items[0],
      last = items.pop();
    if (!items.length) return top;
    let i = 0;
    for (;;) {
      let j = 2 * i + 1;
      if (j >= items.length) break;
      if (j + 1 < items.length && items[j + 1][0] < items[j][0]) j++;
      if (items[j][0] >= last[0]) break;
      items[i] = items[j];
      i = j;
    }
    items[i] = last;
    return top;
  }
}

// Join the parts of the ways between junctions into single edges.
function network(list, keep) {
  const at = new Map(),
    uses = new Map();
  for (const { way } of list)
    way.nodes.forEach((id, i) => {
      at.set(id, project(way.geometry[i]));
      const end = i === 0 || i === way.nodes.length - 1;
      uses.set(id, (uses.get(id) ?? 0) + (end ? 1 : 2));
    });
  const nodes = [],
    index = new Map(),
    edges = [];
  const node = (id) => {
    if (!index.has(id)) {
      index.set(id, nodes.length);
      nodes.push({ p: at.get(id), out: [] });
    }
    return index.get(id);
  };
  for (const { way, ...rest } of list) {
    let start = 0;
    for (let i = 1; i < way.nodes.length; i++) {
      if (uses.get(way.nodes[i]) < 2 && i < way.nodes.length - 1) continue;
      const part = way.nodes.slice(start, i + 1);
      start = i;
      const points = part.map((id) => at.get(id));
      if (keep && !keep(points)) continue;
      let length = 0;
      for (let k = 1; k < points.length; k++)
        length += dist(points[k], points[k - 1]);
      if (length < 0.05) continue;
      edges.push({ ...rest, a: node(part[0]), b: node(part.at(-1)), points, length });
    }
  }
  return { nodes, edges };
}

// The buildings, to keep a walk out of them and to find their doors.
const buildings = [];
const shapes = new Map();
const bucket = (x, z) => Math.floor(x / 60) + "_" + Math.floor(z / 60);
function building(ring) {
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1]);
  const b = {
    ring,
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    z0: Math.min(...zs),
    z1: Math.max(...zs),
  };
  buildings.push(b);
  for (let i = Math.floor(b.x0 / 60); i <= b.x1 / 60; i++)
    for (let j = Math.floor(b.z0 / 60); j <= b.z1 / 60; j++) {
      const key = i + "_" + j;
      if (!shapes.has(key)) shapes.set(key, []);
      shapes.get(key).push(b);
    }
}
function within(x, z, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [u, v] = p[j];
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) c = !c;
  }
  return c;
}
const inside = (x, z) =>
  shapes
    .get(bucket(x, z))
    ?.find(
      (b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && within(x, z, b.ring),
    );
const campus = read("public/campus.json");
for (const row of campus.buildings) if (row[4]?.length > 2) building(row[4]);
const houses = [];
const widths = new Map();
for (const key of read("public/city/index.json").tiles) {
  const [ox, oz] = key.split("_").map((v) => +v * tileSize);
  const tile = read(`public/city/t/${key}.json`);
  const points = (row) => {
    const out = [];
    for (let i = 1; i < row.length; i += 2)
      out.push([ox + row[i] / 10, oz + row[i + 1] / 10]);
    return out;
  };
  for (const row of tile.b) {
    building(points(row));
    if (row[0] >= 6 && row[0] <= 8) houses.push(buildings.at(-1));
  }
  let detail = new Map();
  try {
    detail = new Map(read(`public/city/streets/${key}.json`).ways);
  } catch {}
  for (const row of tile.r) {
    if (row[0] > 5) continue;
    const width = (detail.get(wayID(row)) || 0) / 100 || roadWidths[row[0]];
    const line = points(row);
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const n = Math.ceil(dist(a, b) / 15);
      for (let k = 0; k <= n; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / n,
          z = a[1] + ((b[1] - a[1]) * k) / n;
        const id = Math.floor(x / 15) + "_" + Math.floor(z / 15);
        if (!widths.has(id)) widths.set(id, []);
        widths.get(id).push([x, z, width]);
      }
    }
  }
}

// Cars.
const kinds = {
  primary: 1, secondary: 1, tertiary: 2, unclassified: 3, residential: 4,
  living_street: 5, secondary_link: 6, tertiary_link: 6, primary_link: 6,
};
const base = { 1: 14, 2: 9, 3: 8, 4: 7, 5: 5, 6: 5 };
const closed = (t) =>
  ["no", "private"].includes(t.access) ||
  ["no", "private"].includes(t.motor_vehicle) ||
  t.tunnel === "yes";
const drivable = ways.filter(
  ({ tags: t }) => kinds[t.highway] && !closed(t) && t.name !== "Ring Road",
);
const roads = network(
  drivable.map((way) => {
    const { tags: t } = way;
    const kind = kinds[t.highway];
    const oneway = t.oneway === "yes" || t.junction === "roundabout";
    if (t.oneway === "-1") {
      way.nodes.reverse();
      way.geometry.reverse();
    }
    return { way, kind, oneway: oneway || t.oneway === "-1", tagged: +t.lanes || 0 };
  }),
);
for (const edge of roads.edges) {
  const mid = edge.points[edge.points.length >> 1];
  const p = edge.points.length > 2 ? mid : [(edge.points[0][0] + mid[0]) / 2, (edge.points[0][1] + mid[1]) / 2];
  let best = 8,
    width;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const [x, z, w] of widths.get(
        Math.floor(p[0] / 15) + i + "_" + (Math.floor(p[1] / 15) + j),
      ) ?? []) {
        const d = Math.hypot(x - p[0], z - p[1]);
        if (d < best) [best, width] = [d, w];
      }
  edge.width = width ?? base[edge.kind] * (edge.oneway ? 0.6 : 1);
  const most = Math.max(edge.oneway ? 1 : 2, Math.floor(edge.width / 2.7));
  edge.lanes = Math.max(edge.oneway ? 1 : 2, Math.min(most, edge.tagged));
}
roads.edges.forEach((edge, i) => {
  const { a, b } = edge;
  if (a === b) return;
  roads.nodes[a].out.push(i + 1);
  if (!edge.oneway) roads.nodes[b].out.push(-i - 1);
});
const endOf = (step) => {
  const e = roads.edges[Math.abs(step) - 1];
  return step > 0 ? e.b : e.a;
};
const way = (step, far) => {
  const { points } = roads.edges[Math.abs(step) - 1];
  const p = step > 0 ? points : points.slice().reverse();
  const [a, b] = far ? [p.at(-2), p.at(-1)] : [p[0], p[1]];
  return Math.atan2(b[0] - a[0], b[1] - a[1]);
};
const bend = (s, t) => {
  const d = way(t, false) - way(s, true);
  return Math.atan2(Math.sin(d), Math.cos(d));
};
const middle = ({ points }) => points[points.length >> 1];
// People play at these spots: the two universities, uptown and the mall.
const centres = [[100, 0, 900], [1200, 250, 600], [1230, 1400, 600], [2430, -2150, 400]];
const interest = (p) =>
  Math.max(...centres.map(([x, z, r]) => Math.exp(-Math.max(0, dist(p, [x, z]) - r) / 900)));

const used = new Map();
const covered = (step) => used.get(step) ?? 0;
function drive(from, to) {
  const cost = new Map([[from, 0]]),
    before = new Map();
  const heap = new Heap();
  heap.push(0, from);
  while (heap.items.length) {
    const [c, step] = heap.pop();
    if (c > cost.get(step)) continue;
    if (step === to && before.has(step)) break;
    for (const next of roads.nodes[endOf(step)].out) {
      if (next === -step) continue;
      const turn = Math.abs(bend(step, next));
      if (turn > 2.3) continue;
      const e = roads.edges[Math.abs(next) - 1];
      const total =
        c +
        (e.length / [0, 14, 12, 10, 8, 5, 9][e.kind]) * (1 + 0.5 * Math.min(4, covered(next))) +
        (turn > 0.6 ? 5 : 0);
      if (total < (cost.get(next) ?? Infinity)) {
        cost.set(next, total);
        before.set(next, step);
        heap.push(total, next);
      }
    }
  }
  if (!before.has(to)) return null;
  const path = [];
  for (let s = to; ; s = before.get(s)) {
    path.push(s);
    if (s === from && path.length > 1) break;
    if (!before.has(s)) break;
  }
  return path.reverse();
}
const steps = [];
roads.edges.forEach((edge, i) => {
  if (edge.a === edge.b) return;
  const value = interest(middle(edge));
  if (value < (edge.kind <= 2 ? 0.03 : edge.kind === 3 ? 0.1 : 0.3)) return;
  for (const s of edge.oneway ? [i + 1] : [i + 1, -i - 1])
    steps.push({ s, value, length: edge.length, p: middle(edge), dead: 0 });
});
const tours = [];
const wanted = ({ s, value }) => {
  const { kind } = roads.edges[Math.abs(s) - 1];
  return kind <= 2 ? 1 + Math.round(2 * value) : 1;
};
for (let tries = 0; tries < 2600 && tours.length < 190; tries++) {
  const open = steps.filter((t) => covered(t.s) < wanted(t) && t.dead < 2);
  if (!open.length) break;
  const start = open.reduce((a, b) =>
    (b.value * Math.min(120, b.length)) / (1 + covered(b.s)) / (1 + b.dead) * (0.6 + 0.4 * rand()) >
    (a.value * Math.min(120, a.length)) / (1 + covered(a.s)) / (1 + a.dead) * 0.8 ? b : a,
  );
  const reach = open.filter((t) => {
    const d = dist(t.p, start.p);
    return d > 500 && d < 2200;
  });
  const via = [];
  for (let k = 0; k < 3 && reach.length; k++) via.push(reach[Math.floor(rand() * reach.length)].s);
  const stops = [start.s, ...via, start.s];
  const tour = [];
  let ok = true;
  for (let k = 1; k < stops.length; k++) {
    if (stops[k] === stops[k - 1]) continue;
    const part = drive(stops[k - 1], stops[k]);
    if (!part) {
      ok = k > 1 && k < stops.length - 1 ? (stops[k] = stops[k - 1], true) : false;
      if (!ok) break;
      continue;
    }
    tour.push(...part.slice(0, -1));
  }
  const length = tour.reduce((a, s) => a + roads.edges[Math.abs(s) - 1].length, 0);
  if (!ok || length < 900 || length > 14000) {
    start.dead++;
    continue;
  }
  for (const s of tour) used.set(s, covered(s) + 1);
  tours.push(tour);
}

// People.
const onFoot = {
  footway: 1, pedestrian: 1, path: 1, cycleway: 1.05, steps: 1.15, service: 1.5,
  living_street: 1.3, residential: 1.45, unclassified: 2, tertiary: 2.6,
};
// Places that scripts/town-walk.mjs could not get through.
const blocked = read("scripts/town-blocked.json");
const clear = (points) => {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const n = Math.max(2, Math.ceil(dist(a, b) / 2));
    for (const q of blocked.paths) {
      const t = Math.min(1, Math.max(0, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (dist(a, b) ** 2 || 1)));
      if (dist(q, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) < 3) return false;
    }
    for (let k = 1; k < n; k++)
      if (inside(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n))
        return false;
  }
  return true;
};
const near = (p) => centres.slice(0, 3).some(([x, z]) => dist(p, [x, z]) < 3200);
const walks = network(
  ways
    .filter(
      ({ tags: t, geometry }) =>
        onFoot[t.highway] &&
        t.indoor !== "yes" &&
        t.tunnel !== "yes" &&
        t.foot !== "no" &&
        !["no", "private"].includes(t.access) &&
        !(Math.abs(+t.level) >= 1) &&
        near(project(geometry[0])),
    )
    .map((way) => ({
      way,
      toll: onFoot[way.tags.highway],
      // Beside the kerb on a street with no path of its own.
      side: { residential: 3.6, unclassified: 4.2, tertiary: 5, living_street: 2, service: 1.2 }[way.tags.highway] ?? 0.5,
    })),
  clear,
);
walks.edges.forEach((e, i) => {
  walks.nodes[e.a].out.push(i + 1);
  walks.nodes[e.b].out.push(-i - 1);
});
const group = new Int32Array(walks.nodes.length).fill(-1);
let main = 0,
  most = 0;
walks.nodes.forEach((_, s) => {
  if (group[s] >= 0) return;
  const stack = [s];
  group[s] = s;
  let size = 0;
  while (stack.length) {
    size++;
    for (const step of walks.nodes[stack.pop()].out) {
      const e = walks.edges[Math.abs(step) - 1];
      const t = step > 0 ? e.b : e.a;
      if (group[t] < 0) {
        group[t] = s;
        stack.push(t);
      }
    }
  }
  if (size > most) [most, main] = [size, s];
});
const grid = new Map();
walks.nodes.forEach(({ p }, i) => {
  if (group[i] !== main) return;
  const key = bucket(...p);
  if (!grid.has(key)) grid.set(key, []);
  grid.get(key).push(i);
});
// The way from a door to the network, clear of each other building.
function join(door, own) {
  const list = [];
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++)
      list.push(
        ...(grid.get(
          Math.floor(door[0] / 60) + i + "_" + (Math.floor(door[1] / 60) + j),
        ) ?? []),
      );
  list.sort((a, b) => dist(walks.nodes[a].p, door) - dist(walks.nodes[b].p, door));
  for (const i of list.slice(0, 30)) {
    const { p } = walks.nodes[i];
    const d = dist(p, door);
    if (d > 70) return;
    const n = Math.ceil(d / 0.7);
    let wall = false;
    for (let k = 2; k < n && !wall; k++) {
      const b = inside(door[0] + ((p[0] - door[0]) * k) / n, door[1] + ((p[1] - door[1]) * k) / n);
      wall = !!b;
    }
    if (!wall) return i;
  }
}
const places = [];
function place(kind, name, door, angle, weight = 1) {
  // A hall of the campus has a vestibule. Stop outside its outer doors.
  const out = (d) => [door[0] + Math.sin(angle) * d, door[1] + Math.cos(angle) * d];
  const front = angle === undefined ? door : out(name === byId.LIB.name ? 7.05 : 4.6);
  if (angle !== undefined) door = out(0.5);
  if (blocked.doors.some((q) => dist(q, door) < 0.5)) return false;
  const node = join(front);
  if (node === undefined || !near(door)) return false;
  if (places.some((p) => p.kind === kind && dist(p.door, door) < 2)) return false;
  places.push({ kind, name, door, front, node, weight });
  return true;
}
// The point of a building nearest to the footpath, for a place in it.
function doorOf(b, target) {
  let best = Infinity,
    door;
  for (let i = 0; i < b.ring.length; i++) {
    const [a, c] = [b.ring[i], b.ring[(i + 1) % b.ring.length]];
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      len = Math.hypot(dx, dz);
    if (len < 1.5) continue;
    const t = Math.min(1 - 0.7 / len, Math.max(0.7 / len, ((target[0] - a[0]) * dx + (target[1] - a[1]) * dz) / len ** 2));
    const q = [a[0] + dx * t, a[1] + dz * t];
    const d = dist(q, target);
    if (d < best) {
      let n = [dz / len, -dx / len];
      if (inside(q[0] + n[0] * 0.4, q[1] + n[1] * 0.4) === b) n = [-n[0], -n[1]];
      best = d;
      door = [q[0] + n[0] * 0.35, q[1] + n[1] * 0.35];
    }
  }
  return door;
}
const closest = (p) => {
  let best = 60,
    at;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const k of grid.get(Math.floor(p[0] / 60) + i + "_" + (Math.floor(p[1] / 60) + j)) ?? []) {
        const d = dist(walks.nodes[k].p, p);
        if (d < best) [best, at] = [d, walks.nodes[k].p];
      }
  return at;
};

const residences = new Set(["V1", "MKV", "REV", "CLV", "CMH", "EH", "BH", "NRB", "REN", "STJ", "UTD", "CGR", "Resurrection", "ICN", "ICS"]);
const study = new Set([
  "DC", "MC", "C2", "M3", "QNC", "LIB", "B2", "STC", "ESC", "EIT", "E3", "E2", "PHY", "RCH", "E5",
  "PSE", "E6", "DWE", "SCH", "AL", "HH", "OPT", "AHS", "BMH", "LHI", "PAS", "ML", "NH", "EV1", "EV2",
  "EV3", "SJ1", "SJ2", "B1", "EC1", "EC2", "EC4", "EC5", "ECH", "CPH", "TC", "GSC", "COM", "ERC",
]);
const outing = new Set(["SLC", "PAC", "CIF", "WPS", "WTS", "CIGI", "CCGG", "WPL", "BRH", "BWP", "SL", "WP", "FED"]);
for (const p of named) {
  const spot = [p.x, p.z];
  if (residences.has(p.id) || /residence|tower|house|hall$/i.test(p.name) && /KSR|MacD|ICON/i.test(p.id + p.name))
    place("home", p.name, spot, p.angle, 7);
  else if (study.has(p.id)) place("study", p.name, spot, p.angle, 3);
  else if (outing.has(p.id)) place("outing", p.name, spot, p.angle, 3);
}
for (const e of pois) {
  const { tags: t } = e;
  const p = project(e.center ?? e);
  if (!t.name || !near(p)) continue;
  const kind = /^(restaurant|cafe|fast_food|bar|pub|ice_cream|food_court)$/.test(t.amenity)
    ? "food"
    : /^(school|college|university)$/.test(t.amenity)
      ? "study"
      : t.shop || /^(cinema|theatre|library|community_centre)$/.test(t.amenity) || /^(park|fitness_centre|sports_centre)$/.test(t.leisure)
        ? "outing"
        : null;
  if (!kind) continue;
  const b = inside(...p);
  const path = closest(p);
  if (!path) continue;
  if (b) {
    const door = doorOf(b, path);
    if (door) place(kind, t.name, door, undefined, t.shop ? 0.5 : 1);
  } else if (t.leisure === "park" && near(p)) place(kind, t.name, path, undefined, 1);
}
// The lecture halls of Laurier have no entry of their own in the map.
const area = (b) => (b.x1 - b.x0) * (b.z1 - b.z0);
for (const b of buildings
  .filter((b) => dist([(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], [1230, 250]) < 260 && area(b) > 900)
  .sort((a, b) => area(b) - area(a))
  .slice(0, 16)) {
  const path = closest([(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]) ?? closest([b.x0, b.z0]) ?? closest([b.x1, b.z1]);
  const door = path && doorOf(b, path);
  if (door) place("study", "Laurier", door, undefined, 2.5);
}
// Houses and flats around the two universities and uptown.
let homes = places.filter((p) => p.kind === "home").length;
for (let i = 0; i < 20000 && homes < 190; i++) {
  const b = houses[Math.floor(rand() * houses.length)];
  const c = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
  const d = Math.min(...centres.slice(0, 3).map((q) => dist(c, q)));
  if (d > 1900 || rand() > Math.exp(-Math.min(d, dist(c, [1240, 800])) / 700)) continue;
  if (places.some((p) => p.kind === "home" && dist(p.door, c) < 45)) continue;
  const path = closest(c);
  const door = path && doorOf(b, path);
  if (door && place("home", "", door, undefined, 1)) homes++;
}

function tree(source) {
  const cost = new Float64Array(walks.nodes.length).fill(Infinity),
    before = new Int32Array(walks.nodes.length);
  const heap = new Heap();
  cost[source] = 0;
  heap.push(0, source);
  while (heap.items.length) {
    const [c, i] = heap.pop();
    if (c > cost[i]) continue;
    for (const step of walks.nodes[i].out) {
      const e = walks.edges[Math.abs(step) - 1];
      const t = step > 0 ? e.b : e.a,
        total = c + e.length * e.toll;
      if (total < cost[t]) {
        cost[t] = total;
        before[t] = step;
        heap.push(total, t);
      }
    }
  }
  return { cost, before };
}
const routes = new Map();
const of = (kind) => places.map((p, i) => ({ ...p, i })).filter((p) => p.kind === kind);
function connect(from, kinds, scale) {
  const { cost, before } = tree(from.node);
  for (const [kind, count, span] of kinds) {
    const list = of(kind)
      .filter((p) => p.i !== from.i && cost[p.node] < 3300 && dist(p.door, from.door) > 35)
      .map((p) => ({ p, key: rand() ** (1 / (p.weight * Math.exp(-cost[p.node] / span))) }))
      .sort((a, b) => b.key - a.key)
      .slice(0, count);
    for (const { p } of list) {
      const key = Math.min(from.i, p.i) + ">" + Math.max(from.i, p.i);
      if (routes.has(key)) continue;
      const path = [];
      for (let i = p.node; i !== from.node; ) {
        const step = before[i];
        path.push(step);
        const e = walks.edges[Math.abs(step) - 1];
        i = step > 0 ? e.a : e.b;
      }
      path.reverse();
      routes.set(key, from.i < p.i ? path : path.reverse().map((s) => -s));
    }
  }
}
for (const p of of("home")) connect(p, [["study", p.weight > 2 ? 9 : 4, 900], ["food", p.weight > 2 ? 7 : 3, 700], ["outing", p.weight > 2 ? 5 : 3, 1100]]);
for (const p of of("study")) connect(p, [["study", 6, 350], ["food", 7, 450], ["outing", 3, 900]]);
for (const p of of("food")) connect(p, [["outing", 1, 500]]);

// Keep only the roads and paths in use, and join those that always follow
// each other.
function trim(net, lists, tolerance, row) {
  const touch = new Map(),
    ends = new Set();
  const nodeOf = (step, far) => {
    const e = net.edges[Math.abs(step) - 1];
    return step > 0 === far ? e.b : e.a;
  };
  const meet = (node, i) => {
    if (!touch.has(node)) touch.set(node, new Set());
    touch.get(node).add(i);
  };
  for (const { steps, loop } of lists) {
    for (const s of steps) {
      meet(nodeOf(s, false), Math.abs(s));
      meet(nodeOf(s, true), Math.abs(s));
    }
    if (!loop && steps.length) ends.add(nodeOf(steps[0], false)).add(nodeOf(steps.at(-1), true));
  }
  const name = (i) => row(net.edges[i - 1]).join();
  const through = (node) => {
    const at = [...touch.get(node)];
    return at.length === 2 && !ends.has(node) && name(at[0]) === name(at[1]);
  };
  const rows = [],
    unit = new Map();
  const chain = (first) => {
    const list = [first];
    for (const far of [true, false])
      for (;;) {
        const step = far ? list.at(-1) : list[0];
        const node = nodeOf(step, far);
        if (!through(node)) break;
        const next = [...touch.get(node)].find((i) => i !== Math.abs(step));
        const e = net.edges[next - 1];
        if (list.some((s) => Math.abs(s) === next)) break;
        const t = (far ? e.a === node : e.b === node) ? next : -next;
        if (far) list.push(t);
        else list.unshift(t);
      }
    const points = list.flatMap((s, k) => {
      const p = net.edges[Math.abs(s) - 1].points;
      const q = s > 0 ? p : p.slice().reverse();
      return k ? q.slice(1) : q;
    });
    const e = net.edges[Math.abs(first) - 1];
    rows.push([...row(e), ...pack(simplify(points, tolerance))]);
    list.forEach((s, k) => unit.set(Math.abs(s), { id: rows.length, way: Math.sign(s), k, n: list.length }));
  };
  const out = lists.map(({ steps, loop }) => {
    const ids = [];
    for (const s of steps) {
      const i = Math.abs(s);
      if (!unit.has(i)) chain(i);
      const u = unit.get(i);
      ids.push([u.id * u.way * Math.sign(s), u.way * Math.sign(s) > 0 ? u.k : u.n - 1 - u.k]);
    }
    const start = ids.findIndex(([, k]) => k === 0);
    const order = loop && start > 0 ? [...ids.slice(start), ...ids.slice(0, start)] : ids;
    return order.filter(([, k]) => k === 0).map(([id]) => id);
  });
  return [rows, out];
}
const keys = [...routes.keys()];
// Signal posts that stand closer to the lane than the map says, how far the
// bend in the lane reaches, and the move to the right.
const posts = [[1282.1, 1353.5, 25, -1.1]];
// The bus lines follow the painted lanes. Keep the width of a bus and a car
// between them and the cars that come the other way.
const buses = new Map();
const grt = read("public/grt.json");
const slot = (x, z) => Math.floor(x / 6) + "_" + Math.floor(z / 6);
for (const row of grt.lines) {
  const { x, z, angle } = busLine(row, grt.names);
  for (let i = 0; i < x.length; i++) {
    const key = slot(x[i], z[i]);
    if (!buses.has(key)) buses.set(key, []);
    buses.get(key).push([x[i], z[i], Math.sin(angle[i]), Math.cos(angle[i])]);
  }
}
function push({ x, z, dx, dz }) {
  for (const [u, v, reach, move] of posts)
    if (dist([x, z], [u, v]) < reach) return move;
  let most = 0;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const [u, v, s, c] of buses.get(slot(x + 6 * i, z + 6 * j)) ?? []) {
        if (s * dx + c * dz > -0.94) continue;
        const a = u - x,
          b = v - z;
        if (Math.abs(a * dx + b * dz) > 2) continue;
        const left = a * dz - b * dx;
        if (left > -1.5 && left < 3) most = Math.max(most, 3 - left);
      }
  return Math.min(1.7, most);
}
// The lane of each tour, ready to drive: pairs of speed and point count, then
// the points.
const drives = tours.map((tour, i) => {
  const { points, limits } = tourLine(roads.edges, tour, i % 2, push);
  const runs = [];
  for (const limit of limits)
    if (runs.at(-2) === limit * 2) runs[runs.length - 1]++;
    else runs.push(limit * 2, 1);
  const pairs = limits.map((_, k) => [points[2 * k], points[2 * k + 1]]);
  return [runs, pack(pairs)];
});
const [path, walk] = trim(walks, [...routes.values()].map((steps) => ({ steps })), 0.3, (e) => [Math.round(e.side * 10)]);
const visited = new Set(keys.flatMap((key) => key.split(">").map(Number)));
const kept = places.map((p, i) => ({ p, i })).filter(({ i }) => visited.has(i));
const renamed = new Map(kept.map(({ i }, n) => [i, n]));
const tenth = (v) => Math.round(v * 10) / 10;
const town = {
  rounds: await halls(rand),
  drives,
  path,
  places: kept.map(({ p }) => [["home", "study", "food", "outing"].indexOf(p.kind), p.name, ...p.door.map(tenth), ...p.front.map(tenth), p.weight]),
  walks: keys.map((key, i) => [...key.split(">").map((v) => renamed.get(+v)), ...walk[i]]),
};
writeFileSync("public/town.json", JSON.stringify(town));
const count = {};
for (const p of places) count[p.kind] = (count[p.kind] ?? 0) + 1;
const km = (list, edges) => Math.round(list.flat().reduce((a, s) => a + edges[Math.abs(s) - 1].length, 0) / 1000);
console.log(count, "walks", keys.length, "km", km([...routes.values()], walks.edges), "paths", path.length);
console.log("tours", tours.length, "km", km(tours, roads.edges), "steps open", steps.filter((t) => !covered(t.s)).length, "of", steps.length);
console.log("bytes", JSON.stringify(town).length, "parts", Object.fromEntries(Object.entries(town).map(([k, v]) => [k, JSON.stringify(v).length])));
