import type { Material } from "three";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { ringPaving, offsetLine } from "./ring-paving.ts";
import { site, ringAt, environmentRing, asphalt } from "./environment-grade.ts";

export const westEdge = environmentRing.map(([z, , x]) => [x, z]);
export const eastEdge = environmentRing.map(([z, , , x]) => [x, z]);

// Sample the crown on the same triangular patches as the two footpaths.
// Break the gutter at both sides of each crossing, even where the
// crosswalk stripes themselves are skewed to the road.
function kerb(b: Build, side: number, stations: number[]) {
  const col = side < 0 ? 2 : 3;
  for (let i = 1; i < stations.length; i++) {
    const z0 = stations[i - 1],
      z1 = stations[i];
    const section = (
      z: number,
    ): [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ] => {
      const x = ringAt(z, col),
        u = x + side * 0.17;
      const h = site.height(x, z)!,
        y = asphalt(x, z);
      return [
        [x, y - 0.042, z],
        [x, h + 0.009, z],
        [u, site.height(u, z)! + 0.011, z],
        [u, site.height(u, z)! - 0.024, z],
      ];
    };
    const lo = section(z0),
      hi = section(z1);
    for (let j = 1; j < 4; j++) {
      const p = [lo[j - 1], hi[j - 1], hi[j], lo[j]];
      const f = side === 1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
      b.face(
        p,
        t.stone,
        [
          [0, 0],
          [0, z1 - z0],
          [0.17, z1 - z0],
          [0.17, 0],
        ],
        f,
      );
    }
  }
}
export function ringRoad(b: Build) {
  const { white, yellow, stencil } = ringPaving(b);
  const stations = [
    ...new Set([
      ...environmentRing.map((p) => p[0]),
      246,
      251,
      257,
      263,
      264,
      266,
      269,
      281,
      283.22,
      284.25,
      287,
      289,
      301,
      305,
      309,
      315,
      318.02,
      322.232,
      333.604,
      340,
      346,
      352.582,
      356.7,
      360.36,
      364.65,
      366,
      370,
      377,
      384.3,
      385,
      387,
    ]),
  ].sort((a, b) => a - b);
  const paint = (
    ring: number[][] | [number, number][],
    m: MeshStandardMaterial,
    lift = 0,
    texture = (uv: number[][]) => uv,
  ) => {
    site.draw(
      {
        face(
          points: number[][],
          mat: Material,
          uv: number[][],
          index: number[],
        ) {
          b.face(
            points.map(([x, , z]) => [x, asphalt(x, z) + lift, z]),
            mat,
            texture(uv),
            index,
          );
        },
      },
      ring,
      m,
    );
  };
  function boundary(k: number) {
    return stations.map((z) => [ringAt(z, k), z]);
  }
  const centre = boundary(1);
  for (const k of [2, 3]) {
    const side = boundary(k);
    for (let i = 1; i < stations.length; i++) {
      paint([centre[i - 1], side[i - 1], side[i], centre[i]], t.road);
    }
    kerb(b, k === 2 ? -1 : 1, stations);
  }
  const stripe = (
    a: number[],
    c: number[],
    w = 0.104,
    m = yellow,
    h = 0.014,
  ) => {
    const ends = [a, c];
    paint(
      [...offsetLine(ends, -w / 2), ...offsetLine(ends, w / 2).reverse()],
      m,
      h,
    );
  };
  for (let i = 1; i < centre.length; i++) {
    const a = centre[i - 1],
      c = centre[i];
    if (c[1] <= 266 || (a[1] >= 285 && c[1] <= 366) || a[1] >= 385)
      stripe(a, c, 0.113);
  }

  // One yellow BUS ONLY stencil and diagonal restrictions in the northbound bay.
  const stop = (z: number, d: number): [number, number] => [
    ringAt(z, 3) - d,
    z,
  ];
  const hatch = (lo: number, hi: number) => {
    const rows = [lo, ...stations.filter((z) => z > lo && z < hi), hi];
    for (let i = 1; i < rows.length; i++)
      stripe(stop(rows[i - 1], 2.654), stop(rows[i], 2.654), 0.102);
    for (let z = lo; z < hi - 0.12; z += 1.44) {
      if (z < 327.52 || (z > 332.02 && z < 333.265) || z > 337.28)
        stripe(stop(z, 2.624), stop(z + 0.824, 0.204), 0.093, yellow, 0.016);
    }
  };
  hatch(315.38, 345.24);
  hatch(305.71, 309.73);
  for (const [tile, z] of [
    [1, 329.563],
    [0, 335.375],
  ]) {
    const [x] = stop(z, 1.398);
    const dir = -0.265,
      c = Math.cos(dir),
      s = Math.sin(dir);
    const p = (a: number, v: number): [number, number] => [
      x + a * c + v * s,
      z + v * c - a * s,
    ];
    const w = 2.13,
      l = 3.132;
    const rect = [
      p(-w / 2, -l / 2),
      p(w / 2, -l / 2),
      p(w / 2, l / 2),
      p(-w / 2, l / 2),
    ];
    paint(rect, stencil, 0.018, (uv) =>
      uv.map(([u, v]): [number, number] => [
        0.5 * (tile + 0.5 + ((u - x) * c - (v - z) * s) / w),
        0.75 - (0.5 * ((u - x) * s + (v - z) * c)) / l,
      ]),
    );
    for (const v of [-1.472, 1.472])
      stripe(p(-1.133, v), p(1.171, v), 0.096, yellow, 0.022);
  }
  // The two marked crossings flanking the café drive. Preserve the
  // three separate stop blocks on the oncoming lane.
  for (const [z, head, side] of [
    [269.869, 0.319, -1],
    [281.79, 0.416, 1],
  ]) {
    const c = Math.cos(head),
      s = Math.sin(head),
      x = ringAt(z, 1);
    const p = (a: number, d: number): [number, number] => [
      x + a * c - d * s,
      z + a * s + d * c,
    ];
    for (const d of [-1.209, 1.209])
      stripe(p(-4.7, d), p(4.7, d), 0.136, white);
    for (let a = -4.346; a < 4.6; a += 1.237)
      stripe(p(a, -1.138), p(a, 1.138), 0.55, white);
    for (const a of [0.705, 2.24, 3.78])
      stripe(
        p(side * a - 0.603, side * 2.432),
        p(side * a + 0.603, side * 2.432),
        0.66,
        white,
      );
    for (const d of [-1, 1]) {
      const u = d * 5.77;
      site.draw(
        b,
        [
          p(u - 0.32, -1.129),
          p(u + 0.32, -1.129),
          p(u + 0.32, 1.129),
          p(u - 0.32, 1.129),
        ],
        yellow,
        [],
        0.019,
      );
    }
  }
}
