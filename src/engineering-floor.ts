import type { Walls } from "./motion.ts";
import { flight, stairEdges } from "./levels.ts";
import {
  dx,
  dz,
  rotation,
  station,
  drawing,
  levels,
} from "./engineering-axes.ts";
export {
  rotation,
  X,
  Z,
  sitePoint,
  planPoint,
  station,
  drawing,
  localLevels,
  levels,
} from "./engineering-axes.ts";
import {
  theatreDoors,
  theatreWalls,
  theatreSurface,
  theatreLabel,
} from "./engineering-theatres-floor.ts";

import {
  upperDoors,
  upperWalls,
  upperSurface,
  upperLabel,
} from "./engineering-upper-floor.ts";

import {
  conradDoors,
  conradWalls,
  conradLabel,
} from "./engineering-conrad-floor.ts";

import {
  ideasDoors,
  ideasWalls,
  ideasLabel,
  eventTables,
} from "./engineering-ideas-floor.ts";
import {
  atriumBenches,
  outreachWalls,
  outreachDoors,
  outreachLabel,
} from "./engineering-outreach-floor.ts";
import {
  facultyDoors,
  facultyWalls,
  facultyLabel,
} from "./engineering-faculty-floor.ts";
import { labWalls, labLabel, labDoors } from "./engineering-ground-floor.ts";
export { eventTables };
const [ground, second] = levels;
const north = Math.PI,
  east = Math.PI / 2,
  south = 0;
// The 2.12 m doors swing below the fixed upper lites of the curtain wall.
// The door closer and operating rail belong to each individual leaf.
function courtPair(name: string, u: number, v: number, angle: number, internal = false, span = 26) {
  const [x, z] = station(u, v);
  const width = span * (angle === east ? dz : dx);
  return {
    building: "PSE",
    name,
    x,
    z,
    y: ground,
    angle: angle + rotation,
    width,
    internal,
    clear: width - 0.106,
    shopfront: true,
    transom: true,
    swing: 1,
    kind: "engineering-room",
    storey: 1,
  };
}
// The booking plans show two pairs at the east vestibule. The published
// architectural ground plan shows a longer bank than the fitted building.
export const e7Doors = [
  ...[520, 552].flatMap((u) => [
    courtPair("North court", u, 102, north),
    courtPair("North lobby", u, 153, north, true),
  ]),
  ...[577, 617].flatMap((v) => [
    courtPair("East walk", 947, v, east),
    courtPair("East lobby", 887, v, east, true),
  ]),
  courtPair("South walk", 468, 1007, south),
  courtPair("South court", 579, 1007, south, false, 28),
  courtPair("1416", 531, 963, south, true, 30),
  ...labDoors,
  ...outreachDoors,
  ...conradDoors,
  ...ideasDoors,
  ...theatreDoors,
  ...upperDoors,
  ...facultyDoors,
];

// The first flight crosses the donor wall. Level 2 has two parallel flights
// above the first, then the red stairs alternate sides of the central link.
// Each landing has its own height even where several coincide in plan.
const point = (u: number, v: number, y: number): [number, number, number] => {
  const [x, z] = station(u, v);
  return [x, y, z];
};
const steps = (u: number, v: number, y: number, t: number, h: number, n = 13, pad = 0) =>
  flight(point(u, v, y), point(u, t, h), dx * 24, n, pad);
export const firstClimb = steps(485, 393, ground, 553, second, 24, 3.31);
export const redStairs = [
  // lower level, ascend at, return at, bridge edge, turn, outside edge
  [2, 511, 485, 553, 503, 472],
  [3, 485, 511, 686, 742, 766],
  [4, 511, 485, 611, 556, 531],
  [5, 485, 511, 686, 742, 766],
  [6, 553, 579, 686, 742, 766],
].map(([level, a, b, edge, turn, end]) => {
  const low = levels[level - 1],
    high = levels[level],
    mid = (low + high) / 2;
  return {
    level,
    a,
    b,
    edge,
    turn,
    end,
    low,
    high,
    mid,
    l: Math.min(a, b) - 12,
    r: Math.max(a, b) + 12,
    up: steps(a, edge, low, turn, mid),
    back: steps(b, turn, mid, edge, high),
  };
});
export const redFlights = [
  firstClimb,
  ...redStairs.flatMap((r) => [r.up, r.back]),
];

