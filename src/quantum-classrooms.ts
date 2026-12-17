import type { AisleSeat } from "./types.ts";
import type { Walls } from "./motion.ts";
import { axes, floorWalls, type Frame } from "./plan.ts";

import { qLevels } from "./quantum-levels.ts";
import { labSeatNear } from "./quantum-lab-floor.ts";
export { qLevels };

// 050QNC 01 and 02. The risers bend between the straight side aisles.
// The second floor gives up the eastern strip to corridor 2856 and 2601–07.
const [, g, up] = qLevels;
const banks = [
  [8, 7],
  [10, 10],
  [11, 11],
  [11, 11],
  [11, 11],
  [11, 11],
];
export const qHalls = [
  {
    name: "1502",
    y: g,
    left: 16.29,
    right: 34.637,
    mid: 25.464,
    front: -24.431,
    rear: -17.199,
    pitch: 1.218,
    step: 0.18,
    banks,
    entries: [
      [17.664, 18.987],
      [31.901, 33.224],
    ],
  },
  {
    name: "2502",
    y: up,
    left: 12.944,
    right: 31.29,
    mid: 22.117,
    front: -24.405,
    rear: -17.174,
    pitch: 1.216,
    step: 0.18,
    banks,
    entries: [
      [14.852, 16.163],
      [27.257, 28.58],
    ],
  },
];
const teachingArc = (x: number, room: (typeof qHalls)[number]) =>
  Math.max(0, 0.706 - 0.01232 * (x - room.mid) ** 2);
export const rakeZ = (x: number, room: (typeof qHalls)[number]) =>
  room.front + teachingArc(x, room);
export function hallRise(room: (typeof qHalls)[number], x: number, z: number) {
  const climb = (z - rakeZ(x, room)) / room.pitch + 0.5;
  return room.step * Math.max(0, Math.min(5, climb));
}

// The two rooms on 1853 face the narrow shared 1506A service room. The
// movable desks are laid out in pairs of banks. The 02 room is shorter,
// with a front corner return and its main leaf at the back of the right bank.
// v runs towards the back of the room, u along the front wall.
interface Seminar {
  name: string;
  y: number;
  frame: Frame;
  half: number;
  depth: number;
  rows: number[];
  banks: number[][];
  chairsPerBank?: number;
  lectern: [number, number];
  entry: number[];
}
export const qSeminars: Seminar[] = [
  {
    name: "1506",
    y: g,
    frame: axes(17.804, -12.733, -Math.PI / 2),
    half: 3.727,
    depth: 12.952,
    rows: [2.413, 3.675, 4.932, 6.198, 7.475, 8.748, 10.016, 11.294],
    banks: [
      [-2.526, -0.557],
      [0.528, 2.489],
    ],
    lectern: [-1.206, 1.054],
    entry: [16.481, 17.804],
  },
  {
    name: "1507",
    y: g,
    frame: axes(21.227, -12.733, Math.PI / 2),
    half: 3.727,
    depth: 13.41,
    rows: [2.634, 3.929, 5.228, 6.514, 7.809, 9.128, 10.44, 11.742],
    banks: [
      [-2.453, -0.529],
      [0.572, 2.489],
    ],
    lectern: [1.197, 1.005],
    entry: [22.244, 23.568],
  },
  {
    name: "2501",
    y: up,
    frame: axes(8.7325, -17.174, Math.PI),
    half: 3.9445,
    depth: 11.15,
    rows: [2.245, 3.448, 4.642, 5.819, 7.018, 8.222, 9.409],
    banks: [
      [-2.667, -0.595],
      [0.544, 2.608],
    ],
    lectern: [-1.942, 1.067],
    entry: [10.794, 12.104],
  },
  {
    // Seminar and exhibition room opposite the bottom of the stair.
    // Four pairs of desks per row leave the central aisle open.
    name: "1501",
    y: g,
    frame: axes(10.444, -19.901, Math.PI),
    half: 5.592,
    depth: 8.41,
    rows: [2.075, 3.272, 4.469, 5.666, 6.863],
    banks: [
      [-3.883, -0.589],
      [0.589, 3.883],
    ],
    chairsPerBank: 4,
    lectern: [2.593, 0.974],
    entry: [4.852, 6.175],
  },
];
const north = -28.415,
  south = -8.929;
export interface Leaf {
  x: number;
  z: number;
  angle: number;
  width: number;
  hinge: number;
  y: number;
  name: string;
  swing: number;
  clear?: number;
}

