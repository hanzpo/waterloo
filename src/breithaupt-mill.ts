import type { Frontage } from "./king-student-mesh.ts";
import type { Site } from "./breithaupt-site.ts";
import { charcoal, entry, plant } from "./breithaupt-site.ts";

const warm = 0xe7d9ad,
  stone = 0xb7afa0,
  height = 16.7;

function end(f: Frontage, i: number) {
  const west = i === 15,
    east = i === 7;
  const count = east ? 3 : 5,
    bay = f.length / count;
  const base = west ? 1.28 : east ? 0 : 0.71;
  if (base)
    f.panel(0, f.length, -0.1, base, west ? "concrete" : "block", 0, stone);
  for (let j = 0; j < count; j++) {
    const a = j * bay,
      b = a + bay;
    f.bays(a, b, base || -0.1, height, east ? 2 : 1, 4, "brick", 0, warm);
    if (j) {
      const width = east ? 0.19 : 0.24;
      f.panel(
        a - width,
        a + width,
        base,
        height - 0.08,
        east ? 0xbeb6aa : "brick",
        0.081,
        warm,
      );
      f.box(
        a - width + 0.01,
        a + width - 0.01,
        base,
        height - 0.09,
        0,
        0.075,
        east ? stone : 0xcdbd95,
      );
    }
    for (let k = 0; k < 4; k++) {
      const y = west
        ? 2.35 + 3.73 * k
        : east
          ? 0.25 + 4.16 * k
          : 1.24 + 3.87 * k;
      const h = east && !k ? 1.19 : west ? 2.55 : 2.62;
      if (east) f.panel(a, b, 1.62 + 4.18 * k, 2.03 + 4.18 * k, stone, 0.047);
      if (
        (!west && j === Math.floor(count / 2) && k < 2) ||
        (west && [0, 2].includes(j) && !k) ||
        (!east && !west && j === 4 && !k)
      )
        continue;
      const n = west ? 1 : 2;
      for (let l = 0; l < n; l++) {
        const x = a + (bay * (l + 0.5)) / n,
          radius = west ? 1.27 : east ? 0.91 : 0.64;
        f.panel(
          x - radius,
          x + radius,
          y,
          y + h,
          "mill",
          0.026,
          west ? 0xf1e9e3 : 0xe3eaed,
        );
        f.panel(
          x - radius - 0.06,
          x + radius + 0.06,
          y + h,
          y + h + 0.2,
          stone,
          0.031,
        );
        f.box(
          x - radius - 0.04,
          x + radius + 0.04,
          y - 0.11,
          y,
          0,
          0.16,
          0xa49c8e,
        );
      }
    }
  }
  if (west) {
    for (const j of [0, 2]) {
      const x = bay * (j + 0.5);
      f.panel(x - 1.22, x + 1.22, 0.04, 4.91, "mill", 0.033);
      entry(f, x, 2.21, 3.02, j ? "exit" : "door");
      f.deck(x - 1.32, x + 1.32, 0, 4.34, 0.034, "concrete");
    }
    f.box(
      2 * bay - 0.11,
      3 * bay + 0.11,
      height - 0.17,
      height + 2.61,
      -3.8,
      0.11,
      "buff",
      0xb7a786,
      true,
    );
  } else {
    const x = f.length / 2,
      w = east ? 1.83 : 1.68;
    f.panel(x - w, x + w, 0.14, 6.84, "tower", 0.048, 0xa7afb7);
    f.box(x - w - 0.06, x + w + 0.06, 6.84, 7.11, 0, 0.14, stone);
    if (east)
      f.box(
        0.45,
        f.length - 0.45,
        height - 0.04,
        height + 1.28,
        -8,
        -0.42,
        "seam",
        0xaba59d,
        true,
      );
    else {
      const u = f.length - bay / 2;
      f.panel(u - 1.87, u + 1.87, 0.03, 3.19, charcoal, 0.09);
      entry(f, u, 2.24, 3.05, "door", 0.136);
      f.panel(u - 1.28, u + 1.28, 4.03, 4.89, "google", 0.098, 0x242525);
      f.panel(u - 1.72, u + 1.72, 3.21, 3.82, stone, 0.101);
      f.deck(u - 1.97, u + 2.02, 0, 5.22, 0.036, "concrete");
      f.deck(6.35, 10.05, 0, 4.98, 0.034, "concrete");
      f.box(
        5.51,
        13.9,
        height - 0.07,
        height + 0.78,
        -0.84,
        0.05,
        "buff",
        0xaf9f80,
        true,
      );
    }
  }
}

