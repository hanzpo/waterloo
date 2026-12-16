import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t, canvas } from "./build.ts";
import { atB, ground } from "./pas-plan.ts";
import {
  pairB,
  bLow,
  bHigh,
  bTop,
  groundPas,
  pasGrade,
  terraceB,
} from "./pas-grade.ts";
import { MeshBasicMaterial, DoubleSide, RepeatWrapping } from "three";
import { southGrade } from "./south-grade.ts";
import { ringPaving, interpolate } from "./ring-paving.ts";
import { bendStations } from "./south-bend-stations.ts";

const grade = (x: number, z: number) => southGrade(x, z) ?? pasGrade(x, z) ?? 0;
const steel = 0x475052;
const point = (u: number, v: number, y: number): [number, number, number] => {
  const [x, z] = atB(u, v);
  return [x, y, z];
};
function court(b: Build) {
  const face = (
    a: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    e: [number, number, number],
    m = t.stone,
  ) => {
    const w = Math.hypot(...c.map((x, i) => x - a[i])),
      h = Math.hypot(...e.map((x, i) => x - a[i]));
    b.face([a, c, d, e], m, [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ]);
  };
  const slab = (l: number, r: number, n: number, s: number, y: number) =>
    face(
      point(l, n, y),
      point(l, s, y),
      point(r, s, y),
      point(r, n, y),
      t.path,
    );
  const edge = (u: number, v: number, w: number, h: number, k: number) =>
    b.walls
      .between(Math.min(h, k) - 0.26, Math.max(h, k) + 1.06)
      .add(atB(u, v), atB(u, w), 0.063, false);
  // The landing at the bottom abuts two inset, closed service leaves.
  for (const [l, r] of pairB) {
    slab(l, r, 1.134, bLow, ground + 0.004);
    const run = (bHigh - bLow) / 10,
      rise = (bTop - ground) / 10;
    for (let i = 0; i < 10; i++) {
      const v = bLow + i * run,
        y = ground + (i + 1) * rise;
      const grip = 0.038;
      face(
        point(l, v, y),
        point(l, v + grip, y),
        point(r, v + grip, y),
        point(r, v, y),
        t.road,
      );
      slab(l, r, v + grip, v + run, y);
      face(
        point(l, v, y - rise),
        point(l, v, y),
        point(r, v, y),
        point(r, v, y - rise),
      );
    }
    for (const u of [l + 0.067, r - 0.067]) {
      const a = point(u, bLow, 0.963 + ground),
        c = point(u, bHigh, 0.963 + bTop);
      b.tube(a, c, 0.044, steel);
      b.tube(point(u, bLow - 0.321, ground + 0.963), a, 0.044, steel);
      b.tube(c, point(u, bHigh + 0.331, bTop + 0.963), 0.044, steel);
      for (const [v, y] of [
        [bLow - 0.298, ground],
        [bHigh + 0.292, bTop],
      ]) {
        const [x, z] = atB(u, v);
        b.box(x, y + 0.467, z, 0.042, 0.953, 0.045, steel, -Math.PI / 4);
      }
      edge(u, 1.134, 5.387, ground, bTop);
    }
  }
  // Return walls continue beyond the top riser. Faces below lawn level
  // hold the bank back along the full flight on each side.
  const wall = (
    l: number,
    r: number,
    n: number,
    s: number,
    h: number,
    k: number,
  ) => {
    const toe = ground - 0.15;
    face(point(l, n, toe), point(l, s, toe), point(l, s, k), point(l, n, h));
    face(point(r, n, h), point(r, s, k), point(r, s, toe), point(r, n, toe));
    face(point(l, n, h), point(l, s, k), point(r, s, k), point(r, n, h));
  };
  for (const [l, r] of [
    [-1.608, -1.35],
    [4.491, 4.739],
  ]) {
    wall(l, r, 1.134, 4.97, 1.076, 1.076);
    wall(l, r, 4.97, 7.46, 1.076, 0.594);
    face(
      point(l, 7.46, 0.594),
      point(l, 7.46, ground - 0.15),
      point(r, 7.46, ground - 0.15),
      point(r, 7.46, 0.594),
    );
    edge((l + r) * 0.5, 1.134, 7.46, ground, bTop);
  }
  // Two chamfers and the face of the central stair core.
  const center = [
    [0.213, 3.807],
    [0.827, 4.41],
    [2.303, 4.41],
    [2.918, 3.807],
    [2.918, bHigh],
    [0.213, bHigh],
  ];
  b.floor(
    center.map(([u, v]) => atB(u, v)),
    bTop,
    t.path,
  );
  for (const u of [0.213, 2.918]) {
    const low = ground + ((bTop - ground) * (3.807 - bLow)) / (bHigh - bLow);
    const a = point(u, 3.807, bTop),
      c = point(u, bHigh, bTop),
      q = point(u, bHigh, low),
      r = point(u, 3.807, low);
    if (u < 1) face(a, c, q, r);
    else face(r, q, c, a);
  }
  const cols = [-1.35, 0.213, 0.827, 1.565, 2.303, 2.918, 4.491];
  for (let i = 1; i < cols.length; i++) {
    const l = cols[i - 1],
      r = cols[i];
    face(
      point(l, bHigh, bTop),
      point(l, 7.46, terraceB(l, 7.46)),
      point(r, 7.46, terraceB(r, 7.46)),
      point(r, bHigh, bTop),
      t.path,
    );
  }
}
function westWalks(b: Build) {
  const { slab } = ringPaving(b, grade);
  const back = (i: number) => bendStations[i].slice(6);
  const pave = (q: number[][], m = t.path) => {
    if (q.some(([x]) => x < -115)) slab(q, m, 0.022);
    if (q.some(([x]) => x > -115)) groundPas(b, q, m, [], 0.022);
  };
  // Diagonal approach to Stair B and the northern service alley.
  pave([
    back(13),
    [-110.22, 472.845],
    [-104.414, 472.639],
    [-100.017, 473.981],
    atB(-1.35, 7.46),
    atB(1.565, 7.46),
    [-100.228, 476.464],
    [-104.742, 475.104],
    [-110.196, 475.399],
    back(14),
  ]);
  pave(
    [
      interpolate(back(10), back(11), 0.74),
      [-116.181, 461.274],
      [-115.093, 452.448],
      [-114.264, 446.124],
      [-112.437, 443.044],
      [-106.241, 442.512],
      [-106.241, 445.721],
      [-110.994, 445.89],
      [-111.759, 447.57],
      [-112.448, 453.298],
      [-113.318, 462.308],
      interpolate(back(11), back(12), 0.47),
      back(11),
    ],
    t.court,
  );
}