const leaf = (
  room: (typeof qHalls)[number] | (typeof qSeminars)[number],
  [a, b]: number[],
  facing: boolean,
  hinge: number,
) =>
  ({
    x: (a + b) / 2,
    z: facing ? north : south,
    angle: facing ? Math.PI : 0,
    width: b - a,
    hinge,
    y: room.y,
    name: room.name,
    swing: facing ? 1 : -1,
  }) satisfies Leaf;
export const qLectureDoors = [
  ...qHalls.flatMap((r) =>
    r.entries.map((s, i) => leaf(r, s, true, i ? -1 : 1)),
  ),
  ...qSeminars.map((r) =>
    leaf(r, r.entry, r.frame.angle === Math.PI, r.name === "1507" ? -1 : 1),
  ),
];

// The block on the first floor leaves daylight in 1854 at the west end.
// On 02 a narrow additional passage connects both sides of the teaching wing.
// Columns and individual wall returns stay on their own sides of the openings.
const qTeachingBlocks = [
  // [storey, west, east, north, south]
  [1, 1.919, 4.852, -29.139, -8.865],
  [1, 6.175, 16.036, -28.511, -28.311],
  [1, 16.036, 16.29, -28.511, -16.46],
  [1, 4.852, 16.036, -19.901, -16.46],
  [1, 16.29, 34.637, -17.199, -16.46],
  [1, 34.637, 34.795, -29.139, -8.865],
  [1, 17.804, 21.227, -16.46, -8.858],
  [1, 4.852, 16.481, -9.006, -8.852],
  [1, 21.227, 22.244, -9.006, -8.852],
  [1, 23.568, 34.637, -9.006, -8.852],
  [1, 16.29, 17.664, -28.511, -28.319],
  [1, 18.987, 31.901, -28.511, -28.319],
  [1, 33.224, 34.637, -28.511, -28.319],
  [1, 6.895, 7.562, -9.55, -9.006],
  [1, 14.202, 14.88, -9.55, -9.006],
  [1, 28.851, 29.522, -9.55, -9.006],
  [1, 34.051, 34.637, -9.55, -9.006],
  [2, 2.205, 4.788, -29.203, -8.84],
  [2, 4.788, 10.794, -28.511, -28.319],
  [2, 12.104, 14.852, -28.511, -28.319],
  [2, 16.163, 27.257, -28.511, -28.319],
  [2, 16.163, 27.257, -29.122, -28.511],
  [2, 28.58, 31.29, -28.511, -28.319],
  [2, 12.677, 12.944, -28.319, -17.174],
  [2, 31.29, 31.469, -29.382, -17.174],
  [2, 27.461, 31.469, -17.174, -8.84],
  [2, 33.072, 36.749, -29.382, -8.84],
];
export function teachingName(x: number, z: number, y: number) {
  if (x < 4.7 || x > 34.7 || z < north || z > south || y < g - 0.36) return;
  const r = qHalls[Number(y > g + 2.38)];
  if (x > r.left && x < r.right && z < r.rear)
    return "QNC · Lecture hall " + r.name;
  for (const s of qSeminars) {
    if (Math.abs(s.y - y) > 0.625) continue;
    const [u, v] = s.frame.local(x, z);
    if (Math.abs(u) < s.half && v >= 0 && v <= s.depth)
      return "QNC · Classroom " + s.name;
  }
  return undefined;
}

export function arcBanks(r: (typeof qHalls)[number]) {
  const out: {
    dir: number;
    count: number;
    inner: number;
    outer: number;
    i: number;
    top: number;
    at: (x: number) => number;
  }[] = [];
  for (const [i, pair] of r.banks.entries())
    for (const [k, count] of pair.entries()) {
      const dir = k ? 1 : -1;
      const inner = r.mid + dir * (i === 0 ? (k ? 1.204 : 0.641) : 0.572);
      const outer = inner + dir * count * 0.675;
      const top = r.y + i * r.step;
      const at = (x: number) =>
        rakeZ(x, r) + (i ? (i - 1) * r.pitch + 0.248 : -1.365);
      out.push({ dir, count, inner, outer, i, top, at });
    }
  return out;
}

