import type { Frontage } from "./king-student-mesh.ts";
import type { Site } from "./breithaupt-site.ts";
import { charcoal, coping, entry, plant } from "./breithaupt-site.ts";

const zinc = 0x666e74;
function wall(
  f: Frontage,
  h: number,
  skin: string,
  courses = 1,
  trim = zinc,
  tint = 0xffffff,
) {
  const w = f.length;
  f.panel(0, w, -0.06, 0.4, "concrete", 0, 0xb3b2ab);
  f.bays(
    0,
    w,
    0.4,
    h - 0.17,
    Math.max(1, Math.round(w / (skin.startsWith("loft") ? 4.14 : 6.48))),
    courses,
    w < 2 ? "block" : skin,
    0,
    tint,
  );
  f.panel(0, w, h - 0.17, h, trim);
}

function unit(f: Frontage, u: number, skin = "entry") {
  entry(f, u, 1.94, 2.47, skin);
  f.box(u - 1.58, u + 1.58, 2.66, 2.88, 0, 1.1, charcoal, zinc);
}

function loading(f: Frontage, u: number, w = 4.2, h = 3.65, skin = "loading") {
  const l = u - w / 2,
    r = u + w / 2;
  f.panel(l - 0.15, r + 0.15, 0.01, h + 0.13, charcoal, 0.042);
  f.panel(l, r, 0.065, h, skin, 0.062);
  f.box(l - 0.2, r + 0.2, h + 0.13, h + 0.27, 0, 0.28, zinc);
  for (const x of [l - 0.24, r + 0.24]) {
    f.box(x - 0.069, x + 0.069, 0.03, 1.14, 0, 0.14, 0xd9ae4b);
  }
  f.deck(l - 0.39, r + 0.39, 0, 1.5, 0.037, "concrete");
}

function panes(f: Frontage, l: number, r: number, n: number, skin = "panes") {
  f.bays(l, r, 0.97, 2.77, n, 1, skin, 0.048, 0xdbe2e6);
  f.box(l - 0.07, r + 0.07, 0.85, 0.97, 0, 0.17, "plate", coping);
}

interface Yard {
  height: number;
  front: number;
  wall: string;
  door: [edge: number, u: number];
  service?: number[];
  shop?: [left: number, right: number, n: number];
  band?: number;
  floors?: number;
  roof?: number;
}
export function yard({
  height: h,
  front,
  wall: skin,
  door,
  service,
  shop,
  band = charcoal,
  floors = 1,
  roof = 0xd6d6d2,
}: Yard) {
  return (site: Site) => {
    const { main, ring, side } = site;
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      const windows =
        f.length > 7 &&
        i !== front &&
        i !== door[0] &&
        (i % 2 === 0 || f.length > 18);
      wall(
        f,
        h,
        windows ? (skin === "masonry" ? "lights" : "bricks") : skin,
        floors,
        band,
        windows ? 0xd3d1ce : 0xf2edeb,
      );
    }
    main.cap(ring, h, "concrete", roof);
    const f = side(front);
    const w = f.length;
    f.box(0.02, w - 0.02, h - 0.53, h + 0.02, 0, 0.17, band);
    for (const u of service ?? [])
      loading(f, u, 4.02, Math.min(h - 1.01, 3.86));
    if (shop) panes(f, ...shop);
    unit(side(door[0]), door[1]);
    if (w > 11 && w < 50) plant(f, w * 0.43, -4.32, h, 1.69, 0.83);
    return h;
  };
}

