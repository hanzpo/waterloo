import { dark, canopy, shell, decal, plant, post } from "./lodge-lots.ts";
import { stalls } from "./king-weber-lots.ts";
import { entrance, ribbon, sign, type Plot } from "./victoria-north-sites.ts";

const white = 0xf3f3f0;

export function lcbo(p: Plot) {
  const h = 5.91,
    f = p.side(3),
    g = p.side(0);
  shell(p, h, "buff", 0xd9c7b5);
  for (const side of [f, g]) {
    ribbon(side, 0.43, 2.51, "shop", 4.14);
    side.box(0.027, side.length - 0.027, 3.16, 5.64, 0.024, 0.24, 0x33383a);
    decal(side, side.length * 0.51, 5.51, 3.32, 2.1, "lcbo", 0.26);
  }
  entrance(f, 7.03, "stripDoor", 3.6);
  entrance(g, 15.4);
  for (const x of [13, 17.8]) post(g, x, 2.82, 0.13, dark, 1.46);
  g.box(12.68, 18.12, 2.8, 3.12, 0.08, 1.66, dark);
  plant(p.side(3, p.trim), 8, -19, h);
  sign(p, 4512.2, 3520.34, "lcbo", 3.84, 1.58, 2.84);
  return h;
}

export function dance(p: Plot) {
  const h = 5.89,
    f = p.side(1),
    g = p.side(4);
  shell(p, h, "brick", 0xbfafa6);
  for (const side of [f, p.side(5)]) {
    ribbon(side, 0.64, 2.52, "windows", 3.64);
    side.bays(
      0.02,
      side.length - 0.02,
      3.3,
      h - 0.16,
      3,
      1,
      "seam",
      0.04,
      0x454f69,
    );
  }
  entrance(f, 4.7);
  decal(f, 4.71, 2.41, 3.28, 2.41, "dance", 0.069);
  for (const x of [6.9, 15.9, 33.9, 42.9]) decal(g, x, 5.9, 1, 1.78, "office");
  entrance(g, 24.35);
  g.box(21.2, 27.5, 2.74, 3.02, 0.02, 1.71, 0x15396b);
  plant(p.side(4, p.trim), 7, -6, h);
  p.road.polygon(
    [
      [4551.1, 3538.6],
      [4560.4, 3539.2],
      [4555.7, 3591.3],
      [4546.2, 3590.4],
    ],
    0.039,
  );
  stalls(p.trim, [4547.6, 3583.5], [4551.67, 3542.9], 15, 4.95, 0.039);
  return h;
}

export function volkswagen(p: Plot) {
  const h = 8.29,
    f = p.side(9),
    g = p.side(7);
  shell(p, h, "panel", 0xe0e0df);
  ribbon(f, 0.16, 5.86, "atrium", 6.5, 0.15, f.length - 0.15);
  f.box(0.02, f.length - 0.02, 5.92, h - 0.013, 0.005, 0.46, white);
  for (const x of [0.32, 12.09, 26.42, f.length - 0.32])
    f.box(x - 0.28, x + 0.28, 0.03, 5.92, 0, 0.46, white);
  decal(f, 6.05, 2.14, 6.04, 2.14, "volks", 0.479);
  decal(f, 19.26, 6.42, 6.04, 2.14, "vw", 0.479);
  entrance(f, 19.26, "stripDoor", 4.16, 2.9);
  f.box(15.65, 22.87, 3.17, 3.53, 0.05, 2.83, white);
  ribbon(p.side(10), 0.26, 5.72, "atrium", 5);
  for (const x of [31.22, 39.3]) decal(f, x, 5.2, 0.083, 4.67, "service");
  g.bays(
    0.025,
    g.length - 0.025,
    3.19,
    h - 0.17,
    6,
    1,
    "cladding",
    0.042,
    0xcbccce,
  );
  for (let j = 0; j < 5; j++) {
    const u = j * 6.85 + 4.05;
    decal(g, u, 3.79, 0.77, 2.24, "windows");
    g.panel(u - 0.06, u + 0.06, 0.754, 3.023, dark, 0.08);
  }
  for (const i of [4, 6, 12, 13]) {
    const side = p.side(i);
    side.bays(
      0.06,
      side.length - 0.06,
      3.26,
      h - 0.2,
      Math.ceil(side.length / 6),
      1,
      "cladding",
      0.04,
      0xc4c6c7,
    );
    ribbon(side, 0.83, 2.01, i === 12 ? "atrium" : "windows");
  }
  entrance(p.side(1), 5.64, "exit", 1.2, 2.28);
  const detail = p.side(9, p.trim);
  for (const x of [7.96, 30.71, 53.86, 61.41])
    plant(detail, x, -13.47, h, 2.45);
  stalls(p.trim, [4536.4, 3483.5], [4575.7, 3487.65], 14, 5.1, 0.039);
  const mast = sign(p, 4531.5, 3490.7, "volks", 3.85, 3.85, 4.71, white);
  mast.box(-1.22, 1.22, 0.031, 4.69, -0.18, 0.18, white, white, true);
  mast.stop(-1.09, 1.09, 0, 0.15, -0.017, 4.71);
  return h;
}

