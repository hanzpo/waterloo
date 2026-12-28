import type { CityTile, GroundSheet } from "./types.ts";
import type { FrontageMesh } from "./king-student-mesh.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import { numberPlate } from "./kitchener-houses.ts";
import { entry, plant, pier, type Site } from "./breithaupt-site.ts";

const ink = 0x232728;
type Lot = Pick<Site, "side" | "main" | "ring" | "trim"> & { m: FrontageMesh };

function shell(
  { main, side, ring }: Lot,
  h: number,
  skin: string,
  color: number,
  cap: number,
) {
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    f.bays(0, w, -0.18, h - 0.24, Math.ceil(w / 5), 1, skin, 0, color);
    f.panel(0, w, h - 0.24, h, cap);
  });
  main.cap(ring, h, "roof");
}

function shop(p: Lot) {
  const h = 4.37;
  shell(p, h, "block", 0xf4e6c9, 0x614439);
  const front = p.side(3);
  const w = front.length;
  front.box(0, w, h - 0.63, h + 0.04, 0, 0.33, 0x634332);
  for (const x of [0.09, 3.72, 6.2, 8.1, 10.74, w - 0.41]) {
    front.box(x, x + 0.29, -0.06, h - 0.39, 0, 0.29, "concrete", 0xcecbc3);
  }
  entry(front, 7.29, 1.18, 2.31, "exit");
  for (const x of [1.01, 4.27, 9.05, 11.39])
    front.panel(x, x + 1.58, 1.16, 2.61, "panel", 0.05);
  const wall = p.side(0);
  wall.panel(0.34, wall.length - 0.34, h - 0.63, h - 0.21, 0x774f3e, 0.031);
  entry(wall, 15.76, 1.1, 2.21, "entry");
  wall.panel(5.25, 9.4, 0.03, 3.26, "garage", 0.05);
  plant(p.side(4), 29, -3, h, 2.38);
  const fence = p.side(3, p.m);
  fence.box(-6.1, -0.04, -0.08, 1.7, -1.49, -1.34, "board", 0x815d41, true);
  fence.bays(-6.1, -0.04, 0.04, 1.7, 4, 1, "board", -1.32, 0x866b4e);
  fence.stop(-6.1, -0.04, -1.41, 0.08, -0.1, 1.7);
  return h;
}

function mechanic(p: Lot) {
  const h = 4.64;
  shell(p, h, "seam", 0x393d3d, 0x272928);
  const f = p.side(1);
  for (const x of [3.21, 9.02]) {
    f.panel(x - 2.34, x + 2.34, -0.03, 3.88, ink, 0.021);
    f.panel(x - 2.19, x + 2.19, 0, 3.72, "loading", 0.052, 0xd8d7d5);
    f.box(x - 2.42, x + 2.42, 3.86, 4.02, 0, 0.26, ink);
  }
  entry(f, 12.61, 1.01, 2.29, "entry");
  entry(p.side(2), 7.55, 1.19, 2.26, "exit");
  plant(f, 3, -7, h, 2.18);
  return h;
}

function shed(p: Lot) {
  const { side, main, ring } = p;
  const h = 3.92,
    top = 5.56;
  ring.forEach((_, i) => {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.04,
      h,
      Math.ceil(f.length / 3),
      1,
      "seam",
      0,
      0xf7f7f6,
    );
    if (i % 2 === 0) {
      const x = f.length / 2;
      f.panel(0, x, h, [top, h], "seam");
      f.panel(x, f.length, h, [h, top], "seam");
    } else f.panel(0, f.length, h - 0.17, h, 0x797771, 0.033);
  });
  const a = side(0),
    b = side(2),
    mid = a.point(a.length / 2),
    end = b.point(b.length / 2);
  main.quad(
    a.point(0),
    mid,
    end,
    b.point(b.length),
    [h, top],
    [top, h],
    "seam",
    0x897b7a,
  );
  main.quad(
    mid,
    a.point(a.length),
    b.point(0),
    end,
    [top, h],
    [h, top],
    "seam",
    0xc4b5ac,
  );
  entry(a, a.length / 2, 1.04, 2.27, "exit");
  for (const x of [2.01, 15.93]) {
    entry(side(3), x, 1.03, 2.25, "door");
    side(3).box(x - 0.74, x + 0.74, 2.46, 2.58, 0, 0.32, 0x777375);
  }
  return top;
}

