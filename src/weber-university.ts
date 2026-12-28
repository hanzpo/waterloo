import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const red = 0xca2532,
  white = 0xf0ede4,
  steel = 0x92979b,
  graphite = 0x34363b,
  blue = 0x15588c;

function pylon(
  main: FrontageMesh,
  signs: FrontageMesh,
  x: number,
  z: number,
  key: string,
  width: number,
  bottom: number,
  height: number,
  frame: number,
) {
  const a = [x, z],
    b = [x + 1, z - 0.074];
  const f = main.face(a, b),
    s = signs.face(a, b);
  const half = width / 2,
    top = bottom + height;
  const petro = key === "petro";
  const base = petro ? bottom - 1.33 : bottom;
  for (const u of [-1, 1]) {
    const center = u * (half - (petro ? 0.08 : 0.41));
    f.box(
      center - 0.103,
      center + 0.103,
      -0.07,
      base,
      -0.135,
      0.135,
      frame,
      undefined,
      true,
    );
    f.stop(center, center, 0, 0.15, -0.15, base);
  }
  f.box(
    -half - 0.08,
    half + 0.08,
    base - 0.06,
    top + 0.06,
    -0.21,
    0.21,
    frame,
    undefined,
    true,
  );
  f.stop(-half, half, 0, 0.22, base - 0.06, top + 0.06);
  for (const d of [-1, 1]) {
    s.panel(-d * half, d * half, bottom, top, key, d * 0.229);
    if (petro) {
      f.panel(
        -d * (half - 0.08),
        d * (half - 0.08),
        base + 0.06,
        bottom - 0.04,
        0x171a1c,
        d * 0.225,
      );
      s.panel(
        -d * (half - 0.17),
        d * (half - 0.17),
        base + 0.16,
        bottom - 0.14,
        "149.9",
        d * 0.243,
      );
    }
  }
}

function pumps(main: FrontageMesh, detail: FrontageMesh, signs: FrontageMesh) {
  const a = [2050, 193.8],
    b = [2062.4, 194];
  const f = main.face(a, b),
    g = detail.face(a, b),
    s = signs.face(a, b);
  f.box(0, 12.4, 4.64, 5.52, 0, 25.05, red, red, true);
  f.deck(0.025, 12.375, 25.03, 0.02, 4.627, white);
  f.deck(0.39, 12.01, 0.38, 24.67, 5.535, "roof", 0xe2ded6);
  for (const end of [0, 12.4]) {
    const edge = signs.face(f.point(end, 0), f.point(end, 25.05));
    const d = end ? -1 : 1;
    edge.panel(
      3.78 - d * 0.64,
      3.78 + d * 0.64,
      4.67,
      5.49,
      "petro",
      d * 0.018,
    );
  }
  for (const depth of [3.78, 12.39, 20.99]) {
    f.deck(-0.5, 12.9, depth - 3.94, depth + 3.94, 0.049, "concrete", 0xd6d4ca);
    f.box(
      3.28,
      9.12,
      0.04,
      0.187,
      depth - 0.65,
      depth + 0.65,
      "concrete",
      "paving",
      true,
    );
    f.box(
      5.91,
      6.49,
      0.18,
      4.65,
      depth - 0.295,
      depth + 0.295,
      "cladding",
      white,
      true,
    );
    f.stop(3.82, 8.58, depth, 0.57, -0.1, 2.19);
    f.stop(6.2, 6.2, depth, 0.31, 2.19, 4.65);
    for (const u of [4.66, 7.74]) {
      f.box(
        u - 0.54,
        u + 0.54,
        0.18,
        2.15,
        depth - 0.32,
        depth + 0.32,
        red,
        red,
        true,
      );
      for (const d of [-1, 1]) {
        const l = u - d * 0.49,
          r = u + d * 0.49;
        g.panel(l, r, 0.91, 1.87, "fuel", depth + d * 0.34);
        g.panel(l, r, 1.87, 2.11, white, depth + d * 0.34);
        s.panel(
          u - d * 0.26,
          u + d * 0.26,
          0.365,
          0.76,
          "petro",
          depth + d * 0.345,
        );
        const hose = u + d * 0.56;
        g.box(
          hose - 0.034,
          hose + 0.034,
          0.46,
          1.74,
          depth - 0.18,
          depth + 0.18,
          0x27272b,
          undefined,
          true,
        );
      }
    }
    for (const u of [3.61, 8.79]) {
      g.box(
        u - 0.07,
        u + 0.07,
        0.178,
        1.02,
        depth - 0.08,
        depth + 0.08,
        0xd5aa39,
        undefined,
        true,
      );
      for (const d of [-2.12, 2.12])
        g.deck(
          u - 0.57,
          u + 0.57,
          depth + d + 0.2,
          depth + d - 0.2,
          4.607,
          0xfffce9,
        );
    }
  }
}

