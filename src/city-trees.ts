import type { CityTile, StreetTile, TownTile, TreeSpot } from "./types.ts";
import { onPlan } from "./plan.ts";
import { universityHazelPlanting } from "./university-hazel-fronts.ts";
import { brickerPlanting } from "./king-bricker.ts";
import { tibbitsTrees } from "./tibbits-city.ts";
import { rtStationPlanting } from "./rt-station-site.ts";
import { tobyJenkinsPlanting } from "./toby-jenkins-city.ts";
import { rtCommunityPlanting } from "./rt-community-city.ts";
import { wesGrahamPlanting } from "./wes-graham-city.ts";
import { columbiaHallPlanting } from "./columbia-hall-city.ts";
import { evolv1Planting } from "./evolv1.ts";
import { factoryPlanting } from "./factory-square.ts";
import { midtownPlanting } from "./midtown-hospital-city.ts";
import { reserveCitySpace } from "./city-population.ts";
import { boardwalkClear } from "./boardwalk-city.ts";
import {
  boardwalkPlazaLevel,
  boardwalkPlazaPlanting,
} from "./boardwalk-plaza-plan.ts";
import { kingUniversityLevel } from "./king-university.ts";
import { underAird } from "./music-building.ts";
import { laurierLevel } from "./laurier.ts";
import { villageGrade } from "./village-grade.ts";
import * as T from "three";
import { kingFrontageLot } from "./king-frontage-grade.ts";
import { weberLevel } from "./weber-bridge.ts";
import { tileSize, roadWidths, wayID } from "./city-plan.ts";
import { villagePlanting } from "./clv-city.ts";
import { conestogaLot } from "./conestoga-city.ts";
import { inUptown } from "./uptown-floor.ts";
import { columbiaEnd } from "./columbia-ties.ts";
import { seagramPlanting } from "./seagram-east.ts";
import { highwayLevel } from "./king-highway.ts";
import { northfieldLevel } from "./northfield-bridge.ts";
import { farmersMarketLot } from "./farmers-market-grounds.ts";
import { kingGrade } from "./king-floor.ts";
import { streetHeight } from "./ion-uptown-city.ts";
import { parkArea } from "./park-grade.ts";
import { groundY } from "./ground-height.ts";

export const unpack = (list: number[], [ox, oz]: number[]) => {
  const out: number[][] = [];
  for (let i = 0; i < list.length; i += 2)
    out.push([ox + list[i] / 10, oz + list[i + 1] / 10]);
  return out;
};

// University Avenue crosses tile boundaries. The neighbouring tile can own
// the road, so keep the curbs clear even without its detailed street data.
const universityRoad = [
  [1022, 163],
  [1190, 163],
  [1510, 164],
  [1690, 164],
  [1890, 168],
  [2100, 165],
  [2345, 169],
  [2550, 147],
  [2690, 131],
  [2800, 117],
  [2985, 89],
  [2985, 104],
  [2860, 131],
  [2600, 166],
  [2445, 184],
  [2360, 190],
  [2020, 190],
  [1740, 189],
  [1490, 188],
  [1022, 188],
];

// Where no street tree may stand: x from, x to, z from, z to.
const kept = [
  // The long Northfield rail way begins in the neighbouring tile.
  [1598, 2230.4, -2669, -2657],
  [453, 1024, -559, columbiaEnd],
  [469, 497, -567, -559],
  // The avenue has individual tree pits along the measured curbs.
  [642, 1022, 147, 212],
  // Access lanes east of Marsland and behind the Carter walk-ups.
  [2451, 2458, 117, 138],
  [2708, 2744, 171, 189],
  [675, 785, 212, 294],
  [785, 916, 212, 278],
  // Victoria Street driveways and forecourts.
  [-285, -281, 4002, 4015],
  [1246, 1251, 4003, 4009],
  [4390, 4465, 3447, 3483],
  [4400, 4446, 3507, 3540],
  [4470, 4506, 3515, 3558],
];

