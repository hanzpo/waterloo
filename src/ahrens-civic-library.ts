import type { Frontage } from "./king-student-mesh.ts";
import type { CivicLot } from "./ahrens-civic.ts";
import { plant } from "./lodge-lots.ts";

const silver = 0xd1d2cc,
  graphite = 0x393938,
  stone = 0x968979;

function lightbox(
  f: Frontage,
  trim: Frontage,
  l: number,
  r: number,
  h: number,
  d: number,
) {
  const bays = Math.ceil((r - l) / 3.15);
  f.box(l, r, 3.5, h, 0, d, "slate", silver);
  if (h > 10.73) f.panel(r, l, 10.73, h, "steel", 0, 0xc8c9c3);
  f.stop(l, r, d, 0.05, 3.5, h);
  f.bays(
    l + 0.095,
    r - 0.095,
    3.6,
    h - 0.17,
    bays,
    1,
    "dark",
    d + 0.022,
    0xeff6ef,
  );
  for (let i = 0; i < bays; i++) {
    const x = l + 0.095 + ((r - l - 0.19) * (i + 0.5)) / bays;
    f.panel(
      x - 0.47,
      x + 0.47,
      3.59,
      h - 0.16,
      "plinth",
      d + 0.051,
      i % 4 === 1 ? 0x93a9a6 : silver,
    );
    trim.box(x - 0.51, x - 0.46, 3.55, h - 0.08, d + 0.01, d + 0.325, 0x949e9d);
    trim.box(x + 0.46, x + 0.51, 3.55, h - 0.08, d + 0.01, d + 0.325, 0xaeb4b2);
  }
  f.panel(l, r, h - 0.14, h, graphite, d + 0.054);
  trim.box(
    l - 0.06,
    r + 0.06,
    h - 0.08,
    h + 0.02,
    d - 0.025,
    d + 0.48,
    0xc0c3bb,
  );
}

function apron(f: Frontage, l: number, r: number, d: number, h = 0.04) {
  f.deck(l, r, 0, d, h, "paving", 0xd8d4cd);
}

