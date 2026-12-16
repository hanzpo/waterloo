// Outdoor stairs are a slope in the ground heights. This finds where the
// scene draws steps on such a slope and saves each flight for cars and walkers.
import { writeFileSync } from "node:fs";
import { Matrix4, Vector3 } from "three";
import { offlineWorld } from "./offline-world.ts";
import { groundY } from "../src/ground-height.ts";

const [x0, z0, x1, z1] = [-700, -900, 1500, 2600];
const { world } = await offlineWorld();
const cells = new Map<number, number[][]>();
const key = (i: number, k: number) => i * 100003 + k;
const v = [new Vector3(), new Vector3(), new Vector3()];
const m = new Matrix4();
world.group.updateMatrixWorld(true);
world.group.traverse((o) => {
  const at =
    o.isMesh && !o.userData.drawOnly && o.geometry?.attributes.position;
  if (!at) return;
  const { index } = o.geometry;
  const n = index ? index.count : at.count;
  const copies = o.isInstancedMesh ? o.count : 1;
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
      const area = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
      if (area < 1e-4) continue;
      const l = Math.min(a.x, b.x, c.x),
        r = Math.max(a.x, b.x, c.x),
        s = Math.min(a.z, b.z, c.z),
        t = Math.max(a.z, b.z, c.z);
      if (r < x0 || l > x1 || t < z0 || s > z1 || r - l > 60 || t - s > 60)
        continue;
      const face = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z];
      for (let X = Math.floor(l / 2); X <= r / 2; X++)
        for (let Z = Math.floor(s / 2); Z <= t / 2; Z++) {
          const k = key(X, Z);
          if (!cells.has(k)) cells.set(k, []);
          cells.get(k)!.push(face);
        }
    }
  }
});

function shown(x: number, z: number, near: number) {
  let best: number | null = null;
  for (const f of cells.get(key(Math.floor(x / 2), Math.floor(z / 2))) ?? []) {
    const d = (f[5] - f[8]) * (f[0] - f[6]) + (f[6] - f[3]) * (f[2] - f[8]);
    const a = ((f[5] - f[8]) * (x - f[6]) + (f[6] - f[3]) * (z - f[8])) / d,
      b = ((f[8] - f[2]) * (x - f[6]) + (f[0] - f[6]) * (z - f[8])) / d,
      c = 1 - a - b;
    if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
    const y = a * f[1] + b * f[4] + c * f[7];
    if (y < near + 0.3 && y > near - 0.3 && (best === null || y > best))
      best = y;
  }
  return best;
}

// The treads along a line, as [start, height] in metres from a point.
function treads(x: number, z: number, ux: number, uz: number) {
  const run = (dir: number) => {
    const list: number[][] = [];
    let last: number | null = null,
      since = 0;
    for (let i = 0; i < 1500; i++) {
      const l = dir * i * 0.01;
      const X = x + ux * l,
        Z = z + uz * l;
      const y = shown(X, Z, groundY(X, Z, 0));
      if (y === null) break;
      if (last !== null && Math.abs(y - last) > 0.04) {
        if (
          Math.abs(y - last) < 0.07 ||
          Math.abs(y - last) > 0.24 ||
          Math.sign(y - last) !== dir ||
          (list.length && since < 0.18)
        )
          break;
        list.push([l, last, y]);
        since = 0;
      }
      since += 0.01;
      if (since > 0.75) break;
      last = y;
    }
    return list;
  };
  const back = run(-1).reverse(),
    ahead = run(1);
  if (back.length + ahead.length < 3) return null;
  const marks = [
    ...back.map(([l, high, low]) => [l, low, high]),
    ...ahead.map(([l, low, high]) => [l, low, high]),
  ];
  return marks;
}

const flights: {
  x: number;
  z: number;
  ux: number;
  uz: number;
  left: number;
  right: number;
  marks: number[][];
}[] = [];
const covered = (x: number, z: number, y: number) =>
  flights.some((f) => {
    const u = (x - f.x) * f.ux + (z - f.z) * f.uz,
      w = (x - f.x) * -f.uz + (z - f.z) * f.ux;
    return (
      w > f.left - 0.1 &&
      w < f.right + 0.1 &&
      u > f.marks[0][0] - 0.1 &&
      u < f.marks.at(-1)![0] + 0.1 &&
      Math.abs(y - f.marks[0][1]) < 12
    );
  });
for (let x = x0; x < x1; x += 0.8)
  for (let z = z0; z < z1; z += 0.8) {
    const gx = (groundY(x + 0.4, z, 0) - groundY(x - 0.4, z, 0)) / 0.8;
    const gz = (groundY(x, z + 0.4, 0) - groundY(x, z - 0.4, 0)) / 0.8;
    const grade = Math.hypot(gx, gz);
    if (grade < 0.2 || grade > 0.9) continue;
    const y = groundY(x, z, 0);
    if (shown(x, z, y) === null || covered(x, z, y)) continue;
    const ux = gx / grade,
      uz = gz / grade;
    const marks = treads(x, z, ux, uz);
    if (!marks) continue;
    const middles = marks
      .slice(1)
      .map((mark, i) => [(mark[0] + marks[i][0]) / 2, mark[1]]);
    const reach = (way: number) => {
      let w = 0;
      for (; w < 40; w += 0.1) {
        const side = way * (w + 0.1);
        const same = middles.filter(([l, h]) => {
          const X = x + ux * l - uz * side,
            Z = z + uz * l + ux * side;
          const at = shown(X, Z, groundY(X, Z, 0));
          return at !== null && Math.abs(at - h) < 0.03;
        }).length;
        if (same < middles.length * 0.8) break;
      }
      return way * w;
    };
    const left = reach(-1),
      right = reach(1);
    if (right - left < 0.4) continue;
    flights.push({ x, z, ux, uz, left, right, marks });
  }

const round = (n: number, k = 1000) => Math.round(n * k) / k;
const data = flights.map((f) => [
  round(f.x),
  round(f.z),
  round(f.ux, 1e5),
  round(f.uz, 1e5),
  round(f.left),
  round(f.right),
  round(f.marks[0][1]),
  f.marks.flatMap(([l, , high]) => [round(l), round(high)]),
]);
writeFileSync(
  new URL("../src/stair-steps.json", import.meta.url),
  "[\n" + data.map((f) => JSON.stringify(f)).join(",\n") + "\n]\n",
);
console.log(
  flights.length +
    " flights, " +
    flights.reduce((n, f) => n + f.marks.length, 0) +
    " steps",
);
process.exit();
