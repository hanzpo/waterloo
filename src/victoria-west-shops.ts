import type { Frontage } from "./king-student-mesh.ts";
import type { Site } from "./victoria-west-site.ts";
import {
  blade,
  charcoal,
  plant,
  pole,
  stamp,
  steel,
  walls,
  walk,
} from "./victoria-west-site.ts";

export function gymnastics(p: Site) {
  const h = 8.64;
  walls(p, h, "metal", 0xc3c0b8);
  for (let i = 0; i < p.ring.length; i++) {
    const s = p.side(i),
      w = s.length;
    s.bays(0, w, 0.11, 2.92, Math.ceil(w / 5.7), 1, "red", 0.024, 0xaf8777);
    s.panel(0, w, 2.92, 3.1, 0x705448, 0.029);
    s.panel(0, w, 7.84, 8.48, 0x4b5357, 0.034);
  }
  const front = p.side(7);
  stamp(front, 14.4, 10.7, 4.35, 2.65, "kwgc");
  front.bays(3.4, 25.28, 1.32, 2.61, 5, 1, "schoolWindow", 0.057);
  const entry = p.side(3);
  entry.bays(0.68, 10.64, 0.07, 3.11, 3, 1, "lobby", 0.051);
  stamp(entry, 5.66, 2.7, 0.045, 2.72, "entry", 0.074);
  entry.box(0.2, 11.1, 3.1, 3.54, 0, 2.14, charcoal);
  stamp(entry, 5.66, 7.44, 3.55, 1.83, "kwgc");
  walk(entry, 5.6, 11.2, 2.18);
  for (const [i, u] of [
    [2, 7],
    [6, 16.6],
    [6, 24.6],
    [0, 18],
    [0, 50],
  ])
    stamp(p.side(i), u, 1.21, 0.04, 2.32, "exit");
  const west = p.side(6);
  west.bays(5.5, 14.8, 0.81, 2.72, 3, 1, "glass", 0.054);
  p.road.polygon(
    [
      [-301, 4033.75],
      [-283.7, 4033.75],
      [-283.7, 4024.7],
      [-280, 4024.7],
      [-280, 3995.8],
      [-302, 3995.8],
    ],
    0.03,
  );
  for (const [x, d] of [
    [6, -12],
    [22, -18],
    [13, -37],
    [8, -54],
    [28, -58],
  ])
    plant(p.side(7, p.trim), x, d, h);
  const sign = p.main.face([-303.4, 3985.6], [-302.7, 3986.6]);
  for (const x of [-1.63, 1.63]) pole(sign, x, 0, 1.17, 0.076, charcoal);
  blade(sign, 3.45, 1.19, 0.85, "kwgc");
  return h;
}

export function hazelglen(p: Site) {
  const h = 4.68;
  walls(p, h, "brick", 0xd2ad97);
  for (const i of [0, 1, 3, 5, 6, 7]) {
    const f = p.side(i);
    f.panel(0, f.length, 3.18, 4.56, 0x69605a, 0.034);
    f.bays(
      0.74,
      f.length - 0.74,
      0.86,
      2.86,
      Math.round(f.length / 4.5),
      1,
      "store",
      0.052,
    );
  }
  const east = p.side(0);
  stamp(east, 8.31, 2.41, 0.051, 2.87, "entry", 0.068);
  east.box(5.82, 10.8, 2.99, 3.34, 0, 1.85, 0x5f4f45);
  walk(east, 8.33, 5.24, 2);
  for (const i of [1, 3, 5]) {
    const f = p.side(i);
    stamp(f, f.length / 2, 1.64, 0.055, 2.69, "entry", 0.07);
    f.box(0.05, f.length - 0.05, 3.08, 3.24, 0, 0.76, 0x493d36);
  }
  for (const x of [4, 21, 28]) plant(p.side(7, p.trim), x, -9, h);
  return h;
}

const navy = 0x163b69,
  red = 0xc53630;
