import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { ringPaving, offsetLine, interpolate } from "./ring-paving.ts";
import { groundPas, pasGrade } from "./pas-grade.ts";
import { southGrade } from "./south-grade.ts";
import { ringLamp } from "./north-fixtures.ts";
import { bendStations } from "./south-bend-stations.ts";

export function bendPath(
  type: string,
  p:
    | number[][]
    | string
    | (number[] | undefined)[]
    | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0] as any;
  if (x === 11.18 && z === 522.76)
    return type === "unclassified" ? i <= 21 : type === "cycleway";
  if (x === 173.34 && z === 357.48) return i >= 23 && i <= 43;
  if (x === -98.42 && z === -56.55) return i >= 26;
  if (x === -193.39 && z === 585.52) return i >= 30;
  if (x === -33.67 && z === 545.95) return i <= 8;
  if (x === -65.73 && z === 551.75) return i <= 3;
  if (x === -138.98 && z === 583.02) return i >= 7;
  if (x === -171.97 && z === 544.5) return true;
  if (x === -135.5 && z === 501.54) return i <= 2;
  if (x === -34.02 && z === 469.01) return true;
  return (
    (x === -72.33 && z === 545.55) ||
    (x === -117.13 && z === 467) ||
    (x === -113.29 && z === 474.96) ||
    (x === -134.31 && z === 468.16) ||
    (x === -131.75 && z === 392.64) ||
    (x === -5.24 && z === 463.06) ||
    (x === -8.81 && z === 498.55) ||
    (x === -17.46 && z === 479.75) ||
    (x === -18.7 && z === 474.29) ||
    (x === -16.61 && z === 481.84)
  );
}
const rev = (q: number[][]) => q.slice().reverse();
function spine(
  b: Build,
  { band, stripe, curb, line, slab, yellow }: ReturnType<typeof ringPaving>,
) {
  const [centre, outer, inner, walk] = [0, 2, 4, 6].map((k) =>
    bendStations.map((p) => [p[k], p[k + 1]]),
  );
  band(outer, inner, t.road, 0.012);
  stripe(centre, 0.112, yellow, 0.023);
  // The street traverses a corner of the PAS survey. Draw the small
  // triangle that its paving exclusion cuts from the two longer banks.
  function corner(
    a: number[][],
    c: number[][],
    m: MeshStandardMaterial,
    h: number,
  ) {
    for (let i = 13; i <= 18; i++)
      groundPas(b, [a[i - 1], a[i], c[i], c[i - 1]], m, [], h);
  }
  corner(outer, inner, t.road, 0.012);
  corner(inner, walk, t.herring, 0.033);
  corner(offsetLine(centre, -0.056), offsetLine(centre, 0.056), yellow, 0.023);
  outer[0][2] = inner[0][2] = 0.038;
  for (const i of [13, 14]) outer[i][2] = inner[i][2] = 0.046;
  for (const i of [21, 24, 26, 28, 30]) outer[i][2] = 0.132;
  inner.at(-1)![2] = 0.132;
  curb(inner, 1);
  curb(outer.slice(0, 22), -1);
  curb(outer.slice(24, 27), -1);
  curb(outer.slice(28), -1);
  band(inner, walk, t.herring, 0.033);
  // A yellow-striped triangular shoulder tapers into the narrow walk.
  const rail = [
    inner[1],
    [-137.617, 394.62],
    [-137.011, 402.69],
    [-136.187, 411.28],
    [-135.396, 417.78],
    inner[6],
  ];
  stripe(rail, 0.102, yellow, 0.024);
  for (let i = 1; i < rail.length - 1; i++) {
    const a = rail[i - 1],
      c = rail[i],
      u = inner[i],
      v = inner[i + 1],
      n = [0, 2, 6, 6, 4][i];
    for (let j = 0; j < n; j++) {
      const l = interpolate(a, c, (j + 0.71) / n),
        r = interpolate(u, v, (j + 0.14) / n);
      line(
        interpolate(l, r, 0.13),
        interpolate(l, r, 0.93),
        0.091,
        yellow,
        0.026,
      );
    }
  }
  // The short square-edged ramp at the field entrance follows the diagonal
  // crossing. Keep the lawn outside the dropped portion of the kerb.
  slab(
    [
      [-131.993, 394.331],
      [-132.666, 392.94],
      [-122.462, 392.566],
      [-122.462, 389],
      [-115, 389],
      [-115, 393.12],
      [-122.21, 393.974],
    ],
    t.court,
    0.031,
  );
  return outer;
}

