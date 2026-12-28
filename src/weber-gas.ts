import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet, Point } from "./types.ts";
import { shell, storefront } from "./king-weber-lots.ts";

const red = 0xb73934,
  white = 0xe2e2da,
  charcoal = 0x38393c;
const yellow = 0xdfb442;

function island(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  a: Point,
  b: Point,
) {
  const f = main.face(a, b),
    g = detail.face(a, b);
  f.box(-2.02, 2.02, 0.03, 0.19, -0.58, 0.58, "concrete", "paving", true);
  f.stop(-1.56, 1.56, 0, 0.51, -0.1, 2.2);
  f.box(-0.23, 0.23, 0.18, 4.69, -0.25, 0.25, white, "cladding", true);
  f.stop(-0.05, 0.05, 0, 0.24, 2.2, 4.69);
  for (const u of [-1, 1]) {
    f.box(u - 0.48, u + 0.48, 0.18, 2.18, -0.33, 0.33, red, red, true);
    for (const side of [-1, 1]) {
      const v = (s: number) => u + side * s;
      g.panel(v(-0.41), v(0.41), 0.96, 1.86, charcoal, side * 0.344);
      g.panel(v(-0.29), v(0.29), 1.43, 1.77, 0xabbcb5, side * 0.351);
      g.panel(v(-0.24), v(0.24), 1.05, 1.14, yellow, side * 0.353);
      g.panel(v(-0.48), v(0.48), 1.86, 2.18, white, side * 0.345);
      signs
        .face(a, b)
        .panel(v(-0.425), v(0.425), 1.935, 2.105, "gas", side * 0.357);
      for (const s of [-1, 1])
        g.box(
          u + s * 0.49 - 0.026,
          u + s * 0.49 + 0.026,
          0.49,
          1.65,
          side * 0.35 - 0.027,
          side * 0.35 + 0.027,
          0x212224,
          undefined,
          true,
        );
    }
    const post = 1.76 * u;
    g.box(
      post - 0.073,
      post + 0.073,
      0.17,
      0.91,
      -0.077,
      0.077,
      yellow,
      undefined,
      true,
    );
  }
}

function canopy(main: FrontageMesh, detail: FrontageMesh, signs: FrontageMesh) {
  const a = [2068.52, -644.54],
    b = [2068.19, -624.58];
  const f = main.face(a, b),
    point = f.point,
    roof: Point[] = [];
  for (const [u, d, quarter] of [
    [1.12, -1.12, 2],
    [18.84, -1.12, 1],
    [18.84, -16.21, 0],
    [1.12, -16.21, -1],
  ]) {
    for (let i = 0; i <= 5; i++) {
      const angle = ((quarter - i / 5) * Math.PI) / 2;
      roof.push(point(u + 1.12 * Math.cos(angle), d + 1.12 * Math.sin(angle)));
    }
  }
  main.cap(roof, 5.79, "roof");
  for (let i = 0; i < roof.length; i++) {
    const edge = main.face(roof[i], roof[(i + 1) % roof.length]);
    edge.panel(0, edge.length, 4.67, 4.81, red);
    edge.panel(0, edge.length, 4.81, 5.59, white);
    edge.panel(0, edge.length, 5.59, 5.79, red);
  }
  for (let i = 0; i < 11; i++)
    main.quad(
      roof[i],
      roof[23 - i],
      roof[22 - i],
      roof[i + 1],
      4.67,
      4.67,
      white,
    );
  for (const [i, j] of [
    [5, 6],
    [11, 12],
    [23, 0],
  ]) {
    const side = signs.face(roof[i], roof[j]);
    side.panel(1.45, 5.35, 4.81, 5.59, "gas", 0.03);
  }
  for (const u of [4.95, 15.01])
    for (const d of [-4.22, -12.58]) {
      island(main, detail, signs, point(u, d), point(u + 1, d));
      for (const offset of [-1.7, 1.7]) {
        const depth = d + offset;
        detail
          .face(a, b)
          .deck(
            u - 0.64,
            u + 0.64,
            depth + 0.19,
            depth - 0.19,
            4.634,
            0xfffbe5,
          );
      }
    }
  for (let i = 0; i < 6; i++)
    f.deck(
      0.37,
      19.59,
      -0.36 - i * 2.8,
      -3.16 - i * 2.8,
      0.052,
      "concrete",
      0xdbd9d0,
    );
  const shop = [
    point(0.75, -17.24),
    point(11.8, -17.24),
    point(11.8, -28),
    point(0.75, -28),
  ];
  shell(main, shop, 4.27, "pale");
  main.cap(shop, 4.27);
  const front = main.face(shop[0], shop[1]);
  storefront(front, 0.46, 10.59, 2.99, 5, 2);
  front.box(-0.12, 11.17, 3.15, 3.33, 0.01, 1.39, red, white, true);
  front.deck(0, 11.05, 0, 1.38, 0.098, "paving");
  const south = main.face(shop[1], shop[2]);
  south.bays(0.39, 7.34, 0.4, 3.02, 3, 1, "forecourt", 0.032);
  south.panel(7.8, 9.15, 0.04, 2.32, "entry", 0.036);
  signs.face(shop[1], shop[2]).panel(2.3, 6.9, 3.21, 4.13, "gas", 0.04);
}

