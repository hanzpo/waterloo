import { MeshStandardMaterial, type Object3D } from "three";
import { texture } from "./build.ts";
import type { Edge, GroundSheet, Point, TownTile } from "./types.ts";
import type { LotRow } from "./king-lots.ts";
import {
  frontageMesh,
  type FrontageMesh,
  type Frontage,
} from "./king-student-mesh.ts";
import { asphalt } from "./king-weber-lots.ts";

const tiles = {
  white: [0, 0, 1, 1],
  brick: [1, 0, 4, 4],
  clinker: [5, 0, 4, 4],
  shingle: [9, 0, 4, 4],
  roof: [13, 0, 4, 4],
  buff: [17, 0, 4, 4],
  base: [28, 0, 2, 2],
  sash0: [0, 4, 2, 4],
  sash1: [2, 4, 2, 4],
  sash2: [4, 4, 2, 4],
  sash3: [6, 4, 2, 4],
  pair0: [8, 4, 4, 4],
  pair1: [12, 4, 4, 4],
  pair2: [16, 4, 4, 4],
  woodDoor: [20, 4, 2, 4],
  glassDoor: [22, 4, 2, 4],
  officeDoor: [26, 4, 3, 4],
  whiteBoard: [0, 8, 3, 3],
  buffMortar: [3, 8, 3, 3],
  stoneBlock: [6, 8, 3, 3],
  planks: [11, 8, 3, 3],
  redHouse: [18, 8, 3, 3],
  shake: [21, 8, 3, 3],
  louvre: [24, 8, 4, 3],
  apron: [28, 8, 4, 4],
  railing: [2, 21, 5, 2],
  doorPair: [7, 21, 4, 4],
  strip: [11, 21, 5, 3],
  redDoor: [26, 23, 2, 4],
  green: [28, 23, 3, 3],
  garage: [20, 28, 6, 4],
  mulch: [16, 26, 4, 4],
  greenery: [27, 27, 5, 5],
};

let material: MeshStandardMaterial;
export function weberHomeMesh(group: Object3D, edges: Edge[]) {
  if (!material) {
    const map = texture("art/KingAllenFronts");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      roughness: 0.78,
      vertexColors: true,
    });
  }
  return frontageMesh(group, edges, { images: tiles, material });
}

export type Home = [
  x: number,
  z: number,
  entryEdge: number,
  doorFraction: number,
  wall: keyof typeof tiles,
  upper: keyof typeof tiles,
  roof: "slate" | "brown" | "gable" | "flat" | "white",
  style: "single" | "pair" | "bungalow" | "walkup" | "porch",
];

const homes: Home[] = [
  [2174.8, 587.9, 3, 0.5, "clinker", "planks", "brown", "bungalow"],
  [2115.1, 591.1, 0, 0.375, "buffMortar", "brick", "brown", "single"],
  [2173.6, 612.1, 4, 0.5, "clinker", "clinker", "white", "walkup"],
  [2115.3, 616.7, 0, 0.5, "brick", "brick", "slate", "porch"],
  [2117.4, 632.1, 0, 0.5, "clinker", "whiteBoard", "brown", "porch"],
  [2171.2, 636.9, 2, 0.375, "brick", "planks", "slate", "pair"],
  [2117.4, 645.8, 0, 0.375, "clinker", "shake", "brown", "pair"],
  [2172.2, 655.8, 2, 0.375, "clinker", "clinker", "slate", "pair"],
  [2120.2, 665.7, 0, 0.375, "brick", "planks", "slate", "pair"],
  [2175.7, 673.6, 2, 0.375, "buff", "whiteBoard", "brown", "pair"],
  [2120.1, 685.2, 0, 0.375, "clinker", "planks", "slate", "pair"],
  [2176.9, 692.5, 4, 0.375, "brick", "brick", "brown", "pair"],
  [2121.5, 705.1, 0, 0.375, "brick", "brick", "brown", "pair"],
  [2182.7, 709.4, 2, 0.25, "clinker", "whiteBoard", "slate", "single"],
  [2182.8, 721.7, 1, 0.375, "brick", "buffMortar", "brown", "bungalow"],
  [2123.6, 723.8, 1, 0.5, "clinker", "planks", "gable", "pair"],
  [2184.3, 737.7, 2, 0.5, "buffMortar", "buff", "brown", "porch"],
  [2125.4, 744.2, 1, 0.375, "stoneBlock", "clinker", "slate", "porch"],
  [2181.2, 750, 2, 0.5, "clinker", "planks", "brown", "single"],
  [2182.3, 766.7, 4, 0.5, "buff", "whiteBoard", "flat", "pair"],
  [2185.5, 784.9, 2, 0.5, "brick", "redHouse", "white", "pair"],
  [2126.8, 786, 3, 0.375, "clinker", "whiteBoard", "slate", "bungalow"],
  [2188.2, 802.2, 2, 0.5, "clinker", "clinker", "slate", "walkup"],
  [2127.4, 802.9, 0, 0.375, "brick", "brick", "brown", "pair"],
  [2130.3, 822.7, 0, 0.375, "clinker", "whiteBoard", "brown", "pair"],
  [2186.2, 838.1, 2, 0.375, "buffMortar", "green", "slate", "pair"],
  [2131.7, 841.4, 0, 0.375, "clinker", "clinker", "slate", "pair"],
  [2187.4, 856.8, 2, 0.375, "brick", "planks", "flat", "pair"],
  [2132.9, 859.7, 0, 0.375, "brick", "planks", "slate", "pair"],
  [2188.8, 875.5, 2, 0.5, "clinker", "redHouse", "flat", "pair"],
  [2134.7, 878.9, 0, 0.375, "brick", "whiteBoard", "brown", "pair"],
  [2191, 892.7, 1, 0.5, "brick", "planks", "slate", "pair"],
  [2136.4, 898.5, 0, 0.375, "clinker", "brick", "slate", "pair"],
];

