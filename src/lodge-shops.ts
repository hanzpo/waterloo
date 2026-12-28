import type { Frontage } from "./king-student-mesh.ts";
import type { Parcel } from "./lodge-lots.ts";
import {
  canopy,
  coping,
  dark,
  decal,
  lamp,
  lot,
  plant,
  post,
  pylon,
  shell,
} from "./lodge-lots.ts";
import { stalls } from "./king-weber-lots.ts";

function bikeRack(f: Frontage, x: number) {
  const ring = 0x8d9292;
  f.box(x - 0.027, x + 0.027, 0.02, 0.94, -0.026, 0.026, ring, ring, true);
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4,
      b = a + Math.PI / 4;
    const l = x + 0.26 * Math.cos(a),
      r = x + 0.26 * Math.cos(b);
    const y = 0.66 + 0.26 * Math.sin(a),
      z = 0.66 + 0.26 * Math.sin(b);
    f.panel(l, r, [y, z], [z + 0.035, y + 0.035], ring, -0.025);
    f.panel(r, l, [z, y], [y + 0.035, z + 0.035], ring, 0.025);
  }
}

export function climbing(p: Parcel) {
  const h = 5.74;
  shell(p, h, "block", 0x646466);
  for (let i = 0; i < 4; i++) {
    const f = p.side(i);
    const n = i % 2 ? 4 : 12;
    for (let j = 0; j <= n; j++) {
      const u = 0.19 + ((f.length - 0.38) * j) / n;
      f.box(u - 0.145, u + 0.145, -0.04, h - 0.12, -0.02, 0.085, 0x4b4a4c);
    }
    f.panel(0, f.length, h - 0.28, h, 0x39393c, 0.091);
  }
  const f = p.side(1),
    d = p.side(1, p.trim);
  for (const x of [2.24, 4.48]) decal(f, x, 1.14, 1.02, 1.24, "recess");
  f.panel(7.55, 10.68, 0, 5.38, "cladding", 0.109);
  decal(f, 9.12, 2.25, 0.04, 2.37, "entry", 0.13);
  f.box(7.39, 10.84, 3.02, 3.32, 0.11, 1.48, 0x353638);
  decal(f, 3.5, 5.09, 3.2, 0.86, "climbing", 0.125);
  f.deck(0, 30.65, 0, 1.82, 0.053, "sill");
  for (const x of [6.68, 21.2, 29.85])
    d.box(x - 0.14, x + 0.14, 4.74, 4.93, 0.04, 0.19, 0xfffce3, dark);
  const west = p.side(2);
  decal(west, 49.45, 2.42, 0.04, 2.55, "entry", 0.112);
  for (const x of [18, 43, 64, 89])
    decal(west, x, 3.6, 0.042, 3.77, "bay", 0.118);
  west.box(47.33, 51.57, 2.69, 2.95, 0.08, 1.23, dark);
  decal(west, 49.45, 4.55, 3.2, 1.02, "golf", 0.121);
  decal(west, 5.6, 1.1, 0.042, 2.15, "exit");
  for (const x of [7, 35, 72, 94])
    decal(p.side(0), x, 1.01, 0.042, 2.15, "exit", 0.12);
  for (const [x, z] of [
    [11, 9],
    [19, 31],
    [9, 48],
    [23, 51],
    [12, 67],
    [23, 77],
    [14, 91],
  ])
    plant(d, x, -z, h);
  lot(p, [
    [1901, 448.1],
    [1918.3, 329.8],
    [1985.4, 339.3],
    [1969, 450.6],
    [1956, 450.5],
    [1954, 447.8],
    [1918, 447],
    [1915, 450],
    [1908, 450],
    [1909.2, 447.2],
  ]);
  stalls(p.trim, [1956.5, 440.4], [1969.35, 350.2], 33, 5.3);
  stalls(p.trim, [1927, 367], [1917.85, 430.9], 23, 5.2);
  const sign = p.main.face([1928.3, 448.1], [1929.1, 449.1]);
  for (const x of [-1.37, 1.37]) post(sign, x, 5.26, 0.107, dark, -0.192);
  pylon(sign, 2.68, 1.26, 2.96, "grr");
  pylon(sign, 2.68, 3.08, 4.5, "golf", 0x11171a, 0.4);
  pylon(sign, 2.68, 4.62, 5.18, "address");
  const bikes = p.trim.face([1919.5, 445.9], [1935, 446.2]);
  bikes.deck(-0.49, 14.8, -0.46, 0.46, 0.052, "sill");
  for (let i = 0; i < 15; i++) bikeRack(bikes, i);
  bikes.stop(-0.26, 14.26, 0, 0.08, 0, 0.94);
  return h;
}

