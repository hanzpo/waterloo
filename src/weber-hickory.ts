import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls } from "./king-weber-lots.ts";

const dark = 0x303536;
const red = 0xbf252b;
const blue = 0x1961ab;
const curb = [
  [2030.7, 67.4],
  [2060.7, 68.1],
  [2062.6, 67.8],
  [2066.9, 65.1],
  [2071.4, 65.1],
];

function bed(main: FrontageMesh, ring: number[][]) {
  main.cap(ring, 0.119, "grass");
  ring.forEach((a, i) =>
    main.wall(a, ring[(i + 1) % ring.length], 0, 0.119, "concrete"),
  );
}

function placard(
  main: FrontageMesh,
  signs: FrontageMesh,
  a: number[],
  b: number[],
  logo: string,
  y: number,
  ratio: number,
) {
  const f = main.face(a, b),
    s = signs.face(a, b);
  const w = f.length,
    top = y + w / ratio,
    mid = w / 2;
  f.box(mid - 0.16, mid + 0.16, 0, y, -0.16, 0.16, red, undefined, true);
  f.stop(mid, mid, 0, 0.2, -0.1, y);
  f.box(
    -0.06,
    w + 0.06,
    y - 0.055,
    top + 0.055,
    -0.17,
    0.17,
    dark,
    undefined,
    true,
  );
  s.panel(0, w, y, top, logo, 0.184);
  s.panel(w, 0, y, top, logo, -0.184);
}

function patio(main: FrontageMesh, detail: FrontageMesh, x: number, z: number) {
  const table = detail.face([x, z], [x + 1, z]);
  table.box(-0.033, 0.033, 0.043, 2.7, -0.033, 0.033, dark, undefined, true);
  table.box(-0.39, 0.39, 0.75, 0.81, -0.39, 0.39, "wood", dark, true);
  for (const u of [-0.72, 0.72]) {
    table.box(
      u - 0.052,
      u + 0.052,
      0.041,
      0.47,
      -0.052,
      0.052,
      dark,
      undefined,
      true,
    );
    table.box(u - 0.19, u + 0.19, 0.44, 0.5, -0.2, 0.2, "wood", dark, true);
  }
  main.collision([x - 0.64, z], [x + 0.64, z], 0.31, -0.1, 0.81);
  const rim = (r: number) =>
    Array.from({ length: 8 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / 4),
      z - r * Math.sin((i * Math.PI) / 4),
    ]);
  const upper = rim(0.085),
    lower = rim(1.13);
  detail.cap(upper, 2.72, dark);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    detail.quad(
      lower[i],
      lower[j],
      upper[j],
      upper[i],
      2.19,
      2.72,
      i % 2 ? 0x125a48 : 0x135342,
    );
    detail.wall(lower[i], lower[j], 2.07, 2.19, 0x164939);
  }
}

