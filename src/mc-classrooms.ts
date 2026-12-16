import type { Frame } from "./plan.ts";
import type { theatres } from "./mc-raked-floor.ts";
import type { steppedFourth } from "./mc-four-floor.ts";
import type { centralLabs } from "./mc-lab-floor.ts";
import type { tutte } from "./mc-seminars.ts";
import { fifthClasses, sixthClasses, seminarSeats } from "./mc-seminars.ts";
import { fourthClasses, consulting, treadHeight } from "./mc-four-floor.ts";
import { mcGrid } from "./mc-grid.ts";
import { labSeats, secondLabs, thirdLabs, labs } from "./mc-lab-floor.ts";
import { theatreAt, theatreSeats } from "./mc-raked-floor.ts";
import { axes } from "./plan.ts";

// MC 01. Page X increases toward the Rock Garden. The two room fronts
// face opposite ways. In each room +v runs away from the chalkboard,
// and u measures across each writing surface.
export const first = -1.274;
export interface FirstClasse2 {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  rows: number[];
  banks: number[][];
  chair: number;
  free: number[][];
  lights: number[][];
  annex?: any;
  ends?: any;
}

export interface FirstClasse {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  rows: number[];
  banks: number[][];
  chair: number;
  loose: boolean;
  lights: number[][];
  annex?: any;
  ends?: any;
}

export const firstClasses = [
  {
    number: "1056",
    y: first,
    frame: axes(47.8615, -115.66, Math.PI),
    width: 12.691,
    depth: 10.23,
    rows: [2.142, 3.051, 3.96, 4.869, 5.778, 6.687, 7.596, 8.505],
    banks: [
      [-5.159, -0.583, 6],
      [0.583, 5.159, 6],
    ],
    chair: 0.425,
    loose: true,
    lights: [
      [-4.25, -1.42, 1.42, 4.25],
      [1.549, 3.935, 6.324, 8.715],
    ],
  } as FirstClasse,
  {
    number: "1085",
    y: first,
    frame: axes(63.5725, -92.788, 0),
    width: 17.849,
    depth: 13.12,
    rows: [2.542, 3.465, 4.388, 5.311, 6.234, 7.157, 8.08, 9.003],
    banks: [
      [-7.63, -5.034, 4],
      [-3.724, 3.724, 12],
      [5.034, 7.63, 4],
    ],
    chair: 0.403,
    // Preserve the two unobstructed front work positions between the aisles.
    free: [
      [0, 1, 0],
      [0, 1, 11],
    ],
    lights: [
      [-7.019, -4.204, -1.402, 1.402, 4.204, 7.019],
      [1.406, 3.784, 6.162, 8.54, 10.918],
    ],
  } as FirstClasse2,
];

export function classDoor(
  room:
    | (typeof firstClasses)[number]
    | (typeof secondClasses)[number]
    | (typeof secondLabs)[number]
    | (typeof centralLabs)[number],
  side: string | number,
  x: number | string,
  z: number | string,
  angle: number | string,
  width: number,
  hinge?: number | string,
  swing = 1,
) {
  return {
    name: room.number + " " + side,
    classroom: room.number,
    storey: room.number[0],
    building: "MC",
    internal: true,
    y: room.y,
    x,
    z,
    angle,
    width,
    clear: width - 0.108,
    swing,
    single: !!hinge,
    hinge,
  };
}

export const firstTeachingDoors = [
  classDoor(firstClasses[0], "west", 46.55, -125.958, Math.PI, 1.073, 1),
  classDoor(firstClasses[0], "east", 53.117, -125.958, Math.PI, 1.056, -1),
  classDoor(firstClasses[1], "west", 59.1695, -80.424, 0, 2.027),
  classDoor(firstClasses[1], "east", 68.0005, -80.424, 0, 2.009),
];

// MC 02. The visible corridor finish is 40 mm above the 2.52 m stair datum.
// The three 2076 rooms share transverse walls. The inner pair across
// 2073 has bearing piers on the rear wall as well as the teaching wall.
export const second = 2.56;
export interface SecondClasse2 {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  rows: number[];
  banks: number[][];
  chair: number;
  loose: boolean;
  lights: number[][];
  annex?: any;
  ends?: any;
}

export interface SecondClasse {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  rows: number[];
  banks: number[][];
  chair: number;
  loose: boolean;
  camera: boolean;
  lights: number[][];
  annex?: any;
  ends?: any;
}