export function library({ main, ring, side, trim }: CivicLot) {
  const front = side(3),
    east = side(0),
    back = side(1),
    west = side(2);
  const roof = 10.73;
  for (const f of [front, east, back, west]) {
    const w = f.length;
    f.bays(0, w, -0.08, roof, Math.ceil(w / 5.4), 2, "stone", 0, stone);
    f.panel(0, w, roof - 0.23, roof, graphite, 0.018);
    f.panel(0, w, 0.01, 0.44, "plinth", 0.021, 0x8f8d85);
  }
  main.cap(ring, roof, "roof", 0xe2e2e2);
  for (const [a, b] of [
    [0.86, 21.58],
    [38.67, front.length - 1.2],
  ]) {
    front.bays(a, b, 1.01, 3.51, 5, 1, "dark", 0.027);
    front.bays(a, b, 5.48, 8.71, 5, 1, "strip", 0.032, 0x9daba8);
    front.panel(a, b, 3.51, 3.74, silver, 0.04);
    front.panel(a, b, 8.71, 8.87, silver, 0.04);
  }
  front.box(21.56, 38.7, 0.01, 10.74, 0, 0.83, "dark", graphite);
  front.bays(21.62, 38.62, 0.12, 10.5, 4, 2, "dark", 0.855);
  front.panel(23.87, 36.57, 3.28, 10.45, "kpl", 0.891);
  front.panel(27.94, 32.5, 0.04, 3.29, "doors", 0.918);
  front.panel(27.91, 32.53, 3.29, 3.59, silver, 0.926);
  for (const x of [21.66, 22.97, 23.81, 27.86, 32.58, 36.62, 37.59, 38.5])
    front.box(
      x - 0.054,
      x + 0.054,
      0.06,
      x === 27.86 || x === 32.58 ? 3.62 : 10.53,
      0.835,
      1.018,
      silver,
    );
  front.box(21.46, 38.8, 10.57, 10.96, 0, 1.11, graphite);
  front.stop(21.6, 38.66, 0.85, 0.038, -0.18, 10.7);
  apron(front, 19.85, 40.27, 5.7);
  for (const [a, b] of [
    [21.97, 26.92],
    [33.39, 38.3],
  ]) {
    front.box(a, b, -0.03, 0.61, 1.31, 2.41, 0x353a37, undefined, true);
    front.deck(a + 0.06, b - 0.06, 1.37, 2.35, 0.623, "roof", 0x42573a);
    front.stop(a, b, 1.86, 0.55, -0.18, 0.63);
  }

  const e = side(0, trim);
  east.bays(0.08, 37.8, 0.03, 10.49, 8, 2, "steel", 0.034, 0x4e4b47);
  east.bays(0.29, 17.37, 0.46, 3.28, 6, 1, "dark", 0.051);
  lightbox(east, e, 0.1, 17.64, 12.86, 1.32);
  lightbox(east, e, 17.84, 30.17, 9.4, 0.78);
  lightbox(east, e, 47.2, east.length - 0.27, 9.31, 0.62);
  east.panel(30.37, 33.42, 0.025, 3.07, "double", 0.077);
  east.box(30.17, 33.9, 3.07, 3.47, 0.04, 1.83, graphite);
  east.bays(34.23, 45.74, 0.99, 3.23, 4, 1, "dark", 0.06);
  east.bays(48.04, east.length - 1.07, 0.37, 3.27, 4, 1, "dark", 0.056);
  for (let x = 35.7; x < 46; x += 3.63)
    east.panel(x, x + 1.44, 5.17, 8.07, "glass", 0.085);
  apron(east, 0.06, east.length - 0.03, 6.55, 0.038);
  lightbox(back, side(1, trim), 39.27, back.length - 0.075, 12.85, 1.11);
  back.bays(0.4, back.length - 0.4, 0.45, 3.19, 14, 1, "dark", 0.025);
  back.bays(0.2, 39.24, 3.72, 9.46, 9, 1, "strip", 0.043);
  west.bays(0.89, west.length - 0.62, 4.97, 9.62, 14, 1, "dark", 0.027);
  west.panel(47.8, 52.7, 0.08, 3.48, "service", 0.042);
  east.box(2.13, 22, roof - 0.03, 12.85, -38.7, 0.045, "steel", 0xd2d2cf, true);
  east.box(
    16.23,
    36.4,
    roof - 0.02,
    14.03,
    -19.93,
    -10.15,
    "slate",
    0x9c9b93,
    true,
  );
  for (const u of [18.69, 23.62, 28.4, 33.3]) plant(e, u, -14, 14.03, 3.22);
  for (const u of [29.2, 46.1]) plant(e, u, -35, roof, 2.88);
  trim
    .face(front.point(2.62, -6), front.point(3, -6))
    .box(0, 0.32, roof - 0.03, 11.56, -0.2, 0.2, graphite, undefined, true);
  return roof;
}

export function wing({ main, ring, side }: CivicLot) {
  for (let i = 0; i < 4; i++) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.05,
      5.86,
      Math.ceil(f.length / 4.7),
      1,
      "stone",
      0,
      stone,
    );
    f.panel(0, f.length, 5.65, 5.86, graphite, 0.019);
    if (i === 0 || i === 2)
      f.bays(0.25, f.length - 0.25, 1.2, 4.98, 7, 1, "glass", 0.037);
    if (i === 2) {
      f.panel(13.3, 15.62, 0.04, 2.77, "exit", 0.061);
      apron(f, 12.81, 16.05, 3.8);
    }
  }
  main.cap(ring, 5.86, "roof", 0xe1e1da);
  side(0).box(2, 29.75, 3.51, 5.6, 0.01, 3.45, "dark", silver);
  return 5.86;
}