function lots({ slab, curb }: ReturnType<typeof ringPaving>, o: number[][]) {
  // Southern arm and the smaller lane share one triangular grass island.
  // Each bellmouth uses the same road edge as the corresponding journey.
  const left = [
    o[21],
    [-73.406, 540.48],
    [-72.344, 543.188],
    [-72.23, 545.159],
    [-73.04, 549.152],
    [-74.677, 555.996],
    [-75.183, 561.839],
    [-75.277, 569.633],
    [-74.449, 576.278],
    [-72.149, 584.177],
    [-68.821, 591.225],
    [-63.991, 599.531],
    [-59.335, 604.849],
  ];
  const right = [
    o[24],
    [-59.482, 546.23],
    [-61.316, 547.05],
    [-62.443, 548.36],
    [-63.843, 551.423],
    [-65.242, 555.354],
    [-66.64, 562.302],
    [-66.818, 569.63],
    [-65.832, 575.232],
    [-63.547, 582.578],
    [-60.752, 588.418],
    [-56.263, 596.443],
    [-54.565, 603.351],
  ];
  slab([...o.slice(21, 25), ...right.slice(1), ...rev(left.slice(1))]);
  for (const i of [3, 4]) left[i][2] = 0.044;
  for (const i of [4, 5]) right[i][2] = 0.044;
  curb(left, -1);
  curb(right, 1);
  const a = [
    o[26],
    [-39.362, 549.796],
    [-37.676, 550.985],
    [-36.781, 552.961],
    [-36.285, 557.714],
    [-35.899, 565.189],
    [-34.037, 573.274],
    [-31.219, 579.119],
    [-27.818, 583.383],
    [-19.379, 591.26],
    [-14.036, 596.434],
    [-11.643, 600.934],
  ];
  const c = [
    o[28],
    [-27.912, 549.698],
    [-29.473, 551.2],
    [-30.279, 553.133],
    [-30.518, 557.584],
    [-30.02, 564.313],
    [-28.283, 571.535],
    [-25.939, 576.156],
    [-22.874, 579.665],
    [-15.225, 587.246],
    [-9.848, 593.221],
    [-7.157, 598.726],
  ];
  slab([...o.slice(26, 29), ...c.slice(1), ...rev(a.slice(1))]);
  for (const e of [a, c]) for (const i of [3, 4, 5]) e[i][2] = 0.044;
  curb(a, -1);
  curb(c, 1);
  return { left, right, a, c };
}

