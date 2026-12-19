// Finds the walls that reach far above the fence, rail or roof that the scene
// draws there, and saves their real top. Without this a jetpack hits thin air.
// Run it after a hand-made place or its walls change.
import { writeFileSync } from "node:fs";
import { Matrix4, Vector3 } from "three";
import type { WallEdge } from "../src/motion.ts";
import { offlineWorld } from "./offline-world.ts";
import { cityExtent } from "../src/city-extent.ts";
import { groundY } from "../src/ground-height.ts";
import { fullHeight, wallKey } from "../src/wall-tops.ts";

fullHeight();
const { world } = await offlineWorld({
  cityArea: cityExtent,
  withBuildings: true,
});
const edges = new Set<WallEdge>();
for (const list of world.walls.cells.values())
  for (const edge of list) if (!edge.vehicle) edges.add(edge);

function* along({ x, z, dx, dz }: WallEdge) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.5));
  for (let i = 0; i <= n; i++) yield [x + (dx * i) / n, z + (dz * i) / n];
}

// The highest point of the scene in each square of 0.25 m, near walls only.
const key = (i: number, k: number) => (i + 20000) * 50000 + (k + 20000);
const tops = new Map<number, Float32Array>();
for (const edge of edges)
  for (const [x, z] of along(edge))
    for (let i = -1; i < 2; i++)
      for (let k = -1; k < 2; k++) {
        const id = key(Math.floor(x) + i, Math.floor(z) + k);
        if (!tops.has(id)) tops.set(id, new Float32Array(16).fill(-Infinity));
      }
const slot = (x: number, z: number) =>
  Math.floor((x - Math.floor(x)) * 4) * 4 + Math.floor((z - Math.floor(z)) * 4);
const squareAt = (x: number, z: number) =>
  tops.get(key(Math.floor(x), Math.floor(z)));

const m = new Matrix4(),
  v = [new Vector3(), new Vector3(), new Vector3()];
world.group.updateMatrixWorld(true);
world.group.traverse((o) => {
  const at = o.isMesh && o.geometry?.attributes.position;
  if (!at) return;
  const { index } = o.geometry,
    n = index ? index.count : at.count,
    copies = o.isInstancedMesh ? o.count : 1;
  for (let copy = 0; copy < copies; copy++) {
    m.copy(o.matrixWorld);
    if (o.isInstancedMesh) {
      o.getMatrixAt!(copy, m);
      m.premultiply(o.matrixWorld);
    }
    for (let i = 0; i + 2 < n; i += 3) {
      for (let j = 0; j < 3; j++)
        v[j]
          .fromBufferAttribute(at, index ? index.getX(i + j) : i + j)
          .applyMatrix4(m);
      const [a, b, c] = v;
      const longest = Math.max(
        a.distanceTo(b),
        b.distanceTo(c),
        c.distanceTo(a),
      );
      const s = Math.min(200, Math.ceil(longest / 0.2)) || 1;
      for (let j = 0; j <= s; j++)
        for (let k = 0; k <= s - j; k++) {
          const t = j / s,
            u = k / s,
            w = 1 - t - u;
          const x = a.x * w + b.x * t + c.x * u,
            z = a.z * w + b.z * t + c.z * u,
            square = squareAt(x, z);
          if (!square) continue;
          const y = a.y * w + b.y * t + c.y * u,
            q = slot(x, z);
          if (y > square[q]) square[q] = y;
        }
    }
  }
});

// The top of what is drawn at a wall, or of the floor where people stand.
function measure(edge: WallEdge) {
  let drawn = -Infinity,
    floor = -Infinity;
  const reach = (edge.r + 0.35) / 2;
  for (const [x, z] of along(edge))
    for (let i = -2; i <= 2; i++)
      for (let k = -2; k <= 2; k++) {
        const u = x + i * reach,
          w = z + k * reach;
        drawn = Math.max(drawn, squareAt(u, w)?.[slot(u, w)] ?? -Infinity);
        if (i % 2 === 0 && k % 2 === 0)
          floor = Math.max(floor, groundY(u, w, edge.highY));
      }
  return { drawn, floor };
}

const found: [number, number][] = [];
let low = 0;
for (const edge of edges) {
  const { highY, x, z, dx, dz } = edge;
  const ground = groundY(x + dx / 2, z + dz / 2);
  if (highY < ground + 1) continue;
  const { drawn, floor } = measure(edge);
  // A lone post with nothing drawn is a tree that this scene leaves out.
  if (Math.hypot(dx, dz) < 0.5 && drawn < ground + 0.3) continue;
  const top = Math.max(drawn, floor) + 0.3,
    short = top - ground < 3;
  // The wall of a house ends at the ridge, above the edge of its roof.
  if (highY - top < (short ? 0.5 : 3.2)) continue;
  if (short) low++;
  found.push([wallKey(x, z, x + dx, z + dz, highY), Math.round(top * 10)]);
}
found.sort((a, b) => a[0] - b[0]);
const flat: number[] = [];
let last = 0;
for (const [id, top] of found) {
  if (flat.length && id === last) {
    flat[flat.length - 1] = Math.max(flat[flat.length - 1], top);
    continue;
  }
  flat.push(id - last, top);
  last = id;
}
writeFileSync(
  new URL("../src/wall-tops.json", import.meta.url),
  JSON.stringify(flat) + "\n",
);
console.log(
  edges.size,
  "walls,",
  flat.length / 2,
  "too tall,",
  low,
  "of them low",
);
