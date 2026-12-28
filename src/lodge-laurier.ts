import type { Frontage } from "./king-student-mesh.ts";
import {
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
import type { Parcel } from "./lodge-lots.ts";

function directory(f: Frontage, skin: string) {
  for (const x of [-0.81, 0.81]) post(f, x, 0.69, 0.058, coping);
  pylon(f, 1.78, 0.73, 2.22, skin, coping);
}

export function administration(p: Parcel) {
  const h = 9.3;
  shell(p, h, "brick", 0xe2a994);
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i);
    for (const [a, b] of [
      [3, 3.26],
      [3.38, 3.62],
      [7.78, 8.09],
      [8.78, 9.06],
    ])
      f.panel(0, f.length, a, b, "sill", 0.048, 0xe3b17c);
    if (f.length < 12) continue;
    const count = Math.round(f.length / 5.51);
    for (let j = 0; j < count; j++) {
      const step = f.length / count,
        x = step * (j + 0.5);
      f.panel(
        x - step * 0.37,
        x + step * 0.37,
        6.42,
        7.76,
        "recess",
        0.04,
        0xb2a28b,
      );
      f.panel(x - step * 0.36, x + step * 0.36, 1.24, 2.31, "glass", 0.04);
      f.panel(x - step * 0.36, x + step * 0.36, 2.31, 2.51, 0xd0ac7e, 0.051);
      const u = x - step * 0.455;
      f.box(u - 0.23, u + 0.23, -0.03, 2.96, -0.013, 0.32, "brick");
    }
  }
  const entry = p.side(3);
  decal(entry, 1.54, 1.84, 0.051, 2.84, "entry");
  entry.panel(0.23, 2.89, 5.15, 7.74, "window", 0.053, 0x887863);
  const landing = p.side(2);
  decal(landing, 7.72, 1.65, 0.044, 2.78, "entry");
  for (const x of [1.63, 8.14]) decal(landing, x, 2.18, 5.16, 2.56, "window");
  landing.box(3.38, 6.47, -0.045, h + 0.025, -0.01, 0.36, "brick");
  for (const [a, b] of [
    [3.01, 3.25],
    [3.39, 3.61],
    [7.77, 8.1],
    [8.8, 9.05],
  ])
    landing.panel(3.38, 6.47, a, b, 0xc5986f, 0.376);
  const d = p.side(5, p.trim);
  for (const [x, z, w] of [
    [20, 22, 6.3],
    [51, 22, 6.2],
    [33, 12, 2.83],
    [26, 38, 2.14],
    [43, 27, 2.08],
  ])
    plant(d, x, -z, h, w);
  lot(p, [
    [1779.1, 435.1],
    [1786.4, 435.9],
    [1789.9, 418],
    [1794.15, 418],
    [1791, 445.1],
    [1778.1, 442.1],
  ]);
  directory(p.main.face([1785.1, 446.86], [1787.1, 447.13]), "admin");
  for (const x of [1811, 1845.1])
    lamp(p.trim.face([x, 410.7], [x + 1, 410.7]), 0, 0, 6.34);
  return h;
}

function greenhouse(p: Parcel, f: Frontage, h: number) {
  const a = 1.8,
    b = 20.41,
    d = -19.3,
    e = -8.4,
    top = h + 3.47;
  const ridge = (d + e) / 2,
    peak = top + 1.48;
  for (const [x, y, z] of [
    [a, b, e],
    [b, a, d],
  ]) {
    f.bays(x, y, h, top, 6, 1, "sun", z, 0xcfdbda);
    f.panel(x, y, top - 0.16, top, coping, z + Math.sign(y - x) * 0.017);
  }
  const at = f.point;
  for (const [x, y, z] of [
    [a, d, e],
    [b, e, d],
  ]) {
    p.main.wall(at(x, y), at(x, z), h, top, "sun");
    p.main.wall(at(x, y), at(x, ridge), top, [peak, top], "window");
    p.main.wall(at(x, ridge), at(x, z), top, [top, peak], "window");
  }
  for (let i = 0; i < 6; i++) {
    const l = a + ((b - a) * i) / 6,
      r = a + ((b - a) * (i + 1)) / 6;
    for (const [x, y, z] of [
      [l, r, e],
      [r, l, d],
    ])
      p.main.quad(
        at(x, z),
        at(y, z),
        at(y, ridge),
        at(x, ridge),
        top,
        peak,
        "window",
        0xd0dadd,
      );
  }
  f.box(
    13.27,
    15.42,
    h - 0.021,
    peak - 0.51,
    -9.1,
    -6.82,
    "panel",
    "cladding",
    true,
  );
}