export function foundry({ side, main, ring, trim }: Site) {
  const annex = 5.84,
    eave = 12.48,
    buff = 0xe0bd7d,
    lintel = 0xb29870;
  const f = side(5);
  function mill(
    g: Frontage,
    a: number,
    b: number,
    count: number,
    panes: number,
    street = false,
  ) {
    const w = (b - a) / count;
    g.bays(a, b, -0.05, eave, count, 3, "concrete", 0, buff);
    g.panel(a, b, 0, 0.62, "block", 0.023, 0xada598);
    g.box(a, b, eave - 0.23, eave + 0.04, 0, 0.39, charcoal);
    g.panel(a, b, eave - 0.44, eave - 0.23, "buff", 0.16, 0xe4cb99);
    for (let j = 0; j < count; j++) {
      const left = a + w * j;
      const white = street && j >= 5 && j <= 10;
      if (white) g.panel(left, left + w, 0.37, 4.01, "block", 0.035, 0xe9e9e2);
      g.box(
        left + 0.01,
        left + 0.39,
        0.34,
        eave - 0.28,
        0,
        0.186,
        "concrete",
        0xceb074,
      );
      g.box(
        left + 0.16,
        left + w - 0.1,
        eave - 0.67,
        eave - 0.46,
        0.012,
        0.219,
        0xb89d6d,
      );
      for (let k = 0; k < panes; k++) {
        const x = left + 0.2 + ((w - 0.4) * (k + 0.5)) / panes;
        const half = panes === 3 ? 0.545 : 0.515;
        for (let floor = 0; floor < 3; floor++) {
          const y = 0.95 + floor * 3.86;
          const blocked = street && !floor && (j > 9 || j < 2);
          if (street && !floor && (j === 3 || j === count - 1)) continue;
          g.panel(
            x - half - 0.06,
            x + half + 0.06,
            y - 0.03,
            y + 2.28,
            0x625540,
            0.054,
          );
          g.panel(
            x - half,
            x + half,
            y,
            y + 2.23,
            blocked ? "block" : "sash",
            0.078,
            blocked ? buff : (j + floor) % 4 === 1 ? 0x777371 : 0x585658,
          );
          g.panel(x - half - 0.12, x + half + 0.12, y - 0.14, y, lintel, 0.102);
        }
      }
    }
  }
  for (let i = 0; i < ring.length; i++) {
    if ([4, 5, 8, 12, 13].includes(i)) continue;
    wall(
      side(i),
      i >= 9 && i <= 11 ? eave + 0.59 : annex,
      i >= 9 && i <= 11 ? "concrete" : "block",
      i >= 9 && i <= 11 ? 3 : 1,
      charcoal,
      i >= 9 && i <= 11 ? buff : 0xc3bfb6,
    );
  }
  main.cap(ring, annex, "roof");
  const start = 27.56;
  mill(f, start, f.length, 13, 2, true);
  f.stop(start, f.length, 0, 0.05, annex, eave);
  const bay = (f.length - start) / 13;
  unit(f, start + bay * 3.5, "door");
  entry(f, f.length - bay * 0.5, 2.18, 2.76, "lobby");
  f.panel(
    f.length - bay * 0.5 - 1.46,
    f.length - bay * 0.5 + 1.46,
    2.91,
    3.59,
    "panel",
    0.108,
  );
  const frontTrim = side(5, trim);
  for (const x of [55.2, 61.73]) {
    frontTrim.box(x - 0.58, x + 0.58, 3.02, 3.77, 0, 0.61, "vent", 0xacb0ad);
    for (const u of [x - 0.41, x + 0.41])
      frontTrim.box(u - 0.035, u + 0.035, 2.91, 3.03, 0, 0.67, charcoal);
  }
  const steel = 0x777977;
  for (const [u, y] of [
    [73.83, 4.12],
    [67.93, 8.09],
  ]) {
    f.box(u - 1.66, u + 1.66, y - 0.16, y, 0, 1.67, steel);
    f.panel(u - 0.59, u + 0.59, y, y + 2.47, "exit", 0.092, 0xb9b5ab);
    for (const x of [u - 1.49, u + 1.49])
      f.box(
        x - 0.039,
        x + 0.039,
        0,
        y + 1.08,
        1.48,
        1.56,
        steel,
        undefined,
        true,
      );
    for (const z of [0.46, 1.04])
      f.panel(u + 1.63, u - 1.64, y + z, y + z + 0.056, steel, 1.586);
    f.panel(u - 1.63, u + 1.64, y + 1.04, y + 1.096, steel, 1.595);
  }
  for (const [a, b, h, d] of [
    [78.02, 73.81, 0.11, 0.19],
    [73.81, 67.98, 4.12, 0.36],
  ]) {
    const n = 21,
      rise = (h < 1 ? 4.12 : 8.09) - h;
    for (let k = 0; k < n; k++) {
      const x = a + ((b - a) * k) / n,
        z = a + ((b - a) * (k + 1)) / n;
      if (k || h < 1)
        frontTrim.deck(z, x, d, d + 1.16, h + (rise * k) / n, steel);
      if (k % 3 === 0)
        frontTrim.box(
          x - 0.022,
          x + 0.022,
          h + (rise * k) / n - 0.15,
          h + (rise * k) / n + 1.05,
          d + 1.11,
          d + 1.16,
          steel,
        );
    }
    for (const offset of [-0.23, 0.49, 1.02]) {
      const y = h + offset,
        top = y + (offset < 0 ? 0.275 : 0.054);
      f.panel(b, a, [y + rise, y], [top, top + rise], steel, d + 1.165);
      f.panel(a, b, [y, y + rise], [top + rise, top], steel, d + 1.155);
    }
  }
  f.stop(73.83, 77.98, 0.76, 0.62, -0.2, 4.14);
  f.stop(67.93, 73.81, 0.92, 0.62, 3.93, 8.46);
  for (const x of [66.44, 69.42, 72.34, 75.32])
    f.stop(x, x, 1.52, 0.055, -0.2, x < 71 ? 8.12 : 4.14);
  f.bays(0, start, -0.06, annex, 6, 1, "concrete", 0, buff);
  f.box(0, start, annex - 0.14, annex + 0.14, 0, 0.28, charcoal);
  for (let j = 0; j < 6; j++) {
    const u = ((j + 0.5) * start) / 6;
    if (j === 2) loading(f, u, 3.83, 3.86, "bay");
    else {
      f.panel(u - 1.46, u + 1.46, 0.91, 3.84, "block", 0.051, 0xd9b87f);
      f.panel(u - 1.59, u + 1.59, 3.84, 4.1, lintel, 0.065);
    }
    f.box(u - 2.25, u - 1.88, 0.08, annex - 0.17, 0, 0.29, 0xd4b67f);
  }
  mill(side(4), 0, side(4).length, 4, 2);
  mill(side(8), 0, side(8).length, 6, 2);
  mill(side(12), 0, side(12).length, 3, 3);
  const duke = side(10);
  duke.panel(0.12, duke.length - 0.12, 0.12, 4.2, "seam", 0.029, 0x8e7a66);
  entry(duke, duke.length / 2, 1.33, 2.94, "door");
  duke.box(0.91, duke.length - 0.91, 4.15, 4.37, 0, 0.75, charcoal);
  const dock = side(17);
  for (let j = 0; j < 5; j++) {
    const u = 9.56 + j * 4.63;
    dock.panel(u - 1.58, u + 1.58, 0.68, 4.23, "garage", 0.065, 0x4c4b49);
    dock.panel(u - 1.52, u + 1.52, 1.26, 4.17, "factory", 0.082, 0x625e56);
  }
  dock.panel(5.84, 7.19, 1.55, 4.19, "exit", 0.081);
  dock.panel(30.22, 31.54, 0.05, 3.13, "exit", 0.085, 0x575856);
  dock.box(4.59, 7.94, -0.02, 1.55, 0, 2.17, "concrete");
  main.quad(
    dock.point(7.94, 0.06),
    dock.point(7.94, 2.15),
    dock.point(27.65, 2.15),
    dock.point(27.65, 0.06),
    1.55,
    0.06,
    "concrete",
  );
  dock.panel(7.94, 27.65, -0.04, [0.06, 1.55], "concrete", 2.15);
  dock.stop(4.66, 27.55, 1.05, 1.07, -0.2, 1.55);
  for (const h of [0.11, 0.57, 1.04]) {
    dock.panel(4.59, 7.94, 1.55 + h, 1.6 + h, charcoal, 2.14);
    dock.panel(
      7.94,
      27.66,
      [1.55 + h, 0.06 + h],
      [0.11 + h, 1.6 + h],
      charcoal,
      2.14,
    );
  }
  for (let j = 0; j < 11; j++) {
    const x = 4.66 + 2.29 * j,
      h = 1.55 - (1.49 * Math.max(0, x - 7.94)) / 19.71;
    dock.box(x - 0.026, x + 0.026, h - 0.12, h + 1.08, 2.112, 2.185, charcoal);
  }
  const long = side(13);
  const rear = long.length - 58.4;
  mill(long, rear, long.length, 14, 2);
  long.stop(rear, long.length, 0, 0.05, annex, eave);
  long.bays(0, rear, -0.06, annex, 7, 1, "lights");
  const south = long.point(rear);
  const upper = [
    f.point(start),
    ring[5],
    ring[4],
    f.point(63.07, -19.71),
    south,
    ring[13],
    ...ring.slice(8, 13).reverse(),
    f.point(start, -5.02),
  ];
  for (const [i, j] of [
    [2, 3],
    [3, 4],
    [10, 11],
    [11, 0],
  ])
    main.wall(upper[i], upper[j], annex - 0.02, eave, "concrete", buff);
  main.cap(upper, eave, "roof", 0xc6c3bc);
  main.cap([ring[9], ring[10], ring[11], ring[12]], eave + 0.59, "roof");
  main.wall(ring[9], ring[12], eave, eave + 0.59, "concrete", buff);
  f.box(
    32.7,
    61.8,
    eave - 0.18,
    eave + 1.02,
    -25.3,
    -20.61,
    "seam",
    0x8b7466,
    true,
  );
  for (const u of [35.2, 50.2, 66.7, 76.1])
    plant(f, u, -8.16, eave, 2.39, 0.83);
  return ring.map((_, i) =>
    i === 4 || i === 8 || i === 12
      ? eave
      : i >= 9 && i <= 11
        ? eave + 0.59
        : annex,
  );
}