export function weberHickory(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const side = (i: number, mesh = main) =>
    mesh.face(ring[(i + 1) % ring.length], ring[i]);
  function walls(h: number, skin: string, tint: number, coping: number) {
    ring.forEach((_, i) => {
      const f = side(i);
      f.bays(
        0,
        f.length,
        -0.05,
        h,
        Math.ceil(f.length / 3.6),
        1,
        skin,
        0,
        tint,
      );
      f.panel(0, f.length, 0.036, 0.24, "concrete", 0.014);
      f.panel(0, f.length, h - 0.115, h, coping, 0.017);
    });
    main.cap(ring, h);
  }
  function air(i: number, u: number, d: number, y: number) {
    const f = side(i, detail);
    f.box(
      u - 1.12,
      u + 1.12,
      y - 0.023,
      y + 0.85,
      d - 0.86,
      d + 0.86,
      "louver",
      "metal",
      true,
    );
    f.deck(u - 0.86, u + 0.86, d - 0.68, d + 0.68, y + 0.863, "louver");
  }
  if (x === 2128.3) {
    const verge = [
      [2075.7, -103.2],
      [2080.1, -68.2],
      [2092.1, -69.5],
      [2092.7, -70.5],
      [2087.7, -70.2],
      [2084.4, -98.4],
      [2089.2, -99.2],
      [2088, -101.7],
      [2086.1, -102.9],
    ];
    bed(main, verge);
    road.polygon(
      [
        [2075, -107.7],
        verge[0],
        ...verge.slice(1).reverse(),
        [2081.6, -58.2],
        [2094.8, -59.9],
        [2136, -60.9],
        [2134.1, -96.8],
        [2129, -96.1],
        [2128, -104.8],
        [2095, -102.3],
        [2092.3, -106.7],
        [2090.7, -107.2],
      ],
      asphalt,
    );
    placard(
      main,
      signs,
      [2086.64, -69.36],
      [2089.83, -69.8],
      "partPost",
      2.52,
      2 / 3,
    );
    walls(6.56, "flutes", 0xdf3439, 0x982126);
    const f = side(2),
      w = f.length,
      center = w / 2;
    f.bays(0, w, 0.25, 3.95, 8, 1, "panels", 0.027, red);
    f.deck(0, w, 0, 1.69, apron, "paving");
    const south = side(1);
    south.deck(0, south.length, 0, 1.68, apron, "paving");
    f.panel(4.2, w - 1.62, 0.36, 3.69, dark, 0.067);
    for (let i = -3; i <= 4; i++) {
      const u = center + i * 2.25;
      f.panel(
        u - 1.063,
        u + 1.063,
        i ? 0.52 : 0.052,
        3.56,
        i ? "glass" : "entry",
        0.097,
      );
    }
    f.box(3.77, w - 1.15, 3.68, 3.94, 0.03, 0.92, red, dark);
    side(2, signs).panel(
      center - 5.45,
      center + 5.45,
      4.11,
      6.29,
      "part",
      0.065,
    );
    south.bays(0.51, 8.44, 0.5, 3.58, 4, 1, "glass", 0.036);
    side(1, signs).panel(1.24, 10.74, 4.21, 6.11, "part", 0.06);
    side(0, signs).panel(9.1, 12.8, 0.037, 3.74, "garage", 0.046);
    for (const u of [center - 1.56, center + 1.56]) {
      f.box(
        u - 0.093,
        u + 0.093,
        0.045,
        1.14,
        1.27,
        1.46,
        0xe7b82c,
        undefined,
        true,
      );
      f.stop(u, u, 1.36, 0.11, -0.1, 1.14);
    }
    air(2, 7.4, -8.3, 6.56);
    air(2, 7.4, -16.6, 6.56);
    stalls(detail, f.point(0.25, 1.85), f.point(w - 0.24, 1.85), 9, 5.37);
    stalls(detail, [2087.86, -70.98], [2084.69, -98.03], 10, 5.19);
    stalls(detail, south.point(4.7, 1.8), south.point(23.6, 1.8), 7, 5.26);
  }
  if (x === 2044.3) {
    road.polygon(
      [
        ...curb,
        [2075.8, 101.6],
        [2076, 104.2],
        [2068.6, 104.1],
        [2068.6, 101.6],
        [2035.2, 101.8],
        [2031.4, 80.4],
      ],
      asphalt,
    );
    walls(5.77, "pale", 0xfffefa, 0xbec0bf);
    const f = side(2),
      w = f.length,
      s = side(2, signs),
      u = (w * 5) / 12;
    f.box(-0.04, w + 0.04, 3.78, 6.07, -0.19, 0.21, "flutes", "metal", true);
    f.panel(w - 3.97, w, 3.78, 6.07, blue, 0.225);
    s.panel(2.88, 14.43, 3.89, 5.99, "speedy", 0.238);
    f.panel(u - 2.23, u + 1.06, 0.049, 2.86, dark, 0.036);
    f.panel(u - 2.16, u - 0.8, 0.39, 2.79, "glass", 0.056);
    f.panel(u - 0.73, u + 0.75, 0.051, 2.81, "entry", 0.058);
    f.deck(u - 2.66, u + 1.18, 0, 1.22, apron, "paving");
    for (let i = 0; i < 3; i++) {
      const center = 11.34 + i * 3.4;
      f.panel(center - 1.58, center + 1.58, 0.039, 3.57, dark, 0.032);
      s.panel(center - 1.49, center + 1.49, 0.052, 3.45, "garage", 0.049);
      side(2, detail).box(
        center - 1.68,
        center - 1.58,
        0.036,
        0.87,
        0.15,
        0.25,
        0xe7be49,
        undefined,
        true,
      );
    }
    const north = side(1);
    north.panel(0, 2.38, 3.78, 5.76, blue, 0.032);
    north.bays(3.41, 18.95, 2.13, 3.29, 6, 1, "glass", 0.033);
    north.panel(20.16, 21.68, 0.041, 2.28, "poolDoor", 0.037);
    air(2, 6.12, -4.25, 5.77);
    placard(
      main,
      signs,
      [2070.47, 103.07],
      [2075.06, 102.75],
      "speedyPost",
      3.89,
      3.5,
    );
    stalls(detail, [2033.5, 68.2], [2070.7, 69], 13, 4.89);
    stalls(detail, [2037.75, 92.95], [2037.65, 76.14], 6, 5.31);
  }
  if (x === 2060) {
    road.polygon(
      [
        [2018.7, 33.98],
        [2057, 34.83],
        [2057.1, 40.48],
        [2062.86, 41.34],
        [2064.22, 42.86],
        [2066.3, 55.31],
        [2068.21, 59.14],
        [2070.8, 59.32],
        ...curb.slice().reverse(),
        [2027.5, 66.9],
      ],
      asphalt,
    );
    walls(5.43, "panels", 0x525354, dark);
    const f = side(0),
      m = f.length / 2,
      north = side(3);
    f.deck(0, f.length, 0, 3.1, apron, "paving");
    north.deck(0.14, north.length, 0, 2.17, apron, "paving");
    f.bays(0, 3.11, 0.27, 5.3, 3, 1, "timber", 0.031);
    f.bays(12.58, f.length, 0.27, 5.3, 3, 1, "timber", 0.031);
    f.panel(m - 4.62, m + 4.62, 0.28, 3.14, dark, 0.047);
    for (let i = -2; i <= 2; i++) {
      const u = m + i * 1.81;
      f.panel(
        u - 0.861,
        u + 0.861,
        i ? 0.42 : 0.054,
        3.04,
        i ? "goodGlass" : "entry",
        0.073,
        0xa4b8bd,
      );
    }
    f.box(2.83, 12.79, 3.1, 3.34, 0.018, 0.91, dark);
    side(0, signs).panel(m - 3.84, m + 3.84, 3.56, 5.096, "coffee", 0.071);
    north.bays(0, 5.22, 0.27, 5.31, 5, 1, "timber", 0.029);
    north.bays(5.28, 15.78, 0.45, 3.05, 5, 1, "goodGlass", 0.035, 0xa1b2b9);
    north.box(4.97, 16.1, 3.12, 3.33, 0.013, 1.1, dark);
    side(3, signs).panel(6.58, 14.28, 3.52, 5.06, "coffee", 0.05);
    const west = side(2);
    west.bays(0, 4.51, 0.27, 5.3, 4, 1, "timber", 0.041);
    west.panel(9.4, 11.63, 1.08, 2.48, "glass", 0.053);
    west.box(9.16, 11.88, 1.02, 1.09, 0, 0.28, dark);
    west.box(8.91, 12.2, 2.53, 2.75, 0, 1.17, dark);
    patio(main, detail, 2061.65, 54.77);
    patio(main, detail, 2061.71, 60.36);
    air(0, 5.72, -4.29, 5.43);
    air(0, 7.42, -13.48, 5.43);
    air(0, 11.97, -4.29, 5.43);
    stalls(detail, [2030.7, 34.65], [2056.77, 35.05], 9, 5.29);
    const paint = detail.face([2057, 41.92], [2059, 41.92]);
    for (let i = 0; i < 6; i++)
      paint.deck(0, 2, 0.81 * i, 0.81 * i + 0.22, 0.044, 0xd4b05c);
  }
}
