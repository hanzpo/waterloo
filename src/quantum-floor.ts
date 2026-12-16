import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { qLabDoors, labEdges, labLocation } from "./quantum-lab-floor.ts";
import { flight, levelAt, stairEdges } from "./levels.ts";
import { onPlan } from "./plan.ts";
const { PI } = Math;
import {
  qLevels,
  qHalls,
  qLectureDoors,
  hallRise,
  teachingName,
  teachingWalls,
} from "./quantum-classrooms.ts";
export { qLevels };
const [conc, g, up] = qLevels;
// Ground-floor survey tied to the corners of the cleanroom, the bottom
// of 1851 and the western lecture theatre. The line of 1841 is set back
// from the upper gallery. The two undercrofts are kept outdoors.
export const qPlan = [
  [-54.012, -54.328],
  [-22.001, -54.328],
  [-22.001, -58.389],
  [23.55, -58.389],
  [23.55, -43.41],
  [37.41, -43.41],
  [37.41, -35.318],
  [41.095, -35.318],
  [41.095, 8.125],
  [-0.138, 8.125],
  [-0.138, 11.841],
  [-7.736, 11.841],
  [-7.737, 8.125],
  [-11.169, 8.125],
  [-11.169, 1.95],
  [-26.935, 1.95],
  [-26.935, -29.379],
  [-26.78, -29.379],
  [-26.78, -30.966],
  [-26.914, -30.966],
  [-26.914, -36.848],
  [-54.017, -36.848],
  [-54.012, -54.328],
];
export const qBasement = [
  [-0.079, -35.482],
  [41.033, -35.482],
  [41.033, -29.085],
  [2.105, -29.085],
  [2.105, -17.582],
  [-0.079, -17.582],
];
export const qAuditorium = [
  [-53.972, -54.179],
  [-41.917, -54.179],
  [-41.917, -38.399],
  [-53.972, -38.399],
];
export const lowerWell = [
  [7.18, -33.321],
  [16.386, -33.321],
  [16.386, -31.142],
  [7.18, -31.142],
];
export const qUpperPlan = [
  [-21.979, -37.041],
  [-7.235, -37.041],
  [-7.235, -40.483],
  [0.09, -40.483],
  [0.09, -37.041],
  [2.694, -37.041],
  [2.694, -35.335],
  [33.151, -35.335],
  [33.151, -44.193],
  [37.389, -44.193],
  [37.389, -35.335],
  [41.097, -35.335],
  [41.097, 8.127],
  [0.129, 8.127],
  [0.129, -6.406],
  [2.201, -6.406],
  [2.201, -29.104],
  [-0.664, -29.104],
  [-0.664, -34.784],
  [-21.979, -34.784],
];
export const upperWell = [
  [6.951, -35.288],
  [19.188, -35.288],
  [19.188, -31.123],
  [6.951, -31.123],
];
// The return from the piano gallery is alongside the open-riser stair,
// so the foot solver can distinguish the two even at the shared landing.
export const down = flight(
  [7.236, g, -32.193],
  [15.891, conc, -32.193],
  1.914,
  24,
  1.22,
);
export const rise = flight(
  [7.682, g, -34.298],
  [18.657, up, -34.298],
  1.828,
  26,
  1.508,
);
export const half = (up + g) / 2;
export const oakFlight = [
  flight([-5.056, g, -40.48], [-5.056, half, -44.507], 1.758, 13),
  flight([-3.158, half, -44.507], [-3.158, up, -40.48], 1.758, 13),
];
export const qStairs = [down, rise, ...oakFlight];
export const westAisles = [-53.242, -48.081, -41.412];
export const retractable = flight(
  [-48.849, -3.073, -48.081],
  [-42.091, g, -48.081],
  1.094,
  21,
);
// Door arcs on the published QNC first-floor plan. Positive swing
// opens towards the local front of the frame. The 1801 cross-door
// opens south into the vestibule, opposite the north exit on that axis.
export interface IqcDoor {
  x: number;
  z: number;
  angle: number;
  width: number;
  name: string;
  hinge: number;
  y: number;
  clear?: any;
  swing?: any;
}