export function loft(
  h: number,
  front: number,
  door: [number, number],
  skin: string,
) {
  return ({ main, side, ring }: Site) => {
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      wall(
        f,
        h,
        i === front ? skin : "ribbon",
        2,
        charcoal,
        i === front ? 0xded5cf : 0xb4b1a8,
      );
    }
    main.cap(ring, h, "roof");
    const f = side(front),
      w = f.length;
    f.box(0.05, w - 0.05, h - 0.42, h + 0.055, 0, 0.23, charcoal);
    if (door[0] !== front) {
      f.box(0.37, 6.52, 0.03, 4.49, 0, 0.18, "seam", zinc);
      entry(f, 3.45, 4.11, 3.39, "lobby", 0.22);
      f.box(0.29, 6.6, 3.53, 3.86, 0, 1.82, charcoal);
    }
    unit(side(door[0]), door[1], "door");
    plant(f, w * 0.51, -6, h, 2.43);
    return h;
  };
}

export function krug({ side, main, trim, ring }: Site) {
  const eave = 14.96,
    h = 15.32;
  const front = side(11);
  for (let i = 0; i < 11; i++) {
    const f = side(i);
    wall(
      f,
      h,
      i === 0 || i === 10 ? "buff" : i === 1 || i === 5 ? "loft0" : "loft2",
      4,
      0x695f52,
      0xcac0af,
    );
  }
  main.cap(ring, h, "roof");
  const cuts = [0, 29.18, 60.07, 67.27, 112.86, 131.88, front.length];
  const count = [6, 6, 2, 9, 4, 5];
  const detail = side(11, trim);
  for (let k = 0; k < count.length; k++) {
    const a = cuts[k],
      b = cuts[k + 1],
      n = count[k];
    const tint = [0x806c5c, 0x968375, 0xa4968c, 0xbdb5ab, 0xb8ac9b, 0xb7ab99][
      k
    ];
    front.panel(a, b, -0.05, 0.58, "concrete", 0, 0x978e80);
    front.bays(a, b, 0.58, eave, n, 4, "buff", 0, tint);
    front.panel(a, b, eave, h, "sill", 0, 0x9c8b76);
    front.box(a + 0.015, b - 0.015, h - 0.16, h + 0.07, 0, 0.25, 0x706a60);
    for (let j = 0; j < n; j++) {
      const l = a + ((b - a) * j) / n,
        w = (b - a) / n;
      const c = l + w / 2,
        early = k < 2;
      front.box(
        l,
        l + (early ? 0.21 : 0.44),
        0.43,
        eave,
        0,
        early ? 0.13 : 0.29,
        "buff",
        0x9b8c75,
      );
      if (k === 2) continue;
      for (let level = 0; level < 4; level++) {
        const y = 0.58 + (level * (eave - 0.58)) / 4;
        if (level === 0 && k === 1 && j < 2) continue;
        if (early) {
          for (const x of [c - 1.05, c + 1.05]) {
            front.panel(
              x - 0.55,
              x + 0.55,
              y + 0.45,
              y + 2.98,
              "sash",
              0.036,
              0xbab4a2,
            );
            detail.panel(
              x - 0.66,
              x + 0.66,
              y + 2.98,
              y + 3.16,
              "sill",
              0.062,
              0xb29678,
            );
          }
        } else {
          front.bays(
            l + 0.78,
            l + w - 0.32,
            y + 0.63,
            y + 2.94,
            3,
            1,
            "sash",
            0.035,
            0xe3dccd,
          );
          front.panel(
            l + 0.44,
            l + w,
            y + 2.94,
            y + 3.26,
            "plate",
            0.074,
            0xc5bfb3,
          );
          detail.box(
            l + 0.59,
            l + w - 0.15,
            y + 0.5,
            y + 0.63,
            0,
            0.17,
            0x978d78,
          );
          if (level === 0 && (j === 2 || j === 5 || j === 7)) {
            main.quad(
              front.point(l + 0.54, 1.41),
              front.point(l + w - 0.09, 1.41),
              front.point(l + w - 0.09, 0),
              front.point(l + 0.54, 0),
              3.07,
              3.74,
              0x27443b,
            );
            front.panel(l + 0.54, l + w - 0.09, 2.91, 3.07, 0x29463c, 1.41);
          }
        }
      }
    }
  }
  const yellow = 0xe6b43c;
  detail.box(68.21, 148.16, 0.64, 0.73, 0.3, 0.38, yellow, yellow, true);
  detail.box(72.82, 72.93, 0.52, 6.49, 0.29, 0.39, yellow, yellow, true);
  front.box(70.44, 72.89, 5.33, 6.54, 0, 0.91, "vent", 0x9b9993);
  for (let i = 0; i < 2; i++) {
    const x = 86.4 + i * 6.11;
    detail.box(
      x - 0.92,
      x + 0.92,
      0.43,
      0.51,
      0.66,
      1.09,
      0x666b67,
      0x494d48,
      true,
    );
    for (const u of [x - 0.74, x + 0.74])
      detail.box(
        u - 0.048,
        u + 0.048,
        0.01,
        0.43,
        0.76,
        1.01,
        0x53534c,
        zinc,
        true,
      );
  }
  front.box(29.54, 39, 0.01, 1.12, 0, 1.17, "concrete", 0x767672);
  front.stop(29.55, 38.99, 0.58, 0.58, -0.1, 1.12);
  for (let u of [32.02, 36.88])
    front.panel(u - 1.92, u + 1.92, 1.12, 4.25, "seam", 0.074, 0x2d4ec8);
  front.box(29.37, 39.34, 4.23, 4.53, 0, 1.31, 0x2450b7);
  const iron = 0x434342;
  for (let i = 0; i < 3; i++) {
    const y = 3.97 + i * 3.59;
    const a = i % 2 === 0 ? 13.21 : 18.11,
      b = 31.32 - a;
    detail.box(12.19, 19.08, y - 0.19, y, 0, 1.52, iron);
    detail.panel(12.19, 19.08, y + 0.96, y + 1.025, iron, 1.52);
    for (let j = 0; j < 11; j++) {
      const u = a + ((b - a) * j) / 11;
      detail.panel(12.23 + j * 0.67, 12.28 + j * 0.67, y, y + 0.96, iron, 1.52);
      if (i > 0 && j > 0)
        detail.deck(
          u - 0.23,
          u + 0.23,
          0.11,
          1.23,
          y - 3.59 * (1 - j / 11),
          iron,
        );
    }
    if (i > 0) {
      const start = a < b ? y - 3.65 : y - 0.06,
        end = a < b ? y - 0.06 : y - 3.65;
      for (const t of [0, 0.95])
        detail.panel(
          Math.min(a, b),
          Math.max(a, b),
          [start + t, end + t],
          [end + t + 0.12, start + t + 0.12],
          iron,
          1.26 + i * 0.033,
        );
    }
  }
  for (const [a, b, depth, tone] of [
    [0.43, 29.17, 25.14, 0xc7c3b9],
    [29.38, 57.16, 14.03, 0xbebcb0],
    [66.96, 112.76, 25.23, 0xf1f0e8],
    [113, 131.78, 25.52, 0xb6bdb6],
  ]) {
    front.box(a, b, h - 0.07, h + 0.17, -depth, -0.22, "seam", tone, true);
  }
  for (const u of [12.38, 20.66, 45.02, 75.81, 87.29, 91.25, 111.33, 119.83]) {
    const base = front.point(u, -19.36 + (u === 45.02 ? 9 : 0));
    const pipe = trim.face(base, [base[0] + 1, base[1]]);
    pipe.box(-0.23, 0.23, h, h + 2.64, -0.23, 0.23, 0x847d73, 0x736e62, true);
    pipe.box(
      -0.29,
      0.29,
      h + 2.58,
      h + 2.74,
      -0.29,
      0.29,
      0xb8b5ab,
      0x9d9a91,
      true,
    );
  }
  for (const x of [78.15, 103.9]) plant(front, x, -8.56, h + 0.17, 2.68);
  front.box(
    60.46,
    64.5,
    h - 0.09,
    h + 4.52,
    -11.61,
    -7.65,
    "seam",
    0x746651,
    true,
  );
  front.box(
    60.15,
    64.86,
    h + 4.45,
    h + 4.86,
    -11.84,
    -7.42,
    0x645d50,
    0x514c43,
    true,
  );
  const east = side(0);
  east.bays(0.22, 7.88, 0.48, eave, 3, 4, "loft0", 0.037, 0xab9f92);
  east.bays(14.1, 25.35, 0.48, eave, 4, 4, "loft2", 0.037, 0xc8bdad);
  east.box(8.05, 13.96, 0.03, h + 0.79, -0.1, 0.39, "buff", 0xa4957d, true);
  for (let y of [4.43, 8.03, 11.63])
    east.panel(9.78, 12.2, y, y + 2.43, "panel", 0.428);
  unit(side(5), 27.92);
  entry(east, 11.04, 2.56, 2.91, "door", 0.46);
  const west = side(10);
  for (let y of [0.9, 4.51, 8.12, 11.73]) {
    for (let u of [1.96, 4.95, 21.22, 24.21])
      west.panel(u - 0.78, u + 0.78, y, y + 2.51, "panel", 0.036, 0xaca899);
  }
  return h;
}