// Segments are traced independently for each landing. The two short links
// overlook the pitch and event rooms. They end one storey below Faculty Hall.
export const guards = [
  [],
  [
    [460, 185, 605, 185],
    [460, 185, 460, 553],
    [460, 553, 473, 553],
    [523, 553, 605, 553],
    [778, 597, 868, 597],
    [868, 597, 868, 642],
    [868, 642, 778, 642],
    [778, 642, 778, 597],
  ],
  [
    [436, 611, 473, 611],
    [473, 611, 473, 553],
    [497, 553, 497, 611],
    [497, 611, 605, 611],
    [436, 686, 473, 686],
    [497, 686, 605, 686],
  ],
  [
    [436, 611, 499, 611],
    [523, 611, 605, 611],
    [436, 686, 499, 686],
    [523, 686, 605, 686],
  ],
  [
    [436, 611, 473, 611],
    [497, 611, 605, 611],
    [436, 686, 473, 686],
    [497, 686, 605, 686],
  ],
  [
    [436, 611, 605, 611],
    [436, 686, 499, 686],
    [523, 686, 541, 686],
    [565, 686, 605, 686],
  ],
  [
    [540, 611, 605, 611],
    [540, 611, 540, 686],
    [540, 686, 567, 686],
    [591, 686, 605, 686],
  ],
];
for (let n = 2; n <= 5; n++)
  for (const v of [153, 185, 969, 1003]) guards[n].push([436, v, 605, v]);

