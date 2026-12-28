import type { Object3D } from "three";
import type { Edge } from "./types.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { weberHomeMesh } from "./weber-houses.ts";

const limestone = 0xd2c9b3;
const cream = 0xeaddc2;
const brick = "buffMortar";

function lancet(
  f: Frontage,
  x: number,
  r: number,
  y: number,
  spring: number,
  rise: number,
  skin: string,
  lights: number,
) {
  const t = r > 2 ? 0.24 : 0.133;
  const crown = (u: number) =>
    spring +
    rise *
      Math.sqrt(Math.max(0, 1 - (0.54 * Math.abs(u) + 0.46) ** 2) / 0.7884);
  f.panel(
    x - r,
    x + r,
    y,
    spring,
    skin,
    0.036,
    skin === "louvre" ? 0x766e65 : 0x948f84,
  );
  f.panel(x - r - t, x - r, y, spring, limestone, 0.064);
  f.panel(x + r, x + r + t, y, spring, limestone, 0.064);
  const n = 2 * Math.max(4, lights);
  for (let i = 0; i < n; i++) {
    const a = (2 * i) / n - 1,
      b = (2 * (i + 1)) / n - 1;
    const h = crown(a),
      k = crown(b);
    const l = x + a * r,
      m = x + b * r;
    f.panel(l, m, spring, [k, h], 0x393837, 0.036);
    f.panel(l, m, [h, k], [k + t, h + t], limestone, 0.07);
  }
  for (let i = 1; i < lights; i++) {
    const u = (2 * i) / lights - 1,
      l = x + u * r;
    f.panel(l - 0.046, l + 0.046, y, crown(u), limestone, 0.085);
  }
  f.box(x - r - t, x + r + t, y - 0.13, y - 0.015, 0.007, 0.155, limestone);
}

function belfry(main: FrontageMesh, front: Frontage) {
  const l = 15.38,
    r = 22.32;
  const ring = [
    front.point(l, 0.22),
    front.point(r, 0.22),
    front.point(r, -6.72),
    front.point(l, -6.72),
  ];
  main.cap(ring, 19.17, "roof");
  for (let i = 0; i < 4; i++) {
    const f = main.face(ring[i], ring[(i + 1) % 4]),
      w = f.length;
    f.bays(0, w, i < 2 ? 0.01 : 10.1, 19.21, 2, i < 2 ? 5 : 3, brick, 0, cream);
    f.stop(0, w, 0.15, 0.22, i < 2 ? 0 : 10.1, 20.84);
    for (const u of [w * 0.3, w * 0.7]) {
      lancet(f, u, 0.867, 14.56, 17.12, 1.13, "louvre", 2);
    }
    for (const y of [13.89, 18.82]) {
      f.box(0.057, w - 0.057, y, y + 0.17, -0.01, 0.213, limestone);
    }
    for (const u of [0.47, w - 0.47]) {
      f.box(u - 0.32, u + 0.32, 10.3, 20.34, -0.013, 0.31, brick, brick);
      f.box(u - 0.361, u + 0.361, 20.32, 20.58, -0.06, 0.356, limestone);
      f.box(u - 0.221, u + 0.221, 20.55, 20.84, 0.017, 0.28, limestone);
    }
    for (let j = 0; j < 3; j++) {
      const x = w / 2 + (j - 1) * 1.355;
      f.box(
        x - 0.377,
        x + 0.377,
        19.18,
        19.91,
        -0.36,
        0.014,
        brick,
        brick,
        true,
      );
      f.box(
        x - 0.4,
        x + 0.4,
        19.89,
        20.02,
        -0.38,
        0.034,
        limestone,
        limestone,
        true,
      );
    }
    if (i < 2) {
      for (const u of [0.47, w - 0.47]) {
        f.box(u - 0.39, u + 0.39, 0.02, 10.33, -0.02, 0.419, brick);
        for (const y of [2.04, 6.18, 10.31])
          f.box(u - 0.41, u + 0.41, y, y + 0.16, -0.035, 0.444, limestone);
      }
      for (const u of [w * 0.405, w * 0.595])
        lancet(f, u, 0.316, 8.02, 10.42, 0.57, "sash2", 1);
      if (i === 0) lancet(f, w / 2, 1.58, 0.28, 3.47, 1.73, "doorPair", 2);
    }
  }
}

