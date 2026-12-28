import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import {
  frontageMesh,
  type FrontageMesh,
  type Frontage,
} from "./king-student-mesh.ts";
import { weberMesh } from "./king-weber.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";
import { weberDwelling, weberHomeMesh, type Home } from "./weber-houses.ts";
import { bridgeportBays } from "./weber-bridgeport-parking.ts";
import images from "./weber-bridgeport-signs.json" with { type: "json" };

const charcoal = 0x2b2d30,
  silver = 0xb2b3b3,
  ivory = 0xefece5,
  red = 0xd92227;

type Shop = [
  height: number,
  entrance: number,
  fraction: number,
  skin: string,
  tint: number,
];
const sites: Record<string, LotRow<Shop | Home>[]> = {
  "5_2": [[2283, 1138.6, [7.45, 2, 0.5, "panels", 0xffedcd]]],
  "5_3": [
    [2189.3, 1256.7, [5.8, 2, 0.45, "cladding", 0xb5b9ba]],
    [2273.9, 1247.3, [4.73, 2, 0.5, "panels", 0xfaf9f5]],
    [2285, 1270, [5.26, 2, 0.4375, "brickShop", 0xe4cbc4]],
    [2228.3, 1293.5, [3.58, 0, 0.25, "cladding", 0xbfb8aa]],
    [2212.1, 1310, [4.77, 1, 0.5, "brickShop", 0xc5c3bc]],
    [2234, 1320.7, [4.21, 0, 0.5, "brickShop", 0xeae0cf]],
    [2223, 1346.3, [5.28, 2, 5 / 12, "panels", 0xf3eee4]],
    [2289.5, 1333.3, [2.93, 3, 0.5, "siding", 0xd9d6cc]],
    [2297.8, 1351, [2.86, 3, 0.5, "siding", 0xcdcbc4]],
    [
      2282.3,
      1334.2,
      [2282.3, 1334.2, 3, 0.5, "brick", "whiteBoard", "gable", "porch"],
    ],
    [
      2283.2,
      1346.8,
      [2283.2, 1346.8, 4, 0.25, "buff", "planks", "slate", "single"],
    ],
    [
      2292.6,
      1360.2,
      [2292.6, 1360.2, 2, 0.5, "clinker", "clinker", "brown", "pair"],
    ],
    [
      2291.9,
      1375.9,
      [2291.9, 1375.9, 2, 0.5, "brick", "brick", "brown", "porch"],
    ],
    [
      2295.7,
      1392.5,
      [2295.7, 1392.5, 2, 0.375, "buff", "planks", "gable", "bungalow"],
    ],
    [
      2299.6,
      1409.5,
      [2299.6, 1409.5, 9, 0.5, "clinker", "planks", "slate", "porch"],
    ],
  ],
};

function paving(road: GroundSheet, north: boolean) {
  if (north) {
    road.polygon(
      [
        [2226.2, 1152.6],
        [2282.7, 1138.9],
        [2294.6, 1193.5],
        [2284.6, 1199.8],
        [2285.6, 1208],
        [2279.2, 1208.7],
        [2278.3, 1204.96],
        [2245.1, 1207.19],
        [2238.4, 1202.12],
        [2228.64, 1159.51],
        [2227.55, 1159.9],
      ],
      asphalt,
    );
    return;
  }
  road.polygon(
    [
      [2170.1, 1232.1],
      [2198.8, 1231.34],
      [2199, 1234.12],
      [2203.1, 1234],
      [2203, 1231.22],
      [2211.7, 1230.98],
      [2217.84, 1234.81],
      [2246.1, 1363.9],
      [2254.21, 1398.3],
      [2258.69, 1426.1],
      [2231.61, 1423.7],
      [2220.9, 1374.92],
      [2206.7, 1353.2],
      [2181.6, 1346.7],
      [2171.7, 1305.6],
      [2165.4, 1302.51],
      [2162.2, 1231.87],
    ],
    asphalt,
  );
  road.polygon(
    [
      [2243.7, 1230.72],
      [2276.9, 1229.13],
      [2295.1, 1274.03],
      [2299.8, 1303.41],
      [2289.3, 1308.7],
      [2261.74, 1305.88],
      [2256.95, 1296.53],
      [2251.77, 1269.41],
    ],
    asphalt,
  );
}

