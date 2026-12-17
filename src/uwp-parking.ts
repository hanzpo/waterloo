import type { Matrix4 } from "three";
import { seagramPoint } from "./seagram-east.ts";
import { eastGrade } from "./east-grade.ts";
import { axlePlane, parkOnSlope } from "./parking-grade.ts";

// First divider at the aisle, direction along the row, bay width,
// number of stalls, signed depth (the shallow row is parallel parking).
export const uwpRows: Record<string, number[]> = {
  rail: [468.05, 240.95, -1.124, 2.642, 36, 5.526],
  parallel: [476.08, 240.48, -1.124, 6.04, 14, -2.352],
  laurel: [478.28, 226.58, 0.451, 2.659, 9, 5.457],
  wilmot: [549.18, 202.62, 0.147, 2.666, 6, 5.503],
  centre: [582.31, 269.71, -1.371, 2.724, 13, 5.75],
  visitor: [664.98, 199.59, -1.565, 2.742, 6, -6.102],
  commons: [551.73, 312.32, 0.2, 2.688, 11, 5.746],
};

export function bayPoint(
  [x, z, a, w]: number[],
  i: number,
  d: number,
): [number, number] {
  return [
    x + i * w * Math.cos(a) + d * Math.sin(a),
    z - i * w * Math.sin(a) + d * Math.cos(a),
  ];
}

const silver = 0xacb3b7,
  black = 0x22252b,
  red = 0x9c252e,
  pearl = 0xdcdedb,
  navy = 0x293a55,
  teal = 0x366162,
  grey = 0x53585e;

// Vehicle locations are chosen from the two aerial views. Leave open
// bays around the visitor signs and alongside the accessible parking.
const active = {
  rail: [
    [0, 1, black],
    [1, 0, red],
    [3, 0, grey],
    [4, 1, navy],
    [6, 0, pearl],
    [10, 1, silver],
    [12, 0, grey],
    [14, 0, teal],
    [15, 1, pearl],
    [17, 1, pearl],
    [18, 0, black],
    [21, 0, navy],
    [22, 1, silver],
    [23, 0, black],
    [24, 1, pearl],
    [26, 0, red],
    [28, 0, silver],
    [31, 1, grey],
    [34, 0, black],
  ],
  parallel: [
    [0, 0, pearl],
    [2, 1, pearl],
    [3, 0, grey],
    [5, 1, black],
    [6, 0, silver],
    [9, 0, navy],
    [11, 1, black],
    [13, 0, red],
  ],
  laurel: [
    [0, 0, pearl],
    [1, 0, silver],
    [2, 0, red],
    [3, 1, black],
    [4, 0, pearl],
    [7, 1, grey],
  ],
  wilmot: [
    [0, 1, silver],
    [1, 0, black],
    [2, 0, pearl],
    [4, 0, red],
    [5, 1, grey],
  ],
  centre: [
    [0, 1, grey],
    [1, 0, navy],
    [2, 0, black],
    [6, 0, grey],
    [7, 1, pearl],
    [8, 0, pearl],
    [10, 1, silver],
    [11, 0, black],
  ],
  visitor: [
    [2, 1, black],
    [3, 0, pearl],
  ],
  commons: [
    [0, 0, grey],
    [2, 1, silver],
    [3, 0, black],
    [5, 0, pearl],
    [8, 0, teal],
    [10, 1, pearl],
  ],
};

export function uwpBays() {
  const bays = [[], []];
  for (const [name, occupied] of Object.entries(active)) {
    const row = uwpRows[name];
    for (const [i, body, colour] of occupied) {
      const [x, z] = bayPoint(row, i + 0.5, row[5] * 0.5);
      const a = name === "parallel" ? row[2] + Math.PI * 0.5 : row[2];
      parkOnSlope(bays, body, x, z, a + (i % 3 === 1 ? Math.PI : 0), colour);
    }
  }
  return bays;
}