function shelterCap(f: Frontage, height: number) {
  f.panel(0, f.length, height - 0.41, height, graphite);
  f.panel(0, f.length, height - 0.12, height, silver, 0.025);
}

export function elevator({ side, main, ring }: CivicLot) {
  const f = side(3),
    w = f.length;
  for (const i of [0, 1, 2]) {
    const wall = side(i);
    wall.bays(0, wall.length, -0.05, 4.06, 2, 1, "glass", 0, 0xb9cbca);
    shelterCap(wall, 4.47);
    if (i === 0) wall.panel(0.47, 2.86, 0.02, 2.83, "door", 0.035);
  }
  shelterCap(f, 4.47);
  f.panel(0, w, 3.1, 4.06, "steel", 0, 0x7d8583);
  f.panel(0, 2.4, -0.04, 3.1, "dark");
  f.panel(w - 0.32, w, -0.04, 3.1, "steel");
  main.wall(f.point(2.4), f.point(2.4, -2.13), -0.03, 3.1, "steel");
  main.wall(f.point(w - 0.32, -2.13), f.point(w - 0.32), -0.03, 3.1, "steel");
  f.panel(2.4, w - 0.32, -0.07, 3.1, "lobby", -2.13);
  f.deck(2.4, w - 0.32, 0, -2.13, 3.1, graphite);
  f.deck(0.01, w - 0.01, -2.24, 8.43, 0.042, "paving");
  for (const [a, b, d] of [
    [0, 2.4, 0],
    [2.4, w - 0.32, -2.13],
    [w - 0.32, w, 0],
  ])
    f.stop(a, b, d, 0.037, -0.2, 4.47);
  for (const x of [2.4, w - 0.32])
    main.collision(f.point(x), f.point(x, -2.13), 0.04, -0.2, 3.1);
  main.cap(ring, 4.47, "roof", 0xe9e9e2);
  return [4.47, 4.47, 4.47, 0];
}

export function parking({ side, main, ring }: CivicLot) {
  const small = ring.length === 4;
  const h = small ? 4.2 : 4.68;
  for (const [i] of ring.entries()) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.09,
      h - 0.41,
      Math.ceil(f.length / 3.4),
      1,
      i % 2 ? "plinth" : "glass",
      0,
      i % 2 ? 0xa1a39e : 0xb9c7cc,
    );
    shelterCap(f, h);
    if (i === (small ? 0 : 8)) {
      const center = f.length / 2;
      f.panel(center - 1.29, center + 1.29, 0.03, 2.91, "door", 0.046);
      apron(f, 0.11, f.length - 0.11, 2.31, 0.041);
    }
  }
  main.cap(ring, h, "roof", 0xe8e9e1);
  if (!small)
    side(1).box(0.4, 4.56, h - 0.06, 5.52, -6.66, -1.17, "vent", silver, true);
  return h;
}

export function ramp({ side, main, ring }: CivicLot) {
  for (let i = 0; i < ring.length; i++) {
    const f = side(i),
      w = f.length;
    f.panel(0, w, -0.065, 0.89, "plinth", 0, 0x9b9e9e);
    f.panel(0, w, 0.89, 3.44, "dark", 0, 0xa6a6a0);
    f.panel(0, w, 3.44, 3.96, silver);
    if (i === 4) {
      f.panel(0.39, w - 0.39, 0.02, 3.41, "canopy", 0.028, 0x665e5d);
      apron(f, 0.19, w - 0.19, 3.5);
    }
    if (i === 0) f.panel(0.98, 3.35, 0.04, 2.91, "door", 0.041);
    if (i < 4 || (i > 4 && i < 11)) {
      f.box(0.018, 0.186, 0.08, 3.48, 0, 0.14, graphite);
      f.panel(0.21, w - 0.09, 1.25, 3.4, "vent", 0.031, 0x625f5b);
    }
  }
  main.cap(ring, 3.96, "roof", 0xfffef9);
  return 3.96;
}