function rows(tile: number): LotRow<typeof weberHouses>[] {
  return homes
    .filter(([, z]) => Math.floor(z / 400) === tile)
    .map(([x, z]) => [x, z, weberHouses]);
}
export const weberHomeRows = { "5_1": rows(1), "5_2": rows(2) };

const ivory = 0xe6e2d8,
  charcoal = 0x343739;
const mix = (a: number[], b: number[], v: number): Point => [
  a[0] + (b[0] - a[0]) * v,
  a[1] + (b[1] - a[1]) * v,
];

function houseRoof(
  m: FrontageMesh,
  ring: number[][],
  h: number,
  cover: Home[6],
  walkup: boolean,
) {
  const flat = cover === "flat" || cover === "white";
  if (flat) {
    m.cap(ring, h + 0.13, "roof", cover === "white" ? 0xfffdf3 : 0x686969);
    for (let i = 0; i < ring.length; i++) {
      const f = m.face(ring[(i + 1) % ring.length], ring[i]);
      f.panel(0, f.length, h, h + 0.13, ivory);
      f.panel(0, f.length, h - 0.16, h, ivory, 0.017);
    }
    return;
  }
  const [ne, se, sw, nw] =
    ring.length === 4
      ? ring
      : [
          ring[0],
          mix(
            ring[4],
            ring[3],
            Math.hypot(ring[0][0] - ring[5][0], ring[0][1] - ring[5][1]) /
              Math.hypot(ring[3][0] - ring[4][0], ring[3][1] - ring[4][1]),
          ),
          ring[4],
          ring[5],
        ];
  if (ring.length > 4)
    m.cap([ring[1], ring[2], ring[3], se], h, "roof", 0x767775);
  const middle = mix(nw, se, 0.5);
  const corners = [ne, se, sw, nw];
  const skirt = corners.map((p) => {
    const d = Math.hypot(p[0] - middle[0], p[1] - middle[1]);
    return mix(middle, p, 1 + 0.41 / d);
  });
  const along = Math.hypot(ne[0] - se[0], ne[1] - se[1]);
  const across = Math.hypot(nw[0] - ne[0], nw[1] - ne[1]);
  const gable = cover === "gable";
  const long = along > across;
  const inset = gable
    ? 0
    : Math.min(
        0.45,
        (0.384 * Math.min(along, across)) / Math.max(along, across),
      );
  const spine = skirt.map((p, i) => {
    const a = mix(p, skirt[long ? 3 - i : i ^ 1], 0.495);
    const b = mix(skirt[long ? i ^ 1 : 3 - i], skirt[(i + 2) % 4], 0.495);
    return mix(a, b, inset);
  });
  const peak =
    h + (walkup ? 1.68 : gable ? 2.03 : Math.min(across, along) * 0.165);
  const tint = cover === "brown" ? 0xe6d5c2 : 0xabbacf;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = skirt[j],
      b = skirt[i];
    const f = m.face(a, b);
    f.panel(0, f.length, h - 0.14, h, ivory);
    m.quad(a, corners[j], corners[i], b, h - 0.14, h - 0.14, ivory);
    if (gable && (i % 2 === 1) === long) {
      f.panel(0, f.length / 2, h, [peak, h + 0.025], "planks");
      f.panel(f.length / 2, f.length, h, [h + 0.025, peak], "planks");
      f.panel(
        f.length / 2 - 0.27,
        f.length / 2 + 0.27,
        h + 0.42,
        h + 0.85,
        "louvre",
        0.019,
      );
      continue;
    }
    const n = Math.ceil(f.length / 5);
    for (let k = 0; k < n; k++) {
      const l = k / n,
        r = (k + 1) / n;
      m.quad(
        mix(a, b, l),
        mix(a, b, r),
        mix(spine[j], spine[i], r),
        mix(spine[j], spine[i], l),
        h,
        peak,
        "shingle",
        tint,
      );
    }
  }
  m.cap(spine, peak, charcoal);
}