// Divider stations in Seagram coordinates. Rows follow the long buildings
// except for the parking strip between the rail corridor and Waterloo.
const across = -Math.PI / 2;
function row(
  u: number,
  v: number,
  angle: number,
  spacing: number,
  n: number,
  depth: number,
): [number, number, number, number, number, number] {
  return [...seagramPoint(u, v), angle + 0.20718, spacing, n, depth];
}
// prettier-ignore
export const courtRows: Record<string, [number, number, number, number, number, number]> = {
  west: row(-27.73,-89.93,-1.322,2.731,24,5.64),
  south: row(44.37,-22.33,0,2.771,9,-5.62),
  gallery: row(70.34,-120.91,across,2.779,13,5.43),
  westBank: row(85.55,-85.92,across,2.721,24,5.39),
  eastBank: row(93.05,-94.06,across,2.739,23,-5.57),
  southBeck: row(82.98,-102.61,0,2.748,17,5.38),
  northBeck: row(98.27,-109.91,0,2.759,4,-5.55),
  north: row(125.9,-109.91,0,2.712,10,-5.55),
  northWest: row(160.95,-119.51,across,2.826,3,5.56),
  westA: row(169.09,-148.64,across,2.744,14,-5.53),
  westB: row(180.15,-148.64,across,2.744,14,5.53),
  aisleA: row(187.29,-140.54,across,2.752,11,-5.61),
  aisleB: row(198.51,-140.54,across,2.752,11,5.61),
  eastA: row(205.61,-140.54,across,2.752,11,-5.57),
  eastB: row(218.02,-140.54,across,2.752,11,5.57),
  edge: row(225.61,-136.21,across,2.751,9,-5.26),
  woolwich: row(218.63,-100.66,across,2.731,6,5.58),
  door: row(218.63,-78.85,across,2.728,21,5.58),
  eastCurb: row(225.61,-100.61,across,2.726,29,-5.28),
  end: row(202.01,-38.77,across,2.688,6,5.79),
  commonsNorth: row(57.74,-179.97,0,2.81,14,-5.54),
  commonsSouth: row(56.37,-172.21,0,2.758,10,5.58),
  galleryWest: row(86.12,-164.42,across,2.736,5,5.56),
};

// Keep the broad lot northeast of Woolwich empty. The busiest rows are
// the service side of the Commons, the west walk and the row at Beck.
export function courtBays() {
  const cars: [number, number, number, number, number, number, Matrix4][][] = [
    [],
    [],
  ];
  // The University grade ends at z355 on the level Seagram apron.
  const grade = (x: number, z: number) => eastGrade(x, z) ?? 0;
  const add = (name: string, indexes: number[][]) => {
    const r = courtRows[name];
    for (const [i, paint, body = 0] of indexes) {
      const [x, z] = bayPoint(r, i + 0.5, r[5] * 0.5);
      const angle = r[2] + (i % 3 === 2 ? Math.PI : 0);
      const { slope, height } = axlePlane(x, z, angle, grade);
      cars[body].push([x, z, angle, 0.966, paint, height + 0.032, slope]);
    }
  };
  // prettier-ignore
  {
    add("west",[[0,black],[2,grey],[3,pearl,1],[4,pearl],[5,silver,1],[7,black],[8,grey],[10,navy,1],[11,black]]);
    add("south",[[0,navy],[3,silver],[6,red],[7,grey]]);
    add("gallery",[[0,pearl],[1,grey],[2,pearl],[4,silver],[6,black],[7,grey,1],[8,black],[9,pearl,1],[10,grey]]);
    add("westBank",[[0,grey],[1,pearl],[7,pearl,1]]);
    add("eastBank",[[1,silver],[21,pearl]]);
    add("southBeck",[[1,pearl],[4,silver],[5,black],[7,navy],[10,grey,1]]);
    add("northBeck",[[0,pearl],[2,black],[3,navy,1]]);
    add("door",[[13,black],[19,pearl]]);
    add("eastCurb",[[10,silver]]);
    add("commonsNorth",[[2,grey],[3,black],[5,pearl],[8,pearl]]);
    add("commonsSouth",[[0,pearl,1],[1,pearl],[3,grey],[5,navy],[6,red],[8,black]]);
  }
  return cars;
}