export function barrelShop({ side, ring, main, trim }: Site) {
  const h = 4.51,
    red = 0x9f4840,
    green = 0x294537;
  for (let i = 0; i < ring.length; i++) {
    if (i === 3) continue;
    wall(
      side(i),
      h,
      i === 2 || i === 1 ? "seam" : "block",
      1,
      green,
      i === 2 || i === 1 ? red : 0xcdb899,
    );
  }
  main.cap(ring, h, "roof");
  const f = side(3),
    width = f.length,
    back = side(1);
  f.bays(0, width, -0.035, h, 5, 1, "seam", 0, red);
  const point = (u: number) => h + 1.71 * Math.sin((Math.PI * u) / width);
  const rear = (u: number) => back.point((1 - u / width) * back.length);
  for (let j = 0; j < 12; j++) {
    const a = (width * j) / 12,
      b = (width * (j + 1)) / 12;
    main.quad(
      rear(a),
      f.point(a),
      f.point(b),
      rear(b),
      point(a),
      point(b),
      "seam",
      0x9b786c,
    );
    f.panel(a, b, h, [point(b), point(a)], "seam", 0, red);
    f.panel(
      a,
      b,
      [point(a) - 0.19, point(b) - 0.19],
      [point(b) + 0.05, point(a) + 0.05],
      green,
      0.072,
    );
    main.wall(rear(b), rear(a), h, [point(a), point(b)], "seam", 0x8a665d);
  }
  f.panel(7.26, 10.04, 4.56, 5.9, "krugRed", 0.053);
  f.panel(8.26, 9.04, 3.74, 4.52, "two", 0.064);
  f.panel(4.53, 8.06, 0.07, 3.93, green, 0.025);
  f.panel(4.68, 7.91, 0.09, 3.81, 0x211d19, 0.061);
  f.box(4.47, 8.14, 3.86, 4.05, 0, 0.29, green);
  f.deck(3.84, 8.46, 0, 3.56, 0.046, "concrete");
  for (let x of [4.16, 8.32]) {
    f.box(x - 0.081, x + 0.081, 0.025, 1.12, 0.51, 0.68, 0xe4aa43, zinc, true);
    f.stop(x, x, 0.59, 0.092, -0.05, 1.12);
  }
  unit(side(6), 8, "exit");
  const west = side(5);
  west.bays(
    0.12,
    west.length - 0.12,
    3.01,
    h - 0.21,
    5,
    1,
    "seam",
    0.026,
    0xc4ac8c,
  );
  west.panel(2.36, 3.75, 0.013, 2.39, "exit", 0.037);
  west.box(4.87, 7.84, 0.075, 1.46, 0.22, 1.83, 0x2e5883, 0x284971, true);
  west.box(4.76, 7.95, 1.42, 1.6, 0.2, 1.87, 0x293338, 0x39494b, true);
  west.stop(4.9, 7.81, 1, 0.83, -0.12, 1.6);
  for (let j = 0; j < 6; j++) {
    const l = 9.81 + (j % 3) * 1.47;
    const h = 0.13 * (1 + Math.floor(j / 3));
    side(5, trim).box(
      l,
      l + 1.39,
      0.01 + h - 0.12,
      h,
      0.36,
      1.74,
      "sill",
      0xab8964,
      true,
    );
  }
  for (let i = 0; i < 4; i++)
    plant(west, 4.17 + i * 2.94, -9.55, h, 1.48, 0.94);
  return ring.map((_, i) => (i === 1 || i === 3 ? h + 1.71 : h));
}

