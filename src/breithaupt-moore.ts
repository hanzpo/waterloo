import type { LotRow } from "./king-lots.ts";
import type { Draw } from "./breithaupt-middle.ts";
import {
  door,
  gable,
  sash,
  shell,
  steps,
  gradeAt,
  porchRoof,
  type Steps,
} from "./breithaupt-east-homes.ts";
import { numberPlate } from "./kitchener-houses.ts";
import { plant } from "./breithaupt-site.ts";

const graphite = 0x373738,
  umber = 0x4d352c;
const terrace: Steps = {
  left: 3.8,
  right: 5.83,
  back: -0.03,
  nose: 1.22,
  high: 0.72,
  x: 4.8,
  width: 1.37,
  count: 3,
};
export function mooreGrade(x: number, z: number) {
  const dx = x - 2531.1,
    dz = z - 3257.3,
    len = Math.hypot(8.5, 0.6);
  return gradeAt(
    terrace,
    (8.5 * dx + 0.6 * dz) / len,
    (8.5 * dz - 0.6 * dx) / len,
  );
}

const corner: Draw = (m, _main, face, ring) => {
  const h = 7.82,
    f = face(3);
  for (let i = 0; i < ring.length; i++) {
    const a = face(i),
      w = a.length;
    a.bays(0, w, -0.07, h, Math.ceil(w / 3.15), 4, "foundation", 0, 0xb6b1a4);
    a.box(
      -0.016,
      w + 0.018,
      h - (i % 2 ? 0.23 : 0.243),
      h + (i % 2 ? 0.063 : 0.071),
      -0.04,
      0.32,
      graphite,
      0x555454,
    );
    if (i === 3 || i === 5 || w < 3.5) continue;
    for (let u = 1.81; u < w - 0.8; u += 3.81) {
      sash(a, u, 5.31, 1.06, 1.58, "casement", graphite);
      if (i !== 2 || u < 8) sash(a, u, 1.98, 1.06, 1.67, "casement", graphite);
    }
  }
  m.cap(ring, h, "roof", 0x92918e);
  for (const x of [0.43, 4.02]) {
    for (const y of [0.26, 2.17, 5.52]) {
      const t = y === 0.26 ? 1.03 : 1.61;
      f.panel(x - 0.82, x + 0.82, y - 0.04, y + t + 0.02, 0x17191b, 0.046);
      f.panel(x - 0.72, x + 0.72, y, y + t, "casement", 0.072, 0x989695);
      f.panel(x - 0.032, x + 0.032, y, y + t, graphite, 0.099);
      f.box(x - 0.87, x + 0.87, y - 0.102, y - 0.019, 0, 0.12, 0x6c6861);
    }
  }
  const side = face(2);
  door(side, 12.53, 0.038, "glassDoor", 0, graphite);
  numberPlate(side, 11.61, 1.65, 50);
  side.box(11.35, 13.79, 2.61, 2.8, -0.06, 1.12, graphite);
  side.deck(11.61, 13.53, 0, 3.18, 0.043, "slab");
  f.deck(5.67, 6.73, 0.08, 5.91, 0.041, "slab");
  f.box(5.36, 5.45, 0.07, h - 0.08, 0.025, 0.114, graphite);
  return h;
};