function canopy(
  m: FrontageMesh,
  f: Frontage,
  detail: Frontage,
  center: number,
  wide: boolean,
  depth: number,
) {
  const w = wide ? 1.78 : 1.18;
  const l = center - w,
    r = center + w;
  const p = f.point;
  const y = 2.57;
  const outer = depth + 0.13;
  f.box(l, r, y - 0.1, y, 0.014, outer, ivory, undefined, true);
  m.quad(
    p(l, outer),
    p(r, outer),
    p(r, 0),
    p(l, 0),
    y + 0.017,
    y + 0.45,
    "shingle",
    0x939dae,
  );
  m.wall(p(l, 0), p(l, outer), y, [y + 0.017, y + 0.45], ivory);
  m.wall(p(r, outer), p(r, 0), y, [y + 0.45, y + 0.017], ivory);
  for (const u of [l + 0.15, r - 0.15]) {
    detail.box(
      u - 0.072,
      u + 0.072,
      0.065,
      y - 0.095,
      depth - 0.14,
      depth + 0.004,
      ivory,
      undefined,
      true,
    );
    detail.box(
      u - 0.125,
      u + 0.125,
      0.025,
      0.48,
      depth - 0.2,
      depth + 0.065,
      "concrete",
      undefined,
      true,
    );
    f.stop(u, u, depth - 0.07, 0.095, -0.1, y);
  }
  f.deck(l + 0.03, r - 0.03, 0, depth + 0.29, 0.075, "apron");
}

function windowBay(
  f: Frontage,
  d: Frontage,
  u: number,
  w: number,
  y: number,
  h: number,
  skin: string,
  shutters = false,
) {
  const a = u - w / 2,
    b = u + w / 2;
  f.panel(a - 0.06, b + 0.06, y - 0.065, y + h + 0.06, ivory, 0.022);
  f.panel(a, b, y, y + h, skin, 0.041);
  d.box(a - 0.1, b + 0.1, y - 0.097, y - 0.039, 0.012, 0.125, "concrete");
  if (shutters) {
    f.panel(
      a - 0.37,
      a - 0.09,
      y - 0.04,
      y + h + 0.04,
      "louvre",
      0.055,
      0x3c4044,
    );
    f.panel(
      b + 0.09,
      b + 0.37,
      y - 0.04,
      y + h + 0.04,
      "louvre",
      0.055,
      0x3c4044,
    );
  }
}

