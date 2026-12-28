import type { Object3D } from "three";
import type { Edge, Detail, TownTile } from "./types.ts";
import type { FrontageMesh } from "./king-student-mesh.ts";
import { weberMesh } from "./king-weber.ts";
import { wayID } from "./city-plan.ts";

const tile = "7_8";
const iron = 0x2e3233;
const girder = 0x59554e;

// The map keeps its two through lines. Only the level crossing rendered
// between the surveyed abutments is replaced.
export function weberRailRoads(key: string, rows: (number[] | null)[]) {
  if (key !== tile) return rows;
  return rows.map((row) => {
    if (!row || row[0] !== 9) return row;
    const id = wayID(row);
    return id === 2427546607 || id === 1074381511 ? null : row;
  });
}

export function weberRailTracks(key: string, town: TownTile): TownTile {
  if (key !== tile) return town;
  const result = { ...town };
  if (town.track)
    result.track = town.track.filter(
      ([, [x, z]]) => !((x === 230 && z === 7557) || (x === 245 && z === 7240)),
    );
  if (town.things)
    result.things = town.things.filter(
      ([kind, x, z]) =>
        !(
          (kind === 5 &&
            ((x === 612 && z === 7257) || (x === 1634 && z === 7833))) ||
          (kind === 7 &&
            ((x === 687 && z === 4461) || (x === 2055 && z === 10486)))
        ),
    );
  return result;
}

function railing(
  trim: FrontageMesh,
  a: number[],
  b: number[],
  h: number,
  k: number,
) {
  const f = trim.face(a, b);
  const n = Math.ceil(f.length / 2.7);
  for (let i = 0; i <= n; i++) {
    const u = ((f.length - 0.14) * i) / n + 0.07;
    const y = h + ((k - h) * u) / f.length;
    f.box(
      u - 0.045,
      u + 0.045,
      y - 0.025,
      y + 1.22,
      -0.045,
      0.045,
      iron,
      iron,
      true,
    );
  }
  for (const y of [0.14, 0.64, 1.11]) {
    f.panel(
      0.05,
      f.length - 0.05,
      [h + y, k + y],
      [k + y + 0.053, h + y + 0.053],
      iron,
      0.037,
    );
    f.panel(
      f.length - 0.05,
      0.05,
      [k + y, h + y],
      [h + y + 0.053, k + y + 0.053],
      iron,
      -0.037,
    );
  }
}

function side(main: FrontageMesh, trim: FrontageMesh, profile: number[][]) {
  for (let i = 1; i < profile.length; i++) {
    const [x, z, h] = profile[i - 1],
      [u, v, k] = profile[i];
    const f = main.face([x, z], [u, v]);
    const w = f.length;
    const n = Math.ceil(w / 3.5);
    const depth = 0.36 * Math.sign(v - z);
    const back = (s: number) => {
      const [a, b] = f.point(s);
      return [a + depth, b];
    };
    const height = (s: number) => h + ((k - h) * s) / w;
    for (let j = 0; j < n; j++) {
      const l = (w * j) / n,
        r = (w * (j + 1)) / n;
      const a = height(l) - 0.19,
        b = height(r) - 0.19;
      const p = Math.min(a * 0.8, 1.86),
        q = Math.min(b * 0.8, 1.86);
      f.panel(l, r, -0.02, [q, p], "flutes", 0, 0xbdb8b1);
      f.panel(
        l,
        r,
        [p, q],
        [b, a],
        "concrete",
        0,
        j % 3 === 1 ? 0xe1ded8 : 0xd7d3cc,
      );
      main.wall(
        back(r),
        back(l),
        -0.02,
        [height(l), height(r)],
        "concrete",
        0xcec9c2,
      );
      f.panel(l, r, [a, b], [height(r), height(l)], "concrete");
      const seam = trim.face(f.point(l, 0.015), f.point(l + 0.027, 0.015));
      seam.panel(0, 0.027, 0.04, a, 0x777570);
    }
    main.quad(back(0), f.point(0), f.point(w), back(w), h, k, "concrete");
    if (i === 1) main.wall(back(0), f.point(0), -0.02, h, "concrete");
    if (i === profile.length - 1)
      main.wall(f.point(w), back(w), -0.02, k, "concrete");
    railing(trim, f.point(0, -0.16), f.point(w, -0.16), h, k);
    f.stop(0, w, -0.16, 0.21, -0.1, Math.max(h, k) + 1.22);
  }
}