export const secondClasses = [
  {
    number: "2034",
    y: second,
    frame: axes(54.204, -135.5615, -Math.PI / 2),
    width: 12.303,
    depth: 12.591,
    rows: [2.639, 3.695, 4.751, 5.807, 6.863, 7.919, 8.975, 10.031],
    banks: [
      [-4.376, -0.286, 6],
      [0.936, 5.026, 6],
    ],
    chair: 0.435,
    loose: true,
    camera: true,
    lights: [
      [-4.25, -1.42, 1.42, 4.25],
      [1.515, 3.912, 6.309, 8.706, 11.103],
    ],
  } as SecondClasse,
  {
    number: "2035",
    y: second,
    frame: axes(54.375, -135.5615, Math.PI / 2),
    width: 12.303,
    depth: 12.301,
    rows: [2.532, 3.579, 4.626, 5.673, 6.72, 7.767, 8.814, 9.861],
    banks: [
      [-5.062, -0.946, 6],
      [0.282, 4.398, 6],
    ],
    chair: 0.427,
    loose: true,
    lights: [
      [-4.25, -1.42, 1.42, 4.25],
      [1.385, 3.782, 6.179, 8.576, 10.973],
    ],
  } as SecondClasse2,
  {
    number: "2038",
    y: second,
    frame: axes(66.83, -135.5615, Math.PI / 2),
    width: 12.303,
    depth: 12.506,
    rows: [2.719, 3.766, 4.813, 5.86, 6.907, 7.954, 9.001, 10.048],
    banks: [
      [-5.035, -0.907, 6],
      [0.273, 4.401, 6],
    ],
    chair: 0.432,
    loose: true,
    camera: true,
    lights: [
      [-4.25, -1.42, 1.42, 4.25],
      [1.487, 3.884, 6.281, 8.678, 11.075],
    ],
  },
  {
    number: "2017",
    y: second,
    frame: axes(55.789, -92.925, Math.PI),
    width: 15.3,
    depth: 11.192,
    rows: [2.357, 3.281, 4.205, 5.129, 6.053, 6.977, 7.901, 8.825],
    banks: [
      [-6.202, -3.154, 4],
      [-1.906, 1.906, 5],
      [3.154, 6.202, 4],
    ],
    chair: 0.425,
    loose: true,
    lights: [
      [-5.94, -3.564, -1.188, 1.188, 3.564, 5.94],
      [1.764, 4.184, 6.604, 9.024],
    ],
  },
  {
    number: "2054",
    y: second,
    frame: axes(71.5065, -92.925, Math.PI),
    width: 15.863,
    depth: 11.192,
    rows: [2.428, 3.337, 4.246, 5.155, 6.064, 6.973, 7.882, 8.791],
    banks: [
      [-6.34, -3.292, 4],
      [-2.035, 2.035, 5],
      [3.292, 6.34, 4],
    ],
    chair: 0.426,
    loose: true,
    camera: true,
    lights: [
      [-6.082, -3.649, -1.216, 1.216, 3.649, 6.082],
      [1.764, 4.184, 6.604, 9.024],
    ],
  },
];

const [n34, n35, n38, c17, c54] = secondClasses;
export const secondTeachingDoors = [
  classDoor(n34, "west", 46.878, -129.328, 0, 1.056, 1),
  classDoor(n34, "east", 53.1055, -129.328, 0, 1.073, 1),
  classDoor(n35, "west", 55.4735, -129.328, 0, 1.073, -1),
  classDoor(n35, "east", 65.569, -129.328, 0, 1.056, 1),
  classDoor(n38, "west", 67.937, -129.328, 0, 1.056, -1),
  classDoor(n38, "east", 78.0235, -129.328, 0, 1.057, 1),
  classDoor(c17, "west", 49.0845, -103.707, Math.PI, 1.073, 1),
  classDoor(c17, "east", 59.546, -103.767, Math.PI, 1.074, -1),
  classDoor(c54, "west", 65.143, -103.767, Math.PI, 1.056, 1),
  classDoor(c54, "east", 75.5275, -103.707, Math.PI, 1.073, -1),
];
export const classrooms = [...firstClasses, ...secondClasses];

