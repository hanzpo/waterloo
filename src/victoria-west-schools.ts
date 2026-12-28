import type { Frontage } from "./king-student-mesh.ts";
import type { Site } from "./victoria-west-site.ts";
import {
  blade,
  charcoal,
  pole,
  stamp,
  steel,
  walls,
  walk,
} from "./victoria-west-site.ts";

function classrooms(p: Site, h: number, cream: number, skip: number[]) {
  walls(p, h, "red", 0xb38278);
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i),
      w = f.length;
    f.panel(0, w, 3.9, 4.07, cream, 0.024);
    f.panel(0, w, h - 0.51, h - 0.14, cream, 0.023);
    if (w < 5 || skip.includes(i)) continue;
    const n = Math.max(1, Math.floor(w / 4.9)),
      step = w / n;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * step;
      const wide = Math.min(5.1, step * 0.71);
      stamp(f, u, wide, 1.08, 2.07, "schoolWindow", 0.045);
      stamp(f, u, wide, 4.97, 2.09, "schoolWindow", 0.045);
      for (const y of [1.02, 4.91])
        f.panel(
          u - wide / 2 - 0.05,
          u + wide / 2 + 0.05,
          y,
          y + 0.063,
          cream,
          0.059,
        );
    }
  }
}

function flag(s: Frontage, x: number, d: number, skin: string) {
  pole(s, x, d, 8.5, 0.048);
  s.panel(x - 1.87, x, 7.17, 8.18, skin, d + 0.013);
  s.panel(x, x - 1.87, 7.17, 8.18, skin, d - 0.013);
}
export function sandhills(p: Site) {
  const h = 8.75,
    cream = 0xd8c09a;
  classrooms(p, h, cream, [21, 22, 23, 34, 41, 49, 53]);
  const main = p.side(41);
  main.bays(0.48, main.length - 0.48, 1.28, 3.23, 4, 1, "schoolWindow", 0.04);
  main.bays(0.48, main.length - 0.48, 4.85, 7.07, 4, 1, "schoolWindow", 0.04);
  for (const x of [0.27, main.length - 0.27])
    main.box(x - 0.19, x + 0.19, 0, h + 0.14, -0.035, 0.26, "brick", cream);
  main.panel(0, main.length, 7.27, 8.52, cream, 0.083);
  const west = p.side(49);
  west.bays(0.45, 17.11, 0.94, 7.79, 5, 1, "glass", 0.042);
  for (const x of [0.54, 4.56, 12.98, 17.02])
    west.box(x - 0.12, x + 0.12, 0, h + 0.03, -0.01, 0.28, cream);
  stamp(west, 8.74, 2.03, 0.04, 2.86, "entry", 0.061);
  const east = p.side(34);
  east.bays(0.64, 18.66, 0.48, 3.5, 4, 1, "lobby", 0.05);
  east.bays(0.64, 18.66, 4.38, 7.73, 4, 1, "glass", 0.05);
  stamp(east, 8.07, 2.63, 0.034, 2.86, "entry", 0.079);
  east.box(5.8, 10.45, 3.1, 3.49, 0, 1.57, cream);
  stamp(east, 8.07, 1.45, 5.5, 1.45, "schoolBoard", 0.063);
  walk(east, 8.07, 5.03, 5.4);
  for (const i of [21, 22, 23]) {
    const f = p.side(i);
    f.bays(
      1.62,
      f.length - 1.62,
      5.82,
      7.31,
      Math.floor(f.length / 5),
      1,
      "schoolWindow",
      0.051,
    );
  }
  stamp(p.side(22), 4.43, 1.68, 0.039, 2.54, "exit");
  const sign = p.main.face([-1866, 3879.1], [-1864, 3879.2]);
  for (const x of [-1.31, 1.31]) {
    sign.box(
      x - 0.21,
      x + 0.21,
      -0.035,
      1.84,
      -0.22,
      0.22,
      "red",
      undefined,
      true,
    );
    sign.box(x - 0.26, x + 0.26, 1.84, 2.02, -0.26, 0.26, cream, cream, true);
  }
  sign.box(-1.17, 1.17, 0, 1.42, -0.163, 0.163, "red", undefined, true);
  sign.panel(-1.14, 0, 1.4, [1.94, 1.61], cream, 0.147);
  sign.panel(0, 1.14, 1.4, [1.61, 1.94], cream, 0.147);
  blade(sign, 1.19, 0.44, 1.19, "schoolBoard", 0xc7b593);
  sign.stop(-1.52, 1.52, 0, 0.22, -0.09, 2.02);
  flag(p.trim.face([-1870.9, 3868.9], [-1870, 3868.9]), 0, 0, "canada");
  const roof = p.side(41, p.trim);
  roof.box(
    1.23,
    17.14,
    h - 0.08,
    h + 1.33,
    -21.09,
    -9.38,
    "panel",
    "metal",
    true,
  );
  roof.deck(1.23, 17.14, -21.09, -9.38, h + 1.36, "roof", 0xf3f1e8);
  diamond(p, -1820.1, 3855.5, 1);
  return h;
}
function diamond(p: Site, x: number, z: number, dir: number) {
  const r = 21;
  const points = Array.from({ length: 22 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 22;
    const length = r * (1 - 0.11 * Math.sin(3 * angle));
    return [x + Math.cos(angle) * length, z + Math.sin(angle) * length];
  });
  p.main.cap(points, 0.03, "gravel", 0xe4c296);
  const f = p.trim.face([x, z], [x + dir, z]);
  for (const [u, d] of [
    [0, 13],
    [13, 0],
    [0, -13],
    [-13, 0],
  ])
    f.deck(u - 0.22, u + 0.22, d - 0.22, d + 0.22, 0.048, 0xf6ecd9);
  const a = p.main.face(f.point(-7.6, 19.64), f.point(7.6, 19.64));
  for (let i = 0; i < 4; i++) {
    const u = i * 3.8;
    a.panel(u, u + 3.8, 0, 4.19, "wire", 0.009);
    a.panel(u + 3.8, u, 0, 4.19, "wire", -0.009);
  }
  for (let i = 0; i <= 4; i++) pole(a, i * 3.8, 0, 4.25, 0.046, 0x797b74);
  a.stop(0, 15.2, 0, 0.034, -0.1, 4.19);
}