type Rule = (x: number, z: number) => unknown;
const surveyed: Rule[] = [
  (x, z) => highwayLevel(x, z, 8),
  streetHeight,
  northfieldLevel,
  laurierLevel,
  villageGrade,
  kingGrade,
  kingUniversityLevel,
  boardwalkPlazaLevel,
  (x, z) => weberLevel(x, z, 10),
];
const planned: Rule[] = [
  inUptown,
  underAird,
  conestogaLot,
  parkArea,
  seagramPlanting,
  villagePlanting,
  farmersMarketLot,
  kingFrontageLot,
  boardwalkClear,
];

const reserved = (x: number, z: number) =>
  kept.some(([l, r, n, s]) => x >= l && x < r && z >= n && z < s) ||
  (x >= 1022 &&
    x < 2985 &&
    z > 88 &&
    z < 191 &&
    onPlan(x, z, universityRoad)) ||
  surveyed.some((level) => level(x, z) !== undefined) ||
  planned.some((area) => area(x, z));

type Planting = (spots: TreeSpot[], limit: number) => void;

function weberPlanting(trees: TreeSpot[], paved?: Rule): Planting {
  return (spots, limit) => {
    if (paved)
      for (let i = spots.length - 1; i >= 0; i--)
        if (paved(spots[i][0], spots[i][1])) spots.splice(i, 1);
    // Keep the surveyed frontage ahead of generated woodland on mobile.
    const room = Math.max(0, limit - trees.length);
    if (spots.length > room) spots.length = room;
    spots.push(...trees.slice(0, limit));
  };
}

