import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { asphalt, apron, stalls } from "./king-weber-lots.ts";

const orange = 0xff691b;
const graphite = 0x343b40;
const steel = 0xadb5b9;

function post(
  mesh: FrontageMesh,
  x: number,
  z: number,
  radius: number,
  top: number,
  colour: number,
) {
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * i) / 4;
    return [x + radius * Math.cos(a), z - radius * Math.sin(a)];
  });
  for (let i = 0; i < ring.length; i++)
    mesh.wall(ring[i], ring[(i + 1) % 8], 0, top, colour);
  mesh.cap(ring, top, colour);
  mesh.collision([x, z], [x, z], radius, -0.1, top);
}

function kalTire(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
) {
  road.polygon(
    [
      [1988.2, -431.1],
      [2026.8, -434.3],
      [2031, -431.8],
      [2033.6, -430.4],
      [2035.5, -393.2],
      [1995.6, -390],
      [1992.7, -408.7],
      [1989.1, -410.7],
    ],
    asphalt,
  );
  const roof = 5.86;
  ring.forEach((a, i) => {
    const f = main.face(ring[(i + 1) % ring.length], a);
    const w = f.length;
    f.bays(0, w, -0.04, 1.46, Math.ceil(w / 3.7), 1, "flutes", 0, 0x8b9097);
    f.bays(0, w, 1.46, roof, Math.ceil(w / 3.3), 1, "core");
    f.panel(0, w, 1.45, 1.52, 0x50575c, 0.014);
    f.panel(0, w, roof - 0.15, roof + 0.06, "metal", 0.016);
    if (i === 0 || i === 1 || i === 5) f.panel(0, w, 4.08, 4.88, orange, 0.033);
  });
  main.cap(ring, roof + 0.06, "roof", 0xbab7b5);
  const front = main.face(ring[1], ring[0]);
  const trim = detail.face(ring[1], ring[0]);
  const logo = signs.face(ring[1], ring[0]);
  const c = front.length / 2;
  front.box(c - 4.17, c + 4.17, 3.42, 5.54, 0.039, 0.26, graphite);
  logo.panel(c - 4.12, c + 4.12, 3.45, 5.51, "kal", 0.27);
  front.deck(0, front.length, 0, 1.71, apron, "paving");
  front.box(c - 8.9, c + 8.9, 3.03, 3.22, 0.008, 0.56, graphite);
  for (let i = -5; i <= 5; i++) {
    const u = c + 1.56 * i;
    front.panel(u - 0.78, u + 0.78, i ? 0.58 : 0.05, 3.02, graphite, 0.053);
    front.panel(
      u - 0.73,
      u + 0.73,
      i ? 0.66 : 0.069,
      2.94,
      i ? "glass" : "entry",
      0.064,
      0xb6c3cd,
    );
    if (!i) logo.panel(c - 0.48, c + 0.48, 2.43, 2.91, "n355", 0.077);
  }
  for (const u of [-8.6, -4.4, -1.16, 1.16, 4.4, 8.6]) {
    const [x, z] = front.point(c + u, 1.36);
    post(main, x, z, 0.087, 1.04, orange);
  }
  for (const l of [0.6, front.length - 11.8]) {
    stalls(detail, front.point(l, 1.88), front.point(l + 11.2, 1.88), 4);
    for (let i = 0; i < 4; i++) {
      const u = l + 1.4 + i * 2.8;
      trim.stop(u - 0.75, u + 0.75, 2.65, 0.1, -0.1, 0.19);
      trim.box(
        u - 0.83,
        u + 0.83,
        0.03,
        0.19,
        2.55,
        2.75,
        "concrete",
        undefined,
        true,
      );
    }
  }
  const shop = main.face(ring[2], ring[1]);
  const bays = signs.face(ring[2], ring[1]);
  for (let i = 0; i < 5; i++) {
    const u = 2.72 + i * 4.61;
    shop.box(u - 1.98, u + 1.98, 0.031, 3.97, 0.01, 0.135, graphite);
    bays.panel(u - 1.87, u + 1.87, 0.041, 3.82, "garage", 0.147);
  }
  const side = main.face(ring[0], ring[5]);
  side.panel(2.6, 3.85, 0.04, 2.33, "poolDoor", 0.042);
  side.bays(5, 15, 2.2, 3.54, 4, 1, "glass", 0.05);
  for (const u of [5.1, 11.2, 22.7])
    trim.box(u, u + 1.65, 5.91, 6.68, -10.7, -9.34, "louver", "metal", true);

  const mast = main.face([2031.66, -425.9], [2028.82, -425.64]);
  const board = signs.face(mast.point(0), mast.point(mast.length));
  const m = mast.length / 2;
  mast.box(
    m - 0.19,
    m + 0.19,
    0.026,
    3.6,
    -0.16,
    0.16,
    graphite,
    undefined,
    true,
  );
  mast.stop(m, m, 0, 0.23, -0.1, 3.6);
  mast.box(0, mast.length, 3.58, 7.89, -0.21, 0.21, graphite, undefined, true);
  board.panel(0.05, mast.length - 0.05, 3.66, 7.81, "kalPost", 0.224);
  board.panel(mast.length - 0.05, 0.05, 3.66, 7.81, "kalPost", -0.224);
}