function apartment(f: Frontage, d: Frontage, center: number, wide: boolean) {
  const count = wide ? 4 : 2;
  const width = (f.length - 3.5) / 2 / count;
  for (let i = 0; i < count; i++)
    for (const sign of [-1, 1]) {
      const u = center + sign * (1.75 + width * (i + 0.5));
      windowBay(f, d, u, 1.72, 0.35, 0.64, "pair1");
      for (let j = 0; j < 2; j++)
        windowBay(
          f,
          d,
          u,
          2.07,
          1.83 + j * 2.82,
          1.44,
          (i + j) % 2 ? "pair0" : "pair2",
        );
    }
  f.panel(center - 1.52, center + 1.52, 0.035, 7.1, 0x222933, 0.047);
  f.panel(
    center - 1.37,
    center + 1.37,
    0.06,
    2.73,
    "officeDoor",
    0.062,
    0x8bb7e5,
  );
  f.panel(center - 1.3, center + 1.3, 2.85, 6.92, "pair0", 0.069, 0x809ebf);
  for (const dir of [-1, 1]) {
    const x = center + dir * 1.51;
    f.box(x - 0.16, x + 0.16, 0.018, 7.22, 0.006, 0.57, "stoneBlock");
    f.stop(x, x, 0.32, 0.2, -0.2, 7.22);
  }
  f.box(center - 1.79, center + 1.79, 2.58, 2.77, 0.033, 1.7, 0x2a445c, ivory);
  f.deck(center - 1.34, center + 1.34, 0, 1.81, 0.071, "apron");
}

function streetFace(
  m: FrontageMesh,
  f: Frontage,
  d: Frontage,
  house: Home,
  floors: number,
  isEntry: boolean,
  parking?: "left" | "right",
) {
  const [, z, , fraction, , , , style] = house;
  const pair = style === "pair";
  const porch = style === "porch";
  const w = f.length;
  const shutter =
    z === 784.9 || z === 766.7 || z === 838.1 || z === 591.1 || z === 750;
  const x = w * fraction;
  if (style === "walkup") {
    apartment(f, d, x, w > 20);
    return;
  }
  if (isEntry) {
    const half = pair ? 1.03 : 0.565;
    f.panel(x - half - 0.075, x + half + 0.075, 0.048, 2.364, ivory, 0.028);
    f.panel(
      x - half,
      x + half,
      0.067,
      2.288,
      pair
        ? "doorPair"
        : porch
          ? "woodDoor"
          : z === 750
            ? "redDoor"
            : "glassDoor",
      0.051,
    );
    if (porch || pair || style === "bungalow")
      canopy(m, f, d, x, pair || porch, porch ? 1.57 : 1.13);
    else {
      f.box(x - 0.99, x + 0.99, 2.44, 2.6, 0.013, 0.77, ivory, "base");
      f.deck(x - 0.98, x + 0.98, 0, 1.04, 0.071, "apron");
    }
  }
  const left = isEntry ? x - (pair || porch ? 1.86 : 1.25) : w / 2;
  const right = isEntry ? x + (pair || porch ? 1.86 : 1.25) : w / 2;
  for (const [l, r] of [
    [0, left],
    [right, w],
  ]) {
    const span = r - l;
    if (span < 1.5) continue;
    const u = (l + r) * 0.5;
    const garage =
      (shutter && span > 5.15 && pair) ||
      (span > 3.97 && parking === (l === 0 ? "left" : "right"));
    if (garage) {
      f.panel(u - 1.79, u + 1.79, 0.036, 2.57, ivory, 0.023);
      f.panel(u - 1.67, u + 1.67, 0.039, 2.46, "garage", 0.042);
    } else {
      const wide = span > 3.47;
      const width = Math.min(
        span - (shutter ? 1.07 : 0.86),
        wide ? 2.51 : 1.45,
      );
      windowBay(f, d, u, width, 1.01, 1.48, wide ? "pair2" : "pair0", shutter);
      if (span > 2.6)
        f.panel(u - 0.64, u + 0.64, 0.22, 0.67, "pair1", 0.058, 0xa2abb0);
    }
    if (span > 2.35 && !garage) {
      const a = l + 0.35,
        b = r - 0.35;
      f.deck(a, b, 0.15, 1.03, 0.057, "mulch");
      if (w > 10)
        f.box(
          a + 0.17,
          b - 0.18,
          0.038,
          0.34,
          0.27,
          0.87,
          "greenery",
          undefined,
          true,
        );
    }
  }
  if (floors > 1) {
    const n = w > 11.2 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) * w) / n;
      windowBay(
        f,
        d,
        t,
        Math.min(1.48, w / n - 1.04),
        3.77,
        1.34,
        (i + Math.round(z)) % 3 === 0 ? "pair1" : "pair0",
        shutter,
      );
    }
  }
}