function pole(
  main: FrontageMesh,
  signs: FrontageMesh,
  x: number,
  z: number,
  key: string,
  width: number,
  bottom: number,
  h: number,
) {
  const a = [x, z],
    b = [x + 1, z - 0.213],
    f = main.face(a, b),
    s = signs.face(a, b);
  const r = width / 2;
  for (const u of [-r, r]) {
    f.box(
      u - 0.098,
      u + 0.098,
      -0.08,
      bottom + h + 0.21,
      -0.15,
      0.15,
      "metal",
      silver,
      true,
    );
    f.stop(u, u, 0, 0.15, -0.08, bottom + h + 0.21);
  }
  f.box(
    -r + 0.08,
    r - 0.08,
    bottom - 0.06,
    bottom + h + 0.065,
    -0.122,
    0.122,
    ivory,
    undefined,
    true,
  );
  if (key) {
    s.panel(-r + 0.1, r - 0.1, bottom, bottom + h, key, 0.15);
    s.panel(r - 0.1, -r + 0.1, bottom, bottom + h, key, -0.15);
  }
  if (key === "shoppers") {
    s.panel(-1.26, 1.26, bottom - 0.79, bottom - 0.06, "address", 0.13);
    s.panel(1.26, -1.26, bottom - 0.79, bottom - 0.06, "address", -0.13);
  }
}

function canopy(main: FrontageMesh, f: Frontage, u: number) {
  const point = (i: number) =>
    f.point(u + 4.23 * Math.cos(i), 0.11 + 2.19 * Math.sin(i));
  for (let i = 0; i < 12; i++) {
    const a = point((Math.PI * (i + 1)) / 12),
      b = point((Math.PI * i) / 12);
    main.wall(a, b, 3.67, 4.17, red);
    main.quad(a, b, f.point(u, 0.11), f.point(u, 0.11), 4.17, 4.17, "roof");
    main.quad(b, a, f.point(u, 0.11), f.point(u, 0.11), 3.67, 3.67, ivory);
  }
  for (const side of [-1, 1]) {
    const v = u + side * 3.09;
    const column = (i: number) =>
      f.point(
        v + 0.315 * Math.cos((i * Math.PI) / 5),
        1.13 + 0.315 * Math.sin((i * Math.PI) / 5),
      );
    for (let i = 0; i < 10; i++)
      main.wall(column(i + 1), column(i), 0.039, 3.67, red);
    f.stop(v, v, 1.13, 0.32, -0.05, 3.67);
  }
}