function loading({ slab, curb }: ReturnType<typeof ringPaving>) {
  // The service ramp narrows at the tree line. The southern end is the
  // raised concrete walk, with both edges tied to the Lot H mesh.
  const edge = [
    [-26, 446.34],
    [-20.113, 446.34],
    [-16.821, 446.446],
    [-13.027, 446.705],
    [-9.37, 447.618],
  ];
  const back = [
    [-26, 457.285],
    [-21.06, 455.403],
    [-18.788, 455.183],
    [-16.089, 455.821],
    [-13.203, 457.175],
    [-9.37, 460.336],
  ];
  slab([...edge, ...rev(back)], t.road, 0.012);
  curb(edge, -1);
  curb(back, 1);
  slab(
    [
      [-26, 467.18],
      [-17.25, 466.626],
      [-12.727, 466.026],
      [-9.37, 465.049],
      [-9.37, 467.623],
      [-14.083, 468.853],
      [-18.438, 469.12],
      [-20.62, 469.212],
      [-26, 469.44],
    ],
    t.court,
    0.033,
  );
  slab(
    [
      [-20.62, 469.212],
      [-18.438, 469.12],
      [-17.408, 474.12],
      [-19.672, 474.672],
    ],
    t.court,
    0.033,
  );
  slab(
    [
      [-19.672, 474.672],
      [-17.408, 474.12],
      [-16.169, 479.403],
      [-18.28, 479.998],
    ],
    t.stone,
    0.042,
  );
  slab(
    [
      [-18.28, 479.998],
      [-16.169, 479.403],
      [-12.272, 490.63],
      [-9.37, 495.383],
      [-9.37, 499.91],
      [-14.529, 491.979],
      [-17.531, 484.188],
      [-26, 485.031],
      [-26, 482.518],
      [-18.023, 481.879],
    ],
    t.herring,
    0.033,
  );
}
function trails(
  { slab, band }: ReturnType<typeof ringPaving>,
  o: number[][],
  {
    left,
    right,
    a,
    c,
  }: { left: number[][]; right: number[][]; a: number[][]; c: number[][] },
) {
  const paving = (points: number[][]) => slab(points, t.path, 0.034);
  // West path between Pringle Creek and the playing field.
  const spine = [
    [-151.157, 389],
    [-150.991, 400.85],
    [-150.044, 414.31],
    [-148.112, 429.32],
    [-145.442, 440.56],
    [-142.239, 450.62],
    [-137.987, 462.353],
    [-133.856, 472.365],
    [-129.666, 480.582],
    [-128.218, 483.14],
    [-123.776, 490.773],
    [-117.227, 501.191],
    [-111.217, 509.532],
    [-104.447, 517.703],
    [-93.253, 529.673],
    [-84.427, 538.661],
    [-78.68, 543.351],
  ];
  const l = offsetLine(spine, -1.42),
    r = offsetLine(spine, 1.42);
  l[0] = [-152.577, 389];
  r[0] = [-149.737, 389];
  band(l, r, t.path, 0.034);
  paving([r[8], o[13], o[14], r[9]]);
  paving([
    l[8],
    l[9],
    [-133.155, 487.03],
    [-134.367, 491.846],
    [-134.298, 500.991],
    [-136.722, 501.723],
    [-136.659, 491.43],
    [-135.451, 486.203],
  ]);
  paving([
    [-136.722, 501.723],
    [-134.298, 500.991],
    [-133.662, 513.38],
    [-128.085, 536.585],
    [-126.93, 548.993],
    [-127.05, 555.671],
    [-129.445, 555.489],
    [-129.494, 549.021],
    [-130.539, 536.823],
    [-136.112, 513.691],
  ]);
  paving([
    [-136.722, 501.723],
    interpolate([-136.722, 501.723], [-136.112, 513.691], 0.318),
    [-138.008, 507.889],
    [-145.512, 518.847],
    [-147.528, 517.433],
    [-140.091, 506.538],
  ]);
  // Connect each branch just once at the triangle below the field.
  const q0 = interpolate(left[3], left[4], 0.09),
    q1 = interpolate(left[3], left[4], 0.89);
  paving([l.at(-1)!, r.at(-1)!, q0, q1, [-78.894, 546.223]]);
  paving([
    [-126.93, 548.993],
    [-118.968, 546.138],
    [-113.621, 544.825],
    [-100.52, 543.262],
    l.at(-1)!,
    [-78.894, 546.223],
    [-100.52, 545.731],
    [-113.111, 547.189],
    [-118.27, 548.652],
    interpolate([-126.93, 548.993], [-127.05, 555.671], 0.42),
  ]);
  const j = interpolate(right[4], right[5], 0.486),
    k = interpolate(right[5], right[6], 0.087);
  const a0 = interpolate(a[3], a[4], 0.906),
    a1 = interpolate(a[4], a[5], 0.288);
  paving([
    j,
    [-57.633, 554.504],
    [-45.204, 556.597],
    a0,
    a1,
    [-45.358, 559.117],
    [-57.933, 557.292],
    [-61.87, 556.597],
    k,
    right[5],
  ]);
  paving([
    [-61.87, 556.597],
    [-57.933, 557.292],
    [-35.839, 583.784],
    [-37.701, 585.416],
  ]);
  paving([
    interpolate(c[3], c[4], 0.867),
    [-23.871, 555.388],
    [-17.955, 553.106],
    [-9.37, 550.438],
    [-9.37, 553.647],
    [-17.441, 556.253],
    [-23.761, 558.502],
    interpolate(c[4], c[5], 0.366),
    c[4],
  ]);
}

export function bendRoad(b: Build) {
  const p = ringPaving(b, (x, z) => southGrade(x, z) ?? pasGrade(x, z));
  const o = spine(b, p);
  const j = lots(p, o);
  trails(p, o, j);
  loading(p);
  for (const [x, z, a] of [
    [-147.214, 392.252, 0.016],
    [-145.991, 413.622, 0.102],
    [-142.158, 433.016, 0.262],
    [-136.801, 452.455, 0.367],
    [-121.539, 489.61, 0.552],
    [-105.594, 511.804, 0.738],
    [-85.756, 531.148, 0.793],
    [-51.68, 550.411, 1.326],
    [-23.993, 550.157, 1.879],
  ])
    ringLamp(b, x, z, a, southGrade(x, z));
}
