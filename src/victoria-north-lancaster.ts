import { dark, canopy, shell, decal, plant, post } from "./lodge-lots.ts";
import { stalls } from "./king-weber-lots.ts";
import { entrance, ribbon, sign, type Plot } from "./victoria-north-sites.ts";

export function corner(p: Plot) {
  const h = 4.45,
    f = p.side(3);
  shell(p, h, "brick", 0xc3ab9d);
  ribbon(f, 0.39, 2.52, "shop3");
  entrance(f, 11.1);
  f.box(0.025, f.length - 0.025, 3, 4.22, 0.02, 0.24, 0xe0dbd0, dark);
  f.panel(0.06, f.length - 0.06, 3.08, 3.21, 0x434c53, 0.26);
  ribbon(p.side(2), 0.57, 2.26, "windows");
  for (const u of [3, 9, 18]) plant(p.side(3, p.trim), u, -4.74, h);
  p.path.polygon(
    [f.point(0), f.point(f.length), f.point(f.length, 2.8), f.point(0, 2.8)],
    0.048,
  );
  return h;
}

export function wineKitz(p: Plot) {
  const h = 5.32,
    f = p.side(1),
    w = f.length;
  shell(p, h, "brick", 0xaca196);
  for (let i = 0; i < 4; i++) {
    const start = (i * w) / 4,
      end = ((i + 1) * w) / 4;
    ribbon(
      f,
      0.36,
      2.42,
      i % 2 ? "shop" : "shop3",
      3.91,
      start + 0.52,
      end - 0.52,
    );
    entrance(f, start + 2.9);
    plant(p.side(1, p.trim), start + 3.9, -12.2, h);
  }
  canopy(p, f, 0.04, w - 0.04, 3.01, 2.27, 1.48, "seam", 0x424649);
  const fascia = p.side(1, p.trim);
  for (let u = 0.59; u < w - 0.17; u += 0.66)
    p.trim.quad(
      fascia.point(u, 1.508),
      fascia.point(u + 0.034, 1.508),
      fascia.point(u + 0.034, 0.025),
      fascia.point(u, 0.025),
      3.025,
      5.284,
      0x737776,
    );
  decal(f, w - 6.6, 7.28, 3.17, 1.93, "wine", 1.531);
  f.box(w - 10.27, w - 2.93, 3.13, 5.14, 0.041, 1.509, dark);
  entrance(p.side(3), 18.57, "exit", 1.19, 2.27);
  return h;
}

export function glass(p: Plot) {
  const h = 6.65,
    f = p.side(1),
    end = p.side(0);
  shell(p, h, "seam", 0x6b6b6e);
  for (const [side, x] of [
    [f, 22.23],
    [end, 5.61],
  ] as const) {
    side.box(0.02, side.length - 0.02, 3.56, h - 0.034, 0.008, 0.328, dark);
    side.bays(
      0.02,
      side.length - 0.02,
      3.56,
      h - 0.034,
      Math.ceil(side.length / 4),
      1,
      "seam",
      0.34,
      0x85858a,
    );
    side.panel(0.02, side.length - 0.02, h - 0.15, h, 0x0c7170, 0.358);
    decal(side, x, 9.82, 3.67, 2.84, "glass", 0.378);
  }
  f.panel(f.length - 0.147, f.length, 0, h, 0x008585, 0.357);
  decal(f, 4.1, 4.31, 0.09, 2.85, "glassBay");
  decal(f, 12.32, 5.23, 0.07, 3.03, "glassDoor");
  decal(f, 22.1, 5.42, 0.07, 3.03, "glassDoor");
  for (const x of [4.2, 10.45]) decal(end, x, 3.1, 0.46, 2.29, "windows");
  for (const x of [24.35, 30.65, 36.95])
    decal(end, x, 4.72, 0.03, 3.38, "service");
  entrance(end, 17.95, "exit", 1.15, 2.22);
  plant(p.side(1, p.trim), 23, -6.55, h, 2.2);
  return h;
}

export function memorials(p: Plot) {
  const h = 5.56,
    f = p.side(3),
    shed = p.side(5);
  shell(p, h, "brick", 0xffffff);
  ribbon(f, 0.39, 2.49, "windows", 4.35);
  entrance(f, 8.09);
  f.box(0.06, f.length - 0.06, 3.16, 5.49, 0, 0.39, 0xd6d3ca);
  decal(f, 8.09, 2.25, 3.21, 2.21, "superior", 0.43);
  shed.bays(
    0.04,
    shed.length - 0.04,
    0.31,
    h - 0.16,
    4,
    1,
    "seam",
    0.018,
    0x8a7260,
  );
  for (const x of [3.27, 9.24]) decal(shed, x, 4.6, 0.04, 3.84, "bay");
  entrance(shed, 14.08, "exit", 1.25, 2.24);
  p.road.polygon(
    [
      [4141.2, 3460.1],
      [4155.6, 3437.6],
      [4169.9, 3430],
      [4186.5, 3434],
      [4186, 3457.1],
      [4205.1, 3459.5],
      [4207.6, 3463.3],
      [4149, 3460.8],
    ],
    0.039,
  );
  stalls(p.trim, [4167, 3459.8], [4152.9, 3459.3], 5, 4.9, 0.039);
  const display = p.trim.face([4168.45, 3458.88], [4169.45, 3458.92]);
  for (let i = 0; i < 10; i++) {
    const x = i * 1.71,
      top = 0.83 + 0.104 * (i % 4);
    display.box(
      x - 0.69,
      x + 0.69,
      -0.062,
      0.197,
      -0.28,
      0.28,
      "stoneBerth",
      "stoneBerth",
      true,
    );
    display.box(
      x - 0.58,
      x + 0.58,
      0.19,
      top,
      -0.133,
      0.133,
      "concrete",
      dark,
      true,
    );
    display.panel(
      x - 0.578,
      x + 0.578,
      0.193,
      top,
      "concrete",
      0.15,
      [0x40404a, 0xedd7cb, 0x7d7772][i % 3],
    );
    display.stop(x - 0.56, x + 0.56, 0, 0.217, -0.04, top);
  }
  sign(p, 4198.2, 3462.2, "superior", 2.39, 2.39, 1.65, 0x414959);
  return h;
}