const boardHouse: Draw = (m, _main, face, ring) => {
  const h = 5.32,
    f = face(1),
    w = f.length;
  for (let i = 0; i < ring.length; i++) {
    const side = face(i);
    if (i !== 1) {
      shell(side, "siding", 0xdccab3, h);
      for (const u of [2.07, 6.1, 11.7])
        if (u < side.length - 0.84) {
          sash(side, u, 1.03, 1.12, 1.38, "sash1", umber);
          sash(side, u, 3.77, 0.8, 0.95, "casement", umber);
        }
    }
  }
  f.bays(0, w, -0.072, 3.01, 3, 1, "stock", 0, 0xf0d9b4);
  f.bays(0, w, 3.01, h, 3, 1, "board", 0, 0xe2d1bb);
  gable(m, f, 0, w, 0, -15.04, h, 1.45, "board", 0xefe3d3, 0xa5897a, umber);
  f.box(-0.27, w + 0.27, h - 0.13, h + 0.092, -0.01, 0.37, umber);
  f.panel(w / 2 - 0.086, w / 2 + 0.086, h, h + 1.4, umber, 0.091);
  for (const x of [1.52, w - 1.52])
    sash(f, x, 3.91, 0.75, 0.76, "casement", umber);
  sash(f, 2.12, 0.96, 2.54, 1.91, "pair0", umber);
  sash(f, 6.67, 1.6, 1.65, 1.21, "casement", umber);
  door(f, 4.77, 0.72, "woodDoor", 0, umber);
  numberPlate(f, 5.54, 2.32, 62);
  steps(m, f, terrace, "slab", "stone", 0xbeb9af);
  porchRoof(m, f, -0.27, w + 0.27, -0.02, 1.61, 3.76, 3.36, 0xa78d76, umber);
  for (const u of [0.11, w - 0.15]) {
    f.box(u - 0.074, u + 0.074, 0.015, 3.22, 1.22, 1.37, umber, umber, true);
    f.stop(u, u, 1.3, 0.074, -0.12, 3.21);
  }
  f.deck(4.13, 5.46, 2.08, 3.66, 0.041, "slab", 0xbeb9aa);
  for (const [l, r] of [
    [-3.93, 4.02],
    [5.57, 12.48],
  ]) {
    f.box(l, r, -0.085, 0.36, 3.02, 3.29, "stone", 0x989485, true);
    f.stop(l, r, 3.15, 0.121, -0.09, 0.36);
  }
  const fence = m.face(f.point(11.78, 2.76), f.point(11.79, -10.2));
  for (const d of [-1, 1])
    fence.bays(
      d === 1 ? 0 : fence.length,
      d === 1 ? fence.length : 0,
      0.035,
      1.73,
      8,
      1,
      "cedar",
      d * 0.031,
      0xbac0bd,
    );
  fence.box(
    0,
    fence.length,
    1.69,
    1.77,
    -0.065,
    0.067,
    0x7a6c62,
    0x91816f,
    true,
  );
  fence.stop(0, fence.length, 0, 0.052, -0.1, 1.76);
  return h;
};

function outbuilding(long: boolean): Draw {
  return (m, main, face, ring) => {
    const h = long ? 3.76 : 3.34,
      f = face(1),
      w = f.length;
    for (let i = 0; i < ring.length; i++) {
      const a = face(i, main);
      a.bays(
        0,
        a.length,
        0.21,
        h,
        Math.ceil(a.length / 4.63),
        1,
        "seam",
        0,
        long ? 0xbfbdb4 : 0xdbd7cb,
      );
      a.panel(0, a.length, -0.047, 0.21, "block", 0.013, 0x807c75);
      if (i !== 1 && a.length > 8)
        for (let x = 2.18; x < a.length - 1; x += 6.11)
          sash(face(i), x, 1.51, 1.81, 0.84, "casement", graphite);
    }
    m.cap(ring, h - 0.015, "roof");
    gable(
      m,
      f,
      -0.17,
      w + 0.25,
      0.04,
      long ? -24.14 : -9.71,
      h,
      long ? 1.43 : 0.93,
      "siding",
      0xb9b09f,
      long ? 0xb0aea2 : 0x77716d,
    );
    f.panel(0.45, 3.21, 0.02, 2.71, "garage", 0.049);
    door(f, w * 0.5, 0.036, "glassDoor", 0, graphite);
    f.panel(w - 3.19, w - 0.39, 0.065, 2.67, "garage", 0.048);
    if (!long) door(face(3), 2.01, 0.042, "woodDoor");
    else
      for (const x of [2, 9, 18.9])
        face(0, main).box(
          x - 0.3,
          x + 0.3,
          0.3,
          2.63,
          0.02,
          0.29,
          "vent",
          0x80827e,
        );
    return h;
  };
}