export function sportsZone(p: Parcel) {
  const h = 6.21,
    green = 0x57765c,
    edge = 0x738159;
  shell(p, h, "cladding", 0xded9cd);
  for (let i = 0; i < 4; i++) {
    const f = p.side(i);
    f.bays(
      0,
      f.length,
      4.24,
      h,
      Math.round(f.length / 2.25),
      1,
      "seam",
      0.038,
      green,
    );
    f.panel(0, f.length, h - 0.135, h, edge, 0.048);
  }
  const f = p.side(1);
  const p1 = f.point;
  for (const c of [7.1, 22.05]) {
    const a = c - 4.12,
      b = c + 4.12;
    for (let j = 0; j < 4; j++) {
      const u = a + 2.06 * j;
      p.main.quad(
        p1(u, 1.3),
        p1(u + 2.06, 1.3),
        p1(u + 2.06),
        p1(u),
        3.16,
        6.19,
        "seam",
        green,
      );
    }
    p.main.wall(p1(a), p1(a, 1.3), 3.16, [3.16, 6.19], green);
    p.main.wall(p1(b, 1.3), p1(b), 3.16, [6.19, 3.16], green);
    f.deck(a, b, 1.3, 0, 3.16, 0x303d32);
    f.panel(a, b, 3.11, 3.22, edge, 1.319);
    f.panel(c - 2.99, c + 2.99, 0.045, 2.32, "glass", 0.059);
  }
  for (const x of [5.91, 8.71]) decal(f, x, 1.08, 0.05, 2.23, "doors", 0.074);
  for (const [i, x] of [4.61, 7.35, 9.59, 20.64, 23.46].entries())
    decal(
      f,
      x,
      i < 3 ? 0.89 : 2.48,
      0.06,
      2.2,
      i % 2 ? "hockey" : "goalie",
      0.091,
    );
  f.panel(4.28, 9.92, 2.37, 3.08, 0xf7f6f2, 0.084);
  decal(f, 7.1, 2.25, 2.37, 0.71, "sport", 0.095);
  decal(f, 20.68, 3.05, 2.41, 0.62, "bauer", 0.09);
  decal(f, 14.9, 1.17, 0.05, 2.27, "exit");
  const front = p.side(1, p.trim);
  for (const [i, skin] of ["goalie", "hockey", "goalie"].entries()) {
    const a = 4.96 + i * 1.44;
    p.trim.quad(
      p1(a, 1.283),
      p1(a + 1.4, 1.283),
      p1(a + 1.4, 0.432),
      p1(a, 0.432),
      3.26,
      5.24,
      skin,
    );
  }
  front.box(4.89, 9.31, 5.24, 5.34, 0.32, 0.47, edge);
  for (const x of [1.45, 11.53, 17.49, 28.01])
    front.box(x - 0.13, x + 0.13, 2.62, 3.06, 0, 0.165, 0xf3efe8, coping);
  for (const x of [10.4, 23.21]) decal(p.side(2), x, 1.27, 0.05, 2.21, "entry");
  decal(p.side(3), 11, 3.49, 0.043, 3.88, "loading");
  for (const [x, d] of [
    [5.8, 8.3],
    [26, 14],
    [16, 26],
  ])
    plant(front, x, -d, h);
  lot(p, [
    [1989.2, 449.5],
    [1996.7, 397.7],
    [2005.1, 397.7],
    [2005, 430],
    [2031, 430],
    [2032, 397.9],
    [2040.1, 397.9],
    [2042.7, 451.4],
    [2036, 451.4],
    [2034, 447.8],
    [2000.4, 447.6],
    [1997.4, 450.7],
  ]);
  f.deck(-0.9, 30.5, 0, 1.68, 0.055, "sill");
  stalls(p.trim, [2004, 435.6], [2031.5, 435.99], 10, 5.56);
  const s = p.main.face([2014.7, 448.24], [2015.25, 449.24]);
  post(s, 0, 2.1, 0.154, 0x29475a);
  pylon(s, 2.7, 2.12, 4, "sport", 0xf7f6f2, 0.49);
  pylon(s, 2.7, 4.11, 5.19, "ccm");
  return h;
}