export function teachingWalls(walls: Walls, main: Walls, high: Walls) {
  for (const [i, l, r, n, s] of qTeachingBlocks)
    (i === 1 ? main : high).rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  for (const r of qHalls) {
    const w = walls.between(r.y - 0.17, r.y + 2.027);
    for (const { dir, inner, outer, at } of arcBanks(r)) {
      const start = inner + dir * 0.292,
        end = outer - dir * 0.292;
      for (let j = 0; j < 5; j++) {
        const x = start + ((end - start) * j) / 5,
          u = start + ((end - start) * (j + 1)) / 5;
        w.add([x, at(x) + 0.208], [u, at(u) + 0.208], 0.403, false);
      }
    }
    w.rect(r.mid - 4.252, -27.391, 1.054, 0.711, false);
  }
  for (const r of qSeminars) {
    const w = floorWalls(walls.between(r.y - 0.105, r.y + 1.021), r.frame);
    for (const v of r.rows)
      for (const [left, right] of r.banks)
        w.rect((left + right) / 2, v + 0.173, right - left, 0.928, false);
    w.rect(...r.lectern, 0.93, 0.704, false);
  }
}

// Keep the approach point on the actual side of the table. Returning
// to the centre of a seat would leave a player trapped in the desk.
interface Entry {
  id: string;
  x: number;
  z: number;
  angle: number;
  y: number;
  mount: number[];
  approach?: number[];
}

export function hallSeats(room: (typeof qHalls)[number]) {
  const result: Entry[] = [];
  for (const { dir, inner, i, count, at, top, outer } of arcBanks(room)) {
    for (let n = 0; n < count; n++) {
      const x = inner + dir * (n + 0.5) * 0.675,
        z = at(x);
      const rot = Math.atan(0.02464 * (x - room.mid));
      const s: Entry = {
        id: ["QNC", room.name, i, dir, n].join("/"),
        x: x + 0.472 * Math.sin(rot),
        z: z + 0.472 * Math.cos(rot),
        angle: Math.PI + rot,
        y: top + 0.449,
        mount: [x, top, z, rot],
      };
      if (!n || n === count - 1) {
        const v = !n ? inner - dir * 0.394 : outer + dir * 0.504;
        s.approach = [v, s.z, room.y + hallRise(room, v, s.z)];
      }
      result.push(s);
    }
  }
  return result;
}

interface Seat {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

export function seminarSeats(room: (typeof qSeminars)[number]) {
  const out: Seat[] = [],
    count = room.chairsPerBank ?? 3;
  for (const [i, v] of room.rows.entries())
    for (const [bank, [a, b]] of room.banks.entries()) {
      const span = (b - a) / count;
      for (let k = 0; k < count; k++) {
        const u = a + span * (k + 0.5);
        const [x, z] = room.frame.point(u, v + 0.48);
        const seat: Seat = {
          id: ["QNC", room.name, i, bank, k].join("/"),
          x,
          z,
          y: room.y + 0.451,
          angle: room.frame.angle + Math.PI,
        };
        if (k === 0 || k === count - 1) {
          // The south aisle pinches between the column faces and
          // the end legs. Its centre switches banks across 1506A.
          const aisle =
            k === 0
              ? a - (bank ? 0.379 : room.name === "1507" ? 0.365 : 0.505)
              : b + (!bank ? 0.379 : room.name === "1506" ? 0.347 : 0.505);
          seat.approach = [...room.frame.point(aisle, v + 0.421), room.y];
        }
        out.push(seat);
      }
    }
  return out;
}

const ends = new Map<
  (typeof qHalls)[number] | (typeof qSeminars)[number],
  AisleSeat[]
>();
export function quantumSeatNear(x: number, z: number, y: number) {
  if (z > -17.152 && z < 8.12 && x > 0 && x < 35 && Math.abs(y - up) < 0.232)
    return labSeatNear(x, z, y);
  if (
    x < 4.7 ||
    x > 34.7 ||
    z < north ||
    z > south ||
    y < g - 0.2 ||
    y > up + 1.1
  )
    return;
  const hall = qHalls[Number(y > g + 2.38)];
  const room =
    x > hall.left && x < hall.right && z < hall.rear
      ? hall
      : qSeminars.find((s) => {
          if (Math.abs(s.y - y) > 0.2) return false;
          const [u, v] = s.frame.local(x, z);
          return Math.abs(u) < s.half && v >= 0 && v <= s.depth;
        });
  if (!room) return;
  if (!ends.has(room))
    ends.set(
      room,
      (room === hall
        ? hallSeats(hall)
        : seminarSeats(room as (typeof qSeminars)[number])
      ).filter((s) => s.approach) as AisleSeat[],
    );
  let best!: AisleSeat,
    d = 0.55 ** 2;
  for (const seat of ends.get(room)!) {
    const [u, v, h] = seat.approach;
    if (Math.abs(h - y) > 0.165) continue;
    const dist = (x - u) ** 2 + (z - v) ** 2;
    if (dist < d) {
      best = seat;
      d = dist;
    }
  }
  return best;
}