const mill: Draw = (m, main, face, ring) => {
  const height = 11.82;
  for (let i = 0; i < ring.length; i++) {
    const f = face(i),
      w = f.length;
    f.bays(0, w, -0.065, height, Math.ceil(w / 4.03), 3, "brick", 0, 0xffd7be);
    f.box(0, w, height - 0.13, height + 0.08, 0, 0.123, graphite);
    f.panel(0, w, 10.38, 10.67, "stone", 0.05);
    const count = i === 1 ? 5 : Math.floor(w / 5.55);
    if (!count) continue;
    const span = (w - 0.58) / count;
    for (let j = 0; j < count; j++) {
      const u = 0.29 + (j + 0.5) * span;
      for (let k = -1; k <= 1; k++) {
        const x = u + k * 1.61;
        if (i === 3 && Math.abs(x - w / 2) < 1.43) continue;
        for (const y of [0.49, 2.91, 7]) {
          const h = y < 1 ? 1.13 : 2.95;
          f.panel(
            x - 0.75,
            x + 0.75,
            y - 0.065,
            y + h + 0.126,
            0x4f3931,
            0.036,
          );
          f.panel(
            x - 0.667,
            x + 0.667,
            y,
            y + h,
            y < 1 ? "casement" : "sash2",
            0.051,
            y < 1 ? 0x666864 : 0x999ca4,
          );
          f.box(
            x - 0.77,
            x + 0.77,
            y - 0.117,
            y + 0.008,
            0.017,
            0.178,
            0xbbad9c,
          );
        }
      }
      if (j > 0)
        f.box(
          u - span / 2 - 0.3,
          u - span / 2 + 0.3,
          0.16,
          10.4,
          -0.07,
          0.22,
          "brick",
          0x985742,
        );
    }
    if (i === 3) {
      f.panel(w / 2 - 1.58, w / 2 + 1.58, 0.026, 4.48, "lobby", 0.34);
      f.box(w / 2 - 1.81, w / 2 + 1.81, 4.36, 4.62, 0.11, 1.81, graphite);
      f.deck(w / 2 - 1.53, w / 2 + 1.53, 0, 4.78, 0.046, "slab");
    }
  }
  main.cap(ring, height, "roof", 0x97948d);
  const f = face(1, main);
  for (const x of [3.1, 11.4, 17.35]) plant(f, x, -9.2, height, 2.82, 1.56);
  f.panel(22, 23.1, 0.3, 1.68, "vent", 0.043);
  f.box(27.52, 28.04, 0.14, 1.08, 0.051, 0.69, 0x545f72);
  return height;
};

const carBarn: Draw = (m, _main, face, ring) => {
  const f = face(1),
    w = f.length,
    h = 2.74;
  for (let i = 0; i < ring.length; i++)
    shell(face(i), "brick", 0xa3705b, h, 0.18);
  m.cap(ring, h - 0.019, "roof");
  gable(
    m,
    f,
    -0.42,
    w + 0.14,
    0.044,
    -8.26,
    h,
    1.94,
    "siding",
    0x716d54,
    0x696962,
    0x393e35,
  );
  f.box(-0.41, w + 0.19, h - 0.17, h + 0.097, 0, 0.39, 0x423e34);
  for (let i = 0; i < 6; i++) {
    const x = 0.28 + ((w - 0.52) * i) / 6,
      b = x + (w - 0.52) / 6 - 0.037;
    f.panel(x, b, 0.017, 2.5, "cedar", 0.06, 0xbd8577);
    for (const y of [0.09, 1.33]) {
      f.panel(
        x + 0.01,
        b - 0.01,
        [y, y + 1],
        [y + 1.1, y + 0.1],
        0x704133,
        0.081,
      );
      f.panel(
        x + 0.01,
        b - 0.01,
        [y + 1, y],
        [y + 0.09, y + 1.09],
        0x885342,
        0.09,
      );
    }
  }
  f.deck(3.16, 6.81, 0, 2.81, 0.051, "slab", 0xa69c8b);
  const bins = m.face([2979.86, 3270.22], [2989.36, 3270.51]);
  bins.box(0, 9.5, 0.041, 2.33, -3.13, 0, "ribs", 0x335b95, true);
  bins.bays(0.025, 9.475, 0.06, 2.31, 3, 1, "ribs", 0.028, 0x34619a);
  bins.box(-0.08, 9.58, 2.21, 2.39, -3.16, 0.11, 0x2c4d73, 0x284873, true);
  bins.stop(0, 9.5, -1.52, 1.5, -0.034, 2.4);
  return h;
};
export const mooreLots: LotRow<Draw>[] = [
  [2458.1, 3243.1, corner],
  [2540.7, 3242.9, boardHouse],
  [2543.1, 3222.7, outbuilding(false)],
  [2588.2, 3220.4, outbuilding(true)],
];
export const crossingLots: LotRow<Draw>[] = [
  [2882.5, 3242.1, mill],
  [2998.4, 3263, carBarn],
];