function flags(f: Frontage) {
  for (const [i, skin] of ["ontario", "canada", "leaf"].entries()) {
    const x = 18.33 + i * 1.47;
    post(f, x, 8.21, 0.041, 0xb1b5b8, 1.71);
    f.box(
      x - 0.068,
      x + 0.068,
      8.21,
      8.32,
      1.648,
      1.772,
      0x949188,
      coping,
      true,
    );
    f.panel(x - 1.32, x, 6.96, 7.82, skin, 1.73);
    f.panel(x, x - 1.32, 6.96, 7.82, skin, 1.693);
  }
}

export function science(p: Parcel) {
  const h = 7.87,
    red = 0x502d2d,
    metal = 0xc1c3c1;
  shell(p, h, "panel", 0x713c3a);
  for (let i = 0; i < 8; i++) {
    const s = p.side(i);
    s.bays(
      0,
      s.length,
      0.04,
      3.55,
      Math.ceil(s.length / 3.9),
      1,
      "stone",
      0.034,
      0xc8ac94,
    );
    s.panel(0, s.length, 3.55, 3.66, metal, 0.041);
    if (i === 7 || s.length < 6) continue;
    s.bays(
      1,
      s.length - 1,
      4.28,
      6.61,
      Math.ceil(s.length / 5.03),
      1,
      "recess",
      0.064,
    );
    if (i === 5 || i === 2)
      s.bays(
        1,
        s.length - 1,
        0.67,
        2.97,
        Math.ceil(s.length / 4.42),
        1,
        "window",
        0.059,
      );
  }
  const f = p.side(7),
    d = p.side(7, p.trim),
    w = f.length;
  const tower = 5.97;
  f.box(0, tower, -0.052, 3.84, 0, 1.64, "stone", "stone");
  f.box(0, tower, 3.84, 3.98, 0, 1.71, metal);
  f.box(0.085, tower, 3.98, 8.64, -4.36, 1.64, red, red, true);
  f.box(
    -0.025,
    tower + 0.025,
    8.64,
    11.43,
    -4.36,
    1.69,
    "panel",
    "cladding",
    true,
  );
  f.panel(0, tower, 11.32, 11.43, metal, 1.705);
  decal(f, 2.98, 5.1, 4.79, 1.95, "centre", 1.661);
  f.stop(0, tower, 1.6, 0.042, -0.09, 11.43);
  for (const x of [0, tower])
    p.main.collision(f.point(x), f.point(x, 1.64), 0.041, -0.09, 11.43);
  f.panel(tower, w - 2.67, 0.043, 7.41, "atrium", 0.087, 0xc0ddd7);
  f.box(tower - 0.04, w - 2.4, 7.41, 7.83, 0, 0.77, red);
  for (let i = 0; i <= 9; i++) {
    const x = tower + ((w - 2.67 - tower) * i) / 9;
    d.box(x - 0.029, x + 0.029, 0.044, 7.41, 0.09, 0.161, metal);
  }
  for (const y of [0.72, 3.18, 5.95, 7.27])
    d.panel(tower, w - 2.67, y, y + 0.066, metal, 0.178);
  f.box(5.47, 10.03, 2.89, 3.32, 0, 2.72, red);
  f.panel(tower, 10, 0.04, 2.89, "sun", 0.198);
  decal(f, 8.87, 1.98, 0.049, 2.55, "entry", 0.219);
  f.deck(-0.12, w + 0.12, 0, 3.02, 0.052, "sill");
  for (const x of [6.09, 10.66, 14.11, 17.47])
    post(d, x, 0.91, 0.049, dark, 2.36);
  for (const [x, z] of [
    [1.89, -22.81],
    [6.2, -22.59],
    [18.68, -22.72],
  ])
    plant(d, x, z, h);
  greenhouse(p, f, h);
  flags(d);
  directory(p.main.face([1849.28, 467.3], [1847.7, 467.22]), "science");
  lamp(p.trim.face([1844.83, 467.87], [1845.82, 467.87]), 0, 0, 6.22);
  lot(p, [
    [1827.3, 479.8],
    [1830.43, 468.14],
    [1838.23, 468.17],
    [1839.8, 471.02],
    [1852, 471.08],
    [1856.8, 466.02],
    [1864.95, 466],
    [1864.87, 500],
    [1855.8, 499.3],
    [1855.76, 481.01],
  ]);
  return h;
}