export const secondLabDoors = secondLabs.flatMap((lab) =>
  lab.portals.map((args) => classDoor(lab, ...args)),
);
export const thirdLabHeads = thirdLabs.flatMap((lab) =>
  lab.portals.map((args) => classDoor(lab, ...args)),
);
export const thirdLabDoors = thirdLabHeads.map((d) => {
  const [x, z] = mcGrid.point(d.x as number, d.z as any);
  return { ...d, x, z, angle: (d.angle as number) + mcGrid.angle };
});
const teachingSpaces: any[] = [
  ...classrooms,
  ...labs,
  ...fourthClasses,
  consulting,
  ...fifthClasses,
  ...sixthClasses,
];

export function classAt(x: number, z: number, y: number) {
  if (x < 19 || x > 99 || z < -151 || z > -54) return;
  const theatre = theatreAt(x, z, y);
  if (theatre) return theatre;
  for (const room of teachingSpaces) {
    if (Math.abs(y - room.y) > 0.58) continue;
    const [u, v] = room.frame.local(x, z);
    if (Math.abs(u) < room.width / 2 && v >= 0 && v <= room.depth) return room;
    if (room.annex) {
      const [l, r, n, s] = room.annex;
      if (u >= l && u <= r && v >= n && v <= s) return room;
    }
  }
}

export interface Seat {
  id: string;
  x: any;
  z: any;
  y: any;
  angle: any;
  u: any;
  v: any;
  approach?: any;
}

export function roomSeats(room: any) {
  if (room.runs) return upperClassSeats(room);
  if (room.table || room.benches) return seminarSeats(room);
  if (room.tiered) return theatreSeats(room);
  if (room.desks) return labSeats(room);
  const seats: {
    id: string;
    x: any;
    z: any;
    y: any;
    angle: any;
    u: any;
    v: any;
  }[] = [];
  for (const [r, v] of room.rows.entries()) {
    for (const [i, [a, b, n]] of room.banks.entries()) {
      for (let j = 0; j < n; j++) {
        if (
          room.free?.some(
            ([row, bank, k]: [any, any, number]) =>
              row === r && bank === i && k === j,
          )
        )
          continue;
        const u = a + ((b - a) * (j + 0.5)) / n;
        const [x, z] = room.frame.point(u, v + room.chair);
        const seat: Seat = {
          id: "MC/" + room.number + "/" + r + "/" + i + "/" + j,
          x,
          z,
          y: room.y + 0.467,
          angle: room.frame.angle + Math.PI,
          u,
          v: v + room.chair,
        };
        if (j === 0 || j === n - 1) {
          const side = j === 0 ? a - 0.539 : b + 0.539;
          seat.approach = [...room.frame.point(side, seat.v), room.y];
        }
        seats.push(seat);
      }
    }
  }
  return seats;
}

// Only the seats beside a real aisle have a safe stand-up position.
// Keep that point on the approach side of the same desk after leaving.
export function mcSeatNear(x: number, z: number, y: number) {
  const room = classAt(x, z, y);
  if (!room) return;
  let match: any,
    closest = 0.59 ** 2;
  for (const seat of (room.ends ??= roomSeats(room).filter(
    (s) => s.approach,
  ))) {
    const [u, v, landing] = seat.approach,
      d = (u - x) ** 2 + (v - z) ** 2;
    if (Math.abs(y - landing) < 0.57 && d < closest) {
      match = seat;
      closest = d;
    }
  }
  return match;
}

export interface Entry {
  id: string;
  x: any;
  z: any;
  y: any;
  u: any;
  v: any;
  angle: any;
  approach?: any;
}

function upperClassSeats(room: any) {
  const seats: {
    id: string;
    x: any;
    z: any;
    y: any;
    u: any;
    v: any;
    angle: any;
  }[] = [];
  for (const [r, [v, l, h, n]] of room.runs.entries()) {
    const z0 = v + (room.loose ? 0.423 : 0.51);
    const floor = room.y + treadHeight(room, z0);
    for (let k = 0; k < n; k++) {
      const u = l + ((h - l) * (k + 0.5)) / n;
      const [x, z] = room.frame.point(u, z0);
      const s: Entry = {
        id: "MC/" + room.number + "/" + r + "/" + k,
        x,
        z,
        y: floor + 0.467,
        u,
        v: z0,
        angle: room.frame.angle + Math.PI,
      };
      if (k === 0 || k === n - 1) {
        const aisle = (n === 1 ? l + h > 0 : k === n - 1)
          ? h + 0.438
          : l - 0.438;
        if (Math.abs(aisle) < room.width / 2 - 0.378 && z0 < room.depth - 0.412)
          s.approach = [...room.frame.point(aisle, z0), floor];
      }
      seats.push(s);
    }
  }
  return seats;
}
