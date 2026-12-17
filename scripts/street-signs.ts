// Finds the signs on thin posts in the finished scene and saves the place and
// size of each, for cars to knock down.
import type { Object3D } from "three";
import { writeFileSync } from "node:fs";
import { Box3, Matrix4, Triangle, Vector3 } from "three";
import { offlineWorld } from "./offline-world.ts";
import { groundY } from "../src/ground-height.ts";

interface Piece {
  at: string;
  material: string;
  kind: string;
  flat?: boolean;
}
interface Part extends Piece {
  box: number[];
  thin: number;
  facing: number;
}
interface Sign {
  box: number[];
  posts: Part[];
  plates: Part[];
  items: Part[];
  roof: boolean;
  gone?: boolean;
}

const reach = 3.4;
const { world } = await offlineWorld({
  withBuildings: true,
  cityArea: [-10300, -9700, 9700, 9500],
});
world.group.updateMatrixWorld(true);

const parts: Part[] = [];
const large = new Map<string, Triangle[]>();
const v = new Vector3(),
  m = new Matrix4(),
  b = new Box3();

function place(o: Object3D) {
  const names: string[] = [];
  for (let p: Object3D | null = o; p && p !== world.group; p = p.parent)
    if (p.name) names.unshift(p.name);
  return names[0] ?? "";
}
// Trees, lamps, benches, rail signals and stairs also stand on thin posts.
const other =
  /ash|foliage|leaves|grass|Shrub|bulb|fixed lights|smoked titanium|King • graphite|Graphite powder coat|wrought iron|joinery|Shadow reveal|red glass|silver powder coat|oil black|stainless|corn|bronze spandrel|Sawn tread|water panel|bronze$/;
const turns = Array.from({ length: 36 }, (_, i) => {
  const a = (i * Math.PI) / 36;
  return [Math.sin(a), Math.cos(a)];
});
function thickness(points: Vector3[]) {
  let least = Infinity,
    facing = 0;
  for (const [s, c] of turns) {
    let lo = Infinity,
      hi = -Infinity;
    for (const q of points) {
      const d = q.x * s + q.z * c;
      lo = Math.min(lo, d);
      hi = Math.max(hi, d);
    }
    if (hi - lo < least) {
      least = hi - lo;
      facing = Math.atan2(s, c);
    }
  }
  return [least, facing];
}
function keep(box: number[], info: Piece, points: () => Vector3[]) {
  const w = Math.max(box[3] - box[0], box[5] - box[2]),
    h = box[4] - box[1];
  if (!(w < reach && h < 5.2)) return false;
  const [thin, facing] = w > 0.2 && h > 0.12 ? thickness(points()) : [0, 0];
  parts.push({ box, ...info, thin, facing });
  return true;
}
const bin = (n: number) => Math.floor(n / 6);
function obstruct(a: Vector3, c: Vector3, d: Vector3) {
  const x0 = Math.min(a.x, c.x, d.x),
    x1 = Math.max(a.x, c.x, d.x),
    z0 = Math.min(a.z, c.z, d.z),
    z1 = Math.max(a.z, c.z, d.z);
  if (Math.max(a.y, c.y, d.y) - Math.min(a.y, c.y, d.y) < 0.05 && x1 - x0 > 60)
    return;
  const t = new Triangle(a.clone(), c.clone(), d.clone());
  for (let i = bin(x0); i <= bin(x1); i++)
    for (let j = bin(z0); j <= bin(z1); j++) {
      const key = i + "," + j;
      if (!large.has(key)) large.set(key, []);
      large.get(key)!.push(t);
    }
}

