import type { Frontage } from "./king-student-mesh.ts";
import { dark, decal, pylon, post, shell, plant } from "./lodge-lots.ts";
import { entrance, ribbon, sign, type Plot } from "./victoria-north-sites.ts";

const red = 0xda251e,
  ivory = 0xeeeae3,
  yellow = 0xffcd17,
  blue = 0x1d4291;

function station(
  p: Plot,
  brand: "shell" | "esso" | "petro",
  f: Frontage,
  width: number,
  depth: number,
) {
  const h = 5,
    top = 5.94,
    l = -width / 2,
    r = -l,
    accent = brand === "shell" ? yellow : brand === "esso" ? blue : red;
  f.box(l, r, h, top, 0, depth, ivory, ivory, true);
  for (const face of [
    p.main.face(f.point(l, depth), f.point(r, depth)),
    p.main.face(f.point(r, depth), f.point(r)),
    p.main.face(f.point(l), f.point(l, depth)),
    p.main.face(f.point(r), f.point(l)),
  ]) {
    face.panel(
      0,
      face.length,
      h + 0.1,
      h + (brand === "shell" ? 0.89 : 0.28),
      accent,
      0.017,
    );
    face.panel(0, face.length, h + 0.024, h + 0.1, red, 0.019);
    decal(
      face,
      face.length - 1.35,
      brand === "shell" ? 0.87 : 1.14,
      h + 0.036,
      0.88,
      brand,
      0.043,
    );
  }
  const positions =
    brand === "shell"
      ? [-4.1, 0, 4.1]
      : brand === "petro"
        ? [-3.45, 3.45]
        : [0];
  for (const x of positions) {
    const first = depth * 0.28,
      last = depth * 0.76;
    f.box(
      x - 0.53,
      x + 0.53,
      0.012,
      0.175,
      first - 1.45,
      last + 1.45,
      "concrete",
      "concrete",
      true,
    );
    f.stop(x, x, depth * 0.52, 0.5, 0.02, 0.175);
    for (const d of [first, last]) {
      const column = brand === "shell" ? d + 0.46 : d + 0.71;
      post(f, x, h + 0.005, 0.176, ivory, column);
      const pump = p.trim.face(f.point(x, d + 0.57), f.point(x, d - 0.57));
      pump.box(0, 1.14, 0.17, 1.94, -0.31, 0.31, "fuel", dark, true);
      pump.panel(1.14, 0, 0.17, 1.94, "fuel", -0.329);
      pump.box(-0.045, 1.185, 1.93, 2.14, -0.35, 0.35, accent, accent, true);
      pump.deck(-0.48, 1.62, 1.1, -1.1, h - 0.014, 0xfff7d9);
      pump.stop(0.08, 1.05, 0, 0.33, 0.14, 2.16);
    }
    for (const d of [first - 1.22, last + 1.21])
      post(f, x, 0.89, 0.075, brand === "esso" ? blue : yellow, d);
  }
}

export function shellStation(p: Plot) {
  const h = 4.64,
    f = p.side(3);
  shell(p, h, "buff", 0xc6b9ac);
  ribbon(f, 0.45, 2.3, "shop");
  f.box(0.14, f.length - 0.14, 3, 4.16, 0, 0.63, ivory);
  f.panel(0.14, f.length - 0.14, 3.06, 3.28, red, 0.652);
  decal(f, 3.2, 1.1, 3.03, 1.1, "shell", 0.667);
  entrance(f, 7.71);
  ribbon(p.side(4), 0.58, 2.15, "windows");
  plant(p.side(3, p.trim), 13, -5, h);
  station(p, "shell", p.main.face([3875, 3431], [3876, 3431.04]), 13.5, 14.6);
  sign(p, 3854.7, 3444.2, "shell", 2.42, 2.42, 3.36, ivory);
  return h;
}

export function esso(p: Plot) {
  const h = 4.67,
    f = p.side(3);
  shell(p, h, "brick", 0xd7c7b3);
  p.road.polygon(
    [
      [4402, 3504.4],
      [4434, 3508.2],
      [4441, 3514],
      [4446, 3539.7],
      [4400, 3536.5],
    ],
    0.039,
  );
  ribbon(f, 0.43, 2.38, "shop");
  entrance(f, 8.15);
  entrance(p.side(1), 8.2, "exit", 1.12, 2.25);
  f.box(0.085, f.length - 0.085, 2.98, h - 0.19, 0.01, 0.53, ivory);
  decal(f, 3.57, 1.39, 3.03, 1.39, "ck", 0.55);
  decal(f, 12.46, 6.14, 3.2, 1.08, "tim", 0.55);
  plant(p.side(3, p.trim), 4.6, -3, h);
  station(p, "esso", p.main.face(f.point(8.1), f.point(9.1)), 8.37, 18);
  const mast = sign(p, 4435.2, 3511.7, "esso", 3.25, 2.45, 4.45, ivory);
  pylon(mast, 3.25, 3.52, 4.32, "tim", ivory, 0.14);
  pylon(mast, 1.24, 2.1, 3.39, "ck", ivory);
  return h;
}

export function petro(p: Plot) {
  const h = 4.73,
    f = p.side(1);
  shell(p, h, "block", 0xa9a19a);
  p.road.polygon(
    [
      [4469.6, 3522.7],
      [4477.4, 3516.2],
      [4505.4, 3519.4],
      [4501.5, 3557.6],
      [4478.7, 3555.4],
      [4473, 3548.1],
    ],
    0.039,
  );
  ribbon(f, 0.4, 2.3, "shop");
  entrance(f, f.length / 2);
  entrance(p.side(2), 1.91, "exit", 1.08, 2.23);
  f.box(0.04, f.length - 0.04, 3, 4.47, 0.01, 0.33, red);
  decal(f, 10.7, 1.85, 3.05, 1.37, "petro", 0.355);
  plant(p.side(1, p.trim), 6, -4.6, h);
  station(
    p,
    "petro",
    p.main.face(f.point(6.83, -0.16), f.point(7.83, -0.16)),
    13.4,
    21.85,
  );
  sign(p, 4475.2, 3514.7, "petro", 3.5, 2.64, 3.85, ivory);
  return h;
}