// The trees of modelled sites, by the tile that they stand in.
const sites: Record<string, Planting[]> = {
  "0_-3": [
    evolv1Planting,
    tobyJenkinsPlanting,
    (spots, limit) => rtStationPlanting(spots, limit, 0),
  ],
  "1_-3": [
    factoryPlanting,
    (spots, limit) => rtStationPlanting(spots, limit, 1),
  ],
  "-1_-3": [wesGrahamPlanting, rtCommunityPlanting],
  "3_1": [brickerPlanting],
  "-6_-2": [columbiaHallPlanting],
  "4_6": [midtownPlanting],
  "5_8": [
    weberPlanting([
      [2332.18, 3252.77, 0.39, 0, 0],
      [2375.2, 3270.02, 0.48, 0, 0],
      [2386.02, 3270.31, 0.46, 0, 0],
    ]),
  ],
  "6_8": [
    weberPlanting([
      [2405.33, 3276.12, 0.47, 0, 0],
      [2405.11, 3282.37, 0.51, 0, 0],
      [2404.89, 3287.71, 0.46, 0, 0],
      [2414.26, 3271.42, 0.5, 0, 0],
      [2425.61, 3271.92, 0.47, 0, 0],
      [2437.23, 3272.21, 0.59, 0, 0],
      [2449.66, 3272.42, 0.57, 0, 0],
      [2461.33, 3272.87, 0.57, 0, 0],
      [2735, 3282.2, 0.35, 0, 0],
      [2739, 3282.3, 0.32, 0, 0],
      [2742, 3282.35, 0.34, 0, 0],
    ]),
  ],
  "7_8": [
    weberPlanting(
      [
        [3086.3, 3276.8, 0.54, 0, 0],
        [3147.7, 3297.1, 0.76, 0, 0],
        [3182.8, 3327.1, 0.97, 0, 0],
      ],
      (x, z) =>
        (x > 3084 && x < 3087 && z > 3275 && z < 3280) ||
        (x > 3131 && x < 3149 && z > 3294 && z < 3300),
    ),
  ],
  "8_8": [
    weberPlanting([
      [3200.4, 3300.5, 0.91, 0, 0],
      [3202.9, 3310.5, 0.57, 0, 2],
    ]),
  ],
  "9_8": [weberPlanting([[3996.4, 3254.3, 0.93, 0, 0]])],
  "10_8": [
    weberPlanting([
      [4007.1, 3262.4, 0.87, 0, 0],
      [4061.9, 3258.8, 0.94, 0, 0],
      [4068.8, 3244.8, 1.07, 0, 0],
    ]),
  ],
  "2_0": [(spots, limit) => universityHazelPlanting(spots, limit, 800)],
  "3_0": [(spots, limit) => universityHazelPlanting(spots, limit, 1200)],
  "4_-3": [
    weberPlanting([
      [1989, -851, 0.63],
      [1987, -843.8, 0.72],
      [1979, -814.3, 0.55],
    ]),
  ],
  "5_-3": [
    weberPlanting([
      [2016.9, -854.2, 0.73],
      [2022.6, -852.4, 0.65],
      [2032.5, -848.5, 0.71, 0, 2],
      [2036.3, -847, 0.66, 0, 2],
      [2040, -846.5, 0.72, 0, 2],
      [2043.8, -845.6, 0.65, 0, 2],
    ]),
  ],
  "4_-2": [
    weberPlanting([
      [1968, -767.8, 0.63],
      [1976.7, -764.8, 0.91],
      [1984, -762, 0.78],
      [1992.6, -755, 0.86],
      [1995.6, -751.4, 0.54],
      [1984.8, -744, 0.8],
    ]),
  ],
  "5_-2": [
    weberPlanting(
      [
        [2022.8, -775.4, 0.73],
        [2026.6, -771.6, 0.66],
        [2011.1, -731, 0.58],
        [2014.3, -720, 0.67],
        [2089, -722, 0.61],
        [2076, -714, 0.81],
        [2067, -666.8, 0.93, 0, 2],
        [2077.2, -672.4, 0.69],
        [2083.5, -673.9, 0.54],
        [2093.5, -678, 0.72],
        [2024.8, -656.3, 0.54],
        [2026.1, -650, 0.62],
        [2054.1, -619, 0.89, 0, 2],
        [2054, -613.4, 0.64],
        [2062.5, -581.2, 0.83, 0, 2],
        [2076.6, -578.5, 0.88, 0, 2],
        [2088, -578.3, 0.73, 0, 2],
        [2092, -578.6, 0.78, 0, 2],
        [2056.8, -572, 1.04],
        [2057.5, -560.7, 0.93],
        [2057.9, -548, 0.71],
        [2063.2, -479.9, 0.7],
        [2073, -475, 0.65],
        [2067.8, -471.3, 0.82, 0, 2],
      ],
      (x, z) =>
        (x >= 2059 && x < 2118 && z > -669 && z < -602) ||
        (x >= 2118 && x < 2220 && z > -693 && z < -583) ||
        (x >= 2192 && x < 2220 && z > -718 && z <= -693) ||
        (x > 2012 && x < 2026 && z > -605 && z < -541),
    ),
  ],
  "4_-1": [
    weberPlanting([
      [1990.1, -398.8, 0.71],
      [1998.5, -297.3, 0.83],
    ]),
  ],
  "5_-1": [
    weberPlanting(
      [
        [2066, -385, 0.41],
        [2067.1, -362.4, 0.46],
        [2067.9, -353, 0.43],
        [2071.7, -259.4, 0.99],
        [2072.6, -249, 1.08],
        [2072, -236.7, 0.91],
        [2018.5, -226.9, 0.69, 0, 2],
        [2041.1, -222.4, 1.2],
        [2042, -158.3, 0.75],
        [2042.8, -149, 0.71],
        [2043.5, -139, 0.56],
        [2086.5, -115, 0.96],
        [2099.4, -115.7, 0.93],
        [2108, -112.5, 0.61, 0, 2],
        [2119.8, -111.6, 0.62, 0, 2],
        [2134, -112.1, 0.84],
        [2050.4, -87.4, 0.87],
        [2051.9, -75, 0.81],
        [2081.4, -89.5, 0.69],
        [2083.1, -83.3, 0.64],
        [2056.7, -35.7, 0.74],
        [2061, -2.1, 0.58],
      ],
      (x, z) =>
        (x > 2000 && x < 2033 && z > -265 && z < -251) ||
        (x > 2040 && x < 2048 && z > -146 && z < -125),
    ),
  ],
  "5_0": [
    (spots, limit) => tibbitsTrees(spots, limit, 5),
    weberPlanting(
      [
        [2040, 31.2, 0.79],
        [2051.8, 30.1, 0.78],
        [2069.2, 57.7, 0.55],
        [2108.8, 83.1, 0.74],
        [2114, 82.1, 0.77],
        [2119.8, 82.4, 0.57],
        [2065.9, 119.9, 0.74],
        [2075, 119, 0.72],
        [2078.7, 133.3, 0.75],
        [2079.1, 140.3, 0.68],
        [2043.7, 237.4, 0.93],
        [2058.6, 331.9, 1.03],
        [2065.3, 336.3, 1.05],
        [2084.8, 341.9, 0.9],
        [2092.8, 339.4, 0.88],
        [2074.5, 335.8, 0.71, 0, 2],
        [2135.7, 287.9, 0.49, 0, 2],
        [2147.5, 287.9, 0.44, 0, 2],
        [2134.2, 301.6, 0.78],
        [2156.6, 340.9, 0.84, 0, 2],
        [2163, 344.5, 0.86, 0, 2],
        [2178.3, 345.8, 0.97],
        [2133.1, 349.4, 0.87],
        [2141.7, 345.4, 0.87],
        [2135, 396.8, 0.68],
        [2148.1, 379.6, 0.62],
        [2150.3, 389.5, 0.77],
      ],
      (x, z) =>
        (x > 2050 && x < 2073 && z > 380 && z < 399) ||
        (x > 2122 && x < 2156 && z > 306 && z < 325) ||
        (x > 2121 && x < 2190 && z > 289 && z < 297) ||
        (x > 2046 && x < 2087 && z > 200 && z < 237),
    ),
  ],
  "4_1": [
    weberPlanting([
      [1916.4, 799.1, 0.93],
      [1930.6, 778.2, 0.97],
      [1938.8, 797.2, 0.91],
      [1954.2, 795.7, 0.85],
      [1971, 793.1, 0.92],
    ]),
  ],
  "4_2": [weberPlanting([[1900, 800.7, 0.97]])],
  "5_1": [
    weberPlanting(
      [
        [2079, 404.4, 0.8],
        [2093.6, 406.3, 0.93],
        [2103.6, 427, 0.64],
        [2086.3, 448.9, 0.82],
        [2043.7, 450.1, 0.92],
        [2138.9, 415, 0.81],
        [2141.7, 420.4, 0.78],
        [2087.7, 520.4, 0.86],
        [2075.6, 521.3, 0.7],
        [2065.2, 521, 0.82],
        [2097.5, 526.1, 0.79],
        [2109.5, 550.8, 0.98],
        [2149.3, 559.6, 0.8],
        [2165.9, 560.1, 0.81],
        [2182.5, 559.8, 1.02],
        [2191.8, 561.2, 0.7],
        [2205.2, 559.5, 0.88],
        [2247.1, 558.8, 1.15],
        [2231.6, 560.2, 0.74, 0, 2],
        [2160.8, 584.1, 0.87],
        [2188.4, 584.5, 0.8],
        [2223.7, 584.4, 0.85],
        [2232, 583.7, 0.89],
        [2120, 598, 0.91],
        [2154, 594, 0.77],
        [2156, 626, 0.87],
        [2157, 647, 0.94],
        [2126, 696, 0.88],
        [2163, 746, 0.93],
        [2028, 766.7, 0.78],
        [2038.6, 764.6, 0.81],
        [2040.8, 790.6, 0.95],
        [2092.3, 761.5, 0.93],
        [2124.9, 657, 0.92],
        [2161.3, 699.1, 0.9],
        [2130.6, 729, 0.89],
      ],
      (x, z) => x > 2152 && x < 2176 && z > 600 && z < 606,
    ),
  ],
  "5_2": [
    weberPlanting([
      [2134, 824, 0.87],
      [2137, 845, 0.88],
      [2168, 809, 0.87],
      [2170, 826, 0.83],
      [2143, 902, 0.91],
      [2120.7, 914.8, 0.82],
      [2111.1, 916.4, 0.84],
      [2105, 918.2, 0.76],
      [2095, 921, 0.86],
      [2090, 920, 0.91],
      [2145.4, 927.1, 0.52],
      [2146.6, 935.7, 0.49],
      [2190, 948, 0.54],
      [2157.3, 976.8, 0.98],
      [2150, 978.7, 0.89],
      [2140.3, 983.2, 1.12],
      [2136.2, 979, 0.92],
      [2129, 984.2, 0.96],
      [2119.6, 984.9, 1.14],
      [2109.6, 991, 0.94],
      [2099, 992.3, 1.03],
      [2203, 979, 0.91],
      [2215.9, 975.6, 0.81],
      [2225, 976.8, 0.79],
      [2233.6, 971, 0.84],
      [2247.5, 974, 0.88],
      [2171.1, 1033, 0.97],
      [2173, 1041.6, 0.77],
      [2219.4, 1064.6, 0.62],
    ]),
  ],
  "6_0": [(spots, limit) => tibbitsTrees(spots, limit, 6)],
  "-8_7": [boardwalkPlazaPlanting],
};

