import type { Walls } from "./motion.ts";
import { gearDoors, gearWalls, gearLabel } from "./design-gear-floor.ts";
import { mmeDoors, mmeWalls, mmeLabel } from "./design-teach-floor.ts";
import { drawing, station, levels, rotation } from "./engineering-floor.ts";
import { flight, stairEdges } from "./levels.ts";

// The Facilities doors at 2809 occupy three unequal bays. The
// E7 connection has four, with a deep pier between each two pairs.
const [, lobby] = levels;
export const westGates = [581.43, 619.76, 667.13],
  insideGates = [581.281, 619.865, 667.403],
  jointGates = [568.85, 600.88, 632.91, 664.96];
const porch: [string, number, number[], number][] = [
  ["West steps", 67.38, westGates, 1.882],
  ["West lobby", 98.67, insideGates, 1.908],
  ["Pitch and Event", 402.471, jointGates, 1.789],
];
export const e5Doors = [
  ...porch.flatMap(([name, u, centres, width]) =>
    centres.map((v) => {
      const [x, z] = station(u, v);
      return {
        building: "E5",
        kind: "engineering-room",
        concourse: true,
        name,
        x,
        z,
        y: lobby,
        storey: 2,
        angle: -Math.PI / 2 + rotation,
        width,
        clear: width - 0.134,
        internal: u > 70,
        swing: 1,
      };
    }),
  ),
  ...gearDoors,
  ...mmeDoors,
];

// All four black stairs rise to the east. Walk around the well to
// start the next flight. Its exposed mid-landing spans 35 drawing units.
const point = (u: number, y: number): [number, number, number] => {
  const [x, z] = station(u, 622);
  return [x, y, z];
};
export const blackStairs = levels
  .slice(1, 5)
  .map((y, i) =>
    flight(
      point(173, y),
      point(299, levels[i + 2]),
      26 * 0.07315,
      26,
      35 * 0.0755468,
    ),
  );

export function e5Y(u: number, v: number, x: number, z: number, h: any) {
  if (u < 35 || u >= 436 || v < -66 || v > 1097 || h < levels[0] + 1.941)
    return;
  // Over workbays 1102 and 1103 there is no floor at level 2.
  if (v > 1009.296 && u < 231.414 && h < lobby + 1.94) return;
  if (v > 609 && v < 635 && u >= 172 && u <= 300) {
    for (const f of blackStairs) {
      const y = f.sample(x, z, h);
      if (y !== undefined) return y;
    }
  }
  return levels[Math.max(1, Math.min(5, Math.round((h - levels[0]) / 4.33)))];
}