function metropolitan(p: Lot) {
  const { side, main } = p,
    h = 5.56;
  shell(p, h, "masonry", 0xd3b49f, 0x554840);
  const f = side(5),
    w = f.length;
  f.bays(0, 14.26, 0.12, h - 0.26, 3, 1, "masonry", 0.029);
  f.panel(3.52, 8.41, 0.01, 4.06, "garage", 0.063);
  f.box(3.27, 8.64, 4.05, 4.21, 0, 0.32, 0x46413e);
  entry(f, 11.39, 1.08, 2.35, "exit");
  f.bays(14.26, 28.35, 0.02, h - 0.23, 3, 1, "block", 0.03, 0xf1e7cc);
  f.bays(28.35, w, 0.02, h - 0.23, 4, 2, "buff", 0.03, 0xcbaa84);
  f.bays(17.83, 24.98, 0.11, 3.17, 3, 1, "glass", 0.064);
  entry(f, 21.44, 2.5, 2.85, "entry", 0.093);
  for (const x of [30.18, 33.35, 36.52, 39.69]) {
    f.panel(x, x + 1.1, 0.73, 3.94, "panel", 0.082);
    f.box(x - 0.08, x + 1.18, 0.57, 0.73, 0.02, 0.31, "concrete");
  }
  const a = 16.19,
    b = 26.72;
  f.box(a, b, 3.19, 3.48, 0, 2.31, ink);
  main.quad(
    f.point(a, 2.31),
    f.point(b, 2.31),
    f.point(b),
    f.point(a),
    3.48,
    4.76,
    ink,
  );
  for (const x of [a, b]) {
    const start = f.point(x, x === a ? 0 : 2.31),
      end = f.point(x, x === a ? 2.31 : 0);
    main.wall(start, end, 3.48, x === a ? [3.48, 4.76] : [4.76, 3.48], ink);
  }
  main.quad(
    f.point(18.5, 2.19),
    f.point(24.46, 2.19),
    f.point(24.46, 0.36),
    f.point(18.5, 0.36),
    3.59,
    4.6,
    "metropolitan",
  );
  const east = side(4);
  east.bays(0, 33, 0.03, 5.32, 7, 1, "block", 0.029, 0xe5d6bb);
  for (const x of [2.18, 5.45, 8.72, 11.99])
    east.panel(x, x + 1.2, 0.78, 3.95, "panel", 0.06);
  entry(east, 34.46, 2.21, 2.77, "entry");
  east.box(32.24, 36.74, 2.96, 3.26, 0, 1.45, ink);
  for (const x of [43.5, 56.81])
    east.panel(x - 2.3, x + 2.3, 0.05, 4.07, "garage", 0.049);
  for (const x of [4, 11, 24, 39, 59]) plant(east, x, -7.15, h, 2.44);
  return h;
}

function orion(p: Lot) {
  const { side, main } = p,
    h = 4.64;
  shell(p, h, "brick", 0x656a6c, ink);
  for (const i of [0, 11, 12, 13]) {
    const f = side(i),
      w = f.length;
    f.bays(
      0.1,
      w - 0.1,
      0.44,
      3.49,
      Math.ceil(w / 2.52),
      1,
      "glass",
      0.032,
      0xa1a4ad,
    );
    f.panel(0.01, w - 0.01, 0.33, 0.46, ink, 0.064);
  }
  const awning = [
    [3897.41, 3272.14],
    ...Array.from({ length: 9 }, (_, j) => {
      const angle = (j * Math.PI) / 16;
      return [3887.1 - 4.45 * Math.sin(angle), 3276.3 - 4.29 * Math.cos(angle)];
    }),
    ...Array.from({ length: 9 }, (_, j) => {
      const angle = (j * Math.PI) / 16;
      return [3887.4 - 4.89 * Math.cos(angle), 3285.6 + 5.23 * Math.sin(angle)];
    }),
    [3893.21, 3290.84],
  ];
  main.cap(awning, 4.61, 0x3e4143);
  for (let i = 1; i < awning.length; i++) {
    const a = awning[i - 1],
      b = awning[i];
    main.wall(a, b, 3.56, 4.61, ink);
    main.quad(b, a, [3891.5, 3281.6], [3891.5, 3281.6], 3.56, 3.56, 0x4a4441);
  }
  const f = side(2);
  f.bays(0.36, 14.21, 0.62, 3.26, 5, 1, "glass", 0.04, 0xbac0be);
  entry(f, 8.35, 1.94, 2.58, "entry");
  f.box(0.06, 15.42, 3.04, 3.39, 0, 1.27, ink);
  f.panel(5.61, 11.16, 3.42, 4.48, "orion", 0.074);
  side(0).panel(2.91, 7.21, 1.32, 2.54, "orion", 0.069);
  side(12).panel(2.47, 6.76, 1.32, 2.54, "orion", 0.069);
  plant(side(3), 9.71, -8, h, 2.43);
  return h;
}