function wash(main: FrontageMesh, detail: FrontageMesh, signs: FrontageMesh) {
  const ring = [
    [2097.2, -630.16],
    [2096.78, -608.6],
    [2105.91, -608.42],
    [2106.33, -629.98],
  ];
  shell(main, ring, 4.73, "pale");
  main.cap(ring, 4.73);
  const side = main.face(ring[0], ring[1]);
  side.bays(2.21, 16.33, 1.16, 3.11, 5, 1, "glass", 0.042);
  side.panel(18.39, 19.83, 0.063, 2.33, "entry", 0.034);
  signs
    .face(ring[0], ring[1])
    .panel(7.44, 12.24, 3.34, 4.54, "washSign", 0.029);
  for (const [a, b] of [
    [ring[1], ring[2]],
    [ring[3], ring[0]],
  ]) {
    const f = main.face(a, b),
      g = detail.face(a, b);
    f.box(0.18, f.length - 0.18, 4.57, 4.85, 0.01, 0.29, red, white, true);
    const u = a === ring[1] ? 3.45 : f.length - 3.45;
    f.panel(u - 1.96, u + 1.96, 0.035, 3.32, "wash", 0.046);
    signs.face(a, b).panel(u - 2.04, u + 2.04, 3.44, 4.46, "washSign", 0.032);
    for (const x of [u - 2.11, u + 2.11])
      g.box(x - 0.084, x + 0.084, 0, 1.11, 0.5, 0.68, yellow, undefined, true);
  }
  for (const u of [4.7, 12.3, 17.2])
    detail
      .face(ring[0], ring[1])
      .box(
        u - 0.74,
        u + 0.74,
        4.71,
        5.56,
        -5.11,
        -3.57,
        "louver",
        "metal",
        true,
      );
}

function pylon(main: FrontageMesh, signs: FrontageMesh) {
  const a = [2051.49, -658.45],
    b = [2055.74, -659.13];
  const f = main.face(a, b),
    s = signs.face(a, b);
  const mid = f.length / 2;
  f.box(
    mid - 0.36,
    mid + 0.36,
    -0.01,
    5.11,
    -0.31,
    0.31,
    "metal",
    charcoal,
    true,
  );
  f.stop(mid, mid, 0, 0.4, -0.2, 5.11);
  f.box(0, f.length, 5, 10.73, -0.26, 0.26, charcoal, 0x797672, true);
  for (const d of [-1, 1])
    s.panel(mid - 2.07 * d, mid + 2.07 * d, 5.1, 10.62, "gasPost", 0.28 * d);
}