export function workshop(p: Parcel) {
  const h = 4.69;
  shell(p, h, "block", 0xfff1d8, [3]);
  const f = p.side(3);
  f.bays(0, f.length, -0.025, h, 6, 2, "brick", 0, 0xc59383);
  f.panel(0, f.length, h - 0.104, h, dark, 0.033);
  for (const x of [2.54, 7.31]) decal(f, x, 3.32, 0.059, 3.38, "bay");
  decal(f, 12.1, 1.14, 0.053, 2.3, "exit");
  decal(f, 12.1, 1.14, 2.36, 0.96, "recess");
  f.bays(14.98, 20.03, 0.041, 4.59, 3, 1, "seam", 0.03, 0xfff4df);
  for (const x of [15.75, 19.17]) decal(f, x, 1.38, 0.72, 1.41, "window");
  decal(f, 17.44, 1.12, 0.043, 2.2, "entry");
  f.deck(0, f.length, 0, 1.52, 0.054, "sill");
  lot(p, [
    [1864.9, 477.29],
    [1865, 470.1],
    [1878.22, 469.77],
    [1880.7, 466.04],
    [1888.16, 466.1],
    [1888.18, 477.4],
  ]);
  return h;
}

export function hall(p: Parcel) {
  const h = 6.48;
  shell(p, h, "cladding", 0xdfdcd5, [3]);
  const f = p.side(3),
    w = f.length;
  f.bays(0, w, -0.054, 2.03, 3, 1, "block", 0, 0xf6e3cd);
  f.bays(0, w, 2.03, h, 4, 2, "brick", 0, 0xd59888);
  for (const [a, b, y, z] of [
    [1.25, w / 2 - 0.64, h, h + 0.94],
    [w / 2 + 0.64, w - 1.25, h + 0.94, h],
  ]) {
    f.panel(a, b, h, [z, y], "brick", 0, 0xd59888);
    f.panel(a, b, [y - 0.2, z - 0.2], [z, y], dark, 0.019);
  }
  for (const x of [2.25, w - 2.25]) {
    f.bays(x - 0.91, x + 0.91, 3.63, 4.42, 3, 1, "window", 0.049, 0xafa99c);
    f.panel(x - 0.91, x + 0.91, 4, 4.045, coping, 0.056);
  }
  f.panel(5.44, 6.85, 4.85, 5.53, "sill", 0.049);
  f.box(3.54, 8.22, 2.82, 3.02, 0, 1.01, "sill", coping);
  for (const x of [3.81, 7.95]) {
    f.box(x - 0.155, x + 0.155, 0, 2.82, 0.08, 0.84, "stone");
    f.stop(x, x, 0.47, 0.2, -0.04, 2.82);
  }
  decal(f, 5.08, 1.59, 0.047, 2.53, "entry");
  decal(f, 6.69, 1.29, 0.05, 2.23, "recess");
  f.deck(3.5, 8.26, 0, 1.33, 0.051, "sill");
  for (const i of [0, 2]) decal(p.side(i), 8.35, 1.14, 0.05, 2.34, "exit");
  return [h, h, h, h + 0.94];
}