function pavementEdge(z: number, west: boolean) {
  if (west)
    return z <= 774
      ? 2122.9 + (z - 576) * 0.0764
      : z <= 898.4
        ? 2138.3 + (z - 774) * 0.07556
        : 2147.7 + (z - 898.4) * 0.1875;
  return z <= 836.6
    ? 2145.7 + (z - 577.7) * 0.07261
    : z <= 895.4
      ? 2164.5 + (z - 836.6) * 0.08844
      : 2169.7 + (z - 895.4) * 0.176;
}

function walk(
  m: FrontageMesh,
  f: Frontage,
  u: number,
  side: number,
  z: number,
  west: boolean,
) {
  const a = f.point(u);
  const sidewalk = side === 0 || side === 2;
  const b: Point = sidewalk
    ? [pavementEdge(a[1], west) + (west ? -1 : 1), a[1]]
    : f.point(
        u,
        z === 587.9
          ? 8.1
          : z === 744.2
            ? 7.04
            : z === 892.7
              ? 5.7
              : z === 786
                ? 8.8
                : 2.87,
      );
  if (sidewalk) b[1] -= (b[0] - a[0]) * 0.076;
  const path = m.face(a, b);
  const n = Math.ceil(path.length / 1.8);
  const half = z === 802.2 ? 0.97 : 0.65;
  for (let i = 0; i < n; i++)
    path.deck(
      (path.length * i) / n,
      (path.length * (i + 1)) / n,
      -half,
      half,
      0.046,
      "apron",
    );
}

export function weberHouses(
  main: FrontageMesh,
  detail: FrontageMesh,
  residential: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const z = ring[0][1];
  const house = homes.find(([a, b]) => a === x && b === z)!;
  const [, , edge, door] = house;
  const west = x < 2140;
  weberDwelling(
    main,
    detail,
    residential,
    ring,
    house,
    west ? 0 : ring.length - 2,
  );
  const f = residential.face(ring[(edge + 1) % ring.length], ring[edge]);
  walk(residential, f, door * f.length, edge, z, west);
  if (z === 587.9 || z === 802.2) driveways(main, road, z > 800);
}

export function weberDwelling(
  main: FrontageMesh,
  detail: FrontageMesh,
  residential: FrontageMesh,
  ring: number[][],
  house: Home,
  street: number,
  roofRing = ring,
  garage?: "left" | "right",
) {
  const [, , edge, , wall, upper, cover, style] = house;
  const walkup = style === "walkup";
  const floors = style === "bungalow" ? 1 : 2;
  const h = walkup
    ? 7.38
    : floors === 1
      ? 3.35
      : cover === "flat" || cover === "white"
        ? 6.22
        : 5.85;
  const base = walkup ? 1.26 : 0.78;
  const second = walkup ? 4.14 : 3.12;
  const tint =
    wall === "brick" ? 0xe2cab8 : wall === "clinker" ? 0xf5e8da : 0xe7ded1;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + 1) % ring.length],
      b = ring[i];
    const f = residential.face(a, b),
      d = detail.face(a, b);
    const w = f.length,
      n = Math.ceil(w / 2.88);
    f.bays(0, w, -0.046, base, n, 1, "base", 0, 0xaeaca6);
    f.bays(0, w, base, floors === 1 ? h : second, n, 1, wall, 0, tint);
    if (floors > 1) {
      f.bays(0, w, second, h, n, 1, upper, 0, wall === upper ? tint : 0xf7f4ee);
      if (wall !== upper)
        f.panel(0, w, second - 0.09, second + 0.028, ivory, 0.021);
    }
    if (i === edge || i === street)
      streetFace(
        residential,
        f,
        d,
        house,
        floors,
        i === edge,
        i === street ? garage : undefined,
      );
    else if (w > 3.65) {
      const count = Math.max(1, Math.floor(w / 4.1));
      for (let j = 0; j < count; j++) {
        const u = (w * (j + 0.5)) / count;
        for (let level = 0; level < floors; level++) {
          const y = base + 0.62 + level * (walkup ? 2.82 : 2.53);
          f.panel(
            u - 0.49,
            u + 0.49,
            y,
            y + 1.18,
            "sash" + ((i + j + level) % 4),
            0.032,
          );
        }
      }
    }
    if (i === street && w > 5)
      main.face(a, b).panel(0.07, 0.155, 0.12, h - 0.15, "metal", 0.068);
  }
  if (ring !== roofRing) residential.cap(ring, h - 0.025, "shingle");
  houseRoof(residential, roofRing, h, cover, walkup);
}