export function doerr({ side, ring, main }: Site) {
  const h = 5.36;
  for (let i = 0; i < ring.length; i++)
    wall(side(i), h, i === 5 ? "bricks" : "block", 1, 0x584a39, 0xb6a580);
  main.cap(ring, h, "roof");
  const f = side(1);
  f.box(0.1, 9.29, h - 0.21, 6.94, -24.62, -0.08, "seam", 0x4e4c48, true);
  const wing = side(7);
  wing.bays(0.08, 20.29, 4.36, h - 0.08, 4, 1, "seam", 0.029, 0xbdac91);
  for (let u of [2.74, 7.72, 12.7, 17.68])
    loading(wing, u, 4.04, 3.97, "garage");
  for (let u of [2.61, 7.44]) loading(side(3), u, 3.75, 4.12, "garage");
  unit(side(4), 9.11, "exit");
  plant(f, 4.65, -10.3, 6.94, 1.67);
  return ring.map((_, i) => (i < 3 ? 6.94 : h));
}

export function warehouse({ side, main, ring, trim }: Site) {
  const h = 7.59;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i);
    if (i === 1) {
      const w = f.length;
      f.panel(0, w, -0.1, 0.89, "concrete", 0, 0xadaeaa);
      f.bays(0, 47.7, 0.89, h - 0.21, 9, 2, "block", 0, 0xbabcb8);
      f.bays(47.7, w, 0.89, h - 0.21, 14, 1, "seam", 0, 0xe7d7bd);
      f.panel(0, w, h - 0.21, h, zinc);
      continue;
    }
    wall(f, h, [8, 9, 4].includes(i) ? "bricks" : "block", 2, zinc, 0xc2baae);
    f.bays(
      0,
      f.length,
      5.07,
      h - 0.19,
      Math.ceil(f.length / 7.63),
      1,
      "seam",
      0.026,
      0xb6babe,
    );
  }
  main.cap(ring, h, "top");
  const f = side(1),
    detail = side(1, trim);
  for (const x of [
    2.21, 11.13, 20.14, 28.65, 37.81, 47.7, 60.72, 88.42, 95.4, 115.56, 123.97,
  ]) {
    detail.box(x - 0.081, x + 0.081, 0.12, h - 0.19, 0, 0.14, 0xa7a7a2);
  }
  for (const [a, b, y] of [
    [18.54, 22.23, 5.21],
    [28.86, 36.1, 5.21],
    [115.98, 123.53, 3.75],
  ]) {
    f.bays(
      a,
      b,
      y,
      y + 1.71,
      Math.ceil((b - a) / 3.61),
      1,
      "factory",
      0.04,
      0xb6b8b3,
    );
  }
  f.panel(53.46, 57.72, 0.02, 4.67, 0x656969, 0.04);
  f.panel(53.58, 57.6, 0.04, 4.55, "garage", 0.06);
  entry(f, 62.43, 1.32, 2.43, "exit");
  entry(f, 69.07, 1.22, 2.47, "entry");
  f.box(67.99, 70.17, 2.76, 2.94, 0, 1.08, 0x464743);
  f.panel(67.35, 68.1, 1.49, 2.31, 0x235b50, 0.046);
  f.panel(70.14, 70.88, 1.49, 2.31, 0x954235, 0.046);
  for (let i = 0; i < 4; i++) {
    const x = 72.51 + i * 1.31;
    f.panel(x, x + 0.49, 1.21, 3.31, "panel", 0.049);
  }
  for (const x of [94.21, 111.56])
    f.box(x - 0.31, x + 0.31, 0.013, 5.45, 0, 0.91, "block", 0x97928b);
  f.box(93.71, 112.06, 4.91, 5.54, 0, 1.07, "seam", 0x857d6d);
  f.panel(94.5, 111.27, 0.03, 4.99, 0x2f2b29, 0.029);
  for (const x of [98.72, 106.43])
    f.panel(x - 2.74, x + 2.74, 0.37, 4.45, "bay", 0.056, 0x8d8783);
  entry(f, 113.9, 1.26, 2.45, "door");
  f.panel(116, 123.51, 0.35, 3.69, "lobby", 0.046, 0xbcc5ca);
  for (const u of [14.57, 44.76, 65.21, 88.33, 112.44]) {
    detail.box(u - 0.31, u + 0.31, 4.31, 4.56, 0, 0.33, 0xe3ded0, 0x434444);
  }
  for (const [l, r] of [
    [0.83, 45.71],
    [48.09, 52.5],
    [58.46, 60.63],
    [64.93, 67.51],
    [71, 90.41],
  ]) {
    const n = Math.ceil((r - l) / 1.82);
    const p = f.point;
    for (let i = 0; i < n; i++) {
      const x = l + ((r - l) * i) / n,
        end = l + ((r - l) * (i + 1)) / n;
      const a = 0.91 + 0.074 * Math.sin(8 * x),
        b = 0.91 + 0.074 * Math.sin(8 * end);
      f.panel(x, end, -0.062, [b, a], "hedge", 0.79);
      main.quad(
        p(x, 0.025),
        p(x, 0.79),
        p(end, 0.79),
        p(end, 0.025),
        a,
        b,
        "hedge",
        0xcfddba,
      );
    }
    main.wall(
      p(l, 0),
      p(l, 0.79),
      -0.09,
      0.91 + 0.074 * Math.sin(8 * l),
      "hedge",
    );
    main.wall(
      p(r, 0.79),
      p(r, 0),
      -0.09,
      0.91 + 0.074 * Math.sin(8 * r),
      "hedge",
    );
    f.stop(l + 0.14, r - 0.14, 0.46, 0.29, -0.15, 0.89);
  }
  for (const x of [4.45, 10.97, 17.43])
    loading(side(3), x, 4.48, 4.34, "garage");
  for (const x of [3.92, 10.48]) loading(side(10), x, 4.67, 4.04);
  f.box(
    0.66,
    57.31,
    h - 0.06,
    h + 0.23,
    -47.64,
    -0.14,
    "seam",
    "concrete",
    true,
  );
  f.box(
    1.18,
    35.13,
    h + 0.15,
    h + 2.34,
    -46.41,
    -30.73,
    "seam",
    0xb7bcbb,
    true,
  );
  for (const [x, z] of [
    [9.4, 18.9],
    [26, 22],
    [44.3, 16.23],
    [66, 8.42],
    [72.41, 39.1],
    [114.72, 37.62],
    [114.52, 15.34],
  ])
    plant(f, x, -z, x < 57.31 ? h + 0.23 : h, 4.42, 1.61);
  return h;
}

