import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const charcoal = 0x282b2d,
  steel = 0x6b7071,
  white = 0xe2e0d9,
  blue = 0x1558a0;

function placard(
  main: FrontageMesh,
  signs: FrontageMesh,
  a: number[],
  b: number[],
  name: string,
  base: number,
  height: number,
  frame = charcoal,
) {
  const f = main.face(a, b),
    s = signs.face(a, b),
    w = f.length;
  for (const u of [0.32, w - 0.32]) {
    f.box(
      u - 0.085,
      u + 0.085,
      -0.04,
      base,
      -0.095,
      0.095,
      frame,
      undefined,
      true,
    );
    f.stop(u, u, 0, 0.12, -0.1, base);
  }
  f.box(
    -0.054,
    w + 0.054,
    base,
    base + height,
    -0.18,
    0.18,
    frame,
    undefined,
    true,
  );
  s.panel(0, w, base + 0.055, base + height - 0.055, name, 0.197);
  s.panel(w, 0, base + 0.055, base + height - 0.055, name, -0.197);
}

function glazedDoor(f: Frontage, g: Frontage, l: number, r: number, h: number) {
  f.box(l - 0.12, r + 0.12, 0.035, h + 0.16, 0, 0.164, charcoal);
  g.panel(l, r, 0.051, h, "garageDoor", 0.184);
  for (const u of [l, r])
    f.panel(u - 0.058, u + 0.058, 0.04, h + 0.04, steel, 0.2);
  f.panel(l, r, h, h + 0.105, steel, 0.201);
}

function mast(main: FrontageMesh, signs: FrontageMesh) {
  const a = [2146.1, 303.5],
    b = [2144.7, 301.2],
    f = main.face(a, b),
    s = signs.face(a, b);
  f.box(-0.053, 0.053, -0.02, 9.25, -0.053, 0.053, 0xc9ccce, undefined, true);
  f.stop(0, 0, 0, 0.07, -0.1, 9.25);
  const h = [7.78, 7.58],
    top = [9.06, 8.86];
  s.panel(0.055, 2.61, h, [top[1], top[0]], "flag", 0);
  s.panel(2.61, 0.055, [h[1], h[0]], top, "flag", -0.01);
}

function vacantLot(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
) {
  const line = [
    [2155.3, 351.5],
    [2136.6, 353.2],
    [2142.4, 423.8],
    [2177.1, 420.9],
  ];
  for (let j = 1; j < line.length; j++) {
    const a = line[j - 1],
      b = line[j],
      posts = detail.face(a, b),
      f = signs.face(a, b);
    const n = Math.round(f.length / 3.1);
    main.collision(a, b, 0.067, -0.1, 1.91);
    posts.box(
      0.034,
      f.length - 0.034,
      1.88,
      1.93,
      -0.025,
      0.025,
      0x7f807b,
      undefined,
      true,
    );
    for (let i = 0; i < n; i++) {
      const u = (i * f.length) / n,
        v = ((i + 1) * f.length) / n;
      f.panel(u, v, 0.09, 1.88, "fence");
      f.panel(v, u, 0.09, 1.88, "fence", -0.02);
      posts.box(
        u - 0.029,
        u + 0.029,
        -0.08,
        1.94,
        -0.034,
        0.034,
        0x777a76,
        undefined,
        true,
      );
    }
  }
  const yard = signs.face(line[1], line[2]);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      yard.deck(
        2.3 + 16 * i,
        18.3 + 16 * i,
        -74 + 18 * j,
        -56 + 18 * j,
        0.012,
        "fill",
        (i + j) % 2 ? 0xada99b : 0xbebbad,
      );
}