type Build = (p: Lot) => number;
const sites: Record<string, LotRow<Build>[]> = {
  "8_8": [
    [3401.7, 3247, shop],
    [3469.5, 3241.9, mechanic],
    [3533.7, 3325.1, shed],
  ],
  "9_8": [
    [3820, 3275.1, metropolitan],
    [3887.1, 3273.3, orion],
  ],
};

function fence(main: FrontageMesh, a: number[], b: number[], color = 0x696f70) {
  const f = main.face(a, b),
    w = f.length;
  const count = Math.ceil(w / 2.86);
  f.bays(0, w, 0.07, 1.92, count, 1, "wire", 0, color);
  f.bays(w, 0, 0.07, 1.92, count, 1, "wire", -0.012, color);
  for (let j = 0; j <= count; j++) {
    const x = (w * j) / count;
    f.box(x - 0.04, x + 0.04, -0.1, 2, -0.043, 0.043, color, color, true);
  }
  f.box(0.025, w - 0.025, 1.9, 1.96, -0.032, 0.032, color, color, true);
  main.collision(a, b, 0.046, -0.1, 1.96);
}

const poles = [
  [2856.5, 3283.4],
  [2894.74, 3284.63],
  [2932.25, 3285.88],
  [2969.42, 3287.13],
  [3000.7, 3288.14],
  [3037.56, 3289.43],
  [3072.1, 3290.64],
  [3105.47, 3291.81],
  [3132.11, 3292.74],
  [3166.89, 3293.96],
  [3199.54, 3295.09],
  [3230.64, 3296.18],
  [3274.17, 3297.72],
  [3317.4, 3300.39],
  [3368.2, 3301.02],
  [3399.3, 3301.67],
  [3430.9, 3302.63],
  [3456.3, 3304.49],
  [3481.8, 3306.88],
  [3510.63, 3308.78],
  [3547.15, 3310.01],
  [3578.2, 3311.47],
  [3618.8, 3313.43],
  [3644.7, 3314.21],
  [3673.83, 3315.32],
  [3706.94, 3316.55],
  [3743.66, 3317.86],
  [3778.27, 3319.43],
  [3816.47, 3320.83],
  [3848.13, 3320.13],
  [3900.83, 3260.03],
  [3937.18, 3260.61],
  [3974.67, 3260.91],
  [4005.14, 3261.63],
  [4046.35, 3262.74],
];
function hydro(key: string, main: FrontageMesh, trim: FrontageMesh) {
  for (let i = 0; i < poles.length; i++) {
    const a = poles[i],
      [x, z] = a;
    if (Math.floor(x / 400) + "_8" !== key) continue;
    pier(main, a, a, -0.09, 10.97, 0.139, 0x776251, 7);
    main.collision([x - 0.01, z], [x + 0.01, z], 0.13, -0.09, 10.97);
    const cross = main.face([x, z - 1.17], [x, z + 1.17]);
    cross.box(0, 2.34, 10.14, 10.29, -0.093, 0.093, 0x7d705c, 0x7d705c, true);
    for (const off of [-0.99, 0.99]) {
      trim
        .face([x, z + off - 0.05], [x, z + off + 0.05])
        .box(0, 0.1, 10.26, 10.58, -0.053, 0.053, 0x3d4344, 0x3d4344, true);
    }
    if (x > 3100 && x < 3170) {
      const t = main.face([x + 0.17, z], [x - 0.17, z]);
      t.box(-0.09, 0.43, 6.79, 7.13, 0.08, 0.32, 0x36383a, 0x454644, true);
      for (const k of [-0.45, -0.26, 0.18])
        t.box(
          k,
          k + 0.073,
          7.46,
          7.95,
          -0.043,
          0.054,
          0x313534,
          0x343332,
          true,
        );
      t.box(-0.54, 0.51, 7.49, 7.57, -0.077, 0.085, 0x484337, 0x535251, true);
    }
    const b = poles[i + 1];
    if (!b || Math.abs(b[1] - z) > 10) continue;
    const span = main.face(a, b);
    for (const [offset, y] of [
      [-0.99, 10.55],
      [0.99, 10.55],
      [0, 7.34],
      ...(x >= 3030 && x <= 3199
        ? [
            [0.28, 7.85],
            [-0.22, 7.85],
            [0, 6.91],
          ]
        : []),
    ]) {
      let last = [a[0], a[1] + offset],
        base = y;
      for (let j = 1; j <= 5; j++) {
        const t = j / 5;
        const point = [
            a[0] + t * (b[0] - a[0]),
            a[1] + t * (b[1] - a[1]) + offset,
          ],
          height = y - 0.073 * span.length * t * (1 - t);
        const r = offset === 0 ? 0.022 : 0.013;
        const start = [last[0], last[1] + r],
          end = [point[0], point[1] + r];
        main.wall(
          start,
          end,
          [base - r, height - r],
          [height + r, base + r],
          ink,
        );
        main.wall(
          point,
          last,
          [height - r, base - r],
          [base + r, height + r],
          ink,
        );
        main.quad(
          last,
          point,
          end,
          start,
          [base - r, height - r],
          [height - r, base - r],
          ink,
        );
        last = point;
        base = height;
      }
    }
  }
}