export function annex({ main, ring, side, trim }: Site) {
  const h = 11.62,
    stone = 0xd7d2bf;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i),
      w = f.length;
    if (i === 1 || i === 2) {
      wall(f, h, "block", 3, 0x9c998c, 0xe4dcc2);
      for (let x = 2.62; x < w - 1; x += 5.51) {
        f.panel(x - 0.67, x + 0.67, 4.82, 6.18, "loft3", 0.051);
        f.panel(x - 0.67, x + 0.67, 8.45, 9.81, "loft3", 0.051);
      }
      continue;
    }
    f.panel(0, w, -0.12, 0.93, stone);
    f.bays(0, w, 0.93, h - 0.32, Math.ceil(w / 5), 3, "buff", 0, 0xe5d4ad);
    f.panel(0, w, h - 0.32, h, 0x605f57);
    f.panel(0, w, 7.47, 8.12, stone, 0.04);
    if (i === 0) continue;
    const end = i === 3 ? 44.42 : w;
    const bays = Math.round(end / 3.68);
    for (let k = 0; k < bays; k++) {
      const x = ((k + 0.5) * end) / bays;
      if (i === 3 && k === 8) continue;
      f.panel(x - 0.84, x + 0.84, 0.14, 0.86, "factory", 0.034, 0xdbd4c6);
      for (const y of [1.54, 4.75, 8.47]) {
        f.panel(x - 1.06, x + 1.06, y, y + 1.81, "mill", 0.046, 0xebd5bc);
        f.panel(x - 1.12, x + 1.12, y + 1.79, y + 1.98, stone, 0.079);
        f.panel(x - 1.12, x + 1.12, y - 0.12, y, 0x9f9586, 0.079);
      }
      if (i === 3 || i === 4) {
        const u = (k * end) / bays;
        side(i, trim).box(
          u + 0.01,
          u + 0.39,
          0.04,
          h - 0.23,
          0,
          0.18,
          "buff",
          0x99876e,
        );
      }
    }
    if (i === 3) {
      f.bays(end, w, 0, h - 0.31, 4, 3, "block", 0.1, 0xe1ddcf);
      for (const x of [46.83, 52.48, 58.13, 63.78]) {
        for (const y of [1.67, 5.05, 8.53])
          f.panel(x - 0.68, x + 0.68, y, y + 1.31, "loft3", 0.15);
      }
      for (const x of [47.11, 58.09])
        f.box(x - 0.48, x + 0.48, 4.55, 5.17, 0.08, 0.64, "vent", 0xbeafa0);
    }
  }
  main.cap(ring, h, "top");
  const f = side(3);
  entry(f, 31.05, 2.45, 2.72, "entry");
  f.box(29.19, 33.26, 2.93, 3.2, 0, 1.18, charcoal);
  for (const y of [4.13, 8.17])
    f.panel(29.94, 32.34, y, y + 2.86, "factory", 0.04);
  entry(f, 42.43, 2.31, 2.64, "entry", 0.21);
  f.box(40.83, 44.08, 2.86, 3.27, 0, 1.96, 0x241f1e);
  f.box(0.36, 44.01, h - 0.1, h + 0.24, -44.14, -21.18, "seam", 0xadaaa2, true);
  plant(f, 15.38, -9.62, h, 3.64);
  plant(f, 34.04, -13.86, h, 2.89);
  plant(f, 54.41, -23.07, h, 2.13);
  return h;
}