export function carWash(p: Parcel) {
  const h = 3.93,
    y = 3.12,
    blue = 0x1762a4;
  shell(p, h, "block", 0xe7e7de, [7]);
  p.opening(7, y);
  const f = p.side(7),
    d = p.side(7, p.trim);
  lot(p, [
    [1989.5, 485],
    [1994.6, 466.2],
    [2028.2, 466.3],
    [2035.7, 468.4],
    [2025, 507.2],
    [1989.6, 510.8],
  ]);
  f.deck(-0.1, 32.55, -8.2, 0.16, 0.048, "roof", 0x9b9b9c);
  f.deck(0, 32.4, 0.36, -7.9, y, "panel", 0x888881);
  f.panel(0, 32.4, y, h, blue, 0.36);
  f.deck(0, 32.4, 0, 0.36, h, coping);
  f.panel(0, 32.4, y, y + 0.096, coping, 0.374);
  for (const x of [0, 32.4]) {
    const a = f.point(x),
      b = f.point(x, 0.36);
    p.main.wall(x ? b : a, x ? a : b, y, h, blue);
  }
  for (const start of [0, 17.55]) {
    for (let j = 0; j < 4; j++) {
      const a = start + j * 4.86;
      f.panel(a, a + 0.27, -0.04, y, "cladding", 0.018);
      if (j > 0)
        p.main.wall(
          f.point(a, -7.73),
          f.point(a, 0.018),
          -0.04,
          y,
          "cladding",
          0x898884,
        );
      if (j < 3)
        p.main.wall(
          f.point(a + 0.27, 0.018),
          f.point(a + 0.27, -7.73),
          -0.04,
          y,
          "cladding",
          0x898884,
        );
      p.main.collision(
        f.point(a + 0.135),
        f.point(a + 0.135, -7.73),
        0.14,
        -0.09,
        y,
      );
      if (j === 3) continue;
      const x = a + 2.565;
      f.panel(a + 0.27, a + 4.86, 0.039, y, "block", -7.71, 0x686967);
      f.stop(a + 0.27, a + 4.86, -7.71, 0.056, -0.09, y);
      for (let k = 0; k < 4; k++)
        decal(f, x - 0.74 + 0.49 * k, 0.37, 1.12, 0.52, "recess", -7.68);
      for (const depth of [-1.45, -5.66])
        d.deck(
          x - 0.63,
          x + 0.63,
          depth + 0.09,
          depth - 0.09,
          y - 0.021,
          0xede9cf,
        );
      d.deck(x - 0.18, x + 0.18, -4.58, -3.48, 0.062, "vent", 0x686867);
      d.panel(
        a + 0.34,
        a + 0.75,
        1.6,
        1.81,
        j === 1 ? 0x6fad5e : 0xc23327,
        -7.65,
      );
    }
  }
  f.panel(14.85, 17.55, -0.06, y, "buff", 0.013);
  f.stop(14.85, 17.55, 0, 0.04, -0.08, y);
  decal(f, 16.73, 0.83, 0.95, 1.03, "window");
  decal(f, 15.61, 0.53, 0.91, 0.99, "vent");
  for (let i = 0; i < 10; i++) {
    const t = (i * Math.PI) / 10,
      v = ((i + 1) * Math.PI) / 10;
    const l = 16.2 - 1.24 * Math.cos(t),
      r = 16.2 - 1.24 * Math.cos(v);
    const a = 2.1 + 0.78 * Math.sin(t),
      b = 2.1 + 0.78 * Math.sin(v);
    p.main.quad(
      f.point(l, 0.87),
      f.point(r, 0.87),
      f.point(r),
      f.point(l),
      [a, b],
      [b, a],
      blue,
    );
    f.panel(l, r, 2.09, [b, a], blue, 0.87);
  }
  decal(p.side(0), 4.18, 1.08, 0.053, 2.13, "exit");
  for (const x of [1.7, 10.31, 18.74, 28.28]) {
    d.deck(x - 0.63, x + 0.63, 16.11, 20.52, 0.065, "sill");
    d.box(x - 0.25, x + 0.25, 0.051, 1.54, 17.8, 18.24, "sill", coping, true);
    d.box(x - 0.28, x + 0.28, 1.54, 1.72, 17.77, 18.27, 0xe5e6e8, coping, true);
    d.stop(x, x, 18, 0.3, -0.04, 1.72);
    d.box(x + 0.28, x + 0.36, 0.31, 1.35, 17.98, 18.06, dark, dark, true);
    d.box(x + 0.35, x + 0.53, 0.3, 0.37, 17.99, 18.05, dark, dark, true);
    d.box(x + 0.53, x + 0.6, 0.3, 1.46, 17.98, 18.06, dark, dark, true);
    d.box(x + 0.255, x + 0.54, 1.39, 1.47, 17.99, 18.05, dark, dark, true);
  }
  lamp(d, 5.37, 19.5, 5.21);
  lamp(d, 23.1, 19.5, 5.21);
  return h;
}