// Each break in the long walls is a real connection across a lobby,
// vestibule or office spine, in the same coordinate frame as the model.
const groundPlan = [
  [493, 102, 493, 176, 463, 176, 463, 550, 436, 550, 436, 963, 516, 963],
  [546, 963, 564, 963, 564, 743, 436, 743],
  [497, 963, 497, 793, 436, 793],
  [497, 793, 497, 743],
  [436, 963, 436, 1007, 455, 1007],
  [481, 1007, 565, 1007],
  [593, 1007, 601, 1007],
  [601, 1254, 1008, 1254, 1008, 685, 947, 685],
  [436, 102, 507, 102],
  [533, 102, 539, 102],
  [565, 102, 601, 102, 601, 6, 1008, 6, 1008, 155.294],
  [1008, 184.617, 1008, 555, 947, 555],
  [436, 153, 507, 153],
  [533, 153, 539, 153],
  [583, 102, 583, 153],
  [565, 153, 1008, 153],
  [887, 685, 607.4, 685, 607.4, 812],
  [887, 555, 947, 555],
  [887, 685, 908, 685],
  ...[887, 947].flatMap((u) => [
    [u, 555, u, 564],
    [u, 590, u, 604],
    [u, 630, u, 685],
  ]),
  // Low headroom under the foot of the red stair, then an open crossing.
  [473, 393, 473, 492, 497, 492, 497, 393],
  [436, 102, 418, 102],
  [436, 1007, 418, 1007],
];
// Level 2 opens out to Pitch and Event, 3–6 connect to E5, 7 ends
// in a short landing high above the atrium.
export function e7Walls(walls: Walls) {
  const line = (layer: Walls, p: number[], high = true, r = 0.042) => {
    for (let k = 2; k < p.length; k += 2)
      layer.add(station(p[k - 2], p[k - 1]), station(p[k], p[k + 1]), r, high);
  };
  const full = walls.between(ground - 0.874, ground + 1.181);
  line(full, [435, -255, 435, 102]);
  line(full, [435, -255, 415, -255]);
  for (const u of [507, 565]) full.add(station(u, 94), station(u, 94), 0.081);
  for (const [u, v] of [
    [940, 596],
    [894, 596],
    [956, 561],
  ]) {
    const p = station(u, v);
    full.add(p, p, 0.096);
  }
  line(full, [608.5, -10.25, 616.5, -10.25], true, 0.086);
  full.add(station(997, 667), station(997, 667), 0.447);
  for (const u of [474, 536, 598, 660, 722, 784, 846, 908])
    for (const v of [-251, -216]) full.add(station(u, v), station(u, v), 0.098);
  for (const [u, v] of [
    [619, -69],
    [705, -69],
    [789, -69],
    [880, -69],
  ])
    line(full, [u - 23, v, u + 23, v], false, 0.391);
  for (const p of groundPlan) line(full, p);
  labWalls(full);
  outreachWalls(full);
  const obstacle = (wall: Walls, l: number, r: number, n: number, b: number, high = false) =>
    line(wall, [l, n, r, n, r, b, l, b, l, n], high, 0.018);
  for (const a of [
    [497, 509, 793, 888],
    [508, 552, 747, 764],
    [554, 564, 777, 914],
    [531, 543, 795, 862],
    [533, 545, 875, 897],
    [498, 515, 908, 950],
    [551, 561, 926, 960],
    [536, 541, 936, 939],
  ])
    obstacle(full, ...(a as [number, number, number, number]));
  for (const [u, v] of atriumBenches)
    obstacle(full, u - 8.5, u + 8.5, v - 18.3, v + 18.3);
  for (const [u, v] of [
    [493, 110],
    [493, 174],
    [605, 691],
    [605, 768],
    [493, 691],
  ])
    full.add(station(u, v), station(u, v), 0.341);
  for (let n = 1; n < 7; n++) {
    const y = levels[n],
      floor = walls.between(y - 0.89, y + 1.12);
    for (const guard of guards[n])
      line(floor, guard, guard[0] === 460 && guard[2] === 460);
    if (n === 6) {
      facultyWalls(floor);
      continue;
    }
    if (n === 1) {
      line(floor, [436, 44, 605, 44, 605, 153]);
      line(floor, [436, 44, 436, 549]);
      line(floor, [436, 687, 436, 1045, 605, 1045, 605, 1003]);
      line(floor, [605, 185, 605, 553]);

      for (const [u, v] of eventTables)
        floor.add(station(u, v), station(u, v), 1.224, false);
      for (const a of [
        [595, 605, 68, 139],
        [436, 443, 72, 107],
        [888, 931, 571, 584],
        [888, 931, 652, 665],
      ])
        obstacle(floor, ...(a as [number, number, number, number]));
    } else {
      line(floor, [605, 185, 638, 185, 638, 553, 605, 553, 605, 611]);
      line(floor, [605, 686, 605, 969]);
    }
    // The office row gives way to a glazed end gallery on the teaching
    // floors. The north bay opens on 4 and 5, the south bay on 3 through 5.
    const northEnd = n === 1 || n === 3 || n === 4 ? 6 : 69;
    const southEnd = n >= 2 && n <= 4 ? 1254 : 1208;
    for (const u of [704, 803, 899]) {
      if (northEnd === 6 && n !== 1)
        floor.add(station(u, 15), station(u, 15), 0.361);
      if (southEnd === 1254)
        floor.add(station(u, 1245), station(u, 1245), 0.361);
    }
    // Main cross-hall and the four arms around the occupied rooms.
    line(floor, [
      605,
      153,
      672,
      153,
      672,
      northEnd,
      940,
      northEnd,
      940,
      553,
      969,
      553,
      969,
      n === 2 ? 620 : 685,
    ]);
    line(floor, [
      ...(n === 2 ? [969, 650] : []),
      969,
      685,
      940,
      685,
      940,
      southEnd,
      672,
      southEnd,
      672,
      n === 1 ? 1004.91 : 1003,
      ...(n === 1 ? [] : [605, 1003]),
    ]);
    if (n === 1) conradWalls(floor);
    else if (n === 2) theatreWalls(floor);
    else if (n === 3 || n === 4) upperWalls(floor, n + 1);
    else line(floor, [703, 103, 908, 103, 908, 553, 703, 553, 703, 103]);
    const southCore = n === 1 || n === 3 ? 830 : 1175;
    line(floor, [703, 685, 908, 685, 908, southCore, 703, southCore, 703, 685]);
    if (n === 1) {
      ideasWalls(floor);
    } else {
      line(floor, [605, 185, 638, 185]);
      line(floor, [605, 686, 672, 686, 672, 969, 605, 969]);
    }
  }
  for (const f of redFlights) stairEdges(walls, f);
  for (const { mid, l, r, turn, end } of redStairs)
    line(
      walls.between(mid - 0.64, mid + 0.74),
      [l, turn, l, end, r, end, r, turn],
      false,
      0.054,
    );
}
// The west side of E7 is an atrium. Levels 3–6 cross it on three
// separate bridges. On 7 only the short red stair landing remains.
function hasSlab(u: number, v: number, n: number) {
  if (n === 0)
    return u < 601
      ? v >= 102 && v <= 1007
      : u <= 947 || v <= 555 || v >= 685;
  if (n === 1) {
    if (u < 601 && (v < 44 || v > 1045)) return false;
    // The double-height RoboHub extends east of the atrium. The other
    // opening is the light well next to the Conrad School.
    if (v > 185 && v < 553 && u > 460 && (u < 601 || (u < 743 && v > 401)))
      return false;
    if (u > 778 && u < 868 && v > 597 && v < 642) return false;
  } else if (u < 601) {
    if (v >= 611 && v <= 686) return n < 6 || u >= 540;
    if (n === 6) return false;
    if (n === 2 && u >= 473 && u <= 497 && v >= 553 && v < 611) return true;
    return (v >= 153 && v <= 185) || (v >= 969 && v <= 1003);
  }
  // The recessed east elevation meets the E6 bridge on 3. That link
  // has its own outline and is checked before either building.
  return n >= 5 || u <= 969 || v <= 553 || v >= 685;
}