export function primespec({ side, main, ring, trim }: Site) {
  const h = 7.18,
    eave = 5.46,
    crest = 9.21,
    graphite = 0x464747;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i),
      w = f.length;
    if (i >= 11) {
      wall(f, eave, "seam", 1, 0x373735, 0x555555);
    } else if (i === 0 || i === 1 || i === 2) {
      f.bays(0, w, -0.11, 3.23, Math.ceil(w / 5), 1, "buff", 0, 0xe8e4d4);
      const p = (x: number, y: number, offset = 0) =>
        f.point(x, 0.66 - 0.15 * (y - 3.23) + offset);
      const n = i === 1 ? 3 : Math.ceil(w / 4);
      f.deck(0, w, 0.66, 0, 3.23, 0x333336);
      for (let j = 0; j < n; j++) {
        const x = (w * j) / n,
          r = (w * (j + 1)) / n;
        main.quad(
          p(x, 3.23),
          p(r, 3.23),
          p(r, h),
          p(x, h),
          3.23,
          h,
          "seam",
          graphite,
        );
        if (i !== 0 || j === 0) {
          const u = (x + r) / 2;
          main.quad(
            p(u - 0.77, 4.7, 0.045),
            p(u + 0.77, 4.7, 0.045),
            p(u + 0.77, 5.79, 0.045),
            p(u - 0.77, 5.79, 0.045),
            4.7,
            5.79,
            "loft3",
          );
        }
      }
      f.deck(0, w, 0, 0.09, h, graphite);
      for (const x of [0, w]) {
        const l = x === 0 ? 0 : 0.66,
          r = x === 0 ? 0.66 : 0;
        main.quad(
          f.point(x, l),
          f.point(x, r),
          f.point(x, r * 0.11),
          f.point(x, l * 0.11),
          3.23,
          h,
          graphite,
        );
      }
    } else wall(f, h, "block", 2, zinc, 0xb9b7ab);
  }
  main.cap(ring.slice(0, 11), h, "roof", 0xc2bfba);
  const f = side(1);
  entry(f, 11.05, 1.36, 2.42, "exit");
  f.panel(10.21, 11.89, 2.56, 3.09, 0x252932, 0.04);
  f.box(18.49, 20.12, 0.09, 1.24, 0, 0.63, "vent", 0x8c8c86);
  f.box(20.44, 20.53, 0.079, 2.98, 0, 0.21, 0xb39229);
  for (const x of [6.81, 13.73])
    f.panel(x - 0.9, x + 0.9, 0.86, 2.26, "panel", 0.04);
  entry(side(0), 1.28, 1.22, 2.42, "entry");
  const wing = side(12),
    rear = main.face(ring[11], ring[0]);
  main.wall(ring[0], ring[11], eave, h, "seam", graphite);
  for (const g of [wing, rear]) {
    const m = g.length / 2;
    g.panel(0, m, eave, [crest, eave], "seam", 0, 0x555555);
    g.panel(m, g.length, eave, [eave, crest], "seam", 0, 0x555555);
  }
  const peak = wing.point(wing.length / 2),
    back = rear.point(rear.length / 2);
  main.quad(
    wing.point(0),
    peak,
    back,
    rear.point(rear.length),
    [eave, crest],
    [crest, eave],
    "seam",
    0xaba69d,
  );
  main.quad(
    peak,
    wing.point(wing.length),
    rear.point(0),
    back,
    [crest, eave],
    [eave, crest],
    "seam",
    0xbcb7ad,
  );
  wing.panel(5.38, 11.52, 0.01, 4.97, 0x252424, 0.027);
  wing.panel(5.62, 11.31, 0.01, 4.75, "garage", 0.046, 0x897b54);
  wing.panel(7.09, 9.89, 5.04, 7.26, "prime", 0.067);
  wing.panel(8.84, 9.89, 7.46, 8.28, "vent", 0.05);
  entry(wing, 3.56, 1.04, 2.26, "door");
  const long = side(13);
  long.panel(2.11, 4.99, 2.97, 5.26, "prime", 0.042);
  entry(long, 17.41, 1.16, 2.25, "exit");
  const detail = side(12, trim);
  for (const x of [5.08, 11.89])
    detail.box(
      x - 0.07,
      x + 0.07,
      -0.07,
      1.1,
      0.21,
      0.35,
      0xe6ad1e,
      0xe6ad1e,
      true,
    );
  plant(f, 7.2, -5.1, h, 2.48);
  plant(f, 13.9, -11.71, h, 1.86);
  return ring.map((_, i) => (i < 11 ? h : i === 12 ? crest : eave));
}