export function pasWest(b: Build) {
  court(b);
  westWalks(b);
  playGarden(b);
}

// The chain-link follows the inside of the embankment, with a short
// dog-leg around the gable shed visible northbound from Ring Road.
function playGarden(b: Build) {
  const wire = canvas(64, 64, (g) => {
    g.strokeStyle = "#252a25";
    g.lineWidth = 2.3;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(64, 64);
    g.moveTo(64, 0);
    g.lineTo(0, 64);
    g.stroke();
  });
  wire.wrapS = wire.wrapT = RepeatWrapping;
  const mesh = new MeshBasicMaterial({
    name: "PAS garden wire",
    map: wire,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  });
  const corner = [
    [-108.005, 399.111],
    [-115.059, 395.341],
    [-123.978, 395.123],
    [-127.421, 395.782],
    [-128.914, 399.861],
    [-128.171, 412.991],
    [-128.536, 419.731],
    [-127.64, 426.711],
    [-125.145, 436.847],
    [-115.305, 436.107],
    [-107.806, 434.591],
  ];
  const dark = 0x262b27;
  for (let i = 1; i < corner.length; i++) {
    const a = corner[i - 1],
      c = corner[i],
      l = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const n = Math.ceil(l / 2.82);
    for (let j = 0; j < n; j++) {
      const p = interpolate(a, c, j / n),
        q = interpolate(a, c, (j + 1) / n);
      const y = grade(...p),
        h = grade(...q);
      const at = (
        [x, z]: [number, number],
        h: number,
      ): [number, number, number] => [x, h, z];
      b.box(p[0], y + 0.87, p[1], 0.054, 1.967, 0.055, dark);
      b.tube(at(p, y + 1.782), at(q, h + 1.782), 0.041, dark);
      b.face(
        [at(p, y + 0.015), at(q, h + 0.015), at(q, h + 1.77), at(p, y + 1.77)],
        mesh,
        [
          [0, 0],
          [(l / n) * 8, 0],
          [(l / n) * 8, 14],
          [0, 14],
        ],
      );
      b.walls
        .between(Math.min(y, h) - 0.24, Math.max(y, h) + 1.79)
        .add(p, q, 0.059, false);
    }
  }
  const a = 0.475,
    x = -122.778,
    z = 409.322,
    y = grade(x, z);
  const at = (u: number, v: number): [number, number] => [
    x + Math.cos(a) * u + Math.sin(a) * v,
    z - Math.sin(a) * u + Math.cos(a) * v,
  ];
  const box = (
    u: number,
    h: number,
    v: number,
    w: number,
    H: number,
    d: number,
    c: number,
    roll = 0,
    m?: MeshStandardMaterial,
  ) => {
    const [X, Z] = at(u, v);
    b.box(X, y + h, Z, w, H, d, c, a, 0, roll, m);
  };
  box(0, 0.782, 0, 3.666, 2.215, 4.198, 0x847d6d, 0, t.wood);
  box(0, 0.017, 0, 3.787, 0.347, 4.297, 0x807971, 0, t.stone);
  // Ribbed cedar end walls sit under a thin, separately capped ridge.
  for (const s of [-1, 1]) {
    box(s * 0.994, 2.271, 0, 2.101, 0.107, 4.654, 0x4a4941, -s * 0.326);
    box(s * 1.977, 1.887, 0, 0.092, 0.181, 4.683, 0xb0ab98);
    for (let i = 0; i < 12; i++)
      box(s * 1.846, 1.011, -1.982 + i * 0.355, 0.03, 1.796, 0.029, 0x605d50);
    const p = at(-1.834, 2.099 * s),
      q = at(1.834, 2.099 * s),
      r = at(0, 2.099 * s);
    b.face(
      [
        [p[0], y + 1.889, p[1]],
        [q[0], y + 1.889, q[1]],
        [r[0], y + 2.602, r[1]],
      ],
      t.wood,
      [
        [0, 0],
        [3.668, 0],
        [1.834, 0.714],
      ],
      s > 0 ? [0, 1, 2] : [0, 2, 1],
    );
    for (let k = 0; k < 2; k++) {
      const t0 = k === 0 ? -1 : 1;
      box(
        0.994 * t0,
        2.234,
        s * 2.321,
        2.093,
        0.143,
        0.058,
        0xb6ae9c,
        -t0 * 0.326,
      );
      box(1.786 * t0, 1.039, s * 2.119, 0.092, 1.824, 0.047, 0xaaa48e);
    }
  }
  box(0, 2.614, 0, 0.118, 0.077, 4.68, 0x44443d);
  const edge = b.walls.between(y - 0.633, y + 2.69);
  for (const s of [-1, 1]) {
    edge.add(at(1.834 * s, -2.097), at(1.834 * s, 2.097), 0.061, false);
    edge.add(at(-1.834, 2.097 * s), at(1.834, 2.097 * s), 0.061, false);
  }
}