function station(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
) {
  const side = (i: number, m = main) =>
    m.face(ring[(i + 1) % ring.length], ring[i]);
  const h = 5.06;
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    f.bays(0, w, -0.09, h, Math.ceil(w / 3.8), 1, "brick", 0, 0xffd0bd);
    f.panel(0, w, 4.78, h, 0x48423e, 0.035);
    if (i === 0 || i === 2 || i === 5 || i === 6 || i === 10) {
      const n = Math.floor((w - 1) / 2.4);
      for (let u = 0; u < n; u++)
        f.panel(1 + u * 2.4, 2.78 + u * 2.4, 1.13, 3.32, "office", 0.045);
    }
  });
  main.cap(ring, h);
  const f = side(8),
    s = side(8, signs),
    d = side(8, detail),
    step = f.length / 3;
  f.box(0, f.length, h + 0.005, 8.24, -26.2, 0, "brick", "brick", true);
  f.bays(0, f.length, 4.77, 8.25, 5, 1, "brick", 0.067, 0xffd0bd);
  f.box(-0.1, f.length + 0.1, 8.24, 8.43, -26.3, 0.14, 0x48392f, steel, true);
  for (let i = 0; i <= 3; i++) {
    const u = i * step;
    f.box(u - 0.34, u + 0.34, -0.04, 8.01, -0.08, 0.48, "brick", "brick");
    d.panel(u - 0.22, u + 0.22, 3.97, 4.25, 0x262322, 0.501);
    d.panel(u - 0.185, u + 0.185, 4.025, 4.19, 0xcab78d, 0.52);
    if (i === 3) break;
    glazedDoor(f, s, u + 0.51, u + step - 0.51, 4.5);
    d.panel(u + 0.65, u + step - 0.65, 4.64, 4.81, 0xc09e77, 0.117);
    for (const x of [u + 0.42, u + step - 0.42]) {
      d.box(
        x - 0.065,
        x + 0.065,
        0.018,
        1.08,
        0.57,
        0.7,
        0xe7bd32,
        undefined,
        true,
      );
      f.stop(x, x, 0.635, 0.071, -0.1, 1.08);
    }
  }
  const door = side(10);
  door.panel(0.75, 2.47, 0.035, 2.65, "entry", 0.063);
  door.box(0.18, 3.35, 2.8, 3.04, 0, 1.34, charcoal);
  side(10, signs).panel(2.7, 3.53, 1.79, 2.37, "number", 0.063);
  for (let j = 0; j < 3; j++)
    side(5, detail).box(
      4 + 6 * j,
      6.5 + 6 * j,
      h + 0.012,
      h + 1.26,
      -5.8,
      -3.84,
      "louver",
      "metal",
      true,
    );
  road.polygon(
    [
      [2124.3, 306.9],
      [2151.7, 307],
      [2152, 297],
      [2216, 297],
      [2216, 348.1],
      [2187.9, 348],
      [2187.3, 335.2],
      [2155.1, 334.9],
      [2155.1, 324.5],
      [2125.6, 324.5],
    ],
    apron,
  );
  for (let i = 1; i < 6; i++)
    d.deck(
      0.08,
      f.length - 0.08,
      i * 5.25,
      i * 5.25 + 0.033,
      apron + 0.009,
      0x78756d,
    );
  for (let i = 1; i <= 3; i++)
    d.deck(
      step * i - 0.136,
      step * i - 0.097,
      0.12,
      31.6,
      apron + 0.011,
      0x89867e,
    );
  stalls(detail, [2213, 342.5], [2190, 342.5], 8, 5.15, apron);
  mast(main, signs);
  vacantLot(main, detail, signs);
  placard(
    main,
    signs,
    [2134.1, 332.7],
    [2130.2, 331.1],
    "waterloo",
    1.12,
    1.1,
    white,
  );
  const sign = signs.face([2134.1, 332.7], [2130.2, 331.1]);
  sign.box(
    0.41,
    sign.length - 0.41,
    0.41,
    1.115,
    -0.12,
    0.12,
    "station",
    charcoal,
    true,
  );
  sign.panel(sign.length - 0.41, 0.41, 0.41, 1.115, "station", -0.14);
}

