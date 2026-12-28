import type { CityTile, GroundSheet } from "./types.ts";
import type { FrontageMesh, Frontage } from "./king-student-mesh.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import { numberPlate } from "./kitchener-houses.ts";

type Shop = (
  faces: Frontage[],
  m: FrontageMesh,
  ring: number[][],
  road: GroundSheet,
) => number;
const black = 0x282723,
  limestone = 0xd8c9aa;

function millWindow(
  f: Frontage,
  u: number,
  y: number,
  w: number,
  h: number,
  skin = "panes",
) {
  const l = u - w / 2,
    r = u + w / 2;
  f.panel(l - 0.075, r + 0.075, y - 0.07, y + h + 0.08, black, 0.029);
  f.panel(l, r, y, y + h, skin, 0.048, 0xb5b6b2);
  f.box(l - 0.14, r + 0.14, y - 0.135, y - 0.011, 0, 0.147, "stone", limestone);
  f.panel(l - 0.13, r + 0.13, y + h + 0.047, y + h + 0.278, "stone", 0.067);
}
function walls(faces: Frontage[], h: number, skin: string, cap: number) {
  for (const f of faces) {
    const w = f.length;
    f.bays(0, w, -0.065, h, Math.ceil(w / 4.6), Math.round(h / 3.9), skin);
    f.panel(0, w, -0.03, 0.36, "base", 0.018);
    f.panel(0, w, h - 0.124, h, cap, 0.02);
  }
}
const smileTiger: Shop = (faces, m, ring, road) => {
  const h = 9.32;
  walls(faces, h, "brick", black);
  m.cap(ring, h, "roof", 0xa49d92);
  const f = faces[8],
    w = f.length;
  f.box(2.37, w - 2.37, 8.9, 9.77, -0.4, 0.035, "brick", undefined, true);
  f.box(2.29, w - 2.29, 9.71, 9.86, -0.47, 0.144, black, undefined, true);
  f.box(-0.06, w + 0.06, 8.68, 8.84, 0, 0.215, "brick", 0x864934);
  for (let x = 0.17; x < w - 0.12; x += 0.32)
    f.panel(x, x + 0.153, 8.46, 8.69, 0x884938, 0.1);
  for (const u of [0.24, 2.34, w - 2.34, w - 0.24]) {
    f.box(u - 0.16, u + 0.16, 0.04, 8.71, 0, 0.114, "brick");
    f.box(u - 0.22, u + 0.22, 8.28, 8.53, 0.078, 0.17, "brick");
  }
  for (const u of [1.27, 3.69, 5.51, 7.33, 9.75])
    millWindow(f, u, 5.52, 1.09, 2.31, "tall");
  for (const u of [1.27, 9.75]) millWindow(f, u, 0.61, 1.22, 2.63, "glass");
  f.box(2.56, 8.46, 0.06, 3.44, 0, 0.098, black);
  f.panel(2.68, 8.34, 0.37, 3.26, "cafe", 0.12);
  for (const u of [4.5, 6.52])
    f.box(u - 0.045, u + 0.045, 0.31, 3.34, 0.116, 0.173, black);
  f.box(0.062, w - 0.062, 3.36, 4.93, 0.01, 0.232, black);
  f.box(0, w, 4.88, 5.025, 0.004, 0.368, 0x39352e);
  f.panel(1.99, w - 1.99, 3.46, 4.84, "roasters", 0.253);
  f.box(0.32, 2.46, 0.45, 0.52, 0.25, 0.77, "board", black, true);
  for (const x of [0.48, 2.26])
    f.box(x - 0.069, x + 0.069, 0.017, 0.46, 0.31, 0.714, black, black, true);
  f.stop(0.4, 2.36, 0.52, 0.228, -0.15, 0.52);
  const side = faces[7];
  for (const u of [2.19, 6.03, 9.87, 13.71, 17.55]) {
    millWindow(side, u, 5.31, 2.44, 2.35);
    if (u !== 9.87) millWindow(side, u, 0.84, 2.61, 2.61, "cafe");
  }
  side.panel(8.57, 11.17, 0.042, 3.19, "shopDoor", 0.069);
  side.box(7.73, 12, 3.49, 3.77, 0.025, 2.24, "board", 0x79533a);
  for (const x of [7.9, 11.83]) {
    side.box(
      x - 0.107,
      x + 0.107,
      0.023,
      3.53,
      1.88,
      2.1,
      0x775235,
      undefined,
      true,
    );
    side.stop(x, x, 1.99, 0.113, -0.1, 3.5);
  }
  numberPlate(side, 9.87, 3.23, 100);
  side.box(13.3, 19.38, 4.23, 4.46, 0, 1.33, black);
  side.panel(13.31, 19.37, 4.451, 5.49, "railing", 1.285, black);
  side.panel(19.37, 13.31, 4.451, 5.49, "railing", 1.285, black);
  for (const u of [13.43, 19.24])
    side.box(u - 0.05, u + 0.05, 0.025, 4.26, 1.154, 1.258, black, black, true);
  for (const u of [13.43, 19.24]) side.stop(u, u, 1.198, 0.055, -0.1, 4.25);
  for (const i of [0, 3, 5, 9]) {
    const r = faces[i],
      n = Math.round(r.length / 4.38);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * r.length) / n;
      for (const y of [1.03, 5.4])
        millWindow(r, u, y, 2.48, 2.13, "millWindow");
    }
  }
  faces[4].panel(3.8, 5.35, 0.03, 2.52, "service", 0.043);
  for (const u of [7.54, 21.7, 29.5]) {
    faces[9].box(
      u,
      u + 2.16,
      h - 0.024,
      h + 0.76,
      -6.5,
      -4.92,
      "ribs",
      0x797979,
      true,
    );
    faces[9].panel(u + 0.09, u + 2.07, h + 0.08, h + 0.67, "vent", -4.88);
  }
  road.polygon(
    [
      [3018.38, 3375.47],
      ring[9],
      ring[8],
      ring[7],
      ring[6],
      ring[5],
      ring[4],
      [3050.78, 3402.34],
      [3018.27, 3401.03],
    ],
    0.013,
  );
  return h;
};