const cell = 3,
  span = Math.ceil(tileSize / cell) + 2;

// A coarse grid of the tile. A cell is busy when a road, a building or
// another tree is in it.
function occupancy([ox, oz]: number[], verge: number[] = []) {
  const busy = new Uint8Array(span * span);
  // Include the lanes and walks from adjacent ways that entered this tile.
  for (let i = 0; i < verge.length; i += 2)
    busy.fill(1, verge[i], verge[i + 1]);
  const at = (x: number, z: number) => {
    const i = Math.floor((x - ox) / cell) + 1,
      j = Math.floor((z - oz) / cell) + 1;
    return i < 0 || j < 0 || i >= span || j >= span ? -1 : i + j * span;
  };
  function mark(x: number, z: number, r: number) {
    for (let dx = -r; dx <= r; dx += cell)
      for (let dz = -r; dz <= r; dz += cell) {
        const k = at(x + dx, z + dz);
        if (k >= 0) busy[k] = 1;
      }
  }
  function box(x0: number, z0: number, x1: number, z1: number) {
    for (let x = x0; x <= x1; x += cell)
      for (let z = z0; z <= z1; z += cell) {
        const k = at(x, z);
        if (k >= 0) busy[k] = 1;
      }
  }
  return {
    mark,
    box,
    free(x: number, z: number) {
      const k = at(x, z);
      return k >= 0 && !busy[k];
    },
    take(x: number, z: number) {
      busy[at(x, z)] = 1;
    },
  };
}