function ribbon(f: Frontage, l: number, r: number, y: number) {
  f.panel(l, r, y, y + 1.83, 0x1e2931, 0.036);
  f.bays(
    l + 0.08,
    r - 0.08,
    y + 0.09,
    y + 1.74,
    Math.ceil((r - l) / 3.7),
    1,
    "goodGlass",
    0.054,
    [0x809ab4, 0x6987a2, 0x879db0],
  );
  f.box(l, r, y - 0.079, y + 0.028, 0.012, 0.17, steel);
}

function forecourt(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
) {
  road.polygon(
    [
      [2077.38, -434.78],
      [2125.6, -435.14],
      [2127.73, -323.6],
      [2067.93, -322.21],
      [2067.38, -336.19],
      [2078, -350],
      [2076.9, -415.11],
    ],
    asphalt,
  );
  stalls(detail, [2081.66, -432.72], [2108.66, -433.14], 10, 5.3);
  stalls(detail, [2116.89, -432.97], [2124.99, -433.13], 3);
  stalls(detail, [2116.6, -414.1], [2095, -413.57], 8, 5.28);
  stalls(detail, [2097, -384.7], [2116, -385.3], 7, 5.2);
  stalls(detail, [2115.62, -372.55], [2114.87, -332.05], 15, 5.4);
  stalls(detail, [2104, -332.09], [2104.3, -372.59], 15, 5.4);
  main.cap(
    [
      [2062.27, -412.78],
      [2081.8, -413.43],
      [2081.63, -419.1],
      [2095.7, -419.62],
      [2095.95, -411.4],
      [2101.4, -411.6],
      [2101.5, -403.17],
      [2062.58, -401.98],
    ],
    apron,
    "paving",
  );
  const flagLine = main.face([2091.64, -419.04], [2086.84, -418.89]);
  for (const u of [0, 2.4, 4.8]) {
    const [x, z] = flagLine.point(u);
    post(main, x, z, 0.065, u === 2.4 ? 9.6 : 8.8, steel);
  }
  const flag = signs.face(flagLine.point(2.34), flagLine.point(0.14, 0.54));
  flag.panel(0, flag.length, [8.2, 7.96], [9.33, 9.09], "flag");
  flag.panel(flag.length, 0, [7.96, 8.2], [9.09, 9.33], "flag", -0.013);
  const plaque = main.face([2072.36, -429.58], [2070.06, -427.38]);
  plaque.box(-0.19, 3.35, -0.03, 0.41, -0.45, 0.45, "coursed", undefined, true);
  plaque.box(0.32, 2.85, 0.39, 3.78, -0.28, 0.28, 0x1f3852, undefined, true);
  plaque.stop(0, 3.18, 0, 0.4, -0.1, 3.78);
  signs
    .face(plaque.point(0), plaque.point(3.18))
    .panel(0.37, 2.8, 0.45, 3.7, "northDivision", 0.294);
  const blue = main.face([2067.27, -346.87], [2070.55, -347.04]);
  blue.box(1.44, 1.82, 0, 3.3, -0.19, 0.19, steel, undefined, true);
  blue.stop(1.63, 1.63, 0, 0.23, -0.1, 3.3);
  blue.box(0, 3.28, 3.28, 4.45, -0.17, 0.17, 0x183d78, undefined, true);
  const tag = signs.face(blue.point(0), blue.point(3.28));
  tag.panel(0.03, 3.25, 3.33, 4.4, "policePost", 0.18);
  tag.panel(3.25, 0.03, 3.33, 4.4, "policePost", -0.18);
}