export function forecourt(p: Site) {
  const h = 5.58;
  const f = p.side(0),
    w = f.length;
  p.main.cap(p.ring, h, "roof");

  f.deck(-0.02, w + 0.02, 0.016, -9.57, canopyHeight, "panel");
  for (let i = 0; i < 4; i++) {
    const s = p.side(i);
    s.panel(0, s.length, canopyHeight, h, 0xf3f4f3);
    s.panel(0, s.length, 4.94, 5.06, navy, 0.016);
    s.panel(0, s.length, 5.16, 5.5, red, 0.016);
    stamp(s, s.length / 2, 4.04, 4.745, 0.79, "canopy", 0.037);
  }
  for (const x of [3.25, w - 3.25]) {
    pole(f, x, -4.64, 4.69, 0.256, 0xe3dfd7);
    f.deck(x - 0.81, x + 0.81, -8.19, -1.15, 0.08, "concrete");
    for (const d of [-6.51, -2.74]) {
      const a = f.point(x, d + 0.59),
        b = f.point(x, d - 0.59),
        s = p.main.face(a, b);
      s.box(0, 1.18, 0.076, 2.17, -0.29, 0.29, steel, 0xbdbdba, true);
      s.panel(0, 1.18, 0.08, 2.15, "pump", 0.31);
      s.panel(1.18, 0, 0.08, 2.15, "pump", -0.31);
      s.stop(0, 1.18, 0, 0.31, 0, 2.17);
      s.box(-0.08, 1.26, 2.16, 2.29, -0.36, 0.36, red, red, true);
      for (const v of [-1, 1])
        p.trim
          .face(a, b)
          .deck(0.26, 0.9, v * 1.24 + 0.1, v * 1.24 - 0.1, 4.655, 0xf4f3e2);
    }
    for (const d of [-1.42, -7.91]) pole(f, x, d, 0.89, 0.06, 0xb61f24);
  }
  return h;
}

export const canopyHeight = 4.68;
export function pioneer(p: Site) {
  const h = 4.89;
  walls(p, h, "brick", 0x827e72);
  const f = p.side(1);
  f.bays(0.46, f.length - 0.46, 0.08, 2.97, 4, 1, "store", 0.045);
  stamp(f, 6.98, 1.95, 0.046, 2.65, "doors", 0.071);
  f.box(-0.1, f.length + 0.1, 2.97, 3.27, 0, 1.14, charcoal);
  f.panel(0, f.length, 3.27, 4.78, 0x383c42, 0.04);
  stamp(f, 6.96, 1.46, 3.3, 1.45, "otr", 0.066);
  const e = p.side(0);
  e.panel(0, e.length, 2.98, 4.79, 0x373b3d, 0.044);
  e.bays(1, 12.5, 0.33, 2.8, 3, 1, "store", 0.042);
  stamp(e, 9.02, 2.13, 0.049, 2.61, "entry", 0.062);
  stamp(e, 8.99, 1.63, 3.07, 1.63, "otr", 0.078);
  stamp(p.side(2), 10.28, 1.14, 0.045, 2.06, "exit");
  for (const x of [2.36, 10.34]) plant(p.side(1, p.trim), x, -11, h);
  walk(f, 6.95, 14.6, 1.86);
  for (const x of [1.1, 3.92, 5.53, 8.59, 11.77])
    pole(f, x, 1.39, 0.91, 0.073, 0xd8b335);
  p.road.polygon(
    [
      [23.9, 3955.2],
      [23.9, 3917.5],
      [36, 3917.5],
      [36, 3901.5],
      [80.5, 3901.5],
      [81.2, 3906.3],
      [86.3, 3907],
      [86.3, 3915],
      [81, 3916],
      [81, 3936.6],
      [74.2, 3946.3],
      [62.7, 3954],
      [37, 3953.9],
      [35.6, 3955.2],
    ],
    0.029,
  );
  const s = p.main.face([71.87, 3936.3], [72.56, 3937.02]);
  const c = p.trim.face([71.87, 3936.3], [72.56, 3937.02]);
  s.box(-4.91, 4.91, 4.65, 5.45, -4.83, 4.83, 0xf5f5f3, 0xe5e2db, true);
  for (const t of [-1, 1]) {
    s.panel(-4.91 * t, 4.91 * t, 5.09, 5.39, red, 4.85 * t);
    s.panel(-4.91 * t, 4.91 * t, 4.87, 4.985, navy, 4.85 * t);
    s.panel(-1.68 * t, 1.68 * t, 4.7, 5.41, "canopy", 4.88 * t);
    const k = 2.45 * t;
    pole(s, k, 0, 4.66, 0.209, 0xd9d8d2);
    s.deck(k - 0.79, k + 0.79, -3.31, 3.31, 0.084, "concrete");
    for (const u of [-1.65, 1.65]) {
      const b = p.main.face(s.point(k, u + 0.59), s.point(k, u - 0.59));
      b.box(0, 1.18, 0.075, 2.2, -0.32, 0.32, steel, steel, true);
      b.panel(0, 1.18, 0.084, 2.19, "pump", 0.34);
      b.panel(1.18, 0, 0.084, 2.19, "pump", -0.34);
      b.stop(0, 1.18, 0, 0.32, 0, 2.2);
      c.deck(k - 0.5, k + 0.5, u + 0.13, u - 0.13, 4.63, 0xf6f5e8);
    }
  }
  const sign = p.main.face([69.25, 3949.5], [70.02, 3950.39]);
  pole(sign, 0, 0, 1.41, 0.24, navy);
  blade(sign, 2.08, 1.4, 2.06, "otr", navy);
  blade(sign, 2.08, 3.59, 2.03, "pioneer", navy);
  return h;
}

