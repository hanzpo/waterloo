import type { Build } from "./build.ts";
import { axes } from "./plan.ts";
import { textures as t } from "./build.ts";
import { offsetLine } from "./ring-paving.ts";
import { site, environmentGrade as grade } from "./environment-grade.ts";
import { stoneGarden } from "./environment-walks.ts";

function limestone(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  d: number,
  h: number,
  j: number,
) {
  const y = site.height(x, z)!,
    { point: p } = axes(x, z, a);
  const ring = [
    [-0.41, -0.514],
    [0.327, -0.481],
    [0.472, -0.286],
    [0.489, 0.314],
    [0.373, 0.45],
    [-0.344, 0.518],
    [-0.477, 0.372],
    [-0.483, -0.292],
  ];
  const base: number[][] = [],
    top: number[][] = [];
  for (const [i, [u, v]] of ring.entries()) {
    const [x, z] = p(w * u, d * v);
    base.push([x, y - 0.151, z]);
    const [r, s] = p(w * u * 0.947, d * v * 0.96);
    top.push([r, y + h + 0.026 * Math.sin(i + j), s]);
  }
  for (let i = 0; i < ring.length; i++) {
    const k = (i + 1) % ring.length;
    b.face([base[k], base[i], top[i], top[k]], t.pebbled, [
      [0, 0],
      [0.724, 0],
      [0.724, 0.693],
      [0, 0.693],
    ]);
  }
  b.face(
    top,
    t.stone,
    ring,
    [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 6, 5, 0, 7, 6],
  );
  b.walls
    .between(y - 0.267, y + h)
    .add(p(-w * 0.281, 0), p(w * 0.281, 0), 0.204, false).top = h;
}

function pathBridge(b: Build) {
  // The railing lies on the tangent to the walk at the small streambed.
  // The plank heads at either end stand just above the paver margin.
  const z0 = 356.754,
    x0 = -125.801;
  const { point } = axes(x0, z0, 0.756);
  const at = (u: number, v: number, h: number): [number, number, number] => {
    const [x, z] = point(u, v);
    return [x, site.height(x, z)! + h, z];
  };
  const r = 2.286;
  for (let i = 0; i < 32; i++) {
    const v = r * (i / 16 - 1);
    const q = [
      [-1.16, v],
      [1.16, v],
      [1.16, v + r / 16 - 0.005],
      [-1.16, v + r / 16 - 0.005],
    ];
    b.face(
      q.map(([u, v]) => at(u, v, 0.039)),
      t.wood,
      q,
      [0, 2, 1, 0, 3, 2],
    );
  }
  const k = 0x3a3938;
  for (const side of [-1, 1]) {
    const u = 1.073 * side;
    for (const h of [0.141, 1.053]) b.tube(at(u, -r, h), at(u, r, h), 0.057, k);
    for (let j = -16; j <= 16; j++) {
      const v = (j * r) / 16,
        major = j % 8 === 0;
      b.box(
        ...at(u, v, major ? 0.526 : 0.594),
        major ? 0.067 : 0.017,
        major ? 1.073 : 0.907,
        major ? 0.067 : 0.017,
        k,
        0.756,
      );
    }
    b.walls.between(-3.23, -1.625).add(point(u, -r), point(u, r), 0.043);
  }
}

export function yardDetails(b: Build) {
  pathBridge(b);
  for (const side of [-1, 1]) {
    const edge = offsetLine(stoneGarden, 1.581 * side);
    for (let i = 1; i < edge.length; i++) {
      const [x, z] = edge[i - 1],
        [u, v] = edge[i],
        l = Math.hypot(u - x, v - z);
      const a = -Math.atan2(v - z, u - x),
        n = Math.max(1, Math.round(l / 0.973));
      for (let j = 0; j < n; j++) {
        const f = (j + 0.5) / n;
        limestone(
          b,
          x + (u - x) * f,
          z + (v - z) * f,
          a + 0.037 * Math.cos(j + 2 * i),
          l / n,
          0.524 + 0.076 * Math.sin(i - j),
          0.341 + 0.056 * Math.cos(2 * i + j),
          i * 3 + j,
        );
      }
    }
  }
  for (const [x, z] of [
    [-126.164, 317.389],
    [-131.43, 341.712],
    [-145.222, 368.472],
  ]) {
    const y = grade(x, z)!;
    b.box(x, y + 0.013, z, 0.477, 0.017, 0.523, 0x666662, -0.237);
    for (let i = -3; i <= 3; i++)
      b.box(
        x + i * 0.054,
        y + 0.024,
        z + i * 0.013,
        0.025,
        0.005,
        0.414,
        0x313431,
        -0.237,
      );
  }
}
