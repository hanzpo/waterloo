import type { McSeat } from "./mc-room.ts";
import type { mbet } from "./engineering-conrad-floor.ts";
import type { labDoors } from "./engineering-ground-floor.ts";
import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import {
  place,
  studyGroup,
  furnitureWalls,
} from "./engineering-study-floor.ts";

const pi = Math.PI;
export const clinic = roomFrame(908, 830, "PSE", 2);
export const ideasSeats: McSeat[] = [];
export const ideasDoors: (typeof labDoors)[number][] = [];
const entry = (
  id: string | number,
  x: number,
  z: number,
  w: number,
  a: number,
  hinge?: number | string,
  swing = 1,
  veneer = true,
) => {
  ideasDoors.push(
    clinic.door("E7 " + id, x, z, a, w, {
      single: !!hinge,
      hinge,
      swing,
      veneer: !!hinge && veneer,
    }),
  );
};
entry("2409", 0.7555, 0.938, 1.065, pi, 1, 1, false);
entry("2409", 11.5045, 14.56, 2.023, 0);
entry("2472", 11.518, 17.752, 2.074, 0);
entry("2849", 15.936, 16.6695, 1.987, pi / 2);
export const studio = studyGroup(clinic, ideasSeats, "E7/2409");
// Two bands of 60 by 30 inch tables, measured from the second-floor
// room setup drawing. The centre row stops short of the podium. On
// the last table, keep the wheelchair position free of a loose chair.
for (const [i, z] of [2.736, 5.391, 7.962, 10.432, 12.841].entries()) {
  const short = i === 2;
  studio.table(
    short ? 4.094 : 3.334,
    z,
    short ? 3.048 : 4.572,
    0.762,
    false,
    short ? 4 : 6,
    [-1, 1],
    short ? [1] : [-1, 1],
    "studio",
  );
  studio.table(
    8.861,
    z + 0.038,
    4.572,
    0.762,
    false,
    6,
    [-1, 1],
    [-1, 1],
    "studio",
    i === 4 ? [5] : undefined,
  );
}
export interface BreakoutEntry {
  id: string;
  l: number;
  r: number;
  lo: number;
  hi: number;
  other: null | number;
  x: number;
  group: (typeof mbet)[number];
  ends: { x: number; z: number; yaw: number }[];
}
export const breakout: BreakoutEntry[] = [];
for (const [id, l, r, lo, hinge, other, offset] of [
  ["2466", -10.361, -7.367, -8.668, -1, null, 0],
  ["2464", -7.367, -4.456, -5.749, -1, null, 0],
  ["2462", -4.456, -0.076, -4.371, 1, null, 0],
  ["2458", -0.076, 4.305, 0.174, 1, null, 0],
  ["2456", 4.305, 7.271, 5.979, -1, 5.996, -0.249],
  ["2454", 7.271, 10.231, 8.936, -1, 7.473, 0.263],
] satisfies [string, number, number, number, number, number | null, number][]) {
  const width = 1.058;
  entry(id, lo + width / 2, 17.752, width, pi, hinge, -1);
  if (other !== null)
    entry(id, other + width / 2, 22.659, width, 0, id === "2454" ? -1 : 1, -1);
  const group = studyGroup(clinic, ideasSeats, "E7/" + id);
  const large = r - l > 4;
  const x = (l + r) * 0.5 + offset;
  group.table(
    x,
    20.318,
    large ? 2.158 : 1.883,
    large ? 1.148 : 0.755,
    true,
    3,
    [-1, 1],
    -1,
  );
  const ends: { x: number; z: number; yaw: number }[] = [];
  if (large)
    for (const d of [-1, 1]) {
      ends.push(
        place(
          clinic,
          ideasSeats,
          "E7/" + id + "/end/" + d,
          x,
          20.318 + d * 1.373,
          d === 1 ? pi : 0,
        ),
      );
    }
  breakout.push({ id, l, r, lo, hi: lo + width, other, x, group, ends });
}
// Event Space 2472. Match the three rows and eight columns of the
// published banquet arrangement. The two long aisles give access to
// the chair on either side of each table.
export const eventTables = [716, 757, 798, 839, 880, 921, 962, 1003].flatMap(
  (v) => [
    [468, v],
    [518, v],
    [568, v],
  ],
);
export const rounds = eventTables.map(([u, v], i) => {
  const [x, z] = clinic.local(u, v);
  for (let j = 0; j < 8; j++) {
    const a = (pi * j) / 4,
      d = Math.sin(a);
    const approach =
      j === 2 || j === 6 ? [x + 0.678, z + d * 1.684] : undefined;
    place(
      clinic,
      ideasSeats,
      "E7/2472/" + i + "/" + j,
      x - 1.005 * Math.cos(a),
      z + 1.005 * d,
      a + pi / 2,
      approach,
      0.487,
    );
  }
  return [x, z];
});
export function ideasLabel(u: number, v: number) {
  if (v < 685 || v > 1208 || u < 436 || u > 942) return;
  const [x, z] = clinic.local(u, v);
  if (z > 22.659 && v < 1045) return "E7 · Event Space · 2472";
  if (x > 0 && x < 12.768 && z > -0.04 && z < 15.57) {
    if ((x < 1.92 && z < 0.938) || (x >= 10.231 && z > 14.56)) return;
    return "E7 · IDEAs Clinic · 2409";
  }
  if (z > 17.752 && z < 22.659) {
    if (x > 10.231 && x < 12.769) return "E7 · Event Space · 2472";
    for (const { l, r, id } of breakout)
      if (x > l && x < r) return "E7 · Breakout room · " + id;
  }
  if (z >= 15.571 && z <= 17.752 && x < 15.936) return "E7 · 2849";
  return undefined;
}
export function ideasWalls(floor: Walls) {
  function wall(a: number[], b: number[], r = 0.074, full = true) {
    floor.add(
      clinic.at(...(a as [number, number])),
      clinic.at(...(b as [number, number])),
      r,
      full,
    );
  }
  function run(points: number[][], r?: number) {
    for (let i = 1; i < points.length; i++) wall(points[i - 1], points[i], r);
  }
  // The two recessed doors sit back from their corridors by different
  // distances. The in-between return encloses the recording rooms.
  run([
    [0.223, 0.938],
    [0.112, 0.938],
    [0.112, 0],
    [0, 0],
    [0, 15.571],
    [10.231, 15.571],
    [10.231, 14.56],
    [10.493, 14.56],
  ]);
  run([
    [1.288, 0.938],
    [1.92, 0.938],
    [1.92, -0.04],
    [25.237, -0.04],
    [25.237, 15.488],
    [12.768, 15.488],
    [12.768, 14.56],
    [12.516, 14.56],
  ]);
  wall([12.768, -0.04], [12.768, 14.56]);
  wall([15.936, 15.488], [15.936, 15.676]);
  wall([15.936, 17.663], [15.936, 17.829]);
  // Columns, podium, source separation station and paired storage.
  for (const x of [4.303, 13.08])
    for (const z of [0.241, 15.178]) wall([x - 0.11, z], [x + 0.11, z], 0.333);
  wall([1.335, 6.967], [1.335, 8.723], 0.371, false);
  wall([6.691, 15.083], [8.918, 15.083], 0.411, false);
  wall([2.381, 0.282], [2.989, 0.282], 0.315, false);
  for (const { l, r, lo, hi, other, ends } of breakout) {
    run([
      [lo, 17.752],
      [l, 17.752],
      [l, 22.659],
    ]);
    wall([hi, 17.752], [r, 17.752]);
    if (other !== null) {
      wall([l, 22.659], [other, 22.659]);
      wall([other + 1.058, 22.659], [r, 22.659]);
    } else wall([l, 22.659], [r, 22.659]);
    for (const { x, z } of ends) wall([x, z], [x, z], 0.259, false);
  }
  run([
    [10.481, 17.752],
    [10.231, 17.752],
    [10.231, 22.659],
  ]);
  run([
    [12.555, 17.752],
    [12.769, 17.752],
    [12.769, 22.89],
  ]);
  wall([12.769, 17.752], [12.792, 17.829]);
  wall([12.769, 22.89], [15.598, 22.89]);
  furnitureWalls(wall, [studio, ...breakout.map((r) => r.group)]);
}
