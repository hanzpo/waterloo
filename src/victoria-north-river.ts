import {
  canopy,
  dark,
  decal,
  plant,
  post,
  pylon,
  shell,
} from "./lodge-lots.ts";
import { stalls } from "./king-weber-lots.ts";
import {
  entrance,
  ribbon,
  sign,
  type Builder,
  type Plot,
} from "./victoria-north-sites.ts";

const blue = 0x1e5599,
  red = 0x9c1f28,
  ivory = 0xe8e6df;

export function bruce(p: Plot) {
  const h = 5.98,
    f = p.side(19);
  shell(p, h, "block", 0xe0dcd2);
  ribbon(f, 0.61, 2.57, "shop", 4.6);
  for (const i of [0, 2, 4, 6, 8, 12, 14, 16, 18, 19]) {
    const face = p.side(i);
    if (i !== 19) ribbon(face, 0.61, 2.57, "office", 4.17);
    face.box(
      0.044,
      face.length - 0.044,
      3.54,
      5.71,
      0.014,
      0.39,
      0x54463d,
      0x71645c,
    );
    face.panel(0.05, face.length - 0.05, 3.67, 3.89, 0xc4b4a6, 0.41);
  }
  entrance(p.side(4), 1.95);
  entrance(f, 12.39);
  entrance(f, 29.06);
  for (const x of [9.51, 28.79]) plant(p.side(19, p.trim), x, -24, h, 2.15);
  return h;
}

export function blueShop(p: Plot) {
  const h = 5.16,
    f = p.side(2);
  shell(p, h, "buff", 0xe2d9d1);
  for (const i of [0, 2, 3]) {
    const face = p.side(i);
    canopy(
      p,
      face,
      0.06,
      face.length - 0.06,
      3.27,
      1.47,
      1.21,
      "seam",
      0x305f92,
    );
    ribbon(face, 0.56, 2.28, "windows", 3.66);
  }
  entrance(f, 12.08);
  plant(p.side(2, p.trim), 19.9, -5, h);
  return h;
}

export function shops(p: Plot) {
  const h = 5.81;
  shell(p, h, "block", 0xc0b8ad);
  for (const i of [8, 10, 12, 13]) {
    const f = p.side(i),
      n = Math.round(f.length / 9.16);
    f.bays(
      0.05,
      f.length - 0.05,
      3.34,
      h - 0.19,
      n,
      1,
      "seam",
      0.039,
      0x5b6368,
    );
    for (let j = 0; j < n; j++) {
      const l = (j * f.length) / n,
        r = ((j + 1) * f.length) / n;
      ribbon(f, 0.32, 2.76, j % 2 ? "shop3" : "shop", 4.66, l + 0.45, r - 0.45);
      if (i !== 10 || j < 2 || j > 3) entrance(f, (l + r) * 0.5);
      f.box(l + 0.033, l + 0.431, 0.042, 3.35, 0.01, 0.32, "stone");
      if (j % 2 === 0) plant(p.side(i, p.trim), (l + r) * 0.5, -7.2, h);
    }
    f.box(0.02, f.length - 0.02, 3.13, 3.34, 0.03, 1.22, 0x51483b, dark);
  }
  entrance(p.side(10), 27.73);
  return h;
}

export function office(east: boolean): Builder {
  return (p) => {
    const h = 7.76,
      f = p.side(east ? 0 : 2);
    shell(p, h, "panel", 0xe8e7e2, [east ? 2 : 0]);
    for (const face of [f, p.side(1), p.side(3)]) {
      for (const y of [0.89, 4.47]) ribbon(face, y, 1.91, "office", 4.93);
      face.bays(
        0.04,
        face.length - 0.04,
        6.61,
        h - 0.16,
        Math.ceil(face.length / 6),
        1,
        "rib",
        0.032,
        0x595b5a,
      );
    }
    const x = east ? 19.16 : 20.98;
    f.box(x - 2.22, x + 2.22, 2.89, 3.32, 0.032, 1.72, 0x515963);
    entrance(f, x);
    plant(p.side(1, p.trim), 6.73, -11, h);
    return h;
  };
}