const studios: Shop = (faces, m, ring, road) => {
  const h = 6.78;
  walls(faces, h, "flutes", black);
  m.cap(ring, h, "roof", 0x585658);
  const f = faces[8],
    x = f.length * 0.5;
  f.panel(x - 1.34, x + 1.34, 0.042, 2.74, "double", 0.046);
  f.box(x - 2.13, x + 2.13, 2.81, 3.07, 0, 1.58, black);
  numberPlate(f, x, 2.83, 108, 1.603);
  for (const u of [x - 3.35, x + 3.35])
    f.panel(u - 0.92, u + 0.92, 1.04, 2.38, "pair1", 0.048);
  f.bays(0.78, f.length - 0.78, 4.14, 5.72, 4, 1, "pair2", 0.035);
  for (const i of [0, 2, 4, 5, 6, 7, 9, 10]) {
    const side = faces[i],
      w = side.length,
      n = Math.round(w / 4.1);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * w) / n;
      side.panel(u - 1.16, u + 1.16, 4.19, 5.57, "paired", 0.039);
      if ((i === 7 || i === 9) && j === 1) {
        side.panel(u - 0.75, u + 0.75, 0.04, 2.53, "service", 0.047);
        side.box(u - 1.12, u + 1.12, 2.56, 2.85, 0, 1.05, black);
      } else if (i !== 6 || j % 2 === 0)
        side.panel(u - 1.07, u + 1.07, 1.19, 2.59, "pair2", 0.05);
    }
  }
  for (const u of [4, 10, 22])
    faces[6].box(
      u,
      u + 1.15,
      h - 0.02,
      h + 0.84,
      -5.4,
      -4.22,
      "ribs",
      0x8a8a84,
      true,
    );
  road.polygon(
    [[3019.29, 3296], ring[10], ring[9], ring[8], ring[7], [3019.4, 3339.2]],
    0.013,
  );
  return h;
};

