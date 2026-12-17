import type { outreachDoors } from "./engineering-outreach-floor.ts";
import type { Walls } from "./motion.ts";
import { roomFrame, roomRotation } from "./engineering-axes.ts";

// 067E7 04 and 05. The 4043 and 4053 pair repeats one level up.
// 4417 shares the section but has a narrower footprint and fewer chairs.
// Dimensions run across the long hall and down the two end corridors.
export const roomDepth = 15.487;
export const rise = 0.133,
  rearRise = (rise * 5) / 4,
  topLevel = 5 * rise;
const pi = Math.PI;
const northern = {
  v: 82.33,
  w: 17.215,
  cx: 8.61,
  front: [0.531, 1.644],
  board: [1.644, 14.28],
  back: [
    [3.528, 1.435, 5.859],
    [12.897, 10.474, 15.139],
  ],
  pier: [7.855, 15.196, 0.679, 0.617],
  lectern: [3.28, 2.587],
};
const centre = {
  v: 317.67,
  w: 17.214,
  cx: 8.604,
  front: [14.955, 16.068],
  board: [2.744, 14.955],
  back: [
    [3.761, 1.754, 5.787],
    [13.698, 11.529, 15.703],
  ],
  pier: [6.906, 15.288, 3.104, 0.391],
  lectern: [13.724, 2.561],
  reverse: true,
};
const southern = {
  v: 830,
  w: 16.488,
  cx: 8.239,
  front: [0.236, 1.334],
  board: [1.334, 13.937],
  back: [
    [2.871, 0.954, 6.655],
    [11.593, 9.461, 14.842],
  ],
  pier: [4.237, 15.154, 0.687, 0.689],
  lectern: [3.223, 2.561],
  offset: 0.11,
};
export interface Auditorium {
  id: string;
  n: number;
  frame: ReturnType<typeof roomFrame>;
  banks: {
    row: number;
    y: number;
    seats: { px: number; pz: number; yaw: number }[];
    side: number;
    a: number;
    b: number;
    open?: boolean;
  }[];
  v: number;
  w: number;
  cx: number;
  front: number[];
  board: number[];
  back: number[][];
  pier: number[];
  lectern: number[];
  reverse?: boolean;
  offset?: number;
}

function auditorium(
  id: string,
  plan: typeof northern | typeof centre | typeof southern,
) {
  const n = Number(id[0]);
  return {
    ...plan,
    id,
    n,
    frame: roomFrame(908, plan.v, "PSE", n),
    banks: [] satisfies {
      row: number;
      y: number;
      seats: { px: number; pz: number; yaw: number }[];
      side: number;
      a: number;
      b: number;
      open?: boolean;
    }[],
  } as Auditorium;
}
export const upperHalls = [
  auditorium("4043", northern),
  auditorium("4053", centre),
  auditorium("4417", southern),
  auditorium("5343", northern),
  auditorium("5353", centre),
];
export const workshop = roomFrame(908, 1055.4, "PSE", 4);
export const partition = roomDepth * 0.5;
export interface Workshop {
  id: string;
  start: number;
  end: number;
  frontZ: number;
  rearZ: number;
  lectern: number[];
  seats?: ReturnType<typeof addSeat>[];
}