export function garage(p: Plot) {
  const h = 3.28,
    f = p.side(3);
  shell(p, h, "block", 0xd7cabd);
  for (const x of [2.36, 8.42]) decal(f, x, 3.33, 0.044, 2.52, "bay");
  entrance(f, 5.4, "exit", 1.09, 2.27);
  p.road.polygon(
    [
      f.point(0.05),
      f.point(f.length),
      f.point(f.length, 8.24),
      f.point(0.05, 8.24),
    ],
    0.039,
  );
  return h;
}

export function bakery(p: Plot) {
  const h = 8.72,
    f = p.side(10),
    dock = p.side(7);
  shell(p, h, "buff", 0xffedda);
  f.bays(0.04, 75.21, 2.05, 4.12, 14, 1, "office", 0.041, 0xa6acb0);
  f.bays(75.21, f.length - 0.04, 2.99, h - 0.21, 9, 1, "seam", 0.055, 0x938453);
  f.box(76.6, f.length - 0.035, 2.84, 3.03, 0.01, 0.77, 0x5d513e);
  ribbon(f, 1.04, 1.57, "office", 4.7, 79, 103.6);
  entrance(f, 58.1, "entry", 2.13);
  entrance(f, 110.3, "stripDoor", 4.32);
  f.box(104.4, 117, 3.12, 5.82, 0.03, 0.67, 0xdeddd9);
  decal(f, 110.7, 12.42, 3.17, 2.52, "wonder", 0.691);
  for (const x of [58.1, 110.7])
    f.box(x - 2.62, x + 2.62, 2.59, 2.79, 0.085, 1.67, dark);
  p.road.polygon(
    [
      [4390.4, 3446.9],
      [4464.9, 3448],
      [4465.2, 3482.7],
      [4445, 3481.4],
      [4390, 3475.49],
    ],
    0.039,
  );
  for (let j = 0; j < 11; j++) {
    const x = 2.39 + j * 3.67;
    decal(dock, x, 3.27, 0.93, 3.8, "bay");
    dock.box(x - 1.48, x + 1.48, 0.035, 1.02, 0.014, 0.42, dark);
    if (j === 3 || j === 9) continue;
    const len = 15.6 + (j % 4) * 0.29;
    const truck = dock;
    truck.box(
      x - 1.35,
      x + 1.35,
      1.19,
      4.13,
      0.56,
      len,
      0xe2ddd2,
      0xd8d6cf,
      true,
    );
    truck.panel(x - 1.33, x + 1.33, 1.17, 1.3, 0x984035, len + 0.023);
    truck.box(x - 1.16, x + 1.16, 0.021, 1.22, 1.73, 3.78, dark, dark, true);
    for (const offset of [-0.83, 0.83])
      truck.box(
        x + offset - 0.144,
        x + offset + 0.144,
        0.028,
        1.28,
        len - 3.58,
        len - 3.42,
        dark,
        dark,
        true,
      );
    p.trim.collision(
      truck.point(x, 0.71),
      truck.point(x, len - 0.93),
      1.15,
      0.028,
      4.13,
    );
  }
  for (const x of [6, 29, 41, 67, 76, 105])
    plant(p.side(10, p.trim), x, -13.1, h, 3.61);
  const roof = p.side(10, p.trim);
  for (const x of [7, 32.6, 64.3, 78.7, 102])
    roof.box(x, x + 6, h - 0.04, h + 1.69, -35, -27, "rib", 0xd6d0c6, true);
  roof.box(
    31,
    83,
    h + 0.19,
    h + 0.93,
    -26.93,
    -25.74,
    "cladding",
    0x938e85,
    true,
  );
  for (const x of [36, 58, 72])
    roof.box(
      x,
      x + 0.31,
      h - 0.09,
      h + 0.3,
      -26.77,
      -25.91,
      "metal",
      dark,
      true,
    );
  return h;
}

export function transmissions(p: Plot) {
  const h = 5.12,
    f = p.side(5);
  shell(p, h, "block", 0x9d998e);
  for (const x of [3.19, 8.99]) decal(f, x, 4.42, 0.065, 3.49, "service");
  decal(f, 14, 3.86, 0.85, 1.88, "windows");
  f.box(0.06, f.length - 0.06, 3.62, h - 0.26, 0.02, 0.28, 0x4d5055);
  entrance(p.side(4), 4.97);
  p.road.polygon(
    [
      [4378.1, 3518.2],
      [4378.6, 3503.6],
      [4397.1, 3505.9],
      [4396.8, 3523.8],
    ],
    0.039,
  );
  const t = p.side(5, p.trim);
  for (const x of [0.68, 5.8, 11.57]) post(t, x, 0.91, 0.094, 0xe2ac29, 0.58);
  plant(t, 6, -5, h);
  return h;
}