export function sound(p: Plot) {
  const h = 6.19,
    f = p.side(5);
  shell(p, h, "block", 0xcabdaa);
  ribbon(f, 0.36, 2.54, "shop3", 3.8, 0.38, f.length - 0.38);
  for (let j = 1; j < 7; j++) {
    const x = (j * f.length) / 7;
    f.box(x - 0.173, x + 0.173, 0.036, 3.27, 0.006, 0.22, "stone");
  }
  f.box(0.04, f.length - 0.04, 3.05, 5.43, 0.008, 0.453, white);
  f.panel(0.04, f.length - 0.04, 5.42, 6.04, 0x2a3347, 0.028);
  decal(f, 26.67, 8.29, 3.08, 2.31, "sound", 0.48);
  decal(f, 7.41, 5.66, 3.09, 2.27, "boja", 0.48);
  entrance(f, 18.81);
  entrance(f, 4.21);
  ribbon(p.side(4), 1.17, 1.64, "office", 5, 0.89, 23.79);
  for (const x of [7.5, 23.92]) plant(p.side(5, p.trim), x, -32, h);
  return h;
}

export function tesla(p: Plot) {
  const h = 6.85,
    f = p.side(1),
    g = p.side(2);
  shell(p, h, "panel", 0xe2e1dd);
  ribbon(f, 0.11, 4.21, "atrium", 4.73);
  f.box(0.05, f.length - 0.05, 4.19, h - 0.15, 0.014, 0.51, white);
  decal(f, f.length / 2, 10.53, 4.39, 2.07, "teslaText", 0.533);
  entrance(f, f.length / 2, "stripDoor", 4.73, 2.88);
  for (const x of [4.24, 10.67, 27.37, 33.87])
    decal(g, x, 4.77, 0.073, 3.97, "service");
  entrance(g, 19.13);
  decal(g, 19.13, 2.61, 2.86, 3.53, "tesla");
  const west = p.side(0);
  ribbon(west, 0.3, 3.82, "atrium");
  for (const x of [9, 22.4]) plant(p.side(1, p.trim), x, -16.5, h, 2.63);
  p.road.polygon(
    [
      [4643.1, 3564.1],
      [4688.3, 3565.8],
      [4686.4, 3576.3],
      [4643, 3574.3],
    ],
    0.039,
  );
  sign(p, 4683.45, 3538.54, "tesla", 2.23, 2.99, 3.75, white);
  return h;
}

export function factoryShoe(p: Plot) {
  const h = 7.48,
    f = p.side(3),
    yellow = 0xffde17;
  shell(p, h, "block", 0x515457);
  ribbon(f, 0.613, 2.74, "shop", 4.34, 0.55, 15.47);
  ribbon(f, 0.613, 2.74, "shop3", 4.3, 29.56, 46.7);
  f.bays(0.03, f.length - 0.03, 4.34, h - 0.16, 9, 1, "seam", 0.045, 0x4d5052);
  f.box(15.58, 29.32, 3.19, 7.89, 0.032, 2.86, yellow);
  for (const x of [16.1, 28.8]) {
    f.box(x - 0.51, x + 0.51, -0.028, 3.19, 0.031, 2.86, yellow);
    p.main.collision(f.point(x, 0.49), f.point(x, 2.36), 0.54, -0.08, 3.22);
  }
  f.bays(16.62, 28.26, 0.037, 3.19, 3, 1, "shop", 0.031);
  entrance(f, 22.39, "stripDoor", 4.6, 3.02);
  decal(f, 22.45, 13.47, 3.88, 3.38, "shoe2", 2.89);
  canopy(p, f, 29.36, f.length - 0.08, 3.67, 0.47, 0.93, "seam", 0x252729);
  for (const x of [7.3, 17.93, 36.83]) plant(p.side(3, p.trim), x, -13.7, h);
  sign(p, 4724.15, 3505.85, "shoe2", 6.17, 1.68, 5.17);
  return 7.89;
}