export function spaenaur(p: Plot) {
  const h = 7.56;
  shell(p, h, "block", 0xd6d2ca);
  const west = p.side(2),
    front = p.side(9);
  ribbon(west, 0.8, 1.91, "office");
  entrance(west, 15.48);
  west.box(12.56, 18.4, 2.82, 3.31, 0.015, 2.21, blue);
  for (const i of [2, 3, 7, 9, 11, 12, 14]) {
    const f = p.side(i);
    if (i !== 2 && i !== 14) ribbon(f, 0.8, 1.91, "office");
    f.bays(
      0.043,
      f.length - 0.043,
      3.52,
      h - 0.18,
      Math.ceil(f.length / 5.8),
      1,
      "seam",
      0.046,
      0x255690,
    );
    f.panel(0.029, f.length - 0.029, 3.41, 3.58, ivory, 0.055);
  }
  decal(front, 13, 11.85, 3.74, 3.44, "spaenaur", 0.095);
  decal(west, 15.48, 9.79, 3.92, 2.89, "spaenaur", 0.095);
  for (const i of [14, 15, 17]) {
    const f = p.side(i);
    for (let x = 14.45; x < f.length - 5; x += 8.3)
      decal(f, x, 4.18, 0.06, 3.31, "bay");
  }
  for (const x of [7, 25, 42, 60]) plant(p.side(14, p.trim), x, -20.6, h, 3.18);
  sign(p, 5127.8, 3558.08, "spaenaur", 5.17, 1.56, 2.62, blue);
  return h;
}

export function smallOffice(p: Plot) {
  const h = 4.06;
  shell(p, h, "brick", 0xe0d6cc);
  for (const i of [3, 5, 7, 8, 0])
    ribbon(p.side(i), 0.87, 1.75, "windows", 3.37);
  entrance(p.side(0), 4.39);
  const roof = p.side(2);
  roof.box(1.42, 14.33, h - 0.037, 5.14, -9.35, -0.8, "seam", 0x4a4541, true);
  plant(p.side(2, p.trim), 10, -5, 5.14);
  return 5.14;
}

export function oscars(p: Plot) {
  const h = 5.43,
    f = p.side(9),
    g = p.side(6);
  shell(p, h, "brick", 0xd6c2b0);
  for (const face of [f, g, p.side(2)]) {
    ribbon(face, 0.69, 1.92, "windows", 3.12);
    canopy(
      p,
      face,
      0.12,
      face.length - 0.12,
      2.85,
      1.08,
      1.34,
      "seam",
      0x97352c,
    );
  }
  entrance(g, 11.18);
  f.box(6.18, 10.23, 2.97, 6.23, 0.04, 1.36, ivory);
  decal(f, 8.21, 3.16, 3.01, 3.16, "oscar", 1.39);
  plant(p.side(9, p.trim), 7.68, -19.25, h, 2.58);
  sign(p, 5198.2, 3563.64, "oscar", 2.87, 2.87, 2.81, red);
  return 6.23;
}

export function narrowShop(p: Plot) {
  const h = 7.23,
    f = p.side(7);
  shell(p, h, "buff", 0xcbafa0);
  for (const i of [0, 4, 6, 7]) {
    const face = p.side(i);
    ribbon(face, 4.17, 1.79, "windows", 3.53);
    ribbon(face, 0.86, 1.91, i === 7 ? "shop" : "windows", 3.53);
  }
  canopy(p, f, 0.04, f.length - 0.04, 2.92, 0.86, 1.25, "seam", 0x50463f);
  entrance(p.side(2), 1.42);
  plant(p.side(7, p.trim), 9, -18, h);
  return h;
}