export function strongFoam({ main, ring, side, trim }: Site) {
  const light = 5.44,
    tall = 6.94,
    breakAt = 30.53;
  for (const i of [0, 1, 2, 3]) {
    const f = side(i);
    if (i === 0 || i === 2) {
      wall(
        f,
        i === 0 ? tall : light,
        "block",
        2,
        zinc,
        i === 0 ? 0x929394 : 0xd0d0ce,
      );
      continue;
    }
    const seam = i === 3 ? breakAt : f.length - breakAt;
    const [a, b, c, d] =
      i === 3 ? [0, seam, seam, f.length] : [seam, f.length, 0, seam];
    f.bays(a, b, -0.11, light - 0.19, 5, 2, "block", 0, 0xd2d1c9);
    f.panel(a, b, light - 0.19, light, 0x626267);
    f.bays(c, d, -0.11, 4.62, 5, 1, "block", 0, 0x5d6267);
    f.bays(c, d, 4.62, tall - 0.21, 5, 1, "seam", 0, 0x8b8a83);
    f.panel(c, d, tall - 0.21, tall, zinc);
  }
  const f = side(3),
    end = side(1);
  const a = f.point(breakAt),
    b = end.point(end.length - breakAt);
  main.cap([ring[0], ring[1], b, a], tall, "roof", 0xc7c7bc);
  main.cap([ring[2], ring[3], a, b], light, "roof", 0xf5f4ec);
  main.wall(a, b, light, tall, "seam", 0x8b8a83);
  for (const u of [3.4, 9.1, 14.8, 20.5]) {
    f.panel(u - 1.79, u + 1.79, 2.78, 4.45, "factory", 0.044);
    f.panel(u - 0.035, u + 0.035, 2.78, 4.46, 0xdfdfda, 0.075);
    f.panel(u - 1.79, u + 1.79, 2.67, 2.78, zinc, 0.061);
  }
  f.panel(26.49, 29.43, -0.02, 3.25, charcoal, 0.044);
  f.panel(26.55, 27.96, 0.02, 3.19, "exit", 0.061);
  f.panel(27.96, 29.37, 0.02, 3.19, "exit", 0.061);
  for (const u of [36.73, 47.7]) {
    f.panel(u - 2.52, u + 2.52, 0, 4.38, 0x27282b, 0.035);
    f.panel(u - 2.36, u + 2.36, 0.04, 4.2, "garage", 0.052, 0x4a4f50);
    f.box(u - 2.57, u + 2.57, 4.38, 4.57, 0, 0.38, zinc);
  }
  entry(f, 52.68, 1.11, 2.31, "exit");
  f.panel(23.41, 26.07, 1.93, 2.52, "foam", 0.04);
  const t = side(3, trim);
  for (const x of [31.4, 33.37]) {
    t.box(x - 0.044, x + 0.044, -0.06, 1.33, 0, 0.21, 0xbfa22f);
    t.box(x - 0.17, x + 0.17, 0.6, 0.94, 0.05, 0.39, "vent", 0x9f968b);
  }
  t.box(31.38, 33.4, 1.27, 1.36, 0.02, 0.22, 0xe3b433);
  plant(f, 12.57, -12.96, light, 3.43);
  plant(f, 45.83, -17.34, tall, 2.84);
  return [tall, tall, light, tall];
}