function store(main: FrontageMesh, detail: FrontageMesh, signs: FrontageMesh) {
  const ring = [
    [2220, -712.4],
    [2218.6, -583.5],
    [2296, -582.6],
    [2295.8, -691.7],
    [2258.4, -691.8],
    [2258.1, -712.3],
  ];
  shell(main, ring, 8.66, "concrete", 0xd0cabc);
  main.cap(ring, 8.66);
  const a = ring[0],
    b = ring[1],
    f = main.face(a, b),
    g = detail.face(a, b),
    s = signs.face(a, b);
  f.bays(0, f.length, 0.05, 1.13, 31, 1, "dark", 0.026);
  f.bays(0, f.length, 4.94, 8.46, 29, 1, "trim", 0.03);
  f.box(-0.04, f.length + 0.04, 8.45, 8.78, -0.03, 0.32, red, "metal", true);
  f.deck(40.4, 119.9, 0, 2.88, 0.091, "paving");
  for (let i = 0; i < 7; i++) {
    const u = 4.64 + i * 5.16;
    f.panel(u - 2.09, u + 2.09, 0.041, 4.46, "wash", 0.052);
    g.box(u - 2.36, u - 2.18, 0, 4.88, 0.01, 0.24, red, "metal");
  }
  s.panel(12.24, 23.84, 5.17, 8.07, "auto", 0.07);
  f.box(42.2, 74.2, 3.65, 4.49, 0.07, 3.86, red, "metal", true);
  f.box(43, 73.4, 4.51, 10.12, -0.31, 0.62, 0xc9c9c8, "cladding", true);
  s.panel(44.32, 49.12, 4.94, 9.74, "tire", 0.654);
  s.panel(50.66, 71.94, 5.79, 8.83, "tireName", 0.656);
  for (const u of [43.4, 58.1, 72.87]) {
    f.box(u - 0.33, u + 0.33, 0.084, 3.67, 2.8, 3.42, red, red, true);
    f.stop(u, u, 3.11, 0.34, -0.1, 3.67);
  }
  for (const u of [44.13, 58.94]) {
    f.bays(u, u + 13.2, 0.13, 3.51, 4, 1, "goodGlass", 0.076);
    g.bays(u + 3.28, u + 9.92, 0.091, 2.74, 2, 1, "entry", 0.116);
  }
  for (let i = 0; i < 13; i++) {
    const u = 40.8 + i * 2.9;
    g.box(
      u - 0.086,
      u + 0.086,
      0.034,
      1.14,
      3.98,
      4.16,
      yellow,
      undefined,
      true,
    );
  }
  for (const u of [82, 98, 114]) {
    f.box(u - 0.7, u + 0.7, 0.05, 8.44, 0.035, 0.32, "pale", "metal");
    f.bays(u + 0.89, u + 14.5, 2.8, 4.37, 4, 1, "slats", 0.033);
  }
  for (let i = 0; i < 14; i++) {
    const u = 6 + i * 8.72;
    g.box(u - 1.74, u + 1.74, 8.65, 9.66, -12.7, -9.4, "louver", "metal", true);
    for (const d of [-21, -29, -37])
      g.deck(u - 2.26, u + 2.26, d, d + 5.28, 8.79, "ribbon", 0x444e56);
  }
}

function parking(road: GroundSheet, main: FrontageMesh, detail: FrontageMesh) {
  const west = [
    [2059, -656],
    [2059, -612],
    [2061, -609],
    [2065, -608],
    [2067, -605],
    [2067, -600],
    [2064, -598],
  ];
  const north = [
    [2059, -656],
    [2060, -661],
    [2063, -663],
    [2080, -664],
    [2084, -665],
    [2103, -676],
    [2106, -680],
    [2104, -687],
  ];
  road.polygon(
    [
      ...west,
      [2049, -598],
      [2049, -589],
      [2063, -589],
      [2063, -583],
      [2179, -583],
      [2208, -581],
      [2220, -581],
      [2220, -716],
      [2200, -721],
      [2197, -728],
      [2190, -726],
      [2192, -710],
      [2151, -708],
      [2124, -693],
      [2119, -692],
      [2113, -693],
      ...north.slice(1).reverse(),
    ],
    0.035,
  );
  const verge = [
    ...west,
    [2053, -598],
    [2050, -601],
    [2049, -650],
    [2051, -660],
    [2055, -665],
    [2060, -667],
    [2080, -671],
    [2093, -675],
    [2101, -685],
    ...north.slice(1).reverse(),
  ];
  main.cap(verge, 0.118, "grass");
  for (let i = 0; i < verge.length; i++)
    main.wall(
      verge[(i + 1) % verge.length],
      verge[i],
      0.012,
      0.118,
      "concrete",
    );
  const beds = main.face([2053.4, -653], [2054.1, -605]);
  for (const d of [0, 13.8, 27.4, 41.1])
    beds.deck(d, d + 5.51, -1.6, 1.62, 0.127, "soil");
  for (const [z, n] of [
    [-673, 26],
    [-656, 27],
    [-638, 27],
    [-620, 26],
    [-602, 16],
  ]) {
    const f = detail.face([2126.4, z], [2205, z + 0.87]);
    const w = 2.86 * n;
    for (let i = 0; i <= n; i++)
      f.deck(i * 2.86 - 0.047, i * 2.86 + 0.047, -5.26, 5.26, 0.044, 0xdcc078);
    f.deck(0, w, -0.044, 0.044, 0.045, 0xdcc078);
  }
  for (let i = 0; i < 15; i++) {
    const z = -662 + 1.18 * i;
    detail
      .face([2207.7, z], [2216.1, z])
      .deck(0, 8.4, 0, 0.42, 0.044, 0xe3be58);
  }
}

export function weberGas(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
) {
  parking(road, main, detail);
  canopy(main, detail, signs);
  wash(main, detail, signs);
  pylon(main, signs);
  store(main, detail, signs);
}