export function breithauptEast(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  main: FrontageMesh,
  trim: FrontageMesh,
  path: GroundSheet,
  road: GroundSheet,
  m: FrontageMesh,
) {
  hydro(key, main, trim);
  if (!sites[key]) return;
  if (key === "8_8") {
    numberPlate(m.face([3443.8, 3310.4], [3319, 3306.3]), 69.07, 3.02, 265);
    fence(main, [3454.16, 3258.03], [3453.85, 3271.21]);
    fence(main, [3453.97, 3271.23], [3460.51, 3271.52]);
    fence(main, [3466.73, 3271.76], [3469.42, 3271.86]);
    fence(main, [3481.52, 3311.73], [3505.03, 3312.61]);
    fence(main, [3505.14, 3312.64], [3504.93, 3320.81]);
    fence(main, [3466.5, 3327.19], [3477.24, 3319.14]);
  } else {
    numberPlate(m.face([3593.3, 3289.7], [3658.6, 3292.7]), 31.05, 3.26, 72);
    numberPlate(m.face([3654.3, 3318.8], [3632.2, 3318.4]), 11.05, 2.66, 315);
    fence(main, [3607.34, 3318.92], [3618.23, 3319.31]);
    fence(main, [3711.98, 3325.46], [3723.04, 3325.85]);
    fence(main, [3732.64, 3326.21], [3741.77, 3326.51]);
    fence(main, [3789.56, 3297.71], [3801.28, 3298.06], 0x725343);
    fence(main, [3807.51, 3298.29], [3809.32, 3298.39], 0x725343);
  }
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  const heights = new Map<number, [number, number]>();
  kingLots(key, data, sites, (draw, ring, row) => {
    if (modeled.has(row)) return false;
    const side: Site["side"] = (i, batch = main) =>
      batch.face(ring[(i + 1) % ring.length], ring[i]);
    const top = draw({ side, main, trim, m, ring });
    const keys = ring.map(([x, z]) => corner(x, z));
    keys.forEach((k, i) => heights.set(k, [keys[(i + 1) % keys.length], top]));
    modeled.add(row);
    return false;
  });
  return (lines: number[][]) => {
    for (const edge of lines) {
      const [a, b, x, z] = edge;
      const limit = heights.get(corner(a, b));
      if (limit && limit[0] === corner(x, z)) edge[6] = limit[1];
    }
  };
}