const iqcDoors = (
  [
    [-32.013, -39.691, PI / 2, 2.075, "1103A", -1],
    [-40.09, -40.689, 0, 2.183, "1103", -1],
  ] as [number, number, number, number, string, number][]
).map(
  ([x, z, angle, width, name, hinge]) =>
    ({
      x,
      z,
      angle,
      width,
      name,
      hinge,
      y: g,
    }) as IqcDoor,
);
export const qDoors = [
  ...(
    [
      // Both pairs open toward Ring Road. Keep the dividing mullion fixed.
      [-26.912, -33.896, -PI / 2, 4.332, g, "1801", false, 1, true],
      [-22.013, -33.896, -PI / 2, 4.332, g, "1801", true, 1, true],
      [-24.379, -36.554, PI, 2.137, g, "1801 north", true, -1],
      [-23.941, -54.319, PI, 2.341, g, "1817", false, 1, true],
      [35.321, -43.235, PI, 2.199, g, "1841", false, 1, true],
      [35.321, -35.501, PI, 2.199, g, "1841", true, 1, true],
      [38.843, 8.107, 0, 2.181, g, "1861", false, 1],
      [38.843, 4.957, 0, 2.181, g, "1861", true, 1],
      [38.142, 8.129, 0, 2.238, up, "B2", true, undefined, true],
      [-1.11, -35.373, 0, 2.077, g, "1826", true, -1],
      [-1.091, -37.052, 0, 2.052, up, "Gallery", true],
    ] as [
      number,
      number,
      number,
      number,
      number,
      string,
      boolean,
      (number | undefined)?,
      boolean?,
    ][]
  ).map(([x, z, angle, width, y, name, internal, swing, assist]) => ({
    x,
    z,
    angle,
    width,
    y,
    name,
    internal,
    swing,
    assist,
    ...(name === "1801"
      ? { banks: 2, clear: 3.94, post: 0.124 }
      : { banks: 1, clear: name === "1817" ? 1.882 : 1.929 }),
  })),
  ...[...iqcDoors, ...qLectureDoors, ...qLabDoors].map((d) => ({
    ...d,
    clear: d.clear ?? 0.958,
    kind: "lecture",
    internal: true,
    single: true,
    swing: d.swing ?? 1,
    banks: 1,
  })),
].map((d) => ({ ...d, building: "QNC" }));
export function atQNC(x: number, z: number) {
  return x >= -54.061 && x < 41.199 && z >= -58.411 && z < 11.845;
}
export function qHeight(x: number, z: number, y: number | Matrix4 = 0) {
  if (z < -54.356 && x < -4.16) {
    const walk = northGrade(x, z);
    if (walk !== undefined) return walk;
  }
  if (!atQNC(x, z)) return;
  if (
    x > -6.037 &&
    x < -2.163 &&
    z <= -44.504 &&
    z > -46.4 &&
    (y as number) > 1.763 &&
    (y as number) < 2.332
  )
    return half;
  if (x < -41.902 && z >= -54.19 && z < -38.385 && x > -53.986) {
    return retractable.surface(x + 48.849);
  }
  const hall = qHalls[Number((y as number) > g + 2.38)];
  if (
    x > hall.left &&
    x < hall.right &&
    z > hall.front - 0.62 &&
    z < hall.rear &&
    (y as number) > g - 0.35
  ) {
    return hall.y + hallRise(hall, x, z);
  }
  if (((y as number) > 1.8 && onPlan(x, z, qUpperPlan)) || onPlan(x, z, qPlan))
    return levelAt(x, z, y as number, qLevels, qStairs);
}
export function qLocation(x: number, z: number, y: number) {
  if (!atQNC(x, z)) return "";
  if (x < -32.051 && z < -38.4 && onPlan(x, z, qPlan))
    return "QNC · IQC seminar room";
  if (y < -1.392 && onPlan(x, z, qBasement)) return "QNC · Lower study gallery";
  const lab = labLocation(x, z, y);
  if (lab) return "QNC · " + lab;
  const name = teachingName(x, z, y);
  if (name) return name;
  if (x > -7.311 && x < 0.086 && z < -37.11 && z > -51.44)
    return "Institute for Quantum Computing";
  if (y > 1.95 && onPlan(x, z, qUpperPlan))
    return "Quantum Nano Centre · Second floor";
  if (!onPlan(x, z, qPlan)) return "";
  if (z < -35.378 && x > -21.976 && x < 2.746)
    return "Institute for Quantum Computing";
  if (x > 34.843 && z > -29.17) return "QNC · Rock Garden study corridor";
  return "Quantum Nano Centre · First floor";
}
export function quantumWalls(walls: Walls) {
  const low = walls.between(-5, -1.896),
    main = walls.between(-1.898, 1.95),
    high = walls.between(1.986, 6.446);
  const room = (wall: Walls, a: number, c: number, d: number, e: number) =>
    wall.rect((a + d) / 2, (c + e) / 2, d - a, e - c);
  const bar = (
    w: Walls,
    x: number,
    z: number,
    u: number,
    v: number,
    h = true,
  ) => w.add([x, z], [u, v], 0.035, h);
  // West hall. The two thresholds in the wind lobby and the one facing
  // 1103A are independent. Keep the column inside the reception, off the path.
  main.poly([
    [-25.118, -54.321],
    [-54.013, -54.321],
    [-54.013, -36.853],
    [-26.912, -36.853],
    [-26.912, -36.058],
  ]);
  main.poly([
    [-22.783, -54.321],
    [-21.94, -54.321],
    [-21.94, -58.384],
    [23.57, -58.384],
    [23.57, -43.287],
    [34.22, -43.287],
  ]);
  main.poly([
    [36.426, -43.287],
    [37.401, -43.287],
    [37.401, -35.317],
    [41.095, -35.317],
    [41.095, 8.125],
    [39.927, 8.125],
  ]);
  main.poly([[37.747, 8.125], ...qPlan.slice(9, 20), [-26.912, -31.722]]);
  for (const z of [-36.567, -30.961]) {
    if (z < -35) {
      bar(main, -26.921, z, -25.454, z);
      bar(main, -23.304, z, -22.017, z);
    } else bar(main, -26.921, z, -22.017, z);
  }
  bar(main, -22.013, -38.468, -22.013, -36.058);
  bar(main, -22.013, -31.722, -22.013, -30.981);
  bar(main, -26.813, -29.331, -0.099, -29.331);
  bar(main, -0.151, -29.317, -0.151, -6.144);
  room(main, -32.001, -52.87, -26.299, -44.913);
  bar(main, -32.017, -54.308, -32.017, -40.719);
  bar(main, -32.016, -38.574, -32.016, -37.101);
  bar(main, -53.798, -38.507, -32.037, -38.507);
  bar(main, -42.15, -40.687, -41.18, -40.687);
  bar(main, -39, -40.687, -32.031, -40.687);
  bar(main, -42.091, -40.686, -42.091, -38.429);
  for (const x of [-36.796, -29.766])
    main.add([x, -57.931], [x, -57.931], 0.415);
  for (const x of [-30.441, -22.046])
    main.add([x, -40.493], [x, -40.493], 0.322);
  // Tiered seating and foot-height ramps share the aisle endpoints.
  for (const [a, b] of [
    [-52.652, -48.691],
    [-47.479, -42.077],
  ]) {
    const tiers = walls.between(-3.534, 1.227);
    room(tiers, -48.845, a, -42.138, b);
  }
  walls.between(-3.84, 1.389).poly([
    [-42.3, -53.901],
    [-53.666, -53.901],
    [-53.666, -38.616],
    [-42.086, -38.616],
    [-42.086, -40.714],
  ]);
  walls.between(-3.835, 1.814).add([-48.849, -40.733], [-42.113, -40.733]);
  // Reception and writable panels along the central gallery.
  room(main, -21.974, -58.197, -7.286, -38.404);
  room(main, -21.84, -38.417, -7.484, -36.9);
  bar(main, -7.296, -38.468, -7.296, -35.344);
  bar(main, -7.296, -35.344, -2.155, -35.344);
  bar(main, -0.046, -35.344, 34.168, -35.344);
  bar(main, 36.422, -35.359, 37.409, -35.359);
  main.poly([
    [2.668, -35.321],
    [2.668, -51.397],
    [-7.311, -51.397],
    [-7.311, -38.445],
  ]);
  main.rect(1.779, -37.335, 1.241, 3.139);
  main.poly([
    [-5.998, -40.484],
    [-5.998, -46.323],
    [-2.218, -46.323],
    [-2.218, -40.484],
    [-4.086, -40.484],
  ]);
  high.poly([
    [-7.218, -37.001],
    [-7.218, -40.473],
    [-4.09, -40.473],
  ]);
  high.poly([
    [-2.236, -40.473],
    [0.072, -40.473],
    [0.072, -37.05],
  ]);

  // Return landing of 1822. The space between the flights is a full
  // height timber fin. The plain wall closes below the projecting steps.
  const landing = walls.between(1.767, 2.298);
  landing.poly([
    [-5.977, -44.364],
    [-5.977, -46.337],
    [-2.223, -46.337],
    [-2.223, -44.364],
  ]);
  walls.between(-0.441, 4.92).add([-4.097, -40.5], [-4.097, -44.513], 0.077);
  main.add([2.079, -40.691], [2.079, -40.691], 0.351);
  for (const x of [29.297, 37.117]) main.add([x, -53.359], [x, -53.359], 0.415);
  teachingWalls(walls, main, high);
  for (const w of [main, high]) {
    for (const z of [-28.961, -22.82, -16.68, -10.538, -4.397, 1.743])
      w.rect(40.807, z, 0.656, 0.663);
  }
  labEdges(main, high);
  // Inner sidelights at the B2 vestibule. The overpass runs above.
  bar(main, 37.162, 4.957, 37.752, 4.957);
  bar(main, 39.934, 4.957, 41.086, 4.957);
  high.add([-0.667, -29.09], [2.202, -29.09]);
  high.add([2.213, -6.408], [2.213, -8.877]);
  high.poly([
    [39.261, 8.127],
    [41.095, 8.127],
    [41.095, -35.324],
    [37.386, -35.324],
    [37.386, -44.193],
  ]);
  high.poly([
    [33.155, -44.193],
    [33.155, -35.324],
    [7.007, -35.324],
    [6.921, -37.05],
    [-0.033, -37.05],
  ]);
  high.poly([
    [-2.126, -37.05],
    [-21.972, -37.05],
    [-21.972, -34.772],
    [-0.68, -34.772],
    [-0.68, -29.112],
    [2.104, -29.112],
  ]);
  // The central glass screen sits between the two flights. Seal the two
  // short ends of each opening at the level where a player could fall.
  for (const f of qStairs) stairEdges(walls, f, false);
  main.poly([
    [7.208, -31.142],
    [16.341, -31.142],
    [16.341, -33.322],
    [7.204, -33.322],
  ]);
  bar(main, 7.41, -33.307, 19.103, -33.307);
  high.poly([
    [19.193, -31.14],
    [6.976, -31.14],
    [6.976, -35.305],
  ]);
  bar(high, 19.193, -31.14, 19.193, -33.299);
  bar(high, 6.972, -35.264, 19.369, -35.264);
  low.poly([...qBasement, qBasement[0]]);
  low.poly([
    [7.188, -31.142],
    [7.188, -33.347],
    [15.81, -33.347],
  ]);
  bar(low, 7.19, -31.142, 15.816, -31.142);
}

