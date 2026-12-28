import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const trim = 0x29292c,
  ivory = 0xe8e5dd,
  wine = 0x751f30;

function directory(
  main: FrontageMesh,
  signs: FrontageMesh,
  x: number,
  z: number,
  width: number,
  bottom: number,
  panels: [string, number][],
) {
  const a = [x, z],
    b = [x + 1, z - 0.217],
    f = main.face(a, b),
    s = signs.face(a, b),
    half = width / 2;
  for (const u of [-half + 0.18, half - 0.18]) {
    f.box(
      u - 0.095,
      u + 0.095,
      -0.05,
      bottom,
      -0.113,
      0.113,
      trim,
      undefined,
      true,
    );
    f.stop(u, u, 0, 0.14, -0.2, bottom);
  }
  let y = bottom;
  for (const [key, h] of panels) {
    s.panel(-half, half, y, y + h, key, 0.194);
    s.panel(half, -half, y, y + h, key, -0.194);
    y += h + 0.08;
  }
  f.box(
    -half - 0.075,
    half + 0.075,
    bottom - 0.065,
    y,
    -0.17,
    0.17,
    trim,
    undefined,
    true,
  );
  f.stop(-half, half, 0, 0.18, bottom - 0.065, y);
}

function offices(f: Frontage, count: number, entrance: number) {
  const w = f.length / count;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * w;
    if (i === entrance)
      f.panel(u - 0.71, u + 0.71, 0.049, 2.53, "entry", 0.054);
    else {
      const half = Math.min(0.86, w * 0.274);
      f.panel(u - half, u + half, 0.81, 2.46, "glass", 0.031, 0xbfc8d0);
      f.panel(u - half - 0.32, u - half, 0.8, 2.49, "shutter", 0.052, 0x595d61);
      f.panel(u + half, u + half + 0.32, 0.8, 2.49, "shutter", 0.052, 0x595d61);
    }
  }
}

