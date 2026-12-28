import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const red = 0xb81b25;
const dark = 0x33373a;

export function weberHardware(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const shop = x === 2208.8;
  const h = shop ? 6.28 : 8.73;
  const side = (i: number, mesh = main) =>
    mesh.face(ring[(i + 1) % ring.length], ring[i]);
  for (let i = 0; i < ring.length; i++) {
    const f = side(i);
    const n = Math.ceil(f.length / 4.2);
    f.bays(0, f.length, -0.05, 1.12, n, 1, shop ? "brickShop" : "stone");
    f.bays(
      0,
      f.length,
      1.12,
      h,
      n,
      2,
      shop ? "cladding" : "pale",
      0,
      shop ? 0xfff7f3 : 0xe4dbcf,
    );
    f.panel(0, f.length, h - 0.23, h, shop ? red : dark, 0.02);
  }
  main.cap(ring, h, "roof", 0xc7c2bb);
  const front = side(shop ? 2 : 4),
    roof = side(shop ? 2 : 4, detail);
  for (const u of [6.35, 22.89, 33.13]) {
    roof.box(
      u - 1.17,
      u + 1.17,
      h + 0.006,
      h + 0.84,
      -9.57,
      -7.85,
      "louver",
      "metal",
      true,
    );
    roof.deck(u - 0.9, u + 0.9, -9.37, -8.05, h + 0.86, "louver");
  }
  function sign(
    i: number,
    u: number,
    w: number,
    y: number,
    key: string,
    ratio: number,
  ) {
    const l = u - w / 2,
      r = u + w / 2;
    side(i).box(
      l - 0.061,
      r + 0.061,
      y - 0.05,
      y + w / ratio + 0.05,
      0.021,
      0.37,
      shop ? red : dark,
    );
    side(i, signs).panel(l, r, y, y + w / ratio, key, 0.391);
  }
  function mast(cx: number, z: number, w: number, y: number, ratio: number) {
    const a = [cx - w / 2, z + 0.17],
      b = [cx + w / 2, z - 0.17];
    const f = main.face(a, b),
      s = signs.face(a, b);
    for (const u of [0.39, w - 0.39]) {
      f.box(
        u - 0.095,
        u + 0.095,
        -0.05,
        y,
        -0.095,
        0.095,
        dark,
        undefined,
        true,
      );
      f.stop(u, u, 0, 0.118, -0.05, y);
    }
    const top = y + w / ratio,
      key = shop ? "hardware" : "goodlife";
    f.box(
      -0.08,
      w + 0.08,
      y - 0.064,
      top + 0.064,
      -0.186,
      0.186,
      red,
      undefined,
      true,
    );
    f.stop(0, w, 0, 0.186, y - 0.064, top + 0.064);
    s.panel(0, w, y, top, key, 0.204);
    s.panel(w, 0, y, top, key, -0.204);
  }
  if (shop) {
    road.polygon(
      [
        [2090.1, 5.1],
        [2094.2, 15.33],
        [2129.55, 14.62],
        [2133.11, 11.44],
        [2133.27, 4.91],
        [2209.9, 4.17],
        [2209.86, 8.02],
        [2228, 8.02],
        [2228, 54.47],
        [2143.93, 55.43],
        [2143.9, 58.51],
        [2099.7, 59.14],
        [2095.87, 54.05],
        [2092.02, 21.16],
      ],
      asphalt,
    );
    for (const [a, b, n] of [
      [2101.8, 2113, 4],
      [2118.6, 2129.8, 4],
    ])
      stalls(detail, [a, 17.14], [b, 17.14], n, 5.32);
    stalls(detail, [2141.4, 58.23], [2105, 58.23], 13, 5.26);
    const row = detail.face([2110.2, 37.7], [2133, 37.7]);
    for (let i = 0; i <= 8; i++)
      row.deck(i * 2.85 - 0.04, i * 2.85 + 0.04, -5.58, 5.58, 0.044, 0xe5dcba);
    row.deck(0, 22.8, -0.043, 0.043, 0.045, 0xe5dcba);
    stalls(detail, [2096.5, 48.36], [2093.74, 23.21], 9);
    mast(2099.18, 16.2, 2.66, 3.2, 1);
    for (const [cx, z] of [
      [2115.92, 17.95],
      [2139.75, 15.57],
    ]) {
      const bed = main.face([cx - 1.64, z], [cx + 1.64, z]);
      bed.box(0, 3.28, 0.012, 0.155, -1.44, 1.44, "concrete", undefined, true);
      bed.deck(0.11, 3.17, -1.32, 1.32, 0.166, "soil");
    }
    front.deck(9.3, 38.87, 0, 6.61, apron, "paving");
    front.box(0.03, front.length - 0.03, 3.46, 6.19, 0.01, 0.165, red);
    front.bays(0.48, 9.14, 0.62, 3.24, 3, 1, "glass", 0.033);
    storefront(front, 10.1, 32.1, 3.21, 11, 5);
    front.bays(32.65, 38.45, 0.49, 3.17, 3, 1, "glass", 0.034);
    front.box(9.45, 32.49, 3.25, 3.47, 0, 2.42, dark);
    sign(2, 21.14, 11.98, 3.61, "glenbriar", 5);
    for (const u of [10.42, 28.17]) {
      front.box(
        u - 0.042,
        u + 0.042,
        h - 0.01,
        h + 2.52,
        -0.47,
        -0.386,
        0x989c9e,
        undefined,
        true,
      );
      const flag = signs.face(
        front.point(u, -0.428),
        front.point(u + 1.85, -0.155),
      );
      flag.panel(0, flag.length, [7.81, 7.62], [8.55, 8.74], "flag");
      flag.panel(flag.length, 0, [7.62, 7.81], [8.74, 8.55], "flag", -0.012);
    }
    sign(2, 12.13, 2.47, 3.59, "hardware", 1);
    sign(2, 30.61, 2.47, 3.59, "hardware", 1);
    sign(1, 14.57, 3.74, 1.88, "hardware", 1);
    for (const u of [10.5, 16.81, 19.19, 23.08, 25.56, 31.28]) {
      front.box(
        u - 0.083,
        u + 0.083,
        0.041,
        1.12,
        2.43,
        2.596,
        red,
        undefined,
        true,
      );
      front.stop(u, u, 2.51, 0.1, -0.05, 1.12);
    }
    for (const u of [8.53, 16.1, 26.88])
      side(0, signs).panel(u - 2.02, u + 2.02, 0.042, 4.08, "garage", 0.037);
    roof.deck(12.5, 23, -59, -12, h + 0.02, "flutes", 0x898a8d);
    return;
  }

  road.polygon(
    [
      [2089, -58.07],
      [2094.8, -59.75],
      [2136.32, -60.7],
      [2136.45, -92.97],
      [2239.91, -94.07],
      [2242, -70.3],
      [2160, -69.02],
      [2160.5, -2.03],
      [2099.6, -2.11],
      [2099.09, -9.38],
      [2094.33, -10.6],
    ],
    asphalt,
  );
  for (const z of [-54.1, -37.1, -20.1]) {
    const f = detail.face([2105, z], [2147.75, z]);
    for (let i = 0; i <= 15; i++)
      f.deck(i * 2.85 - 0.04, i * 2.85 + 0.04, -5.37, 5.37, 0.044, 0xe3ce8f);
    f.deck(0, f.length, -0.04, 0.04, 0.045, 0xe3ce8f);
  }
  stalls(detail, [2143, -92.72], [2235.4, -92.72], 33, 5.24);
  stalls(detail, [2158, -76.92], [2177.6, -76.92], 7, 5.24);
  stalls(detail, [2191.6, -76.92], [2236.4, -76.92], 16, 5.24);
  stalls(detail, [2155.1, -8.81], [2103.8, -8.81], 18, 5.39);
  mast(2097.06, -8.47, 4.59, 3.66, 5);
  front.deck(0.08, front.length - 0.08, 0, 3.17, apron, "paving");
  const north = side(5);
  north.deck(0, north.length, 0, 1.75, apron, "paving");
  for (const [g, u] of [
    [front, 5.93],
    [north, 38.5],
  ] as const) {
    storefront(g, u - 4.98, u + 4.98, 3.79, 5, 2);
    g.box(u - 5.24, u + 5.24, 3.82, 4.19, 0.04, 1.97, dark);
    g.bays(u - 5.05, u + 5.05, 4.26, 7.68, 5, 1, "atrium", 0.064);
  }
  for (const [a, b] of [
    [11.65, 22.61],
    [23.88, 51.5],
    [52.85, 65.75],
  ]) {
    front.bays(
      a,
      b,
      0.53,
      3.67,
      Math.ceil((b - a) / 2.76),
      1,
      "goodGlass",
      0.044,
    );
    front.box(a - 0.13, b + 0.13, 3.74, 3.99, 0.023, 0.56, dark);
    front.bays(a, b, 4.15, 6.87, Math.ceil((b - a) / 2.76), 1, "ribbon", 0.037);
  }
  for (const u of [11.46, 23.29, 52.18, 66.13])
    front.box(u - 0.24, u + 0.24, 0.043, 8.44, 0, 0.19, "stone");
  north.bays(2.69, 30.65, 1.21, 3.6, 10, 1, "goodGlass", 0.032);
  north.bays(46.51, 78.76, 0.83, 4.39, 12, 1, "glass", 0.04);
  sign(4, 17.14, 10.78, 4.61, "goodlife", 5);
  sign(5, 51.48, 12.2, 4.84, "goodlife", 5);
  side(3).panel(3.9, 5.19, 0.045, 2.46, "poolDoor", 0.038);
  side(0).panel(12.61, 17.73, 0.036, 4.53, "wash", 0.031);
}