export function weberSouth(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const side = (i: number, m = main) =>
    m.face(ring[(i + 1) % ring.length], ring[i]);
  function walls(
    h: number,
    skin: string,
    tint: number,
    coping = steel,
    party = -1,
  ) {
    ring.forEach((_, i) => {
      if (i === party) return;
      const f = side(i);
      f.bays(
        0,
        f.length,
        -0.05,
        h,
        Math.ceil(f.length / 3.5),
        Math.ceil(h / 5.3),
        skin,
        0,
        tint,
      );
      const start = i === 2 && party === 3 ? 0.15 : 0;
      f.panel(start, f.length, 0.038, 0.27, "concrete", 0.017, 0xa9a8a6);
      f.panel(start, f.length, h - 0.15, h, coping, 0.024);
    });
    main.cap(ring, h);
  }
  function air(i: number, h: number, u: number, d: number) {
    const f = side(i, detail);
    f.box(
      u - 1.17,
      u + 1.17,
      h + 0.007,
      h + 0.95,
      d - 1,
      d + 1,
      "louver",
      "metal",
      true,
    );
    f.deck(u - 0.87, u + 0.87, d - 0.66, d + 0.66, h + 0.963, "louver");
  }
  if (x === 2182.6) {
    walls(5.51, "buff", 0xfff5d3, steel, 5);
    const f = side(6),
      n = side(7);
    for (const face of [n, f]) {
      face.box(-0.01, face.length, 3.32, 5.35, 0, 0.14, 0x054487);
      face.box(
        0.08,
        face.length - 0.08,
        3.19,
        3.33,
        0.146,
        0.69,
        white,
        charcoal,
      );
    }
    side(6, signs).panel(2.76, 13.51, 3.4, 5.27, "cc", 0.166);
    side(7, signs).panel(17.3, 28.2, 3.38, 5.26, "cc", 0.166);
    for (let j = 0; j < 3; j++)
      storefront(f, 1.09 + j * 4.92, 5.41 + j * 4.92, 2.88, 3, -1);
    storefront(n, 18.9, 26, 3, 5, 2);
    for (let j = 0; j < 5; j++)
      n.panel(30 + j * 2.77, 32.22 + j * 2.77, 0.86, 2.79, "ribbon", 0.04);
    air(6, 5.51, 4, -10);
    air(6, 5.51, 12, -24);
    road.polygon(
      [
        [2118.9, 244.8],
        [2135, 237.2],
        [2184.6, 233.4],
        [2193.1, 245.2],
        [2197.4, 296],
        [2123.4, 296],
        [2122.3, 289.6],
        [2191.4, 289.5],
        [2191.3, 286.3],
        [2121.8, 286.3],
      ],
      asphalt,
    );
    stalls(detail, [2134.4, 254.8], [2135.9, 277.3], 8);
    stalls(detail, [2140.8, 280.6], [2170.8, 278.6], 10);
    stalls(detail, [2167.3, 241.8], [2140.7, 243.8], 9);
    return;
  }
  if (x === 2168.6) {
    walls(5.38, "cladding", 0x2979c9, blue, 3);
    const f = side(2);
    for (const i of [1, 2]) {
      const wall = side(i),
        w = wall.length;
      wall.box(0.08, w - 0.065, 4.79, 5.28, 0, 0.24, blue);
      const count = Math.round(w / 1.74);
      for (let j = 1; j < count; j++)
        wall.box(
          (w * j) / count - 0.46,
          (w * j) / count + 0.46,
          5.397,
          6.19,
          -0.29,
          0.097,
          blue,
          undefined,
          true,
        );
      for (let u = 1; u < w - 1; u += 3.38)
        wall.box(u - 0.12, u + 0.12, 0.024, 4.74, 0, 0.096, 0x185399);
    }
    for (const u of [0, f.length]) {
      f.box(u - 0.99, u + 0.99, -0.03, 6.39, -0.81, 0.86, blue, 0x104787, true);
      f.box(u - 1.08, u + 1.08, 5.75, 6.28, 0.87, 0.98, 0x2663a6);
      for (const v of [-0.77, 0, 0.77])
        f.box(
          u + v - 0.22,
          u + v + 0.22,
          6.408,
          7.17,
          -0.78,
          0.85,
          blue,
          undefined,
          true,
        );
    }
    f.box(6.26, 14.73, 2.78, 4.42, 0.13, 0.305, charcoal);
    side(2, signs).panel(6.32, 14.67, 2.84, 4.36, "jj", 0.329);
    f.bays(6.64, 14.06, 0.58, 2.48, 4, 1, "dark", 0.158);
    storefront(f, 1.62, 5.64, 2.92, 3, 1, 0.142);
    f.box(1.13, 6.06, 2.91, 3.34, 0, 1.96, 0xb32a28, 0x9f271f);
    for (const u of [1.44, 5.82]) {
      f.box(
        u - 0.085,
        u + 0.085,
        0.025,
        2.91,
        1.65,
        1.83,
        0xa92c2a,
        undefined,
        true,
      );
      f.stop(u, u, 1.74, 0.112, -0.08, 2.92);
    }
    const wall = side(1);
    storefront(wall, 12, 18.46, 2.87, 5, 2, 0.14);
    side(1, signs).panel(10.85, 19.4, 3.05, 4.62, "jj", 0.164);
    air(2, 5.38, 6.9, -21.5);
    return;
  }
  if (x === 2196.3) return station(main, detail, signs, road, ring);
  if (x === 2082) {
    walls(5.68, "flutes", 0x484c52, charcoal);
    const f = side(2),
      s = side(2, signs);
    for (let j = 0; j < 5; j++) {
      const u = 10.36 + j * 4.32;
      glazedDoor(f, s, u, u + 3.71, 3.75);
    }
    f.box(-0.06, f.length + 0.05, 4.38, 5.41, 0, 0.37, 0x383a3c, steel);
    f.box(0.12, 9.8, 0.035, 4.89, 0, 0.96, 0x272829);
    storefront(f, 0.56, 9.29, 3.04, 6, 3, 0.981);
    f.panel(0.22, 9.68, 3.12, 3.32, 0xbf2525, 0.992);
    s.panel(0.68, 9.06, 3.35, 4.79, "tirecraft", 0.994);
    road.polygon(
      [
        [2050.6, 352.3],
        [2104.6, 345.8],
        [2108.3, 382.53],
        [2072.6, 385.36],
        [2051.2, 390.4],
      ],
      asphalt,
    );
    stalls(detail, [2105, 364.1], [2106.4, 380.9], 6);
    stalls(detail, [2054, 383.2], [2052.5, 359.5], 8);
    stalls(detail, [2060.7, 356], [2080.8, 354.5], 7);
    placard(
      main,
      signs,
      [2103.55, 354.6],
      [2099.25, 355.9],
      "tirecraft",
      3.75,
      1.35,
    );
    air(2, 5.68, 8, -7.1);
    return;
  }
  if (x === 2061.4) {
    walls(5.65, "flutes", 0x302738, charcoal);
    const f = side(0),
      s = side(0, signs);
    f.box(0.1, 35.51, 3.69, 3.89, 0, 0.14, 0x7bcece);
    s.panel(12.7, 22.9, 3.98, 5.56, "trapped", 0.039);
    s.panel(1.35, 15.8, 0.35, 3.51, "trap", 0.038);
    f.panel(17.2, 19.5, 0.036, 2.97, "poolDoor", 0.051);
    f.box(16.98, 19.76, 3, 3.2, 0, 1.15, charcoal);

    side(1, signs).panel(3.5, 11.65, 3.52, 5.08, "trapped", 0.046);
    road.polygon(
      [
        [2036, 392.2],
        [2073.9, 387.3],
        [2076.1, 443.4],
        [2035, 445],
      ],
      asphalt,
    );
    stalls(detail, [2069, 398], [2071, 428.5], 11);
    for (let i = 0; i < 7; i++) {
      const a = 2096.6 + i * 2.08,
        f = main.face([a, 451.8], [a + 2, 451.8]);
      f.box(0, 1.97, -0.08, 0.63, -0.39, 0.39, "concrete", "concrete", true);
      f.stop(0, 1.97, 0, 0.4, -0.08, 0.63);
    }
    air(0, 5.65, 6.4, -6.4);
    return;
  }
  if (x === 2265.7) {
    walls(6.35, "brick", 0xf2c9af, 0x675544);
    for (const i of [0, 3, 7, 8, 9]) {
      const f = side(i),
        n = Math.floor((f.length - 0.85) / 4.3);
      for (let j = 0; j < n; j++)
        for (const y of [0.73, 3.77]) {
          const u = ((j + 0.5) * f.length) / n;
          if (i === 8 && Math.abs(u - 15.6) < 4.6) continue;
          f.panel(u - 1.3, u + 1.3, y, y + 1.72, "whiteWindow", 0.047);
          f.box(u - 1.37, u + 1.37, y - 0.112, y, 0, 0.124, 0xbcac99);
          side(i, detail).panel(
            u - 0.7,
            u + 0.7,
            y - 0.55,
            y - 0.21,
            "louver",
            0.065,
          );
        }
    }
    const f = side(8);
    // Mitred hip from the entrance wing around the north wall to the east wing.
    const north = side(9),
      east = side(0);
    const eastHip = north.point(5.1, -5.1),
      westHip = north.point(north.length - 5.1, -5.1);
    const ne = north.point(-0.8, 0.8),
      nw = north.point(north.length + 0.8, 0.8);
    for (const [a, b, c, d] of [
      [nw, f.point(f.length, 0.8), f.point(f.length, -5.1), westHip],
      [ne, nw, westHip, eastHip],
      [east.point(0, 0.8), ne, eastHip, east.point(0, -5.1)],
    ]) {
      main.wall(a, b, 6.18, 6.5, 0x766356);
      const m = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 4);
      const at = (u: number[], v: number[], i: number) =>
        u.map((n, k) => n + ((v[k] - n) * i) / m);
      for (let j = 0; j < m; j++)
        main.quad(
          at(a, b, j),
          at(a, b, j + 1),
          at(d, c, j + 1),
          at(d, c, j),
          6.5,
          8.32,
          "shingles",
          0xe7bb90,
        );
    }
    main.cap(
      [
        westHip,
        eastHip,
        east.point(0, -5.1),
        east.point(0, -12),
        north.point(12, -11.5),
        north.point(north.length - 12, -11.5),
        f.point(f.length, -12),
        f.point(f.length, -5.1),
      ],
      8.32,
      "roof",
    );
    for (const j of [f, east]) {
      const end = j === f ? j.length + 0.06 : -0.06;
      main.wall(
        j.point(end, 0.8),
        j.point(end, -5.1),
        6.21,
        [8.32, 6.51],
        "siding",
      );
    }
    storefront(f, 11.15, 19.92, 2.88, 6, 3);
    for (const u of [10.9, 20.2])
      for (const depth of [1.71, 9.77]) {
        f.box(
          u - 0.39,
          u + 0.39,
          0,
          3.88,
          depth - 0.39,
          depth + 0.39,
          "brick",
          "brick",
          true,
        );
        f.stop(u, u, depth, 0.46, -0.1, 3.88);
      }
    f.box(9.85, 21.25, 3.88, 4.26, 0.01, 10.82, 0x766552, 0xbab4a4);
    f.panel(15.55, 21.25, 4.28, [4.29, 6.19], "siding", 10.82);
    f.panel(9.85, 15.55, 4.27, [6.19, 4.29], "siding", 10.82);
    main.quad(
      f.point(9.77, 0),
      f.point(9.77, 10.96),
      f.point(15.55, 10.96),
      f.point(15.55, 0),
      4.27,
      6.21,
      "shingles",
    );
    main.quad(
      f.point(21.33, 10.96),
      f.point(21.33, 0),
      f.point(15.55, 0),
      f.point(15.55, 10.96),
      4.27,
      6.21,
      "shingles",
    );
    road.polygon(
      [
        [2133.6, 429.5],
        [2218, 423.1],
        [2218, 440.1],
        [2182.2, 441],
        [2184, 478.8],
        [2138.6, 478.7],
      ],
      asphalt,
    );
    stalls(detail, [2160.1, 436.8], [2162.8, 476.2], 14);
    stalls(detail, [2173.5, 474.5], [2171.3, 441.1], 12);
    return;
  }
  if (x === 2101.2) {
    walls(3.69, "brickShop", 0x4b4546, charcoal);
    const f = side(0);
    for (const i of [0, 1, 3]) {
      const wall = side(i),
        w = wall.length;
      wall.box(0.04, w - 0.04, 2.99, 3.42, 0, 1.19, 0x59595a, charcoal);
      wall.box(0.02, w - 0.02, 3.41, 3.65, 0, 1.24, steel, white);
      const left = i === 3 ? 14 : 0.4,
        right = i === 1 ? 22 : w - 0.4;
      const bays = Math.floor((right - left) / 4.3);
      for (let j = 0; j < bays; j++) {
        const a = left + ((right - left) * j) / bays,
          b = left + ((right - left) * (j + 1)) / bays;
        storefront(
          wall,
          a + 0.14,
          b - 0.14,
          2.94,
          3,
          i === 1 && j === 3 ? 0 : -1,
        );
        wall.box(a - 0.08, a + 0.135, 0.02, 2.99, 0, 0.14, charcoal);
      }
    }
    for (const i of [1, 3]) {
      const roof = side(i),
        w = roof.length;
      for (let j = 0; j < 13; j++) {
        const l = (j * w) / 13,
          r = ((j + 1) * w) / 13;
        main.quad(
          roof.point(l, 1.22),
          roof.point(r, 1.22),
          roof.point(r, -7.87),
          roof.point(l, -7.87),
          3.655,
          5.56,
          "flutes",
          0xbabdbc,
        );
      }
    }
    for (const face of [f, side(2)]) {
      face.panel(-1.16, 7.8, 3.65, [5.55, 3.66], "flutes", 0.045, 0x9fa3a6);
      face.panel(7.8, 16.79, 3.65, [3.66, 5.55], "flutes", 0.045, 0x9fa3a6);
    }
    f.box(4.05, 14.09, 3.62, 5.97, 0, 1.51, charcoal);
    side(0, signs).panel(4.22, 13.89, 3.78, 5.81, "korner", 1.54);
    placard(
      main,
      signs,
      [2114.2, 478.4],
      [2109.4, 479.4],
      "korner",
      3.67,
      1.32,
      0xa93025,
    );
    road.polygon(
      [
        [2040, 466.4],
        [2112.7, 465.7],
        [2115.8, 498.2],
        [2118, 508.6],
        [2117.3, 517.8],
        [2040, 516.9],
      ],
      asphalt,
    );
    stalls(detail, [2056.7, 468.1], [2103.7, 468], 16);
    stalls(detail, [2099.7, 515.5], [2066, 515.3], 12);
    stalls(detail, [2104, 501.8], [2104, 486.5], 5);
    return;
  }
  walls(5.69, "flutes", 0xf4eee1, charcoal);
  const f = side(4),
    s = side(4, signs);
  for (const [l, r, logo, back] of [
    [0, 9.71, "atoz", 0xd6d1c1],
    [9.71, 19.47, "solis", charcoal],
    [19.47, 29.54, "speedy", 0x23272a],
  ] as const) {
    f.box(l + 0.01, r - 0.01, 3.03, 5.39, 0, 0.27, back);
    f.box(l + 0.014, r - 0.014, 2.86, 3.09, 0.276, 0.57, 0x484b50);
    storefront(f, l + 0.36, r - 0.36, 2.83, 6, 3);
    const pad = l === 0 ? 2.4 : 0.43;
    s.panel(l + pad, r - pad, 3.25, 5.13, logo, 0.297);
  }
  const south = side(3);
  for (let j = 0; j < 4; j++) {
    const u = 12.58 + j * 5.1;
    south.box(u - 0.09, u + 4.42, 0.04, 4.16, 0, 0.085, charcoal);
    south.bays(u, u + 4.33, 0.044, 4.03, 1, 7, "panels", 0.108, 0xe8e6de);
    south.bays(u + 0.12, u + 4.21, 1.79, 2.37, 4, 1, "ribbon", 0.132);
  }
  storefront(south, 0.44, 10.46, 2.79, 6, 3);
  side(3, signs).panel(0.55, 10.27, 3.24, 5.15, "speedy", 0.093);
  road.polygon(
    [
      [2136.9, 480.1],
      [2196.4, 480.8],
      [2197.5, 492.8],
      [2227, 494.7],
      [2225.9, 527.4],
      [2150, 522.9],
      [2140.5, 518.2],
    ],
    asphalt,
  );
  stalls(detail, [2141.4, 490.7], [2143, 516.1], 9);
  stalls(detail, [2160.1, 489.5], [2158.6, 515], 9);
  placard(main, signs, [2140.6, 486.6], [2144.9, 486.6], "solis", 3.59, 1.18);
  placard(
    main,
    signs,
    [2145.7, 519.7],
    [2150, 518.7],
    "speedy",
    4.31,
    1.3,
    0xa12328,
  );
  air(4, 5.69, 8.1, -15.76);
  air(4, 5.69, 21.5, -12.5);
}