function trusses({ main, side }: Site) {
  const f = main.face(side(7).point(side(7).length), side(3).point(0)),
    w = f.length;
  const h = 4.57;
  f.bays(0, w, -0.1, h, 4, 1, "brick", 0, warm);
  f.panel(w, 0, -0.1, h, "brick", -0.27, warm);
  f.box(0, w, h - 0.09, h + 0.09, -0.32, 0.09, charcoal);
  f.stop(0, w, -0.13, 0.15, -0.15, h);
  for (let i = 0; i < 8; i++) {
    const x = ((i + 0.5) * w) / 8;
    f.panel(x - 0.69, x + 0.69, 0.62, 2.42, "mill", 0.03);
    f.box(x - 0.76, x + 0.76, 0.49, 0.62, 0, 0.16, stone);
    f.panel(x - 0.76, x + 0.76, 2.42, 2.61, stone, 0.027);
  }
  const steel = 0x646d70;
  for (let j = 0; j < 5; j++) {
    const d = -0.15 - j * 2.2;
    const a = j ? 14.09 : 13.66;
    for (const y of j ? [a] : [7.72, 10.6, a]) {
      for (const k of [y, y + 0.82])
        f.box(
          -0.02,
          w + 0.1,
          k,
          k + 0.088,
          d - 0.07,
          d + 0.08,
          steel,
          steel,
          true,
        );
      for (let l = 0; l < 16; l++) {
        const r = l % 2 ? 0.82 : 0;
        const left = y + r,
          right = y + 0.82 - r;
        f.panel(
          (l * w) / 16,
          ((l + 1) * w) / 16,
          [left, right],
          [right + 0.097, left + 0.097],
          steel,
          d,
        );
        f.panel(
          ((l + 1) * w) / 16,
          (l * w) / 16,
          [right, left],
          [left + 0.097, right + 0.097],
          steel,
          d - 0.04,
        );
      }
    }
  }
  for (const x of [0.27, w / 3, (w * 2) / 3, w - 0.26]) {
    f.box(x - 0.091, x + 0.091, h, 14.05, -0.21, 0.03, steel, steel, true);
    f.box(x - 0.09, x + 0.09, 14.06, 14.16, -8.99, 0.015, steel, steel, true);
  }
}

function courtyard({ main, side }: Site) {
  const f = side(1),
    w = f.length;
  f.deck(0, w, 0, 8.52, 0.032, "concrete");
  f.deck(4.21, 10.24, 8.52, 28.68, 0.032, "concrete");
  for (const [x, b, d] of [
    [0, 8.53, 23.33],
    [10.26, 8.55, 22.31],
  ]) {
    const r = x ? w : 4.19;
    f.deck(x, r, b, d, 0.039, "roof", 0x8c7151);
    for (let j = 0; j < 5; j++) {
      const e = b + 0.43 + ((d - b - 0.7) * j) / 5;
      f.box(
        x + (x ? 0.48 : 0.18),
        r - 0.14,
        0.041,
        0.51 + (j % 3) * 0.059,
        e,
        e + 1.53,
        "hedge",
        "hedge",
        true,
      );
    }
  }
  const sign = main.face(f.point(10.47, 16.4), f.point(10.46, 22.62));
  sign.box(0.21, 6.1, -0.03, 0.32, -0.11, 0.08, charcoal, charcoal, true);
  sign.box(0, 6.25, 0.3, 1.29, -0.21, 0.19, "concrete", stone, true);
  sign.panel(0.16, 4.21, 0.74, 1.32, "court", 0.219);
  sign.stop(0, 6.25, 0, 0.22, -0.1, 1.32);
  f.box(0, w, 3.48, 4.16, 0, 2.98, charcoal);
  entry(f, w * 0.5, 4.6, 3.28, "lobby");
  for (const x of [1.8, 3.64, 14.64]) {
    f.box(x - 0.54, x + 0.54, 0.03, 0.41, 6.7, 7.91, "concrete", stone, true);
    f.stop(x, x, 7.3, 0.55, 0, 0.41);
  }
}

export function factory(site: Site) {
  const { main, side, ring } = site;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i),
      w = f.length;
    const glass = i === 1 || i === 5;
    if ([3, 7, 15].includes(i)) end(f, i);
    else {
      f.panel(0, w, -0.08, 0.69, "concrete", 0, stone);
      f.bays(
        0,
        w,
        0.69,
        height,
        Math.ceil(w / 4.55),
        4,
        glass ? "curtain1" : w < 4 ? "brick" : "loft0",
        0,
        glass ? 0xd5ddeb : 0xc9ba9d,
      );
    }
    f.panel(0, w, height - 0.15, height, charcoal, 0.106);
  }
  main.cap(ring, height, "roof");
  courtyard(site);
  trusses(site);
  const rear = side(13);
  rear.box(13.54, 18.81, -0.07, 18.07, -0.15, 1.75, "brick", 0xb49877);
  rear.stop(13.54, 18.81, 1.72, 0.04, -0.1, 18.07);
  for (let j = 0; j < 4; j++)
    rear.panel(15.46, 16.89, 1.11 + j * 4.11, 4 + j * 4.11, "panel", 1.78);
  for (const [i, u, z] of [
    [15, 7, 16],
    [7, 9, 17],
    [3, 9, 8],
    [15, 14, 27],
    [7, 5, 32],
  ])
    plant(side(i), u, -z, height, 5.6, 1.49);
  return height;
}