export function savio(p: Site) {
  const h = 8.14;
  classrooms(p, h, 0xb7b5aa, [6, 8, 12]);
  const f = p.side(12);
  f.panel(0, 17.02, 0, 4.02, "lobby", 0.04, 0x99a7af);
  stamp(f, 8.51, 2.44, 0.043, 2.83, "entry", 0.064);
  f.box(6.05, 11.01, 3.07, 3.57, 0, 1.64, 0xc9c6bd);
  stamp(f, 8.53, 4.86, 3.12, 0.344, "schoolName", 1.66);
  for (const x of [6.27, 10.88]) pole(f, x, 1.5, 3.08, 0.079, 0xd5d3cb);
  walk(f, 8.51, 5.32, 7.32);
  f.box(-0.65, 5.85, -0.058, 11.93, -5.32, 0.81, "red", "red", true);
  f.panel(-0.31, 2.46, 0.15, 11.59, "solar", 0.825);
  f.panel(2.5, 5.85, 7.91, 8.07, steel, 0.838);
  f.box(3.77, 3.98, 8.27, 11.64, 0.82, 0.936, 0x99968e);
  f.box(2.92, 4.85, 10.52, 10.74, 0.82, 0.968, 0x989899);
  f.panel(-0.65, 5.85, 11.78, 11.94, steel, 0.829);
  const side = p.side(6);
  side.bays(1.18, 21.82, 0.82, 3.95, 4, 1, "schoolWindow", 0.049);
  side.panel(0, side.length, 4.63, h - 0.47, "metal", 0.04, 0xbcbab3);
  stamp(side, 20.27, 1.13, 0.045, 2.27, "exit", 0.068);
  const sign = p.main.face([-1540, 3882], [-1538, 3882.6]);
  for (const x of [-0.9, 0.9]) pole(sign, x, 0, 0.65, 0.07, charcoal);
  blade(sign, 2.46, 0.65, 0.68, "schoolName", steel);
  blade(sign, 0.59, 1.44, 0.74, "savioLogo", steel);
  const trim = p.side(12, p.trim);
  flag(trim, 12.2, 2.5, "canada");
  flag(trim, 14.5, 2.5, "ontario");
  for (const [x, d, n] of [
    [5, -11, 3],
    [16, -14, 3],
    [36, -15, 5],
    [39, -24, 4],
    [23, -27, 5],
  ]) {
    for (let j = 0; j < n; j++)
      trim.deck(
        x - 2.95,
        x + 2.95,
        d + j * 1.64,
        d + j * 1.64 + 1.45,
        h + 0.026,
        "solar",
        0x797f86,
      );
  }
  diamond(p, -1382, 3985.9, -1);
  return h;
}
