import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import {
  place,
  studyGroup,
  furnitureWalls,
} from "./engineering-study-floor.ts";

const pi = Math.PI;
export const conrad = roomFrame(908, 185, "PSE", 2);
export const pitch = roomFrame(605, 44, "PSE", 2);
export const conradSeats: any[] = [];
export const conradDoors: any[] = [];
function opening(
  id: string,
  x: number,
  z: number,
  angle: number,
  hinge: number,
  swing = 1,
  width = 1.094,
  veneer = true,
) {
  conradDoors.push(
    conrad.door("E7 " + id, x, z, angle, width, {
      hinge,
      swing,
      single: true,
      veneer,
    }),
  );
}
function room(id: string) {
  return studyGroup(conrad, conradSeats, "E7/" + id);
}
export const mbet = [room("2324"), room("2328")];
export const lecture = room("2317"),
  hub = room("2357"),
  seminar = room("2343");
export const teamRooms: {
  id: string;
  a: number;
  b: number;
  lo: number;
  hi: number;
  mid: number;
  group: {
    name: string;
    tables: any;
    table: (
      x: number,
      z: number,
      w: number,
      d: number,
      turned: boolean,
      places: number,
      sides: number[],
      approach?: number,
      finish?: string,
      omit?: number[],
    ) => void;
  };
}[] = [];
const northLimits = [0.107, 3.046, 5.989, 9.064, 12.341, 15.757];
for (const [i, id] of ["2342", "2344", "2346", "2348", "2352"].entries()) {
  const a = northLimits[i],
    b = northLimits[i + 1];
  const lo = i === 4 ? 12.58 : b - 1.253,
    hi = lo + 1.087;
  const mid = (a + b) * 0.5;
  const group = room(id);
  group.table(mid, 20.735, 2.028, 0.846, true, 3, [-1, 1], -1);
  teamRooms.push({ id, a, b, lo, hi, mid, group });
  opening(id, (lo + hi) * 0.5, 17.796, pi, i === 4 ? 1 : -1, -1, 1.087);
}
// Stagger the two window banks so neither of the projecting columns
// cuts across the view from a corner swivel chair to the screen.
for (const [x, a, b, c, d] of [
  [-10.802, 0.958, 5.35, 10.129, 14.604],
  [-6.993, 1.813, 5.787, 9.48, 13.475],
]) {
  mbet[0].table(x, a, 3.075, 1.241, true, 4, [-1, 1], 1);
  mbet[0].table(x, b, 3.075, 1.241, true, 4, [-1, 1], -1);
  mbet[1].table(x, c, 3.075, 1.241, true, 4, [-1, 1], 1);
  mbet[1].table(x, d, 3.075, 1.241, true, 4, [-1, 1], -1);
}
opening("2324", -3.296, -1.4055, pi / 2, 1, 1, 1.093);
opening("2328", -3.296, 16.9555, pi / 2, -1, 1, 1.093);
for (const x of [3.385, 4.945, 6.505, 8.065, 9.625, 11.185]) {
  // Leave room to turn through the recessed 2317 door. Its closest
  // table can stay, but a chair at the aisle end blocks the approach.
  const omit = x === 9.625 ? [1] : undefined;
  lecture.table(x, 3.055, 3.602, 0.593, true, 6, [1], 1, "silver", omit);
  // Keep the rear corner clear alongside the second door.
  const count = x === 11.185 ? 4 : 5;
  lecture.table(
    x,
    5.905 + 0.3 * count,
    0.6 * count,
    0.593,
    true,
    count,
    [1],
    -1,
    "silver",
  );
}
opening("2317", 10.579, 0.541, pi, -1);
opening("2317", 13.121, 9.044, pi / 2, 1);
opening("2357", 16.487, 0.541, pi, 1);
opening("2357", 15.704, 9.044, -pi / 2, -1);
for (const x of [18.286, 23.528]) {
  hub.table(x, 2.647, 3.267, 1.109, false, 4, [-1, 1], x < 20 ? 1 : -1);
  hub.table(x, 7.147, 3.267, 1.109, false, 4, [-1, 1], x < 20 ? 1 : -1);
}
opening("2824", 25.93, 10.845, pi / 2, 1);
opening("2823", 23.158, -0.677, pi / 2, -1, 1, 1.089, false);
conradDoors.push(conrad.door("E7 2826", -1.1255, 17.796, 0, 2.131));
seminar.table(3.689, 12.552, 3.571, 1.341, false, 5, [-1, 1], 1);
opening("2343", 6.437, 15.488, 0, 1, -1);
export const pitchChairs = [
  [1.47, 4.857, pi / 2, -1],
  [1.512, 6.782, pi / 2, 1],
  [2.623, 1.218, 0, -1],
  [3.762, 1.264, 0, 1],
  [5.887, 10.542, pi, 1],
  [6.573, 7.646, -pi / 2, 1],
];
export const ping = [3.738, 8.184];
for (const [i, [x, z, angle, d]] of pitchChairs.entries()) {
  place(
    pitch,
    conradSeats,
    "E7/2334/" + i,
    x,
    z,
    angle,
    [x + 0.902 * d * Math.cos(angle), z - 0.902 * d * Math.sin(angle)],
    0.418,
  );
}
export function conradLabel(u: number, v: number) {
  if (u < 436 || u > 940 || v < 6 || v > 553) return;
  if (u < 605 && v >= 44 && v < 153) return "E7 · Pitch Space · 2334";
  const [x, z] = conrad.local(u, v);
  if (x > -2.28 && x < 0.102 && z > 0 && z < 17.796)
    return "E7 · Conrad School · 2826";
  if (x > -2.28 && x < 23.158 && z > -2.417 && z < 0)
    return "E7 · Conrad School · 2823";
  if (x < -2.28 && x >= -13.09 && z > -2.232 && z < 17.635) {
    if (x > -3.296 && (z < 0.116 || z > 15.458)) return;
    return z < 7.753 ? "E7 · MBET · 2324" : "E7 · MBET · 2328";
  }
  if (x > 0.102 && x < 26.94 && z >= 0 && z <= 9.678) {
    if (x >= 13.121 && x <= 15.704 && z >= 8.411) return;
    if (z < 0.541 && ((x > 9.59 && x < 11.392) || (x > 15.971 && x < 17.585)))
      return;
    return x <= 14.442
      ? "E7 · Conrad lecture room · 2317"
      : "E7 · Conrad Hub · 2357";
  }
  if (x > 0.102 && x < 7.163 && z > 9.678 && z < 15.488)
    return "E7 · Seminar · 2343";
  if (x > 13.121 && x < 25.93 && z > 9.679 && z < 12.489) return "E7 · 2824";
  if (z > 17.796 && z < 22.796) {
    for (const { id, a, b } of teamRooms)
      if (x > a && x < b) return "E7 · Team room · " + id;
  }
}
export function conradWalls(floor: Walls) {
  function wall(a: number[], b: number[], r = 0.088, full = true) {
    floor.add(
      conrad.at(...(a as [number, number])),
      conrad.at(...(b as [number, number])),
      r,
      full,
    );
  }
  function run(points: number[][], r?: number, full?: boolean) {
    for (let i = 1; i < points.length; i++)
      wall(points[i - 1], points[i], r, full);
  }
  function box(x: number, z: number, w: number, d: number) {
    const a = x - w / 2,
      b = x + w / 2,
      p = z - d / 2,
      q = z + d / 2;
    run(
      [
        [a, p],
        [b, p],
        [b, q],
        [a, q],
        [a, p],
      ],
      0.012,
    );
  }
  // MBET classroom pair on the north exterior, with deep door recesses.
  run([
    [-3.296, -1.952],
    [-3.296, -2.232],
    [-13.09, -2.232],
    [-13.09, 17.635],
    [-3.296, 17.635],
    [-3.296, 17.502],
  ]);
  run([
    [-3.296, -0.859],
    [-3.296, 0.116],
    [-2.28, 0.116],
    [-2.28, 15.458],
    [-3.296, 15.458],
    [-3.296, 16.409],
  ]);
  wall([-13.09, 7.753], [-2.28, 7.753]);
  wall([23.158, -2.417], [23.158, -1.2215]);
  wall([23.158, -0.1325], [23.158, 0]);
  wall([-3.296, 17.635], [-2.191, 17.796]);
  wall([0.102, 17.796], [-0.06, 17.796]);
  for (const x of [-12.447, -5.308])
    for (const z of [0.266, 15.062]) box(x, z, 0.703, 0.674);
  // The hub doors meet inside the 2824 alcove. Its opposite wall
  // looks through three panes onto the light well with the blue ceiling.
  run([
    [10.032, 0.541],
    [9.59, 0.541],
    [9.59, 0],
    [0.102, 0],
    [0.102, 15.488],
    [5.89, 15.488],
  ]);
  run([
    [11.126, 0.541],
    [11.392, 0.541],
    [11.392, 0],
    [15.971, 0],
    [15.971, 0.541],
    [15.94, 0.541],
  ]);
  run([
    [17.034, 0.541],
    [17.585, 0.541],
    [17.585, 0],
    [26.94, 0],
    [26.94, 9.678],
    [15.704, 9.678],
    [15.704, 9.591],
  ]);
  run([
    [13.121, 8.497],
    [13.121, 8.411],
    [15.704, 8.411],
    [15.704, 8.497],
  ]);
  wall([14.442, 0], [14.442, 8.411]);
  wall([25.93, 9.678], [25.93, 10.298]);
  run([
    [25.93, 12.489],
    [25.93, 11.392],
    [15.735, 11.392],
    [15.735, 12.489],
    [26.934, 12.489],
    [26.934, 22.676],
  ]);
  wall([15.758, 12.489], [15.758, 17.827]);
  wall([0.102, 9.678], [13.119, 9.678]);
  wall([7.163, 9.678], [7.163, 15.488]);
  run([
    [6.984, 15.488],
    [13.119, 15.488],
    [13.119, 9.591],
  ]);
  for (const x of [0.423, 9.175, 17.944, 26.671]) box(x, 0.245, 0.699, 0.675);
  for (const x of [0.423, 9.175]) box(x, 15.163, 0.699, 0.675);
  wall([1.796, 7.555], [1.796, 8.367], 0.375, false);
  for (const { a, b, lo, hi } of teamRooms) {
    run([
      [lo, 17.796],
      [a, 17.796],
      [a, 22.796],
      [b, 22.796],
    ]);
    wall([hi, 17.796], [b, 17.796]);
  }
  wall([15.757, 17.796], [15.757, 22.796]);
  furnitureWalls(wall, [
    ...mbet,
    lecture,
    hub,
    seminar,
    ...teamRooms.map((r) => r.group),
  ]);
  for (const [x, z] of pitchChairs)
    floor.add(pitch.at(x, z), pitch.at(x, z), 0.457, false);
  const [x, z] = ping;
  const outline = [
    [x - 0.762, z - 1.37],
    [x + 0.762, z - 1.37],
    [x + 0.762, z + 1.37],
    [x - 0.762, z + 1.37],
  ];
  for (let i = 0; i < outline.length; i++)
    floor.add(
      pitch.at(...(outline[i] as [number, number])),
      pitch.at(...(outline[(i + 1) % 4] as [number, number])),
      0.017,
      false,
    );
  floor.add(pitch.at(0.364, 0.243), pitch.at(0.364, 12.48), 0.317, false);
}