export function chapel(p: Parcel) {
  const f = p.side(3),
    w = f.length,
    m = w / 2,
    inset = -3.48;
  const eave = 4.66,
    peak = 9.28;
  const point = f.point;
  for (const i of [0, 2]) {
    const side = p.side(i);
    side.bays(0, side.length, -0.05, eave, 6, 2, "brick", 0, 0xab8170);
    for (let j = 0; j < 5; j++) {
      const x = 2.54 + 3.96 * j;
      decal(side, x, 1.05, 1.41, 2.43, "window");
    }
  }
  for (const i of [1, 3]) {
    const g = p.side(i),
      mid = g.length / 2;
    g.bays(0, g.length, -0.047, eave, 3, 2, "brick", 0, 0xab8170);
    g.panel(0, mid, eave, [peak, eave], "brick", 0, 0xab8170);
    g.panel(mid, g.length, eave, [eave, peak], "brick", 0, 0xab8170);
    if (i === 1) decal(g, mid, 1.04, 0.04, 2.11, "exit");
  }
  const ridge = point(m, 0),
    back = p.side(1).point(p.side(1).length / 2, 0);
  p.main.quad(
    p.ring[0],
    ridge,
    back,
    p.ring[1],
    [eave, peak],
    [peak, eave],
    "shingles",
    0xb1b1ac,
  );
  p.main.quad(
    ridge,
    p.ring[3],
    p.ring[2],
    back,
    [peak, eave],
    [eave, peak],
    "shingles",
    0xb1b1ac,
  );
  f.box(m - 2.87, m + 2.87, 2.8, 7.02, -0.01, 0.62, 0x8b7262);
  f.panel(m - 2.87, m + 2.87, 0.03, 2.8, 0x90796b, 0.04);
  for (const x of [m - 2.73, m + 2.73]) {
    f.box(x - 0.17, x + 0.17, -0.04, 7.055, 0, 0.7, "stone");
    f.stop(x, x, 0.35, 0.23, -0.045, 7.02);
  }
  for (const [x, y, a, b] of [
    [m - 3.29, m, 6.81, 9.86],
    [m, m + 3.29, 9.86, 6.81],
  ]) {
    p.main.quad(
      point(x, 1.12),
      point(y, 1.12),
      point(y, inset),
      point(x, inset),
      [a, b],
      [b, a],
      "shingles",
      0xcacbc6,
    );
    f.panel(x, y, [a - 0.19, b - 0.19], [b, a], coping, 1.12);
    f.panel(x, y, 6.81, [b, a], 0x8b7262, 0.659);
    f.panel(y, x, 6.2, [a, b], 0x8b7262, inset);
  }
  p.main.wall(
    point(m - 3.29, inset),
    point(m - 3.29, 0.659),
    6.2,
    6.81,
    "stone",
  );
  p.main.wall(
    point(m + 3.29, 0.659),
    point(m + 3.29, inset),
    6.2,
    6.81,
    "stone",
  );
  f.panel(m - 3.29, m + 3.29, 6.2, 6.81, 0x8b7262, 0.659);
  f.deck(m - 3.29, m + 3.29, 0.659, 0, 6.2, 0x76604e);
  f.bays(m - 1.51, m + 1.51, 3.39, 7.67, 1, 2, "window", 0.69, 0xbcc0bd);
  f.panel(m - 1.51, m, 7.67, [9.07, 7.67], "recess", 0.69);
  f.panel(m, m + 1.51, 7.67, [7.67, 9.07], "recess", 0.69);
  decal(f, m, 2.96, 0.05, 2.47, "entry");
  f.deck(m - 1.84, m + 1.84, 0, 2.05, 0.056, "sill");
  p.main.cap(
    [
      point(m - 1.65, 2.05),
      point(m + 1.65, 2.05),
      [1739.95, 465.09],
      [1743.19, 465.09],
    ],
    0.047,
    "sill",
  );
  return [eave, peak, eave, 9.86];
}