// Elevation along the north walk outside 1811. The concrete ramp cut
// extends to the east retaining wall. The turf rises on its other side.
export const northX = [
  -49.6, -40.52, -37.3, -29.34, -26.105, -22.026, -18.316, -9.825, -4.16,
];
export const northZ = [
  -79.876, -74.849, -68.833, -65.897, -62.147, -58.375, -56.231, -54.356,
];
const section = [
  [0.034, 0.034, 0.034, 0.034, 0.034, 0.034, 0.034, 0.034, 0.034],
  [0.034, 0.145, 0.169, 0.216, 0.285, 0.285, 0.239, 0.12, 0.034],
  [0.034, 0.213, 0.283, 0.545, 0.618, 0.618, 0.569, 0.233, 0.034],
  [0.034, 0.213, 0.283, 0.545, 0.618, 0.618, 0.569, 0.233, 0.034],
  [0.034, 0.149, 0.201, 0.307, 0.347, 0.347, 0.273, 0.167, 0.034],
  [0.034, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.034],
  [0.034, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.034],
  [0.034, 0.034, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.034],
];
export function northGrade(x: number, z: number) {
  if (
    x < northX[0] ||
    x > northX.at(-1)! ||
    z < northZ[0] ||
    z > northZ.at(-1)!
  )
    return;
  const ix = northX.findIndex((v, i) => i > 0 && v >= x) - 1;
  const iz = northZ.findIndex((v, i) => i > 0 && v >= z) - 1;
  const u = (x - northX[ix]) / (northX[ix + 1] - northX[ix]);
  const v = (z - northZ[iz]) / (northZ[iz + 1] - northZ[iz]);
  const a = section[iz][ix],
    c = section[iz + 1][ix + 1];
  return u > v
    ? a * (1 - u) + section[iz][ix + 1] * (u - v) + c * v
    : a * (1 - v) + section[iz + 1][ix] * (v - u) + c * u;
}