export const workshops = [
  {
    id: "4433",
    start: 0,
    end: partition,
    frontZ: 0.922,
    rearZ: 0.943,
    lectern: [10.815, 5.779],
  } as Workshop,
  {
    id: "4437",
    start: partition,
    end: roomDepth,
    frontZ: roomDepth - 0.922,
    rearZ: roomDepth - 0.943,
    lectern: [10.837, 9.716],
  },
];
export const upperDoors: (typeof outreachDoors)[number][] = [];
export const upperSeats = [[], []];
const curves = [0.0271, 0.0261, 0.0252, 0.0233, 0.0223, 0.0213, 0.0203];
const rowDepth = [4.801, 6.107, 7.397, 8.698, 9.995, 11.295, 12.583];
export function rowZ(hall: Auditorium, row: number, x: number) {
  return (
    rowDepth[row] +
    (hall.offset || 0) -
    curves[row] *
      Math.min(Math.abs(x - hall.cx), hall.offset ? 7.047 : 7.447) ** 2
  );
}
export function rearZ(hall: Auditorium, x: number) {
  return 14.096 + (hall.offset || 0) - 0.018 * (x - hall.cx) ** 2;
}
export function returnZ(hall: Auditorium, x: number) {
  return Math.min(15.305, rearZ(hall, x) + 1.196);
}
export const turnSteps = [0.058, 0.343, 0.628, 0.913];
function yAt(hall: Auditorium, x: number, z: number) {
  // Each rear pair opens at corridor level. Behind the maple screens
  // four short flights meet the top of the rake, two per vestibule.
  if (z >= rearZ(hall, x)) {
    for (const [, a, b] of hall.back) {
      const dist = Math.min(x - a, b - x);
      if (dist > 0) return topLevel * Math.max(0, 1 - dist / 1.019);
    }
    return topLevel;
  }
  let y = 0;
  for (let r = 2; r < 7; r++) {
    const t = z - rowZ(hall, r, x);
    if (t < -0.282) break;
    y += rise * Math.min(1, 0.5 + t / 0.564);
  }
  return y;
}
function hallAt(u: number, v: number, n: number) {
  if (u < 703 || u > 908 || v < 82.33 || v > 1055.4) return;
  if (v < 553) return upperHalls[(n === 5 ? 3 : 0) + (v < 317.67 ? 0 : 1)];
  if (n === 4 && v >= 830) return upperHalls[2];
  return undefined;
}
export function upperSurface(u: number, v: number, n: number) {
  const hall = hallAt(u, v, n);
  if (hall) return hall.frame.level + yAt(hall, ...hall.frame.local(u, v));
  return undefined;
}
export function upperLabel(u: number, v: number, n: number) {
  const hall = hallAt(u, v, n);
  if (hall) {
    const [x, z] = hall.frame.local(u, v);
    if (z < 1.026 && (hall.reverse ? x >= hall.board[0] : x <= hall.board[1]))
      return;
    return "E7 · " + hall.id;
  }
  if (n === 4 && v >= 1055.4 && v <= 1226 && u > 703 && u < 908) {
    const [x, z] = workshop.local(u, v);
    if (
      (x < 1.827 && Math.min(z, roomDepth - z) < 0.943) ||
      (x > 11.578 && Math.min(z, roomDepth - z) < 1.72)
    )
      return;
    return "E7 · " + (z < partition ? "4433" : "4437");
  }
  return undefined;
}
const short = [1.042, 1.747, 2.43, 3.12],
  five = [1.042, 1.566, 2.244, 2.769, 3.445];
