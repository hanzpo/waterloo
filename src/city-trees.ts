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
  "2_0": [(spots, limit) => universityHazelPlanting(spots, limit, 800)],
  "3_0": [(spots, limit) => universityHazelPlanting(spots, limit, 1200)],
  "5_0": [(spots, limit) => tibbitsTrees(spots, limit, 5)],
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
