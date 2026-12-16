import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import { studyGroup, furnitureWalls } from "./engineering-study-floor.ts";

// 067E7 / 01. Use the same grid as 2409 above, with the origin on
// the wall shared by 1401 and the main bay of the IDEAs Clinic.
export const lab = roomFrame(908, 830, "PSE", 1),
  labSeats: any[] = [];
const pi = Math.PI;
export const labDoors = [
  lab.door("E7 1427", 1.96, 22.641, 0, 2.01, { shopfront: true }),
  lab.door("E7 1427", 9.672, 19.7335, pi / 2, 1.097, {
    veneer: true,
    single: true,
    hinge: 1,
  }),
  lab.door("E7 1427", 2.012, 0.009, pi, 2.086),
  lab.door("E7 1401", -10.607, -1.486, -pi / 2, 2.06, {
    swing: -1,
    shopfront: true,
  }),
  lab.door("E7 1437", 20.927, 16.843, pi / 2, 2.156, { veneer: true }),
  lab.door("E7 1437", 28.2235, 23.193, 0, 2.023, {
    internal: false,
    shopfront: true,
  }),
  lab.door("E7 1851", 9.727, 24.531, pi / 2, 2.198, { shopfront: true }),
  lab.door("E7 1853", 10.974, 31.119, 0, 2.022, { shopfront: true }),
];
function room(id: string) {
  return studyGroup(lab, labSeats, "E7/" + id);
}
export const wide = room("1427"),
  narrow = room("1437"),
  meeting = room("1401");
// Engineering's room setup has 3/4/3 tables across the large bay
// and three across the other. The first table nearest each doorway
// keeps one position clear for a wheelchair.
export const mainRows = [2.18, 4.95, 7.82, 10.74, 13.72];
export const smallRows = [2.18, 4.95, 7.82, 10.74, 13.448];
for (const [x, count] of [
  [4.93, 3],
  [11.47, 4],
  [18.063, 3],
  [25.649, 3],
]) {
  const small = x > 21;
  for (const [row, z] of (small ? smallRows : mainRows).entries()) {
    (small ? narrow : wide).table(
      x,
      z,
      count * 1.524,
      0.762,
      false,
      count * 2,
      [-1, 1],
      [-1, 1],
      "maple",
      row === 4 && (small || x < 6) ? [1] : undefined,
    );
  }
}
// Student team workbenches in 1401, apart from the counters along
// the window, leave the approach from the glass lobby clear.
for (const [x, length, n] of [
  [-2.558, 3.314, 4],
  [2.666, 3.536, 4],
])
  meeting.table(x, -4.117, length, 1.051, false, n, [-1, 1], [-1, 1], "maple");
export const labColumns = [
  [-4.454, -6.836],
  [4.303, -6.836],
  [4.303, 22.951],
  [30.562, 7.714],
  [21.805, 22.306],
  [30.562, 22.306],
  ...[4.303, 13.047, 21.805, 30.562].flatMap((x) => [
    [x, 0.257],
    [x, 15.237],
  ]),
];
export const rigStations = [23.567, 26.528, 29.568];
export function labLabel(u: number, v: number) {
  if (u < 495 || v < 685 || v > 1254) return;
  const [x, z] = lab.local(u, v);
  if (
    z < 0.009 &&
    x < 10.12 &&
    x > -10.607 &&
    (z > -2.951 || (x > -5.918 && x < 7.227))
  )
    return "E7 · Team meeting room · 1401";
  if (z < 0.009 || z > 23.193) return;
  if (x < (z < 12.742 ? 0.071 : -1.341)) return;
  if (x > (z < 15.526 ? 21.803 : 20.927)) return "E7 · IDEAs Clinic · 1437";
  if (z < 18.813 || (x < 9.672 && z < 22.641))
    return "E7 · IDEAs Clinic · 1427";
  if (x > 9.672 && x < 12.783) return "E7 · South lobby · 1851";
}
export function labWalls(floor: Walls) {
  function wall(a: number[], b: number[], r = 0.083, full = true) {
    floor.add(
      lab.at(...(a as [number, number])),
      lab.at(...(b as [number, number])),
      r,
      full,
    );
  }
  function run(points: number[][], r?: number, full?: boolean) {
    for (let i = 1; i < points.length; i++)
      wall(points[i - 1], points[i], r, full);
  }
  run([
    [-10.607, -2.516],
    [-10.607, -2.955],
    [-5.918, -2.955],
    [-5.918, -7.553],
  ]);
  run([
    [-10.607, -0.456],
    [-10.607, 0.009],
    [0.969, 0.009],
  ]);
  run([
    [7.227, -7.553],
    [7.227, -2.94],
    [10.116, -2.94],
    [10.116, 0.009],
  ]);
  run([
    [3.055, 0.009],
    [31.016, 0.009],
  ]);
  run([
    [0.071, 0.009],
    [0.071, 12.742],
    [-1.341, 12.742],
    [-1.341, 22.641],
    [0.955, 22.641],
  ]);
  run([
    [2.965, 22.641],
    [9.672, 22.641],
    [9.672, 20.282],
  ]);
  run([
    [9.672, 19.185],
    [9.672, 18.813],
    [20.927, 18.813],
  ]);
  run([
    [9.727, 22.641],
    [9.727, 23.432],
  ]);
  wall([9.764, 22.888], [10.271, 22.888], 0.188);
  wall([9.727, 25.63], [9.727, 25.991]);
  wall([9.727, 31.119], [9.963, 31.119]);
  wall([11.985, 31.119], [12.947, 31.119]);
  run([
    [21.803, 0.009],
    [21.803, 15.526],
    [20.927, 15.526],
    [20.927, 15.765],
  ]);
  run([
    [20.927, 17.921],
    [20.927, 23.193],
  ]);
  run([
    [12.783, 18.813],
    [12.783, 23.193],
    [27.212, 23.193],
  ]);
  wall([29.235, 23.193], [31.016, 23.193]);
  for (const [x, z] of labColumns) wall([x, z - 0.082], [x, z + 0.082], 0.367);
  wall([13.792, 0.354], [21.079, 0.354], 0.319);
  wall([22.665, 0.354], [29.596, 0.354], 0.314, false);
  wall([9.962, 18.484], [20.117, 18.484], 0.319);
  wall([-1.046, 15.822], [-1.046, 20.117], 0.287, false);
  wall([-3.672, -6.937], [3.615, -6.937], 0.334, false);
  wall([-5.591, -5.655], [-5.591, -3.684], 0.333, false);
  wall([1.416, 10.334], [1.416, 11.346], 0.368, false);
  wall([29.394, 7.404], [29.394, 8.423], 0.368, false);
  wall([21.333, 5.734], [21.333, 7.332], 0.281, false);
  wall([21.35, 18.711], [21.35, 20.965], 0.386, false);
  for (const x of rigStations) wall([x, 19.213], [x, 20.565], 0.111);
  furnitureWalls(wall, [wide, narrow, meeting]);
}