function sanctuary(main: FrontageMesh, f: Frontage) {
  const l = 4.06,
    x = 9.74,
    r = 15.4;
  const y = 11.04,
    peak = 16.04;
  const g = main.face(f.point(l, 0.185), f.point(r, 0.185));
  g.bays(0, g.length, 0.01, y, 3, 3, brick, 0, cream);
  const mid = x - l;
  g.panel(0, mid, y, [peak, y], brick, 0, cream);
  g.panel(mid, g.length, y, [12.89, peak], brick, 0, cream);
  for (const [u, v, h, k] of [
    [l, x, y, peak],
    [x, r, peak, 12.89],
  ]) {
    f.panel(u, v, [h - 0.21, k - 0.21], [k + 0.08, h + 0.08], limestone, 0.26);
    main.quad(
      f.point(u, -13),
      f.point(u, 0.27),
      f.point(v, 0.27),
      f.point(v, -13),
      h + 0.08,
      k + 0.08,
      "shingle",
      0x828080,
    );
    main.wall(
      f.point(v, -13),
      f.point(u, -13),
      10.2,
      [h + 0.08, k + 0.08],
      brick,
      cream,
    );
  }
  main.wall(f.point(l, -13), f.point(l, 0.18), 10.18, y + 0.08, brick, cream);
  main.wall(f.point(r, 0.18), f.point(r, -13), 10.18, 12.97, brick, cream);
  for (const u of [1.04, g.length - 1.04]) {
    g.box(u - 0.32, u + 0.32, 0.02, 10.47, -0.05, 0.39, brick);
    for (const h of [2, 6.08, 10.44])
      g.box(u - 0.345, u + 0.345, h, h + 0.185, -0.03, 0.428, limestone);
  }
  lancet(g, mid, 3.286, 3.48, 8.5, 3.22, "pair1", 6);
  for (let i = -1; i <= 1; i++)
    lancet(g, mid + 2.12 * i, 0.61, 1.09, 2.02, 0.59, "sash1", 2);
  g.stop(0, g.length, 0.11, 0.16, 0, peak);
  const left = main.face(f.point(-0.07, 0.21), f.point(l, 0.21));
  left.bays(0, left.length, 0.015, 11.53, 1, 3, brick, 0, cream);
  left.box(0.015, left.length - 0.015, 11.5, 11.8, -0.18, 0.17, limestone);
  left.deck(0, left.length, -5.92, 0, 11.53, "shingle");
  left.panel(left.length, 0, 10, 11.53, brick, -5.92, cream);
  main.wall(left.point(0, -5.92), left.point(0), 10, 11.53, brick, cream);
  main.wall(
    left.point(left.length),
    left.point(left.length, -5.92),
    10.04,
    11.53,
    brick,
    cream,
  );
  main.wall(left.point(0, -0.32), left.point(0), 0.01, 10, brick, cream);
  main.wall(
    left.point(left.length),
    left.point(left.length, -0.15),
    0.01,
    9.95,
    brick,
    cream,
  );
  left.stop(0, left.length, 0.08, 0.145, 0, 11.8);
  lancet(left, left.length / 2, 1.26, 0.3, 3.47, 1.4, "doorPair", 2);
  lancet(left, left.length / 2, 0.67, 7.39, 9.34, 0.83, "sash1", 2);
}

export function weberZion(key: string, group: Object3D, frontage: Edge[]) {
  if (key !== "7_9") return;
  const main = weberHomeMesh(group, frontage);
  const front = main.face([3075.1, 3793.8], [3087.1, 3812]);
  belfry(main, front);
  sanctuary(main, front);
  main.finish("Zion at Weber and Roy");
}