function gable(
  p: Site,
  f: Frontage,
  x: number,
  y: number,
  w: number,
  d: number,
) {
  const a = x - w / 2,
    b = x + w / 2,
    peak = y + w * 0.44;
  for (const [l, r, s, t] of [
    [a, x, y, peak],
    [x, b, peak, y],
  ]) {
    f.panel(l, r, y - 0.86, [t, s], "solar", 0.279);
    f.panel(l, r, [s - 0.22, t - 0.22], [t, s], 0x475e6a, 0.404);
    f.panel(r, l, y - 0.12, [s, t], "metal", -d);
    p.main.quad(
      f.point(l, 0.405),
      f.point(r, 0.405),
      f.point(r, -d),
      f.point(l, -d),
      [s, t],
      [t, s],
      "metal",
      0x536b75,
    );
  }
}

export function medical(p: Site) {
  const h = 8.52;
  walls(p, h, "red", 0xbd9988);
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i),
      w = f.length;
    if (w < 3) continue;
    f.box(0.22, w - 0.22, 7.98, 8.35, 0.01, 0.32, 0x405461);
    const count = Math.floor(w / 3.46);
    for (let j = 0; j < count; j++) {
      const u = (w * (j + 0.5)) / count;
      stamp(f, u, (w / count) * 0.7, 4.86, 2.42, "blueGlass", 0.048, 0x91a7c1);
      f.panel(
        u - (w / count) * 0.37,
        u + (w / count) * 0.37,
        4.78,
        4.88,
        0x8e9999,
        0.059,
      );
    }
    f.bays(
      0.14,
      w - 0.14,
      0.17,
      3.11,
      Math.ceil(w / 4.9),
      1,
      i === 0 ? "shop" : "store",
      0.052,
      0xaecccf,
    );
    f.panel(0, w, 3.11, 3.31, 0xd0c9bb, 0.058);
  }
  const front = p.side(9);
  gable(p, front, 8.2, 8.36, 6.8, 6.1);
  front.panel(5.42, 10.98, 0.08, 8.1, "solar", 0.292);
  front.box(4.93, 11.45, 3.14, 3.47, 0.27, 1.67, 0x28454c);
  stamp(front, 8.2, 2.73, 0.043, 2.74, "entry", 0.314);
  stamp(front, 19.26, 6.04, 3.36, 1.23, "clinic", 0.084);
  const east = p.side(2);
  gable(p, east, 6.94, 8.36, 6.92, 8.62);
  east.panel(4.21, 9.66, 0.078, 8.14, "solar", 0.295);
  stamp(east, 6.94, 2.72, 0.041, 2.84, "entry", 0.317);
  east.box(3.75, 10.17, 3.04, 3.32, 0.14, 2.2, 0x344e54);
  const pharmacy = p.side(0);
  stamp(pharmacy, 7.51, 13.69, 7.32, 0.66, "medical", 0.064);
  stamp(pharmacy, 7.6, 7.88, 3.34, 1.34, "pharmacy", 0.072);
  stamp(p.side(4), 7, 5.82, 3.41, 1.14, "clinic", 0.068);
  stamp(p.side(5), 11.57, 1.93, 0.046, 2.83, "entry", 0.069);
  for (const [x, z] of [
    [5, -15],
    [17, -22],
    [7, -30],
    [21, -33],
  ])
    plant(p.side(9, p.trim), x, z, h);
  walk(front, 13.95, 27.8, 1.36);
  return h;
}