export function e7Y(u: number, v: number, x: number, z: number, h: any) {
  if (u < 436 || u > 1008 || v < 6 || v > 1254) return;
  // The west lift well cuts through every slab behind the landing doors.
  if (u > 714.18 && u < 738.67 && v > 689.15 && v < 715.68) return;
  // Pick the highest surface underfoot. A jump into a light well or a
  // jetpack descent can start several storeys above the next real floor.
  const top = h + 0.145;
  let support!: number;
  if (u > 472 && u < 592 && v > 392 && v < 767) {
    for (const f of redFlights) {
      const y = f.tread(x, z)!;
      if (y <= top && (support === undefined || y > support)) support = y;
    }
    for (const { l, r, mid, turn, end } of redStairs)
      if (
        u >= l &&
        u <= r &&
        (v - turn) * (v - end) <= 0.0001 &&
        mid <= top &&
        (support === undefined || mid > support)
      )
        support = mid;
  }
  for (let n = levels.length - 1; n >= 0; n--) {
    if ((n && levels[n] > top) || !hasSlab(u, v, n)) continue;
    let y = levels[n];
    if (n === 2) y = theatreSurface(u, v) ?? y;
    if (n === 3 || n === 4) y = upperSurface(u, v, n + 1) ?? y;
    return support === undefined ? y : Math.max(y, support);
  }
  return support;
}
export function e7Location(x: number, z: number, h: number) {
  if (x < 393 || x > 441 || z < -79 || z > 17) return "";
  const [u, v] = drawing(x, z);
  const surface = e7Y(u, v, x, z, h);
  if (surface === undefined || h > surface + 1.18) return "";
  const n = Math.max(1, Math.min(7, Math.round((h - ground) / 4.33) + 1));
  if (n === 3) {
    const room = theatreLabel(u, v);
    if (room) return room;
  }
  if (n === 4 || n === 5) {
    const hall = upperLabel(u, v, n);
    if (hall) return hall;
  }
  if (Math.abs(h - levels[n - 1]) > 0.088) return "E7 · Red stair";
  if (u > 703 && u < 866 && v > 645 && v < 685)
    return "E7 · Elevator lobby · " + n + "822";
  if (n === 1) {
    const room = labLabel(u, v) ?? outreachLabel(u, v);
    if (room) return room;
    if (u > 497 && u < 564 && v > 743 && v < 963)
      return "E7 · Engineering C&D · 1416";
    if (v >= 963 && u < 605)
      return u > 908 - 31.119 / 0.0755468
        ? "E7 · South lobby · 1851"
        : "E7 · South lobby · 1853";
    if (v <= 153 && u < 605) return "E7 · North lobby";
    if (u > 574 && u < 743 && v > 401 && v < 553) return "E7 · RoboHub";
    if (u > 887 && v > 555 && v < 685) return "E7 · East lobby";
    return "Pearl Sullivan Engineering · Atrium";
  }
  if (n === 2) {
    const room = conradLabel(u, v) ?? ideasLabel(u, v);
    if (room) return room;
    if (u < 605 && v < 153) return "E7 · Pitch Space";
    if (u < 605 && v > 686) return "E7 · Event Space";
    if (u > 605 && v < 686) return "E7 · Conrad School";
  }
  if (n === 7) {
    const room = facultyLabel(u, v);
    if (room) return room;
  }
  if (n >= 3 && u < 606)
    return n === 7 ? "E7 · Upper landing" : "E5 – E7 · Level " + n + " bridge";
  return n === 7
    ? "E7 · Dean’s office"
    : "Pearl Sullivan Engineering · Level " + n;
}