export function office(p: Parcel) {
  const h = 4.01;
  shell(p, h, "buff", 0xc5b7a3, [1]);
  const f = p.side(3);
  f.bays(0.51, f.length - 0.51, 0.34, 2.68, 4, 1, "glass", 0.04, 0xb2b1aa);
  decal(f, 5.7, 1.83, 0.046, 2.63, "entry", 0.059);
  f.box(-0.17, f.length + 0.17, 2.72, 3.06, 0, 1.04, 0x413936);
  f.panel(0, f.length, 3.07, 3.78, "stripes", 0.03, 0x766961);
  for (const x of [0.25, f.length - 0.25]) {
    f.box(x - 0.16, x + 0.16, -0.04, 2.72, 0.52, 0.87, "stone");
    f.stop(x, x, 0.7, 0.18, -0.05, 2.72);
  }
  decal(p.side(0), 3.3, 3.82, 0.56, 1.69, "glass");
  f.deck(4.9, 6.5, 0, 1.04, 0.061, "sill");
  p.main.cap(
    [
      [1900.3, 476.1],
      [1901.9, 476.1],
      [1896.9, 465.8],
      [1895.2, 465.8],
    ],
    0.052,
    "sill",
  );
  const sign = p.main.face([1901.2, 467.09], [1901.5, 468.46]);
  for (const u of [-1.03, 1.03]) post(sign, u, 4.56, 0.063, 0x585654, -0.15);
  pylon(sign, 1.94, 2.51, 4.48, "goodGuyz");
  for (const [x, name] of [
    [-0.49, "digital"],
    [0.49, "ace"],
  ] as const) {
    sign.panel(x - 0.477, x + 0.477, 1.48, 2.42, name, 0.122);
    sign.panel(x + 0.477, x - 0.477, 1.48, 2.42, name, -0.122);
  }
  sign.box(-1, 1, 1.43, 2.45, -0.105, 0.105, dark, dark, true);
  sign.stop(-1, 1, 0, 0.11, 1.43, 2.45);
  return h;
}

