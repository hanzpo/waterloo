import type { LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { asphalt } from "./king-weber-lots.ts";
import type { GroundSheet, Point, TownTile } from "./types.ts";
import { weberDwelling, type Home } from "./weber-houses.ts";

const homes: Home[] = [
  [2112.3, 523.8, 0, 0.5, "brick", "brick", "flat", "walkup"],
  [2161.2, 542.4, 1, 0.25, "clinker", "brick", "slate", "single"],
  [2176.4, 543.3, 1, 0.5, "redHouse", "planks", "brown", "bungalow"],
  [2194.3, 544.2, 1, 0.375, "brick", "whiteBoard", "gable", "bungalow"],
  [2208.9, 543.9, 1, 0.375, "buffMortar", "buff", "brown", "bungalow"],
  [2226, 544, 1, 0.375, "clinker", "clinker", "brown", "bungalow"],
  [2241.2, 544.4, 1, 0.375, "brick", "planks", "gable", "bungalow"],
  [2257.4, 543, 1, 0.375, "redHouse", "whiteBoard", "brown", "bungalow"],
  [2197.7, 589.6, 3, 0.375, "buffMortar", "brick", "brown", "bungalow"],
  [2213.7, 589.3, 3, 0.375, "clinker", "whiteBoard", "slate", "porch"],
  [2227, 589.5, 0, 0.375, "brick", "planks", "gable", "bungalow"],
  [2268.5, 591.7, 2, 0.5, "buffMortar", "buff", "gable", "bungalow"],
];

export const marshallRows = {
  "5_1": homes.map(([x, z]): LotRow<typeof marshall> => [x, z, marshall]),
};

function sidewalk(x: number, south: boolean) {
  return south
    ? 579.6 + (x - 2144.3) * 0.00878
    : 563.4 + (x - 2143.2) * 0.00546;
}

function deckRails(
  detail: FrontageMesh,
  f: Frontage,
  u: number,
  painted: boolean,
) {
  const color = painted ? 0xedece5 : 0x987358;
  for (const side of [-1, 1]) {
    const a = u + side * 0.95;
    const rail = detail.face(f.point(a, 1.34), f.point(a, 2.46));
    rail.box(0, rail.length, 0.94, 1.02, -0.054, 0.054, color, color, true);
    rail.box(0, rail.length, 0.17, 0.22, -0.034, 0.034, color, color, true);
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) * rail.length) / 6;
      const post = i === 0 || i === 5;
      const r = post ? 0.045 : 0.023;
      rail.box(
        x - r,
        x + r,
        post ? 0.026 : 0.22,
        0.94,
        -r,
        r,
        color,
        color,
        true,
      );
    }
    detail.collision(f.point(a, 1.34), f.point(a, 2.46), 0.05, 0, 1.02);
  }
  f.box(u - 1.07, u + 1.07, 0.03, 0.103, 1.41, 2.53, "base", "planks");
}

function carport(f: Frontage) {
  f.box(7.07, 12.31, 2.52, 2.78, 0.005, 5.48, 0xf2efe6, "planks", true);
  f.deck(7.07, 12.31, 0.005, 5.48, 2.8, "roof", 0x656867);
  for (const u of [7.32, 12.06]) {
    f.box(
      u - 0.09,
      u + 0.09,
      0.02,
      2.52,
      5.11,
      5.29,
      0xede9dd,
      undefined,
      true,
    );
    f.stop(u, u, 5.2, 0.1, 0, 2.52);
  }
}

function marshall(
  main: FrontageMesh,
  detail: FrontageMesh,
  residential: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const house = homes.find(([a]) => a === x)!;
  const [, , edge, fraction] = house;
  const street = x === 2161.2 ? 2 : x === 2227 || x === 2268.5 ? 3 : edge;
  weberDwelling(main, detail, residential, ring, house, street);
  const f = residential.face(ring[(edge + 1) % ring.length], ring[edge]);
  const u = f.length * fraction;
  const door = f.point(u);
  if (x === 2208.9 || x === 2226) {
    deckRails(detail, f, u, x === 2226);
    if (x === 2208.9)
      f.panel(u - 1.16, u + 1.16, 0.08, 2.48, "planks", 0.013, 0xa53c32);
    else f.bays(u + 1.25, f.length, 0.78, 3.21, 2, 1, "whiteBoard", 0.009);
  }
  if (x === 2227) {
    const front = residential.face(ring[0], ring[3]);
    front.bays(
      0,
      front.length,
      0.78,
      3.21,
      3,
      1,
      "whiteBoard",
      0.009,
      0xfff3db,
    );
    f.panel(u - 0.565, u + 0.565, 0.067, 2.288, "woodDoor", 0.067, 0x4d535b);
    carport(f);
  }
  const px = x === 2197.7 ? 2194 : door[0];
  let to: Point;
  if (x === 2112.3) to = [2119.2, 530.9];
  else if (x === 2227) to = [2233.3, 596.9];
  else if (x === 2268.5) to = [2251.7, 600.6];
  else to = [px, sidewalk(px, edge === 3) + (edge === 3 ? 0.8 : -0.8)];
  const path = residential.face(door, to);
  const n = Math.ceil(path.length / 1.65);
  const half = x === 2112.3 ? 1 : 0.66;
  for (let i = 0; i < n; i++)
    path.deck(
      (path.length * i) / n,
      (path.length * (i + 1)) / n,
      -half,
      half,
      0.046,
      "apron",
    );
  if (x === 2161.2) driveways(main, road);
}

function driveways(main: FrontageMesh, road: GroundSheet) {
  function drive(l: number, r: number, end: number, concrete = false) {
    const south = end > 572;
    const dir = south ? 1 : -1;
    const curb = (x: number) => 572 + dir * 3.98 + (x - 2145.3) * 0.0021;
    const walk = (x: number, side: number) =>
      sidewalk(x, south) + side * dir * 0.8;
    const strip = [
      [l, walk(l, 1)],
      [r, walk(r, 1)],
      [r, end],
      [l, end],
    ];
    if (concrete) main.cap(strip, 0.038, "concrete", 0xd5d3cf);
    else road.polygon(strip, asphalt);
    main.cap(
      [
        [l, walk(l, -1)],
        [r, walk(r, -1)],
        [r + 0.44, curb(r)],
        [l - 0.44, curb(l)],
      ],
      0.038,
      "concrete",
      0xd5d3cf,
    );
  }
  drive(2161.68, 2164.48, 538);
  drive(2176.92, 2180.72, 539);
  drive(2194.7, 2197.8, 555.5, true);
  drive(2209.32, 2212.45, 538);
  drive(2226.3, 2229.3, 556.6);
  drive(2240.1, 2243.2, 556.5, true);
  drive(2257.95, 2260.92, 540);
  drive(2181.5, 2184.55, 605);
  drive(2198.9, 2201.6, 601, true);
  drive(2214.8, 2217.7, 589.1);
}

export function marshallDrives(key: string, town: TownTile): TownTile {
  if (key !== "5_1" || !town.drives) return town;
  return {
    ...town,
    drives: town.drives.filter(([, , p]) => {
      const x = 2000 + p[0] / 50,
        z = 400 + p[1] / 50;
      return !(
        (x > 2165 && x < 2250 && z > 552 && z < 569) ||
        (x > 2192 && x < 2210 && z > 576 && z < 591)
      );
    }),
  };
}