interface Way {
  kind: number;
  line: number[][];
  width: number;
}

function bounds(ring: number[][]) {
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
}

function occupied(
  data: CityTile,
  origin: number[],
  ways: Way[],
  verge: number[] = [],
) {
  const grid = occupancy(origin, verge);
  reserveCitySpace(origin, grid.mark);
  // Rebuilt Laurel Trail forks at Research & Technology station.
  if (origin[0] === 400 && origin[1] === -1200) {
    grid.mark(422.16, -1132.4, 3);
    grid.mark(414.45, -1067.99, 3);
  }
  for (const { line, width } of ways)
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2);
      for (let k = 0; k <= n; k++)
        grid.mark(
          x0 + ((x1 - x0) * k) / n,
          z0 + ((z1 - z0) * k) / n,
          width / 2 + 1.5,
        );
    }
  for (const [, ...flat] of data.b) {
    const [x0, z0, x1, z1] = bounds(unpack(flat, origin));
    grid.box(x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5);
  }
  return grid;
}

// The same test as onPlan. This runs thousands of times a tile, and a copy
// that sees only these rings runs twice as fast as the shared one.
function inside(x: number, z: number, ring: number[][]) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, z0] = ring[j],
      [x1, z1] = ring[i];
    if (z0 > z !== z1 > z && x < x0 + ((x1 - x0) * (z - z0)) / (z1 - z0))
      odd = !odd;
  }
  return odd;
}