function shop(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  ring: number[][],
  site: Shop,
) {
  const x = ring[0][0];
  const [h, edge, fraction, skin, tint] = site;
  const side = (i: number, m = main) =>
    m.face(ring[(i + 1) % ring.length], ring[i]);
  const f = side(edge),
    u = f.length * fraction;
  const drug = x === 2283;
  const garage = x === 2289.5 || x === 2297.8;
  for (let i = 0; i < ring.length; i++) {
    const a = side(i),
      w = a.length;
    a.bays(
      0,
      w,
      -0.06,
      h,
      Math.ceil(w / 3.71),
      Math.ceil(h / 4.1),
      skin,
      0,
      tint,
    );
    a.panel(0, w, 0.034, drug ? 0.92 : 0.34, "concrete", 0.012, 0xc6c2b7);
    a.panel(0, w, h - 0.17, h, drug ? ivory : charcoal, 0.023);
  }
  main.cap(ring, h, "roof", drug ? 0xf4f1e8 : 0xb2aca3);
  if (garage) {
    side(2, signs).panel(
      0.52,
      side(2).length - 0.52,
      0.04,
      2.42,
      "brown",
      0.052,
    );
    f.panel(u - 0.48, u + 0.48, 0.035, 2.16, "poolDoor", 0.041);
    return;
  }
  for (const [a, b, n] of bridgeportBays[x] ?? [])
    stalls(detail, a, b, n, 5.16);
  const air = side(0, detail);
  if (air.length > 7) {
    for (let v = 4.36; v < air.length - 2; v += 10.8) {
      air.box(
        v - 0.72,
        v + 0.72,
        h - 0.05,
        h + 0.79,
        -4.13,
        -2.9,
        "louver",
        "metal",
        true,
      );
      air.deck(v - 0.56, v + 0.56, -4.01, -3.02, h + 0.812, "louver");
    }
  }
  function badge(
    i: number,
    key: string,
    c: number,
    w: number,
    y: number,
    height: number,
    depth = 0.22,
    frame = charcoal,
  ) {
    const a = c - w / 2,
      b = c + w / 2;
    side(i).box(
      a - 0.052,
      b + 0.052,
      y - 0.057,
      y + height + 0.057,
      0.023,
      depth,
      frame,
    );
    side(i, signs).panel(a, b, y, y + height, key, depth + 0.019);
  }
  function bay(i: number, c: number, w: number, height: number) {
    const t = side(i);
    t.box(
      c - w / 2 - 0.09,
      c + w / 2 + 0.09,
      0.035,
      height + 0.09,
      0,
      0.075,
      charcoal,
    );
    side(i, signs).panel(c - w / 2, c + w / 2, 0.041, height, "garage", 0.09);
  }
  if (x === 2234) {
    const s = side(edge, signs);
    s.panel(0.23, u - 0.87, 0.84, 2.65, "brown", 0.054);
    f.panel(0.31, u - 0.95, 0.95, 2.51, "glass", 0.072);
    s.panel(u - 0.57, u + 0.57, 0.042, 2.38, "redDoor", 0.061);
    s.panel(u + 0.64, u + 1.19, 1.24, 2.81, "service", 0.043);
    s.panel(u + 1.33, f.length - 0.31, 0.033, 2.88, "brown", 0.05);
    badge(edge, "red", u, 8.13, 3.13, 0.89, 0.15);
    side(1).panel(7.91, 10.78, 0.056, 2.71, "poolDoor", 0.04);
    return;
  }
  f.deck(0.03, f.length - 0.03, 0, drug ? 1.75 : 1.21, apron, "paving");
  if (drug) {
    const l = u - 12.43,
      r = u + 12.43;
    storefront(f, l, r, 2.52, 15, 7, 0.037);
    f.bays(l, r, 2.55, 3.67, 15, 1, "glass", 0.034, 0xd4dbd8);
    for (let i = 0; i <= 15; i++) {
      const v = l + (i * (r - l)) / 15;
      f.panel(v - 0.034, v + 0.034, 0.043, 3.72, ivory, 0.067);
    }
    f.box(u - 9.09, u + 9.09, 4.85, 8.43, -0.95, 0.31, red, red, true);
    f.box(u - 9.27, u + 9.27, 8.31, 8.59, -1.12, 0.43, ivory, undefined, true);
    side(2, signs).panel(u - 6.89, u + 6.89, 5.08, 8.14, "shoppers", 0.34);
    canopy(main, f, u);
    badge(1, "shoppers", 17.1, 10.6, 4.45, 2.37, 0.22, red);
    side(1).bays(6.41, 23.17, 0.62, 3.56, 9, 1, "glass", 0.041);
    side(3).panel(12.3, 13.51, 0.033, 2.42, "poolDoor", 0.042);
    pole(main, signs, 2234.32, 1156.45, "shoppers", 4.81, 4.29, 1.32);
    return;
  }
  if (x === 2189.3) {
    f.panel(u - 0.69, u + 0.69, 0.041, 2.52, "entry", 0.044);
    const east = side(0);
    storefront(east, 0.35, 17.79, 3.28, 9, 4);
    east.deck(0.15, 17.91, 0, 1.14, apron, "paving");
    east.bays(0.02, 18.06, 3.26, 6.19, 8, 1, "flutes", 0.11, 0xe0e2e2);
    east.box(0.03, 18.01, 3.21, 3.37, 0, 0.85, charcoal);
    main.quad(
      east.point(0, 0.94),
      east.point(18.06, 0.94),
      east.point(18.06, -6.32),
      east.point(0, -6.32),
      6.37,
      5.84,
      "panels",
      0x92999b,
    );
    east.panel(0, 18.06, 6.15, 6.39, silver, 0.94);
    badge(0, "sg", 8.98, 12.1, 3.93, 1.5, 0.31);
    for (const v of [21.44, 26.45]) bay(0, v, 3.31, 3.62);
    const flag = main.face([2218.92, 1256.44], [2219.15, 1257.42]);
    flag.box(
      -0.061,
      0.061,
      -0.06,
      8.52,
      -0.061,
      0.061,
      "metal",
      undefined,
      true,
    );
    flag.stop(0, 0, 0, 0.08, -0.1, 8.52);
    const s = signs.face(flag.point(0), flag.point(1));
    s.panel(0.052, 2.82, 6.88, 8.26, "flag", 0.018);
    s.panel(2.82, 0.052, 6.88, 8.26, "flag", -0.018);
    return;
  }
  if (x === 2273.9) {
    f.box(0.015, f.length - 0.015, 3.56, 4.71, 0.005, 0.34, charcoal);
    side(3).panel(0.01, side(3).length - 0.01, 3.56, 4.71, charcoal, 0.043);
    for (const v of [2.27, 6.16, 13.83]) bay(2, v, 3.48, 3.16);
    f.panel(u - 0.54, u + 0.54, 0.04, 2.47, "entry", 0.13);
    side(3).bays(0.64, 8.73, 0.46, 3.15, 5, 1, "glass", 0.048);
    pole(main, signs, 2248.76, 1234.04, "tricity", 3.88, 3.41, 1.31);
    return;
  }
  if (x === 2285) {
    storefront(f, u - 5.13, u + 5.13, 2.97, 7, 3);
    f.box(0, f.length, 3.13, 5.08, 0.01, 0.47, ivory);
    badge(2, "snugglers", u, 8.07, 3.24, 1.68, 0.55, ivory);
    side(1).bays(4.8, 20.64, 0.47, 2.91, 8, 1, "glass", 0.039);
    badge(1, "snugglers", 12.54, 7.54, 3.22, 1.63, 0.26, ivory);
    return;
  }
  if (x === 2212.1) {
    f.panel(u - 0.61, u + 0.61, 0.04, 2.38, "entry", 0.04);
    for (const v of [2.5, 12.21]) bay(1, v, 3.65, 3.29);
    badge(1, "bac", u, 3.96, 3.38, 1.16, 0.2, ivory);
    badge(0, "bac", 3.95, 5.16, 2.63, 1.49, 0.23, ivory);
    side(2).panel(1.42, 3.86, 0.56, 2.39, "glass", 0.026);
    return;
  }
  if (x === 2228.3) {
    f.panel(u - 0.54, u + 0.54, 0.038, 2.22, "entry", 0.047);
    badge(0, "mcd", 4.55, 4.18, 1.6, 1.71);
    side(1).bays(1.06, 14.8, 0.57, 2.38, 7, 1, "glass", 0.045);
    badge(1, "mcd", 8.51, 2.31, 2.39, 0.92);
    return;
  }
  storefront(f, u - 6.96, u + 6.96, 3.04, 9, 4);
  f.box(0.012, f.length - 0.012, 3.14, 5.17, 0, 0.72, ivory);
  badge(2, "hakim", u, 4.26, 3.27, 1.78, 0.77, ivory);
  const south = side(3);
  storefront(south, 1.28, 14.86, 3.07, 9, 4);
  badge(3, "hakim", 8.22, 4.56, 3.23, 1.83, 0.33, ivory);
  pole(main, signs, 2246.15, 1370.17, "hakim", 3.71, 3.75, 1.54);
}

