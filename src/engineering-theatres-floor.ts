import type { Walls } from "./motion.ts";
import { roomFrame, roomRotation } from "./engineering-axes.ts";

// 067E7 floor 03. Measured from the intersection of the two long
// corridor wall centrelines at the 3327 end of the lecture block.
export const third = roomFrame(908, 103, "PSE", 3);
const { at, local, door, level } = third;
export const width = 32.9175,
  depth = 15.487;
export const tread = 0.156,
  carpet = 0.011,
  landing = carpet + 5 * tread;
export const risers = [15.243, 14.926, 14.622, 14.305, 14.001];
export const theatreDoors = [
  door("E7 3343", 0, 6.9675, -Math.PI / 2, 1.149, {
    single: true,
    hinge: 1,
    y: level + carpet,
  }),
  door("E7 3353", 26.1445, 0, Math.PI, 1.113, {
    single: true,
    hinge: 1,
    y: level + carpet,
  }),
  door("E7 3343", 15.255, 11.082, 0, 2.052, { y: level + landing }),
  door("E7 3353", 17.662, 11.082, 0, 2.052, { y: level + landing }),
];

// Decimal angles measured about the two centres of the fixed seating.
// The low first tables include empty places for visiting chairs. The
// single fixed chair beside them changes ends in 3353.
const rows = [
  [[2.48], [55.2, 63.66]],
  [
    [0.61, 5.96, 11.77, 17.16, 22.86, 28.22, 34.01],
    [52.66, 58.89, 64.26, 70.55, 75.88, 82.1, 87.57, 92.97],
  ],
  [
    [0.91, 5.88, 10.36, 15.75, 20.25, 25.59, 30.1, 35.48],
    [50.91, 56.8, 61.28, 67.22, 71.69, 77.56, 82.07, 87.96, 92.48],
  ],
  [
    [0.96, 4.81, 9.83, 13.73, 18.73, 22.61, 27.6, 31.46, 36.48],
    [
      49.7, 54.36, 58.22, 62.87, 66.73, 71.41, 75.25, 79.94, 83.78, 88.47,
      92.32,
    ],
  ],
  [
    [0.6, 4.01, 7.96, 11.34, 15.28, 18.68, 22.63, 25.99, 29.96, 33.28, 37.27],
    [
      48.8, 53.23, 56.61, 61.12, 64.45, 68.91, 72.31, 76.75, 80.15, 84.59,
      87.96, 91.85,
    ],
  ],
  [
    [
      0.6, 4.07, 7.07, 10.84, 13.84, 17.6, 20.61, 24.37, 27.34, 31.12, 34.14,
      37.87,
    ],
    [
      48.12, 52.33, 55.31, 59.56, 62.55, 66.81, 69.81, 74.06, 77.05, 81.29,
      84.31, 88.55, 91.5,
    ],
  ],
  [
    [
      0.72, 3.45, 6.97, 9.7, 13.27, 15.96, 19.52, 22.23, 25.82, 28.52, 32.05,
      34.77, 38.36,
    ],
    [47.53, 50.8, 53.49, 56.77, 59.47, 62.73, 65.43],
  ],
];
const degree = Math.PI / 180;
const sx = 0.9846,
  sz = 1.0154;
interface Bank {
  a: number;
  b: number;
  radius: number;
  y: number;
  seats: { px: number; pz: number; yaw: number; theta: number }[];
  openTable: boolean;
  branch: number;
}

export interface Fan {
  id: string;
  x: number;
  z: number;
  side: number;
  banks: Bank[];
}

export const fans = [
  { id: "3343", x: 1.844, z: 1.856, side: 1 },
  { id: "3353", x: 31.087, z: 1.856, side: -1 },
] as Fan[];
export const edges = [7.182, 8.417, 9.652, 10.887, 12.122];
const fronts = [4.403, 5.945, ...edges];
export function fanPoint(
  fan: (typeof fans)[number],
  r: number,
  a: number,
): [number, number] {
  return [
    fan.x + fan.side * sx * r * Math.cos(a * degree),
    fan.z + sz * r * Math.sin(a * degree),
  ];
}
export function arc(
  fan: (typeof fans)[number],
  r: number,
  a: number,
  b: number,
  n: number,
) {
  const points: [number, number][] = [];
  for (let k = 0; k <= n; k++)
    points.push(fanPoint(fan, r, a + ((b - a) * k) / n));
  return points;
}
export function stepArc(fan: (typeof fans)[number], r: number) {
  const edge = fan.side > 0 ? fan.x : width - fan.x;
  return arc(
    fan,
    r,
    -Math.asin(fan.z / (sz * r)) / degree,
    90 + Math.asin(edge / (sx * r)) / degree,
    25,
  );
}
const pointInBlock = (u: number, v: number) =>
  u >= 703 && u <= 908 && v >= 103 && v <= 553;