const church: Shop = (faces, m, ring) => {
  const h = 4.54,
    cap = 0x324437;
  walls(faces, h, "brick", cap);
  m.cap(ring, h);
  const f = faces[0];
  f.box(1.93, 6.69, -0.013, 5.16, -0.27, 0.325, "brick", undefined, true);
  f.box(1.84, 6.78, 5.12, 5.27, -0.34, 0.412, cap, undefined, true);
  f.panel(1.95, 6.67, 0.04, 0.78, "foundation", 0.363);
  for (const x of [3.18, 5.43]) {
    f.panel(x - 0.888, x + 0.888, 1.02, 3.14, 0xeae6dc, 0.372);
    f.panel(x - 0.82, x + 0.82, 1.12, 3.05, "pair1", 0.39);
    f.box(x - 0.973, x + 0.973, 0.933, 1.06, 0.321, 0.51, "stone");
  }
  for (const x of [0.976, 7.634]) {
    f.panel(x - 0.607, x + 0.607, 0.026, 2.49, "doorPair", 0.065);
    f.box(x - 0.82, x + 0.82, 2.56, 2.69, 0, 1.04, cap);
    f.deck(x - 0.817, x + 0.817, 0, 1.39, 0.066, "sill");
  }
  numberPlate(f, 4.3, 3.68, 155, 0.35);
  for (const i of [5, 8, 9]) {
    const r = faces[i],
      n = Math.round(r.length / 3.64);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * r.length) / n;
      if (i === 9 && Math.abs(u - 9.15) < 1.34)
        r.panel(u - 0.78, u + 0.78, 0.04, 2.5, "doorPair", 0.047);
      else millWindow(r, u, 1.68, 1.4, 1.41, "pair2");
    }
  }
  return 5.23;
};

const workshop: Shop = (faces, m, ring) => {
  const h = 4.24;
  walls(faces, h, "ribs", black);
  m.cap(ring, h, "roof");
  for (const i of [1, 3]) {
    const f = faces[i];
    for (let j = 0; j < 10; j++) {
      const u = ((j + 0.5) * f.length) / 10;
      if (i === 1 && j === 4)
        f.panel(u - 0.79, u + 0.79, 0.036, 2.5, "service", 0.052);
      else f.panel(u - 1.29, u + 1.29, 1.4, 3.21, "industrial", 0.058);
    }
  }
  faces[0].panel(2.34, 8.95, 0.042, 3.68, "garage", 0.054);
  return h;
};

const annex: Shop = (faces, m) => {
  const h = 3.81;
  walls(faces, h, "siding", 0xeee9da);
  const ridge = (i: number) => faces[i].point(faces[i].length / 2);
  for (const i of [1, 3]) {
    const f = faces[i],
      w = f.length;
    m.quad(
      f.point(-0.18, 0.24),
      f.point(w + 0.18, 0.24),
      ridge(i === 1 ? 0 : 2),
      ridge(i === 1 ? 2 : 0),
      h,
      6.35,
      "shingle",
      0x959795,
    );
    f.bays(1.24, w - 1.24, 1.22, 2.35, 5, 1, "pair1", 0.031);
  }
  for (const i of [0, 2]) {
    const f = faces[i],
      w = f.length;
    f.panel(0, w * 0.5, h, [6.35, h], "siding");
    f.panel(w * 0.5, w, h, [h, 6.35], "siding");
    f.panel(1.43, 3.93, 1.21, 2.56, "pair1", 0.052);
    f.panel(w - 3.93, w - 1.43, 1.21, 2.56, "pair2", 0.052);
  }
  const side = faces[1];
  side.panel(6.83, 8.29, 0.041, 2.58, "redDoor", 0.068);
  side.box(6.24, 8.86, 2.61, 2.84, 0, 1.08, 0xe7dfd1);
  faces[3].panel(6.94, 8.27, 0.042, 2.54, "redDoor", 0.064, 0xffc38f);
  return 6.35;
};

const sites: Record<string, LotRow<Shop>[]> = {
  "7_7": [[3011.3, 3073.8, church]],
  "7_8": [
    [3033.1, 3295.8, studios],
    [2981.5, 3366.7, workshop],
    [3068.5, 3378, smileTiger],
    [3046.6, 3403.5, annex],
  ],
};
export function ahrensStreet(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  m: FrontageMesh,
  road: GroundSheet,
) {
  if (!sites[key]) return;
  const limits = new Map<number, number>();
  const id = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, sites, (draw, ring, row) => {
    const faces = ring.map((p, i) => m.face(ring[(i + 1) % ring.length], p));
    const top = draw(faces, m, ring, road);
    for (const [x, z] of ring) limits.set(id(x, z), top);
    modeled.add(row);
    return false;
  });
  return (lines: number[][]) => {
    for (const edge of lines) {
      const top = limits.get(id(edge[0], edge[1]));
      if (top !== undefined) edge[6] = top;
    }
  };
}