function northDivision(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
) {
  forecourt(main, detail, signs, road);
  const top = 9.32;
  ring.forEach((a, i) => {
    const f = main.face(ring[(i + 1) % ring.length], a);
    const w = f.length;
    f.bays(
      0,
      w,
      0,
      top,
      Math.ceil(w / 3.1),
      4,
      "core",
      0,
      i === 4 || i === 5 ? 0x464f59 : 0xf0f3f5,
    );
    f.panel(0, w, 0, 0.39, graphite, 0.016);
    f.panel(0, w, top - 0.34, top + 0.14, 0x586673, 0.023);
    if (i < 6) for (const y of [1.23, 5.77]) ribbon(f, 0.88, w - 0.88, y);
  });
  main.cap(ring, top + 0.14, "roof");
  const west = main.face(ring[7], ring[6]);
  const north = main.face(ring[0], ring[7]);
  west.bays(22.8, west.length, 0.39, 8.97, 19, 4, "panels", 0.023, 0x4c5661);
  for (const y of [1.22, 5.71]) {
    ribbon(west, 23.68, 38.98, y);
    ribbon(west, 40.66, 60.1, y);
    ribbon(west, 61.78, 77.94, y);
  }
  for (const [f, w] of [
    [west, 16.62],
    [north, north.length - 0.69],
  ] as const) {
    f.bays(
      0,
      w,
      0.21,
      8.98,
      Math.round(w / 3.3),
      3,
      "goodGlass",
      0.061,
      0x55799c,
    );
    for (const y of [3.04, 5.99]) f.panel(0, w, y, y + 0.23, 0x244259, 0.081);
    f.box(w, w + 0.69, 0.05, 9.52, 0.01, 0.37, 0xe3e7eb);
    f.stop(w, w + 0.69, 0.2, 0.18, -0.1, 9.52);
  }
  north.box(4.54, 9.46, 0.04, 3.13, 0.088, 0.53, graphite);
  north.stop(4.54, 9.46, 0.5, 0.06, -0.1, 3.13);
  north.bays(4.69, 9.31, 0.06, 2.93, 2, 1, "entry", 0.549);
  north.box(3.84, 10.31, 3.15, 3.48, 0.03, 2.7, 0xe3e7e9);
  const sign = signs.face(ring[0], ring[7]);
  sign.panel(1.63, 12.21, 6.57, 8.69, "police", 0.101);
  const roof = [
    west.point(19.7, 1.62),
    west.point(-2.1, 2.44),
    north.point(9.3, 3.23),
    north.point(-0.62, 1.54),
    north.point(-0.62, -19.7),
    north.point(9.3, -19.7),
  ];
  main.cap(roof, 9.99, "metal");
  for (let i = 0; i < roof.length; i++) {
    const a = roof[i],
      b = roof[(i + 1) % roof.length];
    main.wall(b, a, 9.03, 9.99, 0xe6e9e9);
    detail.wall(b, a, 8.92, 9.03, graphite);
  }
  main.quad(roof[0], roof[1], roof[2], roof[5], 8.92, 8.92, "metal");
  main.quad(roof[5], roof[2], roof[3], roof[4], 8.92, 8.92, "metal");
  const plant = detail.face(ring[7], ring[6]);
  const wing = detail.face(ring[4], ring[3]);
  for (let i = 0; i < 3; i++) {
    const u = 1.43 + i * 7.48;
    wing.box(u, u + 7.16, 9.43, 9.81, -7.75, -2.61, steel, 0x737e86, true);
    wing.deck(u + 0.11, u + 7.05, -7.62, -2.74, 9.83, "office", 0xb0c3d3);
  }
  for (let i = 0; i < 11; i++) {
    const u = 33.5 + i * 3.85;
    plant.box(u, u + 3.53, 9.45, 9.87, -18.3, -3.1, "metal", 0x737e86, true);
    plant.deck(u + 0.13, u + 3.4, -18.17, -3.23, 9.89, "office", 0xb0c3d3);
  }
}

export function weberColumbia(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  if (x === 2020.3) kalTire(main, detail, signs, road, ring);
  else if (x === 2091.3) northDivision(main, detail, signs, road, ring);
}