// Car parks, plain road ribbons, the surveyed streets and the paving of
// the town. A tree in
// an island stands in a hole of these rings.
function pavement(
  data: CityTile,
  origin: number[],
  widths: number[] | undefined,
  streets: StreetTile | undefined,
  town: TownTile | undefined,
) {
  const [ox, oz] = origin;
  const rings: { box: number[]; outer: number[][]; holes: number[][][] }[] = [];
  const add = (poly: number[][][]) => {
    if (poly[0].length > 2)
      rings.push({
        box: bounds(poly[0]),
        outer: poly[0],
        holes: poly.slice(1),
      });
  };
  const points = (flat: number[], delta: boolean) => {
    const out: number[][] = [];
    let x = 0,
      z = 0;
    for (let i = 0; i + 1 < flat.length; i += 2) {
      x = delta ? x + flat[i] : flat[i];
      z = delta ? z + flat[i + 1] : flat[i + 1];
      out.push([ox + x / 50, oz + z / 50]);
    }
    return out;
  };
  const polygon = (poly: number[] | number[][], delta: boolean) =>
    (Array.isArray(poly[0]) ? (poly as number[][]) : [poly as number[]]).map(
      (flat) => points(flat, delta),
    );
  for (const [kind, ...flat] of data.a)
    if (kind === 3) add([unpack(flat, origin)]);
  for (const poly of streets?.surfaces?.[0] ?? []) add(polygon(poly, false));
  for (const kind of ["0", "2"])
    for (const poly of town?.ground?.[kind] ?? []) add(polygon(poly, true));
  for (const [, , ring] of town?.drives ?? []) add([points(ring, true)]);
  const paved = new Set(town?.ways);
  const strips: { box: number[]; line: number[][]; half: number }[] = [];
  for (const [i, [kind, ...flat]] of data.r.entries()) {
    if (kind > 5 || widths?.[i] || paved.has(wayID(data.r[i]))) continue;
    const half = roadWidths[kind] / 2 + 0.3;
    for (const run of streets?.tails?.[wayID(data.r[i])] ?? [flat]) {
      const line = unpack(run, origin);
      const [x0, z0, x1, z1] = bounds(line);
      strips.push({
        box: [x0 - half, z0 - half, x1 + half, z1 + half],
        line,
        half,
      });
    }
  }
  const onStrip = (x: number, z: number) =>
    strips.some(({ box: [x0, z0, x1, z1], line, half }) => {
      if (x < x0 || x > x1 || z < z0 || z > z1) return false;
      for (let i = 0; i < line.length - 1; i++) {
        const [ax, az] = line[i],
          [bx, bz] = line[i + 1];
        const dx = bx - ax,
          dz = bz - az;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1),
          ),
        );
        if (Math.hypot(ax + dx * t - x, az + dz * t - z) < half) return true;
      }
      return false;
    });
  return (x: number, z: number) =>
    onStrip(x, z) ||
    rings.some(
      ({ box: [x0, z0, x1, z1], outer, holes }) =>
        x > x0 &&
        x < x1 &&
        z > z0 &&
        z < z1 &&
        inside(x, z, outer) &&
        !holes.some((hole) => inside(x, z, hole)),
    );
}

type Plant = (x: number, z: number, size: number, wood?: boolean) => void;

function plantVerges(ways: Way[], random: () => number, plant: Plant) {
  for (const { kind, line, width } of ways) {
    if (kind < 2 || kind > 5) continue;
    const off = width / 2 + 3.4;
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const d = Math.hypot(x1 - x0, z1 - z0);
      const nx = (z1 - z0) / d,
        nz = -(x1 - x0) / d;
      for (let t = random() * 6; t < d; t += 9 + random() * 7)
        for (const side of [1, -1]) {
          if (random() < 0.3) continue;
          const x = x0 + ((x1 - x0) * t) / d + nx * side * off,
            z = z0 + ((z1 - z0) * t) / d + nz * side * off;
          plant(x, z, 0.8 + random() * 0.5);
        }
    }
  }
}