function bridge(main: FrontageMesh, trim: FrontageMesh) {
  const a = [2804.75, 3347.95],
    b = [2836.16, 3349.64];
  const f = main.face(a, b),
    t = trim.face(a, b),
    w = f.length;
  f.box(-0.16, w + 0.8, 6.8, 7.24, -7.77, 7.77, "concrete", "concrete", true);
  for (let j = 0; j < 11; j++) {
    const d = (j - 5) * 1.49;
    f.box(0.38, w - 0.02, 5.83, 6.83, d - 0.12, d + 0.12, girder, girder, true);
    f.box(
      0.33,
      w + 0.03,
      5.68,
      5.84,
      d - 0.32,
      d + 0.32,
      0x605e59,
      0x494741,
      true,
    );
    if (j === 0 || j === 10) {
      const out = d + Math.sign(d) * 0.26;
      for (let i = 1; i < 15; i++) {
        const s = (i * w) / 15;
        t.box(
          s - 0.047,
          s + 0.047,
          5.84,
          6.79,
          out - 0.16,
          out + 0.16,
          0x6b6861,
          girder,
          true,
        );
      }
    }
  }
  for (const x of [1.63, w - 0.69]) {
    for (const d of [-4.47, 0, 4.47]) {
      t.box(
        x - 0.48,
        x + 0.48,
        5.3,
        5.66,
        d - 0.56,
        d + 0.56,
        "concrete",
        "concrete",
        true,
      );
      t.box(x - 0.4, x + 0.4, 5.65, 5.75, d - 0.36, d + 0.36, iron, iron, true);
    }
  }
  for (const d of [-7.51, 7.51]) {
    f.box(
      -0.15,
      w + 0.79,
      7.22,
      7.61,
      d - 0.19,
      d + 0.19,
      "concrete",
      "concrete",
      true,
    );
    railing(trim, f.point(0, d), f.point(w + 0.7, d), 7.61, 7.61);
    f.stop(0.3, w, d, 0.17, 5.68, 8.83);
  }
  for (const d of [-3.33, 3.33]) {
    for (let j = 0; j < 6; j++)
      f.deck(
        (w * j) / 6,
        (w * (j + 1)) / 6,
        d - 2.9,
        d + 2.9,
        7.26,
        "roof",
        0xa99b8d,
      );
    for (let s = 0.28; s < w; s += 0.62)
      t.deck(s - 0.115, s + 0.115, d - 1.28, d + 1.28, 7.282, "wood", 0xb1a699);
    for (const rail of [d - 0.755, d + 0.755])
      t.box(
        0,
        w,
        7.27,
        7.415,
        rail - 0.048,
        rail + 0.048,
        0x614d41,
        0x898681,
        true,
      );
  }

  // The network includes a walk east from the sidewalk beneath the north track.
  for (const [start, end, l, r] of [
    [0.03, 1.66, -7.78, 7.78],
    [w - 0.69, w + 0.74, -7.78, -5.1],
    [w - 0.69, w + 0.74, -0.55, 7.78],
  ]) {
    f.box(start, end, -0.035, 6.75, l, r, "concrete", "concrete", true);
    const west = start < 2;
    const line = west
      ? main.face(f.point(end, r), f.point(end, l))
      : main.face(f.point(start, l), f.point(start, r));
    line.bays(
      0.015,
      line.length - 0.015,
      0.21,
      2.06,
      Math.ceil(line.length / 3),
      1,
      "flutes",
      0.015,
      0xc6c1b8,
    );

    const side = trim.face(line.point(0), line.point(line.length));
    const h = side.length;
    for (let j = 1; j < h; j += 2.7) {
      const out = 0.082;
      side.box(
        j - 0.31,
        j + 0.31,
        4.42,
        4.58,
        out - 0.085,
        out + 0.085,
        iron,
        iron,
        true,
      );
      side.deck(j - 0.27, j + 0.27, out + 0.075, out - 0.075, 4.416, 0xede6cc);
    }
    main.collision(
      f.point((start + end) / 2, l),
      f.point((start + end) / 2, r),
      (end - start) / 2,
      -0.12,
      6.8,
    );
  }
  f.box(
    w - 0.68,
    w + 0.73,
    3.5,
    6.73,
    -5.13,
    -0.52,
    "concrete",
    "concrete",
    true,
  );
  main.collision(
    f.point(w - 0.1, -5.15),
    f.point(w - 0.1, -0.5),
    0.64,
    3.5,
    6.75,
  );
}