// The Weber entrances meet both sides of the mapped sidewalk. The corner
// lots retain their existing access from the side streets.
export function weberHouseDrives(key: string, town: TownTile): TownTile {
  if ((key !== "5_1" && key !== "5_2") || !town.drives) return town;
  const origin = key === "5_1" ? 400 : 800;
  return {
    ...town,
    drives: town.drives.filter(([, , p]) => {
      const x = 2000 + p[0] / 50,
        z = origin + p[1] / 50;
      return (
        x < 2114 ||
        x > 2192 ||
        z < 590 ||
        z > 912 ||
        (x < 2140 && z > 754 && z < 787)
      );
    }),
  };
}

function curb(z: number, west: boolean) {
  const line = west
    ? [
        [582.9, 2124.7],
        [658.4, 2129.9],
        [666, 2130.5],
        [673.4, 2132.2],
        [680.9, 2134.6],
        [688, 2135.9],
        [871.7, 2149.8],
        [894.2, 2152.5],
        [930.3, 2159.9],
      ]
    : [
        [585.3, 2142],
        [664.8, 2147.5],
        [672.4, 2146.9],
        [680.1, 2145.6],
        [687.2, 2145.2],
        [871.7, 2158.8],
        [894.2, 2161.5],
        [930.3, 2168.9],
      ];
  const k = line.findIndex(([v]) => v > z);
  const [u, a] = line[k - 1],
    [v, b] = line[k];
  return a + ((b - a) * (z - u)) / (v - u);
}

function driveways(main: FrontageMesh, road: GroundSheet, south: boolean) {
  function drive(z: number, end: number, width: number, concrete = false) {
    const west = end < 2140;
    const sx = pavementEdge(z, west),
      dir = west ? -1 : 1;
    const point = (x: number, v: number) => [x, z + v - (x - sx) * 0.075];
    function strip(a: number, b: number, slab: boolean) {
      const l = -width / 2,
        r = width / 2;
      const path = [point(a, l), point(b, l), point(b, r), point(a, r)];
      if (slab) main.cap(path, 0.038, "concrete", 0xd5d3cf);
      else road.polygon(path, asphalt);
    }
    strip(sx + dir * 1.04, end, concrete);
    const edge = curb(z, west);
    if ((sx - edge) * dir > 1.15)
      strip(edge + dir * 0.04, sx - dir * 1.04, true);
  }
  if (!south) {
    drive(594.1, 2115.32, 3.72, true);
    drive(612.55, 2098.6, 4.39);
    drive(629.17, 2101.8, 3.74, true);
    drive(643.05, 2114.1, 2.84);
    drive(661.94, 2107.3, 4.8);
    drive(679.82, 2107.4, 3.7);
    drive(700.79, 2108.7, 4.24);
    drive(719.91, 2108, 4.6);
    drive(738.7, 2114.8, 2.93);
    drive(605.82, 2183.35, 5.99);
    drive(637.24, 2161, 3.52);
    drive(655.31, 2176.76, 3.24);
    drive(672.7, 2176.5, 4.17);
    drive(690.82, 2181, 4.09);
    drive(709.52, 2186.14, 3.15, true);
    drive(721.31, 2186.4, 2.8);
    drive(736.16, 2192.22, 5.61);
    drive(765.49, 2182.54, 3.23);
    drive(783.21, 2187.21, 4.5);
    drive(800.96, 2187.56, 4.76, true);
  } else {
    drive(799.97, 2117.11, 3.59);
    drive(818.82, 2116.21, 3.6);
    drive(837.17, 2119.64, 4.41);
    drive(856.34, 2118.99, 4.35);
    drive(875.36, 2122.29, 4.1);
    drive(894.46, 2122.92, 4.46);
    drive(912.72, 2124.45, 3.75);
    drive(836.43, 2202.84, 5.51);
    drive(855.76, 2192.45, 4.42, true);
    drive(873.94, 2190.2, 4.26);
    drive(891.08, 2195.8, 4.03);
    drive(908.73, 2193.7, 3.34);
  }
}