function plantWoods(
  areas: number[][],
  origin: number[],
  random: () => number,
  plant: Plant,
) {
  for (const [kind, ...flat] of areas) {
    if (kind > 1) continue;
    const ring = unpack(flat, origin);
    const [x0, z0, x1, z1] = bounds(ring);
    const count = ((x1 - x0) * (z1 - z0)) / (kind === 1 ? 45 : 700);
    for (let n = 0; n < count; n++) {
      const x = x0 + random() * (x1 - x0),
        z = z0 + random() * (z1 - z0);
      if (inside(x, z, ring)) plant(x, z, 0.9 + random() * 0.6, true);
    }
  }
}

// Street trees are maples and birches. Woods and parks add spruce.
const species = (pick: number, wood?: number | boolean) =>
  pick < (wood ? 0.4 : 0.6) ? 0 : pick < (wood ? 0.6 : 1) ? 1 : 2;

function stand(spots: TreeSpot[], heights: number[], random: () => number) {
  const groups = new Map<string, T.Matrix4[]>();
  const up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    v = new T.Vector3(),
    scale = new T.Vector3();
  for (const [i, [x, z, size, wood, known]] of spots.entries()) {
    const kind = known ?? species(random(), wood);
    const key = Math.floor(x / 100) + "," + Math.floor(z / 100) + "," + kind;
    if (!groups.has(key)) groups.set(key, []);
    groups
      .get(key)!
      .push(
        new T.Matrix4().compose(
          v.set(x, heights[i], z),
          q.setFromAxisAngle(up, random() * Math.PI * 2),
          scale.setScalar(size * 0.72),
        ),
      );
  }
  return groups;
}

// Street trees along the verges and in woods and parks, kept off roads
// and out of buildings.
export function cityTrees(
  data: CityTile,
  origin: number[],
  seed: number,
  limit: number,
  widths: number[] | undefined,
  streets: StreetTile | undefined,
  town?: TownTile,
) {
  const ways = data.r.map(([kind, ...flat], i) => ({
    kind,
    line: unpack(flat, origin),
    width: widths?.[i] || roadWidths[kind],
  }));
  const grid = occupied(data, origin, ways, [
    ...(streets?.verge ?? []),
    ...(town?.verge ?? []),
  ]);
  const paved = pavement(data, origin, widths, streets, town);
  let state = seed || 1;
  const random = () =>
    ((state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>>
      0) /
    4294967296;
  const spots: TreeSpot[] = [];
  const planted = streets?.mallTrees;
  if (limit && planted)
    for (let i = 0; i < planted.length; i += 3)
      spots.push([
        origin[0] + planted[i] / 50,
        origin[1] + planted[i + 1] / 50,
        planted[i + 2] / 100,
      ]);
  // The cities count each street tree. Keep them where no model stands.
  const counted = town?.trees;
  if (limit && counted)
    for (let i = 0; i < counted.length && spots.length < limit; i += 4) {
      const x = origin[0] + counted[i] / 10,
        z = origin[1] + counted[i + 1] / 10;
      if (reserved(x, z) || paved(x, z)) continue;
      grid.mark(x, z, 3);
      spots.push([x, z, counted[i + 2] / 100, 0, counted[i + 3]]);
    }
  const [ox, oz] = origin;
  const plant: Plant = (x, z, size, wood = false) => {
    if (
      spots.length >= limit ||
      x < ox ||
      z < oz ||
      x >= ox + tileSize ||
      z >= oz + tileSize ||
      !grid.free(x, z) ||
      reserved(x, z) ||
      paved(x, z)
    )
      return;
    grid.take(x, z);
    spots.push([x, z, size, +wood]);
  };
  if (!counted) plantVerges(ways, random, plant);
  plantWoods(data.a, origin, random, plant);
  if (limit)
    for (const site of sites[origin.map((v) => v / tileSize).join("_")] ?? [])
      site(spots, limit);
  const heights = spots.map(([x, z]) => groundY(x, z));
  return { groups: stand(spots, heights, random), spots, heights };
}