world.group.traverse((o) => {
  const g = o.geometry,
    p = g?.attributes.position;
  if (!o.isMesh || !p?.count) return;
  const at = place(o);
  if (at.startsWith("Doors")) return;
  const material = o.userData.surface ?? o.material.name ?? "";
  const n = g.index?.count ?? p.count;
  const corner = (i: number, matrix: Matrix4) =>
    new Vector3()
      .fromBufferAttribute(p, g.index ? g.index.getX(i) : i)
      .applyMatrix4(matrix);
  if (o.isInstancedMesh) {
    if (!g.boundingBox) g.computeBoundingBox();
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt!(i, m);
      m.premultiply(o.matrixWorld);
      b.copy(g.boundingBox!).applyMatrix4(m);
      const box = [...b.min.toArray(), ...b.max.toArray()];
      const flat = box[4] - box[1] < 0.02;
      const cloud = () => Array.from({ length: n }, (_, j) => corner(j, m));
      if (keep(box, { at, material, kind: g.type, flat }, cloud) || flat)
        continue;
      for (let j = 0; j < n; j += 3)
        obstruct(corner(j, m), corner(j + 1, m), corner(j + 2, m));
    }
    return;
  }
  if (g.type === "PlaneGeometry") {
    if (!g.boundingBox) g.computeBoundingBox();
    b.copy(g.boundingBox!).applyMatrix4(o.matrixWorld);
    keep(
      [...b.min.toArray(), ...b.max.toArray()],
      {
        at,
        material,
        kind: "panel",
      },
      () => Array.from({ length: n }, (_, j) => corner(j, o.matrixWorld)),
    );
    return;
  }
  const weld = new Map<string, number>(),
    id = new Int32Array(p.count).fill(-1),
    points: Vector3[] = [],
    root: number[] = [];
  const find = (i: number) => {
    while (root[i] !== i) i = root[i] = root[root[i]];
    return i;
  };
  const vertex = (i: number) => {
    if (id[i] >= 0) return id[i];
    v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
    const key = [v.x, v.y, v.z].map((c) => Math.round(c * 2000)).join();
    let w = weld.get(key);
    if (w === undefined) {
      w = root.length;
      root.push(w);
      points.push(v.clone());
      weld.set(key, w);
    }
    return (id[i] = w);
  };
  const faces = new Int32Array(n);
  for (let i = 0; i < n; i++) faces[i] = vertex(g.index ? g.index.getX(i) : i);
  for (let i = 0; i < n; i += 3) {
    const r = find(faces[i]);
    root[find(faces[i + 1])] = r;
    root[find(faces[i + 2])] = r;
  }
  const boxes = new Map<number, Box3>(),
    clouds = new Map<number, Vector3[]>();
  points.forEach((q, i) => {
    const r = find(i);
    if (!boxes.has(r)) {
      boxes.set(r, new Box3());
      clouds.set(r, []);
    }
    boxes.get(r)!.expandByPoint(q);
    clouds.get(r)!.push(q);
  });
  const big = new Set<number>();
  for (const [r, box] of boxes)
    if (
      !keep(
        [...box.min.toArray(), ...box.max.toArray()],
        {
          at,
          material,
          kind: "mesh",
        },
        () => clouds.get(r)!,
      )
    )
      big.add(r);
  if (big.size)
    for (let i = 0; i < n; i += 3)
      if (big.has(find(faces[i])))
        obstruct(points[faces[i]], points[faces[i + 1]], points[faces[i + 2]]);
});

const cells = new Map<string, number[]>();
const span = (box: number[]) => {
  const out: string[] = [];
  for (let i = Math.floor(box[0] / 3); i <= Math.floor(box[3] / 3); i++)
    for (let j = Math.floor(box[2] / 3); j <= Math.floor(box[5] / 3); j++)
      out.push(i + "," + j);
  return out;
};
parts.forEach((p, i) => {
  for (const key of span(p.box)) {
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(i);
  }
});
const touch = (p: number[], q: number[], gap: number) => {
  for (let k = 0; k < 3; k++)
    if (p[k] - gap > q[k + 3] || q[k] - gap > p[k + 3]) return false;
  return true;
};
const width = ({ box }: { box: number[] }) =>
  Math.max(box[3] - box[0], box[5] - box[2]);
const height = ({ box }: { box: number[] }) => box[4] - box[1];

const used = new Set<number>(),
  signs: Sign[] = [],
  refused: Record<string, number> = {};
function refuse(why: string) {
  refused[why] = (refused[why] ?? 0) + 1;
  return null;
}
function assemble(seed: number) {
  const foot = parts[seed].box[1];
  const list = [seed],
    set = new Set(list);
  const box = parts[seed].box.slice();
  for (const i of list) {
    const p = parts[i];
    const near = [
      p.box[0] - 0.1,
      0,
      p.box[2] - 0.1,
      p.box[3] + 0.1,
      0,
      p.box[5] + 0.1,
    ];
    for (const key of span(near))
      for (const j of cells.get(key) ?? []) {
        if (set.has(j)) continue;
        const q = parts[j];
        if (q.box[4] < foot + 0.45 || q.flat) continue;
        if (!touch(p.box, q.box, q.kind === "panel" ? 0.17 : 0.015)) continue;
        set.add(j);
        list.push(j);
        if (list.length > 400) return refuse("many parts");
        for (let k = 0; k < 3; k++) {
          box[k] = Math.min(box[k], q.box[k]);
          box[k + 3] = Math.max(box[k + 3], q.box[k + 3]);
        }
        if (box[3] - box[0] > reach || box[5] - box[2] > reach)
          return refuse("wide");
        if (box[4] - box[1] > 5.2) return refuse("tall");
      }
  }
  return { list, box };
}