export function weberUniversity(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  function side(i: number, mesh = main) {
    return mesh.face(ring[(i + 1) % ring.length], ring[i]);
  }
  const petro = x === 2075.6,
    strip = x === 2073.8;
  const height = petro ? 4.18 : strip ? 5.04 : 5.73;
  const skin = petro || strip ? "pale" : "siding";
  const tint = petro || strip ? 0xfffdfa : 0xbe886b;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.065,
      height,
      Math.ceil(f.length / 4),
      1,
      skin,
      0,
      tint,
    );
    f.panel(0, f.length, 0.037, 0.26, "concrete", 0.012, 0xb3afa6);
    f.panel(0, f.length, height - 0.17, height, petro ? red : steel, 0.021);
    if (petro) f.panel(0, f.length, 0.25, 1.12, "brickShop", 0.017);
  }
  main.cap(ring, height, "roof", strip ? 0xb4b1ad : 0xf3f0e9);
  const roof = side(ring.length - 1, detail);
  for (const u of petro ? [7.9] : strip ? [4.3, 12.8] : [7.8, 12.9, 21.1]) {
    roof.box(
      u - 1.05,
      u + 1.05,
      height - 0.01,
      height + 0.89,
      -6.91,
      -5.36,
      "louver",
      "metal",
      true,
    );
    roof.deck(u - 0.78, u + 0.78, -6.71, -5.56, height + 0.902, "louver");
  }
  const front = side(0);
  if (petro) {
    road.polygon(
      [
        [2039.9, 189.55],
        [2071.2, 190.16],
        [2076, 198.42],
        [2088.2, 217.93],
        [2094.48, 217.6],
        [2095.63, 232.61],
        [2084.2, 234.1],
        [2046.7, 230.72],
        [2041.9, 221.8],
      ],
      asphalt,
    );
    const north = side(3);
    north.deck(-0.07, north.length + 0.05, 0, 1.72, apron, "paving");
    storefront(north, 0.45, 9.95, 2.94, 5, 2, 0.039);
    north.box(-0.1, north.length + 0.11, 3.07, 3.29, 0, 1.47, red, white);
    front.bays(1.28, 10.96, 0.92, 2.97, 3, 1, "forecourt", 0.041);
    side(0, signs).panel(5.09, 6.59, 2.98, 4.06, "petro", 0.051);
    side(2).panel(3.17, 4.56, 0.043, 2.43, "poolDoor", 0.038);
    pumps(main, detail, signs);
    pylon(main, signs, 2092, 229.2, "petro", 3.05, 4.28, 2.33, white);
    stalls(detail, [2063.7, 220.85], [2063.7, 229.25], 3);
    return;
  }
  if (strip) {
    road.polygon(
      [
        [2038.82, 238.12],
        [2096.7, 238.02],
        [2100.32, 282.18],
        [2039.03, 286.51],
      ],
      asphalt,
    );
    const mainShop = side(2);
    mainShop.deck(0, mainShop.length, 0, 1.15, apron, "paving");
    mainShop.box(
      0.02,
      mainShop.length - 0.02,
      3.21,
      4.94,
      0,
      0.46,
      graphite,
      "metal",
    );
    mainShop.bays(
      0.06,
      mainShop.length - 0.06,
      3.23,
      4.91,
      7,
      1,
      "metal",
      0.476,
      0x98979a,
    );
    for (const [l, r, key] of [
      [0.28, 5.61, "money"],
      [5.71, 10.78, "xpress"],
      [10.88, 16.41, null],
      [16.51, 26.98, "sherwinText"],
    ] as const) {
      const paint = l > 16;
      storefront(
        mainShop,
        l + 0.27,
        r - 0.26,
        3.09,
        paint ? 6 : 4,
        paint ? 4 : 1,
      );
      mainShop.box(
        l + 0.035,
        r - 0.035,
        3.38,
        4.78,
        0.45,
        0.57,
        paint ? blue : graphite,
      );
      if (paint)
        side(2, signs).panel(l + 0.15, l + 1, 3.5, 4.68, "sherwin", 0.591);
      if (key)
        side(2, signs).panel(
          l + (paint ? 1.18 : 0.25),
          r - 0.24,
          3.58,
          4.58,
          key,
          0.593,
        );
    }
    front.bays(0.51, 7.97, 0.62, 3.06, 4, 1, "glass", 0.026);
    front.box(0, front.length, 3.21, 4.94, 0, 0.28, blue);
    side(0, signs).panel(1.51, 7.05, 3.28, 4.87, "sherwin-wide", 0.302);
    const north = side(7);
    storefront(north, 4.17, 12.14, 2.79, 5, 2);
    north.box(0.12, north.length - 0.13, 3.21, 4.94, 0, 0.32, blue);
    side(7, signs).panel(2.89, 13.43, 3.49, 4.66, "sherwinText", 0.34);
    side(4).panel(5.09, 6.53, 0.04, 2.43, "poolDoor", 0.036);
    side(6).panel(3.84, 5.36, 0.04, 2.52, "poolDoor", 0.037);
    stalls(detail, [2080.78, 278.19], [2078.96, 253.35], 9);
    stalls(detail, [2096.5, 254.16], [2098.28, 282.26], 10);
    stalls(detail, [2053.45, 259.17], [2054.7, 276.45], 6);
    pylon(main, signs, 2093, 249, "sherwin-wide", 4.21, 3.15, 1.3, blue);
    return;
  }
  road.polygon(
    [
      [2039.03, 286.51],
      [2100.32, 282.18],
      [2103.08, 317.17],
      [2038.92, 316.79],
    ],
    asphalt,
  );
  front.deck(-0.3, front.length + 0.21, 0, 4.92, apron, "paving");
  front.box(0.13, 7.91, 0.034, 3.1, 0, 0.075, 0x9b2f31);
  front.panel(0.4, 4.58, 0.19, 2.87, "harveyWindow", 0.101);
  front.panel(4.64, 6.27, 0.056, 2.81, "entry", 0.12);
  storefront(front, 8.41, 14.02, 2.89, 4, 0);
  for (const u of [0.22, 4.57, 8.03, 14.22]) {
    front.box(
      u - 0.19,
      u + 0.19,
      0.041,
      3.264,
      1.09,
      1.51,
      u > 10 ? 0x636369 : 0x834938,
      undefined,
      true,
    );
    front.stop(u, u, 1.3, 0.225, -0.05, 3.264);
  }
  front.box(0.015, 14.45, 3.21, 5.69, -0.05, 1.56, 0x606166, 0x606166, true);
  front.bays(0.035, 7.92, 3.23, 5.55, 2, 1, "siding", 1.586, 0xbe886b);
  front.box(0, 7.95, 3.09, 3.31, 0.02, 1.67, steel);
  front.panel(0, 14.44, 5.57, 5.73, steel, 1.589);
  side(0, signs).panel(1.71, 6.25, 3.61, 5.13, "wendys-wide", 1.615);
  front.box(8.97, 13.75, 3.63, 5.12, 1.55, 1.65, graphite);
  side(0, signs).panel(9.07, 13.65, 3.72, 5.03, "well", 1.671);
  const north = side(5);
  for (const u of [5.49, 11.48, 22.57, 29.51])
    north.panel(u - 1.19, u + 1.19, 0.92, 2.35, "glass", 0.036);
  north.panel(14.36, 16.31, 0.045, 2.61, "entry", 0.062);
  north.box(13.95, 16.71, 2.68, 2.86, 0, 1.12, graphite);
  side(5, signs).panel(5.4, 10.3, 3.48, 4.88, "well", 0.074);
  const south = side(1);
  south.bays(0.46, 8.91, 0.48, 2.94, 3, 1, "harveyWindow", 0.043);
  south.box(0.37, 9.05, 3.04, 3.21, 0, 1.04, graphite);
  south.panel(9.48, 10.95, 0.054, 2.67, "entry", 0.05);
  south.box(13.11, 15.98, 0.037, 3.23, 0, 0.23, red);
  south.panel(13.49, 15.59, 1.01, 2.34, "ribbon", 0.258);
  south.box(13.03, 16.07, 2.46, 2.67, 0.2, 1.1, graphite);
  side(1, signs).panel(2.52, 7.21, 3.46, 5.02, "wendys-wide", 0.059);
  side(2).panel(3.11, 4.68, 0.042, 2.21, "poolDoor", 0.046);
  pylon(main, signs, 2098.0, 292.6, "wendys", 3.42, 4.1, 2.89, red);
  const curb = main.face([2055.52, 307.53], [2089, 307.85]);
  curb.box(0, curb.length, 0.026, 0.15, -1.05, 0, "concrete", "paving", true);
  for (let i = 0; i <= 9; i++) {
    const u = 2058.88 + i * 3.65;
    detail
      .face([u, 308.12], [u + 3.29, 312.68])
      .deck(0, 5.62, -0.049, 0.049, asphalt + 0.009, 0xe5d7a4);
  }
}