function gables(p: Plot, edge: number, left: number, end: number) {
  const f = p.side(edge);
  f.box(left, end, 3.57, 4.44, 0.034, 2.06, ivory, blue);
  f.bays(left, end, 4.47, 7.43, 4, 1, "rib", 0.042, blue);
  for (let i = 0; i < 3; i++) {
    const a = left + (i * (end - left)) / 3,
      b = left + ((i + 1) * (end - left)) / 3,
      c = (a + b) / 2;
    f.panel(a, c, 4.44, [5.88, 4.46], red, 2.06);
    f.panel(c, b, 4.44, [4.46, 5.88], red, 2.06);
    for (const [l, r, y, t] of [
      [a, c, 4.46, 5.88],
      [c, b, 5.88, 4.46],
    ]) {
      p.main.quad(
        f.point(l, 2.11),
        f.point(r, 2.11),
        f.point(r),
        f.point(l),
        [y, t],
        [t, y],
        "rib",
        blue,
      );
      f.panel(l, r, [y - 0.082, t - 0.082], [t + 0.035, y + 0.035], blue, 2.12);
    }
  }
  for (const x of [left + 0.34, end - 0.34])
    post(f, x, 3.59, 0.284, "stoneBerth", 1.67);
}

export function victoria842(p: Plot) {
  const h = 7.65,
    f = p.side(1),
    w = f.length;
  shell(p, h, "buff", 0xd7c1a4);
  for (const i of [0, 2]) {
    const side = p.side(i);
    side.bays(
      0.04,
      side.length - 0.04,
      3.65,
      h - 0.17,
      9,
      1,
      "rib",
      0.037,
      blue,
    );
    ribbon(side, 0.44, 2.31, "windows", 4.36);
    side.bays(0.39, side.length - 0.39, 5.28, 6.17, 11, 1, "office", 0.06);
  }
  const bays = 18;
  for (let i = 0; i < bays; i++) {
    const x = (w * (i + 0.5)) / bays;
    ribbon(
      f,
      0.17,
      3.11,
      i % 4 === 0 ? "stripDoor" : i % 3 === 1 ? "display" : "mallGlazing",
      5.87,
      x - 3.21,
      x + 3.21,
    );
    if (i % 3 === 1) plant(p.side(1, p.trim), x, -9.11, h, 1.82);
  }
  entrance(f, 71.73);
  f.bays(0.033, w - 0.033, h - 0.47, h - 0.087, 17, 1, "rib", 0.02, red);
  const left = 24.27,
    right = w - left;
  f.bays(left, right, 5.46, h - 0.47, 14, 1, "rib", 0.043, blue);
  f.box(left + 0.027, right - 0.027, 3.51, 5.57, 0.04, 0.85, ivory, dark);
  for (const [x, width, logo] of [
    [37, 15.21, "homefit"],
    [53, 8.19, "appliance"],
    [88.38, 13.55, "bioped"],
    [106.88, 5.39, "jacuzzi"],
  ] as const)
    decal(f, x, width, 3.57, 1.936, logo, 0.877);
  gables(p, 1, 0.064, left);
  gables(p, 1, right, w - 0.064);
  decal(f, w - 4.35, 7.35, 3.62, 0.78, "personnel", 2.087);
  decal(f, w - 3.61, 2.85, 5.86, 1.44, "address842", 0.066);
  for (const [x, z, name] of [
    [5206.14, 3523.84, "homefit"],
    [5327.66, 3527.52, "bioped"],
  ] as const) {
    const frame = p.main.face([x, z], [x + 0.045, z + 1]);
    for (const u of [-2.14, 2.14]) post(frame, u, 4.64, 0.252, "brick");
    pylon(frame, 3.71, 3.47, 4.56, "address842", blue);
    pylon(frame, 3.71, 2.64, 3.35, name, ivory, 0.08);
  }
  stalls(p.trim, f.point(3, 1.83), f.point(w - 3, 1.83), 49, 4.95, 0.039);
  return h;
}