export function plaza(p: Site) {
  const h = 4.95;
  walls(p, h, "panel", 0xbcbab0);
  for (const i of [5, 6, 7, 8, 9]) {
    const f = p.side(i),
      w = f.length;
    f.bays(0.41, w - 0.41, 0.11, 2.97, Math.round(w / 4.5), 1, "store", 0.052);
    f.box(0, i === 7 ? w - 0.85 : w, 2.98, 3.22, 0, 0.78, 0x42615e);
    p.main.quad(
      f.point(0, 0.78),
      f.point(w, 0.78),
      f.point(w),
      f.point(0),
      3.22,
      4.9,
      "metal",
      0x698584,
    );
  }
  for (const [i, x] of [
    [5, 6.5],
    [7, 11.67],
    [8, 6.72],
    [8, 18.4],
    [9, 5.86],
    [9, 25.84],
  ]) {
    const f = p.side(i);
    stamp(f, x, 2.11, 0.052, 2.65, "entry", 0.084);
  }
  const f = p.side(8),
    x = 6.72;
  f.box(x - 2.5, x + 2.5, 2.95, 5.48, 0.1, 0.93, 0xc6bfb4);
  for (const a of [x - 2.46, x + 1.91])
    f.box(a, a + 0.55, 0.03, 2.95, 0, 0.81, 0xb8b1a8);
  stamp(f, x, 2.58, 0.043, 2.9, "doors", 0.107);
  stamp(f, x, 3.43, 3.12, 2.22, "grama", 0.957);
  for (const [x, z] of [
    [4, -8],
    [17, -9],
    [26, -12],
    [4, -33],
  ])
    plant(p.side(9, p.trim), x, z, h);
  const s = p.main.face([46.65, 3980.68], [47.12, 3981.68]);
  pole(s, 0, 0, 1.37, 0.195, charcoal);
  blade(s, 4.14, 1.36, 0.93, "clinic");
  blade(s, 4.14, 2.42, 0.81, "pharmacy");
  blade(s, 4.14, 3.36, 1.06, "medical");
  return h;
}

export function annex(p: Site) {
  const h = 4.63;
  walls(p, h, "panel", 0xd6d3c9);
  const f = p.side(6);
  f.bays(0.4, f.length - 0.4, 0.05, 2.95, 3, 1, "store", 0.05);
  stamp(f, 5.26, 2.18, 0.056, 2.68, "entry", 0.08);
  f.box(-0.09, f.length + 0.09, 3, 3.37, 0, 0.87, 0x446059);
  stamp(p.side(0), 5.6, 1.06, 0.06, 2.29, "exit");
  plant(p.side(7, p.trim), 13, -8, h, 1.63);
  return h;
}