let material: MeshStandardMaterial;
export function weberBridgeport(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  modeled: Set<number[]>,
): void {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/WeberBridgeport");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.72,
    });
  }
  const main = weberMesh(group, edges),
    detail = weberMesh(group, edges),
    signs = frontageMesh(group, edges, { images, material });
  const homes = key === "5_3" ? weberHomeMesh(group, edges) : undefined;
  paving(road, key === "5_2");
  kingLots(key, data, sites, (site, ring, row) => {
    if (modeled.has(row)) return false;
    if (site.length === 8) {
      const [x, , edge, door] = site;
      const roof =
        x === 2299.6
          ? [ring[0], ring[9], ring[10], ring[11]]
          : x === 2283.2
            ? [ring[0], ring[1], ring[2], ring[5]]
            : ring;
      weberDwelling(
        main,
        detail,
        homes!,
        ring,
        site,
        x === 2299.6 ? 10 : x === 2283.2 ? 4 : 2,
        roof,
      );
      const f = homes!.face(ring[(edge + 1) % ring.length], ring[edge]);
      const u = f.length * door;
      const p = f.point(u);
      const dist =
        edge === 2 || edge === 4
          ? p[0] - (2261.2 + (p[1] - 1321.2) * 0.219) - 0.93
          : x === 2299.6
            ? 5.74
            : 4.69;
      f.deck(u - 0.63, u + 0.63, 0, dist, 0.046, "apron");
    } else shop(main, detail, signs, ring, site);
    modeled.add(row);
    return false;
  });
  main.finish("Weber at Bridgeport");
  signs.finish("Weber at Bridgeport signs");
  homes?.finish("Weber at Erb homes");
  const trim = detail.finish("Weber at Bridgeport fixtures");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere!;
    details.push((pos, phone) => {
      trim.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 60 : 120)) ** 2;
    });
  }
}