const tenth = [1.043, 1.64, 2.33, 2.923, 3.59, 4.18, 4.85, 5.425, 6.085, 6.642];
const full = [
  1.043, 1.605, 2.294, 2.85, 3.525, 4.075, 4.737, 5.29, 5.951, 6.496, 7.151,
];
const tenNarrow = [
  0.996, 1.583, 2.234, 2.824, 3.476, 4.063, 4.709, 5.292, 5.933, 6.415,
];
const tenWide = [
  0.996, 1.646, 2.314, 2.934, 3.588, 4.213, 4.861, 5.483, 6.137, 6.767,
];
interface Target {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

function addSeat(
  frame: ReturnType<typeof roomFrame>,
  bank: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach?: number[];
  }[],
  id: string,
  px: number,
  pz: number,
  y: number,
  yaw: number,
  stand: number[],
) {
  const [x, z] = frame.at(px, pz);
  const target: Target = {
    id: "E7/" + id,
    x,
    z,
    y: frame.level + y + 0.456,
    angle: roomRotation + yaw,
  };
  if (stand)
    target.approach = [...frame.at(stand[0], stand[1]), frame.level + stand[2]];
  bank.push(target);
  return { px, pz, yaw };
}
export function samples(a: number, b: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}
for (const hall of upperHalls) {
  const {
    cx,
    front: [l, r],
    reverse,
    back,
    frame,
    id,
    n,
  } = hall;
  const name = "E7 " + id;
  upperDoors.push(
    frame.door(name, (l + r) * 0.5, 1.026, pi, r - l, {
      single: true,
      hinge: reverse || hall.offset ? 1 : -1,
    }),
  );
  for (const [x] of back)
    upperDoors.push(frame.door(name, x, roomDepth, 0, 2.052));
  for (let row = 0; row < 7; row++) {
    const y = Math.max(0, row - 1) * rise;
    for (const side of [-1, 1]) {
      const places =
        row === 0
          ? (side === 1) !== !!reverse
            ? five
            : hall.offset
              ? [1.028, 1.563, 2.22, 2.771]
              : short
          : hall.offset
            ? row === 1
              ? tenNarrow
              : tenWide
            : row === 1
              ? tenth
              : full;
      const a = 0.638,
        b = places.at(-1)! + 0.278;
      const seats: { px: number; pz: number; yaw: number }[] = [];
      for (const [i, delta] of places.entries()) {
        const x = cx + side * delta,
          z = rowZ(hall, row, x) + 0.702;
        const yaw = pi + Math.atan(2 * curves[row] * (x - cx));
        let stand!: number[];
        if (i === 0 || i === places.length - 1) {
          const sx = i === 0 ? cx + side * 0.189 : x + side * 0.795;
          const sz = rowZ(hall, row, sx) + (row === 0 && i ? 0.868 : 0.698);
          stand = [sx, sz, yAt(hall, sx, sz)];
        }
        seats.push(
          addSeat(
            frame,
            upperSeats[n - 4],
            id + "/" + row + "/" + side + "/" + i,
            x,
            z,
            y,
            yaw,
            stand,
          ),
        );
      }
      hall.banks.push({
        row,
        y,
        seats,
        side,
        a: cx + side * a,
        b: cx + side * b,
      });
      // The last part of each front table steps towards the lecturer.
      // No fixed chairs or support beam occupy the adaptable places.
      if (!row)
        hall.banks.push({
          row,
          y,
          seats: [],
          side,
          a: cx + side * b,
          b: cx + side * (hall.offset ? 6.121 : 6.498),
          open: true,
        });
    }
  }
}
export const taskRows = [9.173, 7.99, 6.807, 5.624, 4.441, 3.258, 2.075];
export const pairs = [1.467, 2.597, 5.146, 6.276];
for (const room of workshops) {
  const name = "E7 " + room.id;
  const top = room.start === 0;
  upperDoors.push(
    workshop.door(name, 0.7275, room.rearZ, top ? pi : 0, 1.111, {
      single: true,
      hinge: top ? 1 : -1,
    }),
    workshop.door(name, 11.578, room.frontZ, pi / 2, 1.112, {
      single: true,
      hinge: top ? -1 : 1,
    }),
  );
  room.seats = [];
  for (const [row, x] of taskRows.entries()) {
    for (const [k, mid] of pairs.entries())
      for (const d of [-1, 1]) {
        const z = room.start + mid + 0.282 * d;
        let stand!: number[];
        if ((k % 2 === 0 && d === -1) || (k % 2 === 1 && d === 1)) {
          // The recessed rear doors cut the outside aisle short.
          // Step back into the cross aisle at those two corners.
          const corner =
            row === taskRows.length - 1 && (top ? k === 0 : k === 3);
          stand = corner
            ? [0.888, z - d * 0.349, 0]
            : [x - 0.5, z + d * 0.652, 0];
        }
        room.seats.push(
          addSeat(
            workshop,
            upperSeats[0],
            room.id + "/" + row + "/" + k + "/" + d,
            x - 0.503,
            z,
            0,
            pi * 0.5,
            stand,
          ),
        );
      }
  }
}
export function upperWalls(floor: Walls, n: number) {
  function helpers(frame: ReturnType<typeof roomFrame>) {
    function wall(a: number[], b: number[], r = 0.104, full = true) {
      floor.add(
        frame.at(...(a as [number, number])),
        frame.at(...(b as [number, number])),
        r,
        full,
      );
    }
    function run(points: number[][], r?: number, full?: boolean) {
      for (let i = 1; i < points.length; i++)
        wall(points[i - 1], points[i], r, full);
    }
    return { wall, run };
  }
  for (const hall of upperHalls) {
    if (hall.n !== n) continue;
    const {
      w,
      frame,
      front: [l, r],
      board: [a, b],
      back,
      lectern: [lx, lz],
    } = hall;
    const { wall, run } = helpers(frame);
    if (hall.v === 82.33) wall([0, roomDepth], [0, 1.026]);
    wall([w, 0], [w, roomDepth]);
    if (hall.reverse) {
      run([
        [0, 0],
        [l, 0],
        [l, 1.026],
        [a, 1.026],
        [a, 0],
      ]);
      run([
        [r, 0],
        [r, 1.026],
        [w, 1.026],
      ]);
      wall([r, 0], [w, 0]);
    } else {
      wall([0, 1.026], [l, 1.026]);
      run([
        [r, 1.026],
        [r, 0],
        [w, 0],
      ]);
      run([
        [r, 1.026],
        [b, 1.026],
        [b, 0],
      ]);
    }
    wall([lx - 0.438, lz], [lx + 0.438, lz], 0.373, false);
    let start = 0;
    const returns = (a: number, b: number) => {
      if (b > a)
        run(
          samples(a, b, Math.ceil(b - a)).map((x) => [x, returnZ(hall, x)]),
          0.065,
        );
    };
    for (const [door, l, r] of back) {
      const left = door - 1.026,
        right = door + 1.026;
      wall([start, roomDepth], [left, roomDepth]);
      returns(start, left);
      run(
        [
          [left, returnZ(hall, left)],
          [left, roomDepth],
        ],
        0.071,
      );
      run(
        [
          [right, returnZ(hall, right)],
          [right, roomDepth],
        ],
        0.071,
      );
      run(
        samples(l, r, 6).map((x) => [x, rearZ(hall, x)]),
        0.077,
      );
      start = right;
    }
    wall([start, roomDepth], [w, roomDepth]);
    returns(start, w);
    for (const bank of hall.banks) {
      const { row, a, b, open } = bank;
      const pad = bank.side * 0.186;
      const positions = samples(a + pad, b - pad, open ? 2 : 4);
      run(
        positions.map((x) => [x, rowZ(hall, row, x) + (open ? -0.177 : 0.23)]),
        0.232,
        false,
      );
      if (!open)
        run(
          positions.map((x) => [x, rowZ(hall, row, x) + 0.703]),
          0.231,
          false,
        );
    }
  }
  if (n !== 4) return;
  const { wall, run } = helpers(workshop);
  wall([0, partition], [12.48, partition], 0.162);
  wall([12.48, 1.719], [12.48, roomDepth - 1.719]);
  for (const room of workshops) {
    const z = (v: number) => (room.start === 0 ? v : roomDepth - v);
    run([
      [0, z(0.943)],
      [0.172, z(0.943)],
    ]);
    run([
      [1.283, z(0.943)],
      [1.827, z(0.943)],
      [1.827, z(0)],
      [11.578, z(0)],
      [11.578, z(0.366)],
    ]);
    run([
      [11.578, z(1.478)],
      [11.578, z(1.719)],
      [12.48, z(1.719)],
    ]);
    const [x, h] = room.lectern;
    wall([x, h - 0.423], [x, h + 0.423], 0.386, false);
    for (const x of taskRows) {
      for (const i of [0, 2]) {
        for (const d of [0, -0.493])
          wall(
            [x + d, room.start + pairs[i] - 0.309],
            [x + d, room.start + pairs[i + 1] + 0.309],
            0.259,
            false,
          );
      }
    }
  }
}
