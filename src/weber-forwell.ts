import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const charcoal = 0x323539;
const steel = 0x65676a;

function garage(f: Frontage, center: number, width = 3.7) {
  const l = center - width / 2,
    r = center + width / 2;
  f.box(l - 0.12, r + 0.12, 0.039, 3.22, 0, 0.09, charcoal);
  f.panel(l, r, 0.043, 3.09, "wash", 0.11);
  f.bays(l + 0.18, r - 0.18, 1.77, 2.16, 5, 1, "ribbon", 0.127);
}

export function weberForwell(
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

  function building(h: number, skin: string, front = 0, cap = steel) {
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      f.bays(
        0,
        f.length,
        -0.065,
        h,
        Math.ceil(f.length / 4),
        Math.ceil(h / 4.8),
        skin,
      );
      f.panel(0, f.length, h - 0.13, h, cap, 0.018);
      f.panel(0, f.length, 0.04, 0.24, "concrete", 0.014, 0xb1aba3);
    }
    main.cap(ring, h);
    const roof = side(front, detail);
    for (let u = 3.2; u < roof.length - 1.5; u += 10.7) {
      roof.box(
        u - 1.13,
        u + 1.13,
        h + 0.006,
        h + 0.89,
        -6.5,
        -5,
        "louver",
        "metal",
        true,
      );
      roof.deck(u - 0.83, u + 0.83, -6.29, -5.21, h + 0.902, "louver");
    }
  }

  function badge(
    i: number,
    logo: string,
    center: number,
    width: number,
    y: number,
    ratio = 4,
    depth = 0.23,
  ) {
    const l = center - width / 2,
      r = center + width / 2,
      top = y + width / ratio;
    side(i).box(
      l - 0.052,
      r + 0.052,
      y - 0.048,
      top + 0.048,
      0,
      depth,
      charcoal,
    );
    side(i, signs).panel(l, r, y, top, logo, depth + 0.019);
  }

  function post(
    cx: number,
    z: number,
    logo: string,
    ratio: number,
    width: number,
    y: number,
    second?: string,
  ) {
    const a = [cx - width / 2, z + 0.1],
      b = [cx + width / 2, z - 0.1];
    const f = main.face(a, b),
      s = signs.face(a, b);
    const center = f.length / 2,
      height = width / ratio;
    f.box(
      center - 0.15,
      center + 0.15,
      -0.05,
      y,
      -0.11,
      0.11,
      steel,
      undefined,
      true,
    );
    f.stop(center, center, 0, 0.19, -0.05, y);
    const top = y + height * (second ? 2 : 1);
    f.box(
      -0.082,
      f.length + 0.082,
      y - 0.08,
      top + 0.08,
      -0.17,
      0.17,
      charcoal,
      undefined,
      true,
    );
    f.stop(0, f.length, 0, 0.17, y - 0.08, top + 0.08);
    for (const d of [-0.19, 0.19]) {
      const l = d < 0 ? f.length : 0,
        r = f.length - l;
      s.panel(l, r, top - height, top, logo, d);
      if (second) s.panel(l, r, y, y + height, second, d);
    }
  }

  const f = side(0);
  if (x === 2010) {
    road.polygon(
      [
        [1976, -694],
        [2016, -696],
        [2020, -675],
        [2024, -610],
        [1979, -606],
      ],
      asphalt,
    );
    building(4.65, "pale");
    for (const i of [0, 1, 2, 3]) {
      const g = side(i);
      g.box(0, g.length, 3.35, 4.6, 0, 0.14, steel);
      g.bays(
        0,
        g.length,
        3.42,
        4.52,
        Math.ceil(g.length / 3.7),
        1,
        "metal",
        0.156,
        0x9a9da2,
      );
    }
    f.deck(0, f.length, 0, 1.58, apron, "paving");
    storefront(f, 1.1, 10.7, 2.64, 5, 3);
    for (const u of [15.1, 28.64]) {
      f.box(u - 2.24, u + 2.24, 0.045, 2.67, 0.005, 0.08, charcoal);
      side(0, signs).panel(u - 2.18, u + 2.18, 0.063, 2.61, "glazedBay", 0.099);
    }
    f.panel(23.72, 25.36, 0.052, 2.56, "entry", 0.035);
    storefront(f, 34.9, 40.5, 2.62, 3, 1);
    storefront(f, 41.06, 48.18, 2.66, 4, 1);
    badge(0, "yummy", 5.9, 1.92, 2.58, 1);
    badge(0, "charles", 21.94, 14.96, 2.68, 7.55);
    badge(0, "sharp", 37.36, 5.64, 2.73);
    badge(0, "jimmy", 44.49, 7.38, 2.71, 3.87);
    const n = side(3);
    garage(n, 5.5);
    n.panel(8.44, 9.7, 0.04, 2.4, "poolDoor", 0.035);
    n.bays(11.4, 20.5, 1.28, 2.57, 4, 1, "ribbon", 0.025);
    badge(3, "jimmy", 15.55, 6.25, 2.83);
    for (const u of [3, 17.5, 33.4, 46])
      side(2, detail).panel(u - 0.6, u + 0.6, 0.04, 2.36, "poolDoor", 0.03);
    stalls(detail, f.point(1, 1.74), f.point(20.25, 1.74), 7);
    stalls(detail, f.point(27, 1.74), f.point(38, 1.74), 4);
    stalls(detail, [1982, -692], [2010, -693.75], 10);
    stalls(detail, [2012.4, -610.24], [1983.8, -608.58], 10);
    return;
  }

  if (x === 2011.6) {
    road.polygon(
      [
        [1972, -604.8],
        [2017, -605.7],
        [2025, -599],
        [2025.6, -570],
        [1973, -568.7],
      ],
      asphalt,
    );
    building(4.33, "dark", 0, charcoal);
    f.deck(-0.1, f.length + 0.1, 0, 2.16, apron, "paving");
    for (const u of [2.46, 9.02]) {
      const kfc = u > 5,
        color = kfc ? 0xc22c32 : 0x634582;
      f.box(
        u - 2.35,
        u + 2.35,
        0.04,
        5.36,
        -0.068,
        0.16,
        kfc ? "timber" : "flutes",
        charcoal,
        true,
      );
      f.box(
        u - 2.37,
        u + 2.37,
        5.35,
        5.55,
        -0.13,
        0.24,
        color,
        undefined,
        true,
      );
      f.panel(u - 1.98, u + 1.98, 0.36, 2.83, "harveyWindow", 0.19);
      f.box(u - 2.14, u + 2.14, 2.85, 3.03, 0.14, 0.86, charcoal);
      badge(0, kfc ? "kfc" : "taco", u, 2.06, 3.17, 1, 0.34);
    }
    f.panel(4.95, 6.55, 0.046, 2.69, "entry", 0.057);
    f.box(4.68, 6.79, 2.72, 2.95, 0, 1.39, charcoal);
    for (const i of [1, 3]) {
      const g = side(i),
        left = i === 1 ? 8.2 : 0.44;
      g.bays(left, left + 6.94, 0.44, 2.67, 2, 1, "harveyWindow", 0.027);
      g.box(left - 0.14, left + 7.08, 2.74, 2.92, 0, 0.84, charcoal);
      g.panel(0, g.length, 4.02, 4.29, i === 1 ? 0x634582 : 0xc22c32, 0.04);
      badge(i, i === 1 ? "taco" : "kfc", i === 1 ? 5.88 : 9.6, 2.25, 1.39, 1);
    }
    const pickup = side(1);
    pickup.box(1.31, 3.81, 0.045, 3.34, 0, 0.31, "timber", charcoal);
    pickup.panel(1.58, 3.54, 0.98, 2.34, "glass", 0.332);
    pickup.box(1.22, 3.93, 2.42, 2.62, 0.29, 1.25, charcoal);
    side(2).panel(4.2, 5.53, 0.042, 2.31, "poolDoor", 0.036);
    post(2022, -594, "kfc", 1, 2.23, 3.65, "taco");
    stalls(detail, [1975, -603.2], [2011, -604], 13);
    stalls(detail, [1974, -574.8], [1974, -596.8], 8);
    stalls(detail, [2019.8, -572], [2019.9, -588.8], 6);
    return;
  }

  if (x === 1992.4) {
    road.polygon(
      [
        [1966, -568.2],
        [2026, -569.4],
        [2027, -539.4],
        [1966, -537.9],
      ],
      asphalt,
    );
    building(7.2, "pale", 4, 0x42484f);
    const navy = 0x263d54;
    for (const i of [1, 3, 4, 5, 6, 7]) {
      const g = side(i),
        n = Math.round((g.length - 1.2) / 2.6);
      g.bays(
        0.62,
        g.length - 0.62,
        4.45,
        6.32,
        n,
        1,
        "ribbon",
        0.034,
        [0xd0e2f1, 0xfefefe, 0xb9cbd8],
      );
      g.box(0.48, g.length - 0.48, 4.31, 4.42, 0, 0.148, steel);
      if (i !== 1)
        g.bays(0.63, g.length - 0.63, 0.85, 2.68, n, 1, "ribbon", 0.032);
    }
    const entry = side(1);
    entry.deck(0, entry.length, 0, 5.83, apron, "paving");
    storefront(entry, 0.22, 8.78, 2.65, 5, 2);
    entry.panel(8.78, entry.length - 0.22, 0.22, 2.65, "glass", 0.024);
    entry.box(0.12, entry.length - 0.12, 2.74, 3.08, 0, 1.65, navy);
    badge(1, "gina", 6, 4.54, 3.15);
    side(4).box(0.11, 16.68, 2.78, 4.25, 0, 0.14, navy);
    badge(4, "gina", 8.39, 5.24, 2.86);
    badge(5, "gina", 24.64, 5.33, 2.84);
    stalls(detail, [1967.6, -540.3], [1967, -565.5], 9);
    stalls(detail, [2016.8, -544.2], [2016.3, -558.2], 5);
    return;
  }

  if (x === 1983.3) {
    road.polygon(
      [
        [1942, -536.9],
        [2027, -538.7],
        [2028.4, -503.6],
        [1977, -501.5],
        [1962, -502.2],
        [1961, -516.6],
        [1942, -516.3],
      ],
      asphalt,
    );
    building(4.65, "cladding");
    f.deck(0, 12.51, 0, 1.82, apron, "paving");
    f.box(0.07, f.length - 0.07, 3.31, 4.62, 0, 0.16, 0x232927);
    f.panel(0.09, f.length - 0.1, 3.32, 3.51, 0x158052, 0.185);
    storefront(f, 0.57, 12.2, 2.93, 6, 2);
    badge(0, "enterprise", 6.29, 6.64, 3.16, 5, 0.28);
    garage(f, 15, 3.69);
    garage(f, 20.34, 3.69);
    const entry = side(2);
    storefront(entry, 1.2, 8.4, 2.69, 3, 1);
    badge(2, "enterprise", 4.8, 5.3, 3.2, 5);
    side(1).bays(0.67, 10.16, 0.78, 2.71, 4, 1, "glass", 0.03);
    for (const u of [5.33, 12.86, 20.36]) garage(side(5), u);
    side(5).panel(28.48, 29.8, 0.044, 2.48, "poolDoor", 0.04);
    post(2024, -530.1, "enterprise", 5, 5.06, 3.53);
    stalls(detail, [1987, -535], [2017, -535.72], 11);
    stalls(detail, [2021, -504.9], [1987, -504.11], 12);
    stalls(detail, [2017.6, -513.3], [2017.14, -527.37], 5);
    return;
  }

  road.polygon(
    [
      [1977.2, -500.7],
      [2028.6, -502.9],
      [2030.4, -472.3],
      [2022, -465],
      [1980, -462.5],
    ],
    asphalt,
  );
  building(4.1, "brickShop");
  const south = side(1),
    north = side(3);
  const a = south.point(6),
    b = south.point(13.4),
    c = south.point(20.8);
  const d = north.point(north.length - 6),
    e = north.point(north.length - 13.4),
    g = north.point(north.length - 20.8);
  main.quad(a, b, e, d, [4.1, 6.35], [6.35, 4.1], "metal", 0x9c8d7b);
  main.quad(b, c, g, e, [6.35, 4.1], [4.1, 6.35], "metal", 0x9c8d7b);
  for (const [l, mid, r] of [
    [a, b, c],
    [g, e, d],
  ]) {
    main.wall(l, mid, 4.1, [6.35, 4.1], "timber");
    main.wall(mid, r, 4.1, [4.1, 6.35], "timber");
  }
  for (const u of [3.06, 8.88, 14.44, 20.02]) garage(south, u, 4.04);
  storefront(south, 23.19, 33.41, 2.67, 5, 1);
  badge(1, "n373", 13.41, 5.34, 4.19);
  north.panel(14.77, 16.13, 0.046, 2.51, "entry", 0.053);
  north.bays(2.16, 11.4, 1, 2.41, 4, 1, "glass", 0.028);
  storefront(f, 0.77, 12.96, 2.49, 5, 2);
  f.box(0.1, f.length - 0.1, 2.58, 4.06, 0, 0.17, 0xede7d8);
  badge(0, "n373", 10.67, 3.68, 2.82);
  const bin = main.face([2013.88, -477.06], [2014.1, -470.97]);
  bin.box(0, bin.length, 0.043, 2.64, -2.44, 0, "flutes", 0xcaccce, true);
  bin.stop(0, bin.length, -1.22, 1.22, -0.1, 2.64);
  const label = signs.face(bin.point(0), bin.point(bin.length));
  label.panel(0.45, 5.64, 0.88, 2.178, "storage", 0.024);
  label.panel(5.64, 0.45, 0.88, 2.178, "storage", -2.464);
  for (const u of [0.08, bin.length - 0.08])
    bin.box(
      u - 0.07,
      u + 0.07,
      0.045,
      2.66,
      -2.45,
      0.026,
      steel,
      undefined,
      true,
    );
  stalls(detail, [2016.2, -482.9], [2015.2, -494.3], 4);
  stalls(detail, [2018, -465.75], [1982, -463.39], 13);
}