function height(x: number, z: number) {
  if (x > 11.83 && x < 21.1 && z >= 13.47) {
    return carpet + 5 * tread * Math.max(0, Math.min(1, (15.402 - z) / 1.555));
  }
  const fan = x < width * 0.5 ? fans[0] : fans[1];
  const r = Math.hypot((x - fan.x) / sx, (z - fan.z) / sz);
  let y = carpet;
  for (const edge of edges) {
    if (r < edge - 0.284) break;
    y += tread * Math.min(1, 0.5 + (r - edge) / 0.568);
  }
  return y;
}
export function theatreSurface(u: number, v: number) {
  if (pointInBlock(u, v)) return level + height(...local(u, v));
  return undefined;
}
export function theatreLabel(u: number, v: number) {
  if (!pointInBlock(u, v)) return;
  const [x, z] = local(u, v);
  if (
    z > 11.082 &&
    Math.abs(x - 16.459) < Math.min(4.64, 2.306 + 0.956 * (z - 11.082))
  )
    return "E7 · 3343 / 3353 landing";
  return x < width * 0.5 ? "E7 · 3343" : "E7 · 3353";
}
export const theatreSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
}[] = [];
interface Seat {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

for (const fan of fans) {
  fan.banks = [];
  for (const [row, angles] of rows.entries()) {
    for (const [branch, places] of angles.entries()) {
      const openTable = row === 0;
      const bearings = openTable && !branch && fan.side < 0 ? [31.77] : places;
      const radius = fronts[row];
      const y = carpet + tread * Math.max(0, row - 1);
      const endAllowance = 0.277 / (radius * degree);
      const a = openTable ? (branch ? 50.3 : -3.8) : bearings[0] - endAllowance;
      const b = openTable
        ? branch
          ? 93.6
          : 36.4
        : bearings.at(-1)! + endAllowance;
      const seats: { px: number; pz: number; yaw: number; theta: number }[] =
        [];
      for (const [i, theta] of bearings.entries()) {
        const seatRadius = radius + 0.701;
        const [px, pz] = fanPoint(fan, seatRadius, theta);
        const [x, z] = at(px, pz);
        const yaw = Math.atan2(fan.x - px, fan.z - pz);
        const seat: Seat = {
          id: "E7/" + fan.id + "/" + row + "/" + branch + "/" + i,
          x,
          z,
          y: level + y + 0.456,
          angle: roomRotation + yaw,
        };
        if (i === 0 || i === bearings.length - 1) {
          const direction =
            i === 0 && !(row === 0 && !branch && fan.side < 0) ? -1 : 1;
          const bearing = theta + (direction * 0.85) / (seatRadius * degree);
          const q = fanPoint(
            fan,
            seatRadius + (openTable ? 0.143 : 0),
            bearing,
          );
          seat.approach = [...at(...q), level + height(...q)];
        }
        seats.push({ px, pz, yaw, theta });
        theatreSeats.push(seat);
      }
      fan.banks.push({ a, b, radius, y, seats, openTable, branch });
    }
  }
}

export function theatreWalls(floor: Walls) {
  function wall(p: number[], q: number[], r = 0.105, full = true) {
    floor.add(
      at(...(p as [number, number])),
      at(...(q as [number, number])),
      r,
      full,
    );
  }
  function run(pts: number[][], r?: number, full?: boolean) {
    for (let i = 1; i < pts.length; i++) wall(pts[i - 1], pts[i], r, full);
  }
  run([
    [0, 6.393],
    [0, 0],
    [25.588, 0],
  ]);
  run([
    [26.701, 0],
    [width, 0],
    [width, depth],
    [21.106, depth],
    [21.106, 13.48],
    [18.75, 11.082],
    [18.688, 11.082],
  ]);
  run([
    [0, 7.542],
    [0, depth],
    [11.822, depth],
    [11.822, 13.48],
    [14.172, 11.082],
    [14.229, 11.082],
  ]);
  run([
    [16.281, 11.082],
    [16.636, 11.082],
  ]);
  wall([16.459, 0], [16.459, 11.082], 0.118);
  for (const [x, z, w, d] of [
    [6.414, 0.324, 0.674, 0.516],
    [15.166, 0.324, 0.674, 0.516],
    [23.917, 0.324, 0.674, 0.516],
    [6.414, 15.173, 0.672, 0.58],
    [15.167, 15.198, 0.679, 0.716],
    [0.571, 15.141, 0.799, 0.68],
    [32.35, 15.141, 0.799, 0.68],
  ]) {
    run(
      [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
        [x - w / 2, z - d / 2],
      ],
      0.018,
    );
  }
  wall([21.1, 15.221], [23.969, 15.221], 0.19);
  for (const x of [12.129, 14.749, 15.588, 20.774])
    wall([x, 13.736], [x, 15.51], 0.058);
  for (const fan of fans) {
    const localX = (k: number) => (fan.side === 1 ? k : width - k);
    wall([localX(0.062), 3.802], [localX(3.739), 0.027], 0.235);
    wall([localX(3.788), 2.224], [localX(4.565), 1.444], 0.377, false);
    for (const bank of fan.banks) {
      const { a, b, radius, seats } = bank;
      run(
        arc(fan, radius + 0.247, a, b, Math.max(4, Math.ceil((b - a) / 8))),
        0.226,
        false,
      );
      for (const { px, pz } of seats) wall([px, pz], [px, pz], 0.259, false);
    }
  }
}