export function weberLincoln(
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

  function walls(
    h: number,
    skin: string,
    tint: number,
    roof: number,
    vents: number[],
  ) {
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      f.bays(
        0,
        f.length,
        -0.057,
        h,
        Math.ceil(f.length / 3.75),
        1,
        skin,
        0,
        tint,
      );
      f.panel(0, f.length, 0.039, 0.25, "concrete", 0.015, 0xa6a5a0);
      f.panel(0, f.length, h - 0.18, h, trim, 0.02);
    }
    main.cap(ring, h, "roof", roof);
    const line = side(0, detail);
    for (const u of vents) {
      line.box(
        u - 0.84,
        u + 0.84,
        h - 0.01,
        h + 0.81,
        -7.33,
        -5.85,
        "louver",
        "metal",
        true,
      );
      line.deck(u - 0.69, u + 0.69, -7.11, -6.07, h + 0.825, "louver");
    }
  }

  function badge(
    i: number,
    key: string,
    center: number,
    width: number,
    y: number,
    h: number,
    d = 0.24,
  ) {
    const a = center - width / 2,
      b = center + width / 2;
    side(i).box(a - 0.05, b + 0.05, y - 0.052, y + h + 0.052, 0.018, d, trim);
    side(i, signs).panel(a, b, y, y + h, key, d + 0.022);
  }

  if (x === 2136.9) {
    road.polygon(
      [
        [2068.83, 931.71],
        [2136.4, 919.76],
        [2142.61, 947.76],
        [2155.32, 945.44],
        [2159.53, 964.81],
        [2078.44, 979.83],
        [2076.14, 969.64],
        [2073.11, 969.6],
      ],
      asphalt,
    );
    walls(4.96, "brick", 0xba7880, 0xfffcf0, [4.61, 12.19, 20.51, 25.76]);
    const f = side(1);
    f.deck(0, f.length, 0, 1.6, apron, "paving");
    f.box(0.11, f.length - 0.11, 3.27, 3.45, 0, 0.51, trim);
    for (const [l, r] of [
      [0.28, 9.46],
      [9.55, 16.44],
      [16.52, 22.25],
      [22.33, 28.37],
      [28.45, 35.86],
      [35.94, 41.78],
      [41.86, 53.57],
    ]) {
      const a = l + 0.21,
        b = r - 0.21,
        n = l === 22.33 ? 5 : Math.round((b - a) / 1.44);
      storefront(f, a, b, 2.69, n, Math.floor((n - 1) / 2));
      f.bays(a, b, 2.74, 3.18, n, 1, "ribbon", 0.047);
      f.panel(a, b, 2.66, 2.74, trim, 0.064);
      const w = (b - a) / n;
      for (let i = 0; i < n; i++)
        if (i !== Math.floor((n - 1) / 2))
          f.panel(
            a + i * w + 0.025,
            a + (i + 1) * w - 0.025,
            0.08,
            0.47,
            ivory,
            0.055,
          );
    }
    badge(1, "ups", 38.84, 5.39, 3.51, 1.26);
    badge(1, "denture", 32.1, 5.34, 3.51, 1.26);
    main.quad(
      f.point(41.96, 0.96),
      f.point(53.62, 0.96),
      f.point(53.62, 0.045),
      f.point(41.96, 0.045),
      3.22,
      4.68,
      wine,
    );
    f.box(41.97, 53.61, 3.02, 3.23, 0.01, 0.97, wine);
    signs.quad(
      f.point(42.78, 0.937),
      f.point(52.76, 0.937),
      f.point(52.76, 0.109),
      f.point(42.78, 0.109),
      3.29,
      4.61,
      "flower",
    );
    badge(0, "flower", 13.06, 9.69, 2.91, 1.62);
    badge(0, "133", 4.39, 2.12, 2.71, 1.42);

    side(0).bays(1.45, 9.28, 0.58, 2.5, 4, 1, "glass", 0.03);
    for (const u of [5.45, 20.51, 40.63])
      side(3).panel(u - 0.61, u + 0.61, 0.045, 2.25, "poolDoor", 0.036);
    directory(main, signs, 2151.55, 948.31, 3.43, 2.97, [
      ["ups", 0.87],
      ["denture", 0.84],
      ["flower", 0.69],

      ["133", 1.28],
    ]);
    stalls(detail, [2087.6, 961.72], [2148.8, 950.7], 22);
    stalls(detail, [2152.45, 965.46], [2080.8, 978.38], 26);
    stalls(detail, [2082.29, 931.5], [2087, 956.43], 9);
    return;
  }
  if (x === 2208.6 || x === 2208.9) {
    const small = x === 2208.9;
    walls(3.67, "pale", 0xfefdf7, 0x8b8b89, small ? [] : [3.15, 10.79]);
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      f.box(
        0.01,
        f.length - (!small && i === 2 ? 0.34 : 0.01),
        3.13,
        3.71,
        0,
        0.31,
        trim,
        "metal",
      );
    }
    if (small) {
      offices(side(2), 2, 0);
      offices(side(3), 4, 2);
      side(2).deck(0, side(2).length, 0, 1.31, apron, "paving");
      return;
    }
    road.polygon(
      [
        [2178.63, 933.81],
        [2215.98, 924.04],
        [2226.76, 961.21],
        [2189.94, 974.11],
        [2185.68, 957.63],
        [2196.73, 955.03],
        [2193.14, 941.04],
        [2181.13, 943.81],
      ],
      asphalt,
    );
    const west = side(4),
      north = side(5);
    offices(west, 7, 3);
    offices(north, 5, 2);
    offices(side(0), 5, 1);
    north.deck(0, north.length, 0, 1.4, apron, "paving");
    west.deck(0, west.length, 0, 1.42, apron, "paving");
    for (const u of [2.91, 10.3, 17.78])
      west.deck(u - 0.75, u + 0.75, 1.43, 11.21, apron, "paving");
    badge(4, "clinic", 9.68, 5.67, 2.51, 1.11, 0.37);
    const a = [2197.69, 961.2],
      b = [2197.79, 966],
      c = [2208.9, 963.5],
      d = [2208.8, 958.46];
    main.quad(a, b, c, d, 3.66, 3.66, "roof");
    main.quad(b, a, d, c, 3.11, 3.11, ivory);
    main.wall(a, b, 3.11, 3.66, trim);
    main.wall(c, d, 3.11, 3.66, trim);
    main.quad(
      [2196.71, 961.54],
      [2196.8, 965.85],
      c,
      d,
      apron,
      apron,
      "paving",
    );
    directory(main, signs, 2187.1, 950.57, 3.22, 0.64, [["clinic", 0.95]]);
    stalls(detail, [2217.5, 934], [2224.2, 960.5], 10);
    stalls(detail, [2180.53, 943.49], [2178.9, 937.69], 2);
    stalls(detail, [2187.39, 959.06], [2194.91, 957.18], 3);
    return;
  }
  if (x === 2259.4) {
    road.polygon(
      [
        [2191.31, 996.18],
        [2258.61, 992.36],
        [2274.55, 1056.42],
        [2247.86, 1063.39],
        [2244.34, 1066.62],
        [2236.54, 1061.16],
        [2207.44, 1059.81],
      ],
      asphalt,
    );
    walls(
      5.31,
      "brick",
      0xcb8e7a,
      0xc0bcb7,
      [5.31, 14.8, 23.25, 33.16, 43.4, 52.26, 59],
    );
    function arcade(i: number, shops: number) {
      const f = side(i),
        w = f.length / shops;
      f.deck(0, f.length, 0, 2.82, apron, "paving");
      f.box(0.015, f.length - 0.015, 3.18, 5.289, 0, 1.93, "brick", 0x5b504c);
      f.bays(
        0.04,
        f.length - 0.04,
        3.2,
        5.14,
        Math.ceil(f.length / 3.7),
        1,
        i === 4 ? "panels" : "cladding",
        1.947,
        i === 4 ? 0xaaaeb2 : 0x474748,
      );
      f.panel(0.02, f.length - 0.02, 5.14, 5.3, trim, 1.953);
      for (let j = 0; j < shops; j++) {
        const n = i === 4 ? 4 : 6;
        const left = w * j + (i === 4 && j === 3 ? 0.94 : 0.32),
          right = w * (j + 1) - (i === 4 && i === 4 && j === 3 ? 0.94 : 0.32);
        storefront(
          f,
          left,
          right,
          3.04,
          n,
          i === 4 && j === 3 ? -1 : Math.floor(n / 2),
        );
      }
      if (i === 4)
        f.panel(
          f.length / 2 - 0.89,
          f.length / 2 + 0.89,
          0.045,
          3.04,
          "entry",
          0.041,
        );
      for (let j = 0; j <= shops; j++) {
        const u = 0.34 + (j * (f.length - 0.68)) / shops;
        if (i === 4 && j === shops / 2) continue;
        f.box(
          u - 0.27,
          u + 0.27,
          0.043,
          3.21,
          1.26,
          1.81,
          "concrete",
          "concrete",
          true,
        );
        f.stop(u, u, 1.535, 0.32, -0.1, 3.21);
      }
    }
    arcade(6, 1);
    arcade(4, 6);
    arcade(2, 2);
    badge(6, "variety", 2.82, 4.67, 3.51, 1.21, 2.1);
    badge(6, "fish", 8.35, 4.76, 3.51, 1.21, 2.1);
    for (const [i, key] of [
      "beauty",
      "barber",
      "spa",
      "market",
      "pharmacy",
    ].entries())
      badge(4, key, 2.52 + i * 5.02, 4.41, 3.38, 1.12, 2.1);
    side(2).panel(0.25, 21.2, 3.3, 5.07, 0x01569d, 1.97);
    badge(2, "bmo", 10.87, 5.41, 3.37, 1.68, 2.1);
    badge(1, "bmo", 6.12, 4.67, 3.47, 1.49);
    for (const i of [3, 5])
      side(i).bays(
        0.46,
        side(i).length - 0.46,
        0.43,
        2.95,
        3,
        1,
        "glass",
        0.038,
      );
    for (const u of [3.1, 21.2, 40.3, 55.7])
      side(0).panel(u - 0.73, u + 0.73, 0.04, 2.47, "poolDoor", 0.038);
    directory(main, signs, 2211.97, 1062.73, 3.81, 2.81, [
      ["pharmacy", 0.89],
      ["beauty", 0.95],
      ["bmo", 1.29],
    ]);
    stalls(detail, [2207.03, 1056.86], [2197.35, 1013.63], 16);
    stalls(detail, [2231.88, 1001.49], [2242.8, 1050.21], 18);
    stalls(detail, [2219.03, 1010.51], [2228.27, 1051.69], 15, 10.2);
    return;
  }
  road.polygon(
    [
      [2222.02, 1094.48],
      [2275.79, 1084.93],
      [2283.84, 1134.03],
      [2221.31, 1147.97],
      [2220.28, 1140.31],
      [2230.47, 1137.83],
    ],
    asphalt,
  );
  walls(5.06, "brickShop", 0xc8b4a3, 0xb1a99e, [4.21, 15.18, 19.91]);
  const front = side(2);
  front.deck(0, front.length, 0, 2.16, apron, "paving");
  front.box(0.022, front.length - 0.022, 3.05, 4.93, 0, 0.34, trim);
  storefront(front, 6.36, 17.83, 2.95, 7, 3);
  front.box(5.97, 18.19, 2.94, 3.19, 0, 1.63, 0xe7a22d, trim);
  badge(2, "beer", 12.08, 2.55, 3.2, 1.71, 0.49);
  badge(3, "beer", 17.89, 3.37, 1.97, 2.35);
  side(3).panel(2.36, 3.86, 0.041, 2.31, "poolDoor", 0.056);
  side(0, signs).panel(10.04, 14.21, 0.061, 3.44, "garageDoor", 0.03);
  directory(main, signs, 2223.28, 1116.41, 3.38, 3.29, [["beer", 2.4]]);
  stalls(detail, [2230.66, 1134.9], [2223.91, 1103.92], 11);
  stalls(detail, [2249.8, 1115.19], [2254.23, 1135.07], 7);
  stalls(detail, [2242.65, 1091.89], [2256.65, 1088.95], 5);
  stalls(detail, [2274.69, 1107.62], [2252.32, 1112.49], 8);
}