export function garage(p: Parcel) {
  const h = 5.86,
    y = 2.46;
  shell(p, h, "block", 0xb9afa3, [0]);
  p.opening(0, y);
  // The generated exit of this concave parcel is 90 cm inside the facade.
  const east = p.side(0),
    a = 3.12,
    b = 5.28,
    back = -1.51;
  east.bays(0, east.length, y, h, 2, 1, "block", 0, 0xb9afa3);
  for (const [l, r] of [
    [0, a],
    [b, east.length],
  ]) {
    east.panel(l, r, -0.075, y, "block", 0, 0xb9afa3);
    east.stop(l, r, 0, 0.04, -0.2, y);
  }
  east.panel(a, b, -0.075, y, "block", back, 0x75685a);
  east.stop(a, b, back, 0.04, -0.2, y);
  east.deck(a, b, back, 0.26, 0.051, "sill");
  east.deck(a, b, 0, back, y, dark);
  for (const [u, v, w] of [
    [a, 0, back],
    [b, back, 0],
  ]) {
    const start = east.point(u, v),
      end = east.point(u, w);
    p.main.wall(start, end, -0.075, y, "block", 0x877a6b);
    p.main.collision(start, end, 0.04, -0.2, y);
  }
  decal(east, 4.2, 1.08, 0.051, 2.17, "exit", back + 0.019);
  const f = p.side(1);
  decal(f, 7.89, 3.47, 0.044, 4.5, "loading");
  decal(f, 2.76, 3.72, 0.044, 3.4, "bay");
  decal(f, 5.39, 1.18, 3.29, 1.49, "plaque");
  plant(p.side(1, p.trim), 7, -6, h, 2.04);
  lot(p, [
    [1906.85, 466.12],
    [1924.65, 466.2],
    [1924.65, 508.4],
    [1917.9, 508.4],
    [1917.9, 495.4],
    [1906.56, 495.4],
  ]);
  stalls(p.trim, [1918.95, 491.1], [1919, 466.89], 9, 4.97);
  return h;
}

export function service(p: Parcel) {
  const h = 4.57;
  shell(p, h, "buff", 0xe3d8ce);
  const f = p.side(9);
  for (const x of [1.9, 5.2, 11.8]) decal(f, x, 2.33, 0.65, 1.86, "glass");
  decal(f, 8.36, 1.58, 0.05, 2.49, "entry");
  canopy(p, f, -0.12, f.length + 0.12, 2.72, 1.53, 0.59, "seam", 0x716b66);
  const east = p.side(0);
  canopy(p, east, 0, 8, 2.735, 1.52, 0.58, "seam", 0x6c6662);
  decal(east, 2, 1.04, 0.04, 2.41, "entry");
  decal(east, 5.46, 3.11, 0.62, 1.68, "glass");
  const wing = p.side(3);
  canopy(p, wing, -0.22, wing.length, 2.83, 1.09, 0.57, "shingles", 0xbab2a8);
  for (const x of [3.85, 9.8, 15.8, 22.35, 28.52])
    decal(wing, x, x === 15.8 ? 1.59 : 3.93, 0.43, 1.98, "glass");
  for (const x of [6.97, 19.29, 25.45])
    decal(wing, x, 1.33, 0.05, 2.31, "entry");
  for (const [x, z] of [
    [2, 6],
    [12, 13],
    [7, 27],
  ])
    plant(p.side(9, p.trim), x, -z, h);
  f.deck(-0.16, 15.36, 0, 1.24, 0.051, "sill");
  wing.deck(-0.2, 32, 0, 1.33, 0.051, "sill");
  return h;
}