export function victoria871(p: Plot) {
  const h = 8.63,
    f = p.side(0),
    w = f.length;
  shell(p, h, "panel", 0xecebe4);
  for (const side of [1, 9]) {
    const face = p.side(side),
      width = face.length;
    face.bays(
      0.03,
      width - 0.03,
      6.76,
      h - 0.12,
      6,
      1,
      "seam",
      0.049,
      0x134384,
    );
    ribbon(face, 4.39, 2.37, "upper", 5.32);
    face.box(0.04, width - 0.04, 3.05, 4.36, 0.016, 0.26, 0x232733, dark);
    const names =
      side === 1
        ? ["", "", "td", "invis", "lamp", "herbal", "telus"]
        : ["", "ups", "", "", "", "", ""];
    for (const [i, logo] of names.entries()) {
      const l = (i * width) / 7,
        r = ((i + 1) * width) / 7;
      face.panel(
        l + 0.048,
        r - 0.048,
        0.047,
        3.048,
        ["mallGlazing", "stripDoor", "display"][i % 3],
        0.044,
      );
      if (logo)
        decal(face, (l + r) / 2, r - l - 0.14, 3.29, 0.846, logo, 0.285);
      if (i % 3 === 1) plant(p.side(side, p.trim), (l + r) / 2, -11.8, h);
    }
  }
  f.panel(0.057, w - 0.057, 0.044, 4.6, "atrium871", 0.077);
  f.box(0.02, w - 0.02, 4.59, 8.96, 0.022, 0.37, ivory);
  decal(f, w / 2, w - 1.86, 4.7, 2.95, "address871", 0.389);
  for (const x of [0.59, w - 0.59])
    f.box(x - 0.54, x + 0.54, 0.03, 9.08, 0.013, 0.589, ivory);
  entrance(p.side(3), 15.7, "entry");
  for (const i of [4, 6, 8]) {
    const side = p.side(i);
    ribbon(side, 0.78, 2.18, "windows", 3.56);
    ribbon(side, 4.6, 2.04, "upper", 5.2);
  }
  decal(p.side(6), 27.91, 7.13, 3.17, 2.45, "arab");
  entrance(p.side(6), 27.91);
  return 9.08;
}

export function alphaWood(p: Plot) {
  const h = 6.97,
    f = p.side(3);
  shell(p, h, "brick", 0xd0c0ad);
  ribbon(f, 0.36, 2.44, "shop");
  entrance(f, 4.76);
  for (const i of [0, 2, 3]) ribbon(p.side(i), 4.44, 1.62, "windows", 3.44);
  f.box(0.088, f.length - 0.088, 2.91, 4.34, 0.031, 0.61, ivory);
  decal(f, 6.38, 4.08, 2.95, 1.35, "alpha", 0.632);
  return h;
}

export function riverShop(rear: boolean): Builder {
  return (p) => {
    const h = 5.26;
    shell(p, h, "block", 0xc0b9af, [rear ? 5 : 3]);
    const side = p.side(rear ? 2 : 4);
    ribbon(side, 0.97, 1.87, "windows", 4.28);
    entrance(side, rear ? 8.1 : 18.51);
    for (const i of rear ? [0, 1, 4] : [1, 5, 2]) {
      const f = p.side(i);
      f.bays(
        0.035,
        f.length - 0.035,
        3.21,
        h - 0.22,
        Math.ceil(f.length / 5.5),
        1,
        "rib",
        0.032,
        0x504b45,
      );
      if (i === 2)
        for (const x of [5, 13.21, 24, 33.4])
          decal(f, x, 4.75, 0.048, 3.45, "bay");
      else ribbon(f, 0.42, 2.36, "shop", 4.77);
    }
    plant(p.side(rear ? 1 : 5, p.trim), 5, -5, h);
    return h;
  };
}