parts.forEach((p, seed) => {
  if (used.has(seed) || p.kind === "panel") return;
  if (width(p) > 0.24 || height(p) < 1.1 || height(p) < 7 * width(p)) return;
  const made = assemble(seed);
  if (!made) return;
  const { list, box } = made;
  for (const i of list) used.add(i);
  const items = list.map((i) => parts[i]);
  const posts = items.filter(
    (q) =>
      q.kind !== "panel" &&
      width(q) < 0.24 &&
      height(q) > 1.1 &&
      q.box[1] < box[1] + 0.5,
  );
  const plates = items.filter(
    (q) =>
      width(q) > 0.2 &&
      height(q) > 0.14 &&
      q.box[1] > box[1] + 0.6 &&
      q.thin < 0.09 &&
      !posts.includes(q),
  );
  if (!plates.length) return refuse("no plate");
  const test = new Box3(
    new Vector3(box[0] - 0.02, box[1] + 0.45, box[2] - 0.02),
    new Vector3(box[3] + 0.02, box[4] + 0.02, box[5] + 0.02),
  );
  for (let i = bin(box[0]); i <= bin(box[3]); i++)
    for (let j = bin(box[2]); j <= bin(box[5]); j++)
      for (const t of large.get(i + "," + j) ?? [])
        if (test.intersectsTriangle(t)) return refuse("attached");
  const x = (box[0] + box[3]) / 2,
    z = (box[2] + box[5]) / 2;
  let roof = false;
  for (const t of large.get(bin(x) + "," + bin(z)) ?? []) {
    const { a, b: c, c: d } = t;
    const s = (p: Vector3, q: Vector3) =>
      (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
    const [e, f, g] = [s(a, c), s(c, d), s(d, a)];
    if ((e > 0 && f > 0 && g > 0) || (e < 0 && f < 0 && g < 0))
      roof ||= (a.y * f + c.y * g + d.y * e) / (e + f + g) > box[4];
  }
  if (posts.length > 2 || !posts.length) return refuse("legs");
  if (box[4] - box[1] > 4.5) return refuse("lamp height");
  if (items.length > 16) return refuse("detail");
  if (Math.min(box[3] - box[0], box[5] - box[2]) > 2.2)
    return refuse("umbrella");
  if (
    world.walls
      .near(x, z)
      .some(
        (e) =>
          e.r > 0.3 &&
          Math.hypot(e.dx, e.dz) < 0.3 &&
          Math.hypot(e.x - x, e.z - z) < 0.3 &&
          e.highY > box[1] + 0.5 &&
          e.lowY < box[4],
      )
  )
    return refuse("thick base");
  if (Math.abs(groundY(x, z, box[1] + 0.6) - box[1]) > 1)
    return refuse("off the ground");
  const solid = items.filter((q) => q.kind !== "panel");
  if (
    items.some((q) => other.test(q.material)) ||
    plates.every((q) => q.kind === "CylinderGeometry") ||
    (posts.length === 2 &&
      plates.every((q) => /cream trim/.test(q.material))) ||
    (solid.every((q) => q.at === "") &&
      plates.every((q) => q.kind !== "panel" && q.kind !== "mesh") &&
      height({ box }) < 2)
  )
    return refuse("furniture");
  signs.push({ box, posts, plates, items, roof });
  return undefined;
});
const outside = new Set(["", "HDP", "Bridgeport", "Court"]);
const kept = signs.filter(
  (s) => !s.roof || s.items.every((q) => outside.has(q.at)),
);
for (const s of kept) {
  const other = kept.find(
    (q) => q !== s && !q.gone && !s.gone && touch(q.box, s.box, 0),
  );
  if (!other) continue;
  s.gone = true;
  for (let k = 0; k < 3; k++) {
    other.box[k] = Math.min(other.box[k], s.box[k]);
    other.box[k + 3] = Math.max(other.box[k + 3], s.box[k + 3]);
  }
  for (const key of ["posts", "plates", "items"] as const)
    other[key] = [...new Set([...other[key], ...s[key]])];
}
const r = (n: number) => +n.toFixed(3);
const rows = kept
  .filter((s) => !s.gone)
  .map(({ box, posts, plates }) => {
    const feet = [posts[0], posts.at(-1)!].flatMap(({ box: q }) => [
      (q[0] + q[3]) / 2,
      (q[2] + q[5]) / 2,
    ]);
    const face = plates.reduce((a, q) =>
      width(q) * height(q) > width(a) * height(a) ? q : a,
    );
    return [...feet, ...box, face.facing].map(r);
  })
  .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
console.log(refused);
console.log(rows.length, "signs");
writeFileSync(
  new URL("../src/street-signs.json", import.meta.url),
  "[\n" + rows.map((row) => JSON.stringify(row)).join(",\n") + "\n]\n",
);
