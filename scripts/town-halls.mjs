// The rounds of the people inside the campus buildings. Join the known lanes
// and the tested walks into one network, keep only the links that a person can
// really walk in the built scene, and plan a round of rooms for each person.
import { offlineWorld } from "./offline-world.mjs";

export async function halls(rand) {
  const { world } = await offlineWorld();
  const { groundY, Player } = await import("../src/motion.js");
  const { pedestrianPaths } = await import("../src/pedestrian-paths.js");
  const { walks } = await import("./walk-routes.js");
  const { walls } = world;
  const nodes = [],
    grid = new Map();
  const cell = (x, z) => Math.floor(x / 8) + "_" + Math.floor(z / 8);
  const add = (x, z, h) => {
    const y = groundY(x, z, h + 0.1);
    if (Math.abs(y - h) > 0.6 || walls.blocked({ x, y, z }, 0.34)) return -1;
    for (const i of grid.get(cell(x, z)) ?? []) {
      const n = nodes[i];
      if (Math.hypot(n.x - x, n.z - z) < 0.5 && Math.abs(n.y - y) < 0.4) return i;
    }
    const i = nodes.push({ x, y, z, out: [] }) - 1;
    if (!grid.has(cell(x, z))) grid.set(cell(x, z), []);
    grid.get(cell(x, z)).push(i);
    return i;
  };
  const line = (a, b) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
    let last = -1;
    for (let k = 0; k <= n; k++) {
      const f = k / n;
      last = add(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
    }
    return last;
  };
  const spots = pedestrianPaths.map(([x, z, u, v, h]) => {
    const a = h ?? groundY(x, z, 0),
      b = h ?? groundY(u, v, 0);
    line([x, z, a], [u, v, b]);
    return [add(x, z, groundY(x, z, a)), add(u, v, groundY(u, v, b))];
  });
  const floor = ([x, z, h]) => [x, z, h ?? groundY(x, z, 0)];
  for (const [, ...routes] of walks)
    for (const route of routes)
      if (Array.isArray(route?.[0]))
        for (let i = 1; i < route.length; i++) line(floor(route[i - 1]), floor(route[i]));
  const step = 0.2;
  function clear(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z),
      n = Math.ceil(d / step);
    let { y } = a;
    for (let k = 1; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n;
      const next = groundY(x, z, y);
      if (next - y > Player.leg.up * 0.9 || next - y < -0.35) return false;
      y = next;
      if (walls.blocked({ x, y, z }, 0.32)) return false;
    }
    return Math.abs(y - b.y) < 0.3;
  }
  nodes.forEach((a, i) => {
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++)
        for (const j of grid.get(Math.floor(a.x / 8) + u + "_" + (Math.floor(a.z / 8) + v)) ?? []) {
          if (j <= i) continue;
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d > 8 || Math.abs(a.y - b.y) > 0.75 * d + 0.3 || !clear(a, b) || !clear(b, a)) continue;
          a.out.push([j, d]);
          b.out.push([i, d]);
        }
  });
  function reach(source) {
    const cost = new Map([[source, 0]]),
      before = new Map(),
      open = new Set([source]);
    while (open.size) {
      let i;
      for (const k of open) if (i === undefined || cost.get(k) < cost.get(i)) i = k;
      open.delete(i);
      if (cost.get(i) > 170) continue;
      for (const [j, d] of nodes[i].out)
        if (cost.get(i) + d < (cost.get(j) ?? Infinity)) {
          cost.set(j, cost.get(i) + d);
          before.set(j, i);
          open.add(j);
        }
    }
    return { cost, before };
  }
  const rooms = [...new Set(spots.flat().filter((i) => i >= 0))];
  const trees = new Map();
  const tree = (i) => trees.get(i) ?? (trees.set(i, reach(i)), trees.get(i));
  const out = [];
  let short = 0;
  for (const [a, b] of spots) {
    const home = a >= 0 ? a : b;
    if (home < 0) continue;
    const near = rooms.filter((i) => i !== home && tree(home).cost.get(i) > 12);
    const tour = [home];
    while (tour.length < 6 && near.length) {
      const [next] = near.splice(Math.floor(rand() * near.length), 1);
      if (tree(tour.at(-1)).cost.has(next)) tour.push(next);
    }
    if (tour.length < 2) continue;
    if (tour.length < 4) short++;
    out.push(
      tour.map((from, k) => {
        const to = tour[(k + 1) % tour.length];
        const { before } = tree(from);
        const path = [to];
        while (path[0] !== from) {
          const i = before.get(path[0]);
          if (i === undefined) return null;
          path.unshift(i);
        }
        const row = [Math.round(12 + 70 * rand() ** 2)];
        let last = [0, 0, 0];
        for (const i of path) {
          const n = nodes[i];
          const q = [n.x, n.y, n.z].map((v) => Math.round(v * 100));
          row.push(q[0] - last[0], q[1] - last[1], q[2] - last[2]);
          last = q;
        }
        return row;
      }),
    );
  }
  const good = out.filter((tour) => tour.every(Boolean));
  console.log("halls", nodes.length, "points", nodes.reduce((a, n) => a + n.out.length, 0) / 2, "links", good.length, "rounds", short, "short");
  return good;
}