function serviceSteps(main: FrontageMesh, trim: FrontageMesh) {
  const a = 3388,
    b = 3389.8;
  const f = main.face([2846, a], [2846, b]);
  const w = f.length,
    n = 11,
    rise = 0.173;
  for (let i = 0; i < n; i++) {
    const l = 0.33 * i,
      r = l + 0.33,
      y = (i + 1) * rise;
    f.deck(0, w, l, r, y, "concrete");
    f.panel(w, 0, y - rise, y, "concrete", l, 0xbcb8ae);
    for (const u of [0, w]) {
      const edge =
        u === 0
          ? [f.point(u, l), f.point(u, r)]
          : [f.point(u, r), f.point(u, l)];
      main.wall(edge[0], edge[1], 0.01, y, "concrete");
    }
  }
  main.quad(
    f.point(0, n * 0.33),
    [2841.43, a],
    [2841.74, b],
    f.point(w, n * 0.33),
    n * rise,
    n * rise,
    "concrete",
  );
  for (const u of [0.08, w - 0.08])
    railing(trim, f.point(u, 0.04), f.point(u, n * 0.33), 0.17, n * rise);
  railing(trim, f.point(0.16, 0.12), f.point(w - 0.16, 0.12), 0.17, 0.17);
}

function station(main: FrontageMesh, trim: FrontageMesh) {
  const bank = [
    [2835.8, 3357.44, 6.46],
    [2837.5, 3367.2, 4.1],
    [2841.07, 3388, 2.08],
    [2841.38, 3389.8, 2.04],
    [2843.66, 3403.7, 0.43],
  ];
  side(main, trim, bank);
  serviceSteps(main, trim);
  for (let j = 1; j < bank.length; j++) {
    const [x, z, h] = bank[j - 1],
      [u, v, k] = bank[j];
    if (z === 3388) continue;
    const n = Math.ceil((v - z) / 6);
    const p = (i: number) => [
      x + 0.36 + ((u - x) * i) / n,
      z + ((v - z) * i) / n,
      h - 0.11 + ((k - h) * i) / n,
    ];
    for (let i = 0; i < n; i++) {
      const [a, b, c] = p(i),
        [d, e, g] = p(i + 1);
      main.quad([a, b], [d, e], [2846, e], [2846, b], [c, g], 0.026, "grass");
    }
  }
  const [x, z, h] = bank[0],
    [u, v, k] = bank.at(-1)!;
  main.wall([2846, z], [x + 0.36, z], 0, [h - 0.11, 0.026], "concrete");
  main.wall([u + 0.36, v], [2846, v], 0, [0.026, k - 0.11], "concrete");
  main.collision([x + 0.36, z], [2846, z], 0.05, 0, h);
  main.collision([2846, z], [2846, v], 0.05, 0, h);
  main.collision([u + 0.36, v], [2846, v], 0.05, 0, k);
}

export function weberRail(
  key: string,
  group: Object3D,
  frontage: Edge[],
  details: Detail[],
) {
  if (key !== tile) return;
  const main = weberMesh(group, frontage),
    trim = weberMesh(group, frontage);
  side(main, trim, [
    [2808.44, 3234.5, 1.69],
    [2810.46, 3203, 0.48],
  ]);
  side(main, trim, [
    [2806.74, 3340.34, 6.48],
    [2807.13, 3308.3, 5.78],
    [2807.65, 3271.3, 4.07],
    [2808.37, 3239.4, 1.96],
  ]);
  side(main, trim, [
    [2812.86, 3403.6, 0.45],
    [2807.67, 3374.4, 3.94],
    [2806.66, 3355.68, 6.46],
  ]);
  side(main, trim, [
    [2838.14, 3203, 0.52],
    [2835.77, 3230.5, 1.65],
    [2833.69, 3283.5, 4.63],
    [2832.89, 3309.4, 5.86],
    [2835.23, 3341.81, 6.48],
  ]);
  bridge(main, trim);
  station(main, trim);
  main.finish("Weber rail underpass");
  const fittings = trim.finish("Weber rail fittings");
  if (fittings) {
    fittings.geometry.computeBoundingSphere();
    const { center, radius } = fittings.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fittings.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 58 : 120)) ** 2;
    });
  }
}