export function e5Walls(walls: Walls) {
  const line = (
    layer: Walls,
    path:
      | [
          number | string | number[],
          number,
          number | string | number[],
          number,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
          number?,
        ]
      | number[],
    high = true,
    r = 0.057,
  ) => {
    for (let i = 2; i < path.length; i += 2)
      layer.add(
        station(path[i - 2]! as number, path[i - 1]! as number),
        station(path[i]! as number, path[i + 1]! as number),
        r,
        high,
      );
  };
  const barrier = (
    layer: Walls,
    l: number,
    r: number,
    n: number,
    s: number,
    high = false,
  ) => line(layer, [l, n, r, n, r, s, l, s, l, n], high);
  const post = (layer: Walls, u: number, v: number, r = 0.361) =>
    layer.add(station(u, v), station(u, v), r);
  const bank = (
    u: string | number | number[],
    n: number,
    s: number,
    centres: any,
    width: number,
  ) => {
    const half = width / 0.1463;
    let start = n;
    for (const v of centres) {
      line(second, [u, start, u, v - half]);
      start = v + half;
    }
    line(second, [u, start, u, s]);
  };
  // Ground workshop, east entrance service court and the loading dock.
  const base = walls.between(levels[0] - 0.874, levels[0] + 2.141);
  line(
    base,
    [35, 1097, 35, -66, 199, -66, 199, -263, 436, -263, 436, 1097, 35, 1097],
  );
  const second = walls.between(lobby - 0.88, lobby + 1.18);
  line(second, [67.38, 555, 35, 555, 35, -66, 436, -66, 436, 549, 389, 549]);
  line(
    second,
    [67.38, 686.012, 35, 686.012, 35, 1097, 436, 1097, 436, 687, 389, 687],
  );
  post(second, 45.714, 646.125, 0.305);
  post(second, 425.465, 646.125, 0.339);
  for (const [, u, centres, w] of porch) {
    bank(
      u,
      u > 400 ? 549 : u < 70 ? 554.15 : 547.94,
      u > 400 ? 686.51 : u < 70 ? 685.754 : 688.27,
      centres,
      w,
    );
  }
  for (const v of [552.096, 584.869, 616.894, 648.933, 680.689])
    line(second, [389.28, v, 400.142, v], true, 0.204);
  line(
    second,
    [
      67.38, 555, 67.38, 548, 98.67, 548, 98.67, 547, 235, 547, 235, 70, 268,
      70, 268, 547, 389, 547, 389, 549,
    ],
  );
  line(second, [67.38, 685.751, 67.38, 689.04, 98.67, 689.04]);
  gearWalls(second);
  line(second, [173, 609, 254, 609, 254, 635, 173, 635], false);
  for (const u of [138, 333]) post(second, u, 648);
  for (const v of [73, 149, 230, 310, 390, 470, 546]) post(second, 235, v);
  barrier(second, 190, 210, 547, 556);
  for (let level = 3; level <= 6; level++) {
    const y = levels[level - 1],
      floor = walls.between(y - 0.823, y + 1.083);
    const wall = (...points: number[]) => line(floor, points);
    // The vertical wall on the east side is punctured by all three links.
    wall(35, -66, 436, -66, 436, 153, 366, 153, 366, 42, 337, 42);
    // The corridor wraps past the stair core to the glass opposite E7.
    wall(366, 185, 436, 185, 436, 611);
    wall(366, 185, 366, 548, 436, 548);
    wall(366, 686, 436, 686, 436, 969, 366, 969, 366, 686);
    wall(366, 1003, 436, 1003, 436, 1097, level === 3 ? 89.34 : 35, 1097);
    if (level === 3) wall(35.51, 1097, 35, 1097);
    wall(35, 1097, 35, -66);
    if (level === 6) {
      wall(337, 42, 232, 42, 232, 153, 337, 153, 337, 42);
      wall(232, 185, 337, 185, 337, 519, 232, 519, 232, 185);
      wall(35, 508, 198, 508, 198, -10, 232, -10, 232, 42);
      wall(35, 688, 107, 688, 107, 1042, 166, 1042, 166, 1003, 366, 1003);
      wall(135, 687, 337, 687, 337, 969, 135, 969, 135, 687);
      post(floor, 45.714, 646.125, 0.305);
    } else {
      // The north window gallery serves the rooms above the loading dock.
      wall(35, 153, 107, 153, 107, -66);
      wall(366, -66, 366, -20, 135, -20, 135, 153, 337, 153, 337, 42);
      for (const u of [139, 235, 333]) post(floor, u, -57);
      wall(35, 185, 107, 185, 107, 552, 35, 552);
      if (level === 3) {
        // Mechanical and Mechatronics. The north classroom pair opens into
        // its own recess in 3809. The narrower part of 3812 runs past E3.
        wall(337, 437, 337, 185, 135, 185, 135, 549, 236, 549);
        wall(135, 793, 135, 687, 337, 687, 337, 793);
        mmeWalls(floor);
        post(floor, 45.714, 646.125, 0.305);
        for (const r of [
          [46, 98, 554, 569],
          [44, 58, 571, 613],
          [91, 107, 575, 608],
          [65, 85, 578, 601],
        ])
          barrier(floor, ...(r as [number, number, number, number]));
      } else {
        wall(135, 185, 337, 185, 337, 549, 135, 549, 135, 185);
        wall(35, 552, 107, 552, 107, 1040, 366, 1040, 366, 1003);
        wall(135, 687, 337, 687, 337, 1009, 135, 1009, 135, 687);
      }
    }
    // Glass edges and portals between the black stair and the lift core.
    if (level === 3)
      line(
        floor,
        [136, 608, 136, 548, 236, 548, 236, 554.73, 336, 554.73, 336, 608],
        false,
      );
    else line(floor, [136, 608, 136, 548, 336, 548, 336, 608], false);
    line(floor, [136, 636, 136, 649, 336, 649, 336, 636], false);
    for (const u of [138, 333]) {
      post(floor, u, level === 3 && u === 333 ? 554.73 : 548);
      post(floor, u, 648);
    }
    for (const v of [609, 635]) {
      line(floor, [299, v, 336, v], false);
      if (level !== 6) line(floor, [136, v, 173, v], false);
    }
    if (level === 6) line(floor, [136, 609, 136, 635], false);
  }
  for (const f of blackStairs) stairEdges(walls, f);
}

export function e5Location(x: number, z: number, y: number) {
  if (x < 363 || x > 397 || z < -83 || z > 7 || y < levels[0] + 2.041)
    return "";
  const [u, v] = drawing(x, z);
  if (e5Y(u, v, x, z, y) === undefined) return "";
  if (u < 67.38 && v >= 547 && v <= 687 && y < lobby + 0.88)
    return "E5 · West steps";
  const n = Math.max(2, Math.min(6, Math.round((y - levels[0]) / 4.33) + 1));
  if (Math.abs(y - levels[n - 1]) > 0.092) return "E5 · Black stair";
  if (n === 2) {
    if (v < 547) return "E5 · Sedra Student Design Centre";
    if (v >= 687) return gearLabel(u, v);
    if (u < 98.67) return "E5 · West vestibule";
    if (u > 402.471) return "E5 – E7 · Level 2";
    return "E5 · Design Centre overlook";
  }
  if (n === 3) {
    const room = mmeLabel(u, v);
    if (room) return room;
  }
  if (n === 3 && u < 112)
    return v > 691
      ? "E5 · E3 bridge approach"
      : "E5 · Mechanical & Mechatronics";
  return "Engineering 5 · Level " + n;
}
