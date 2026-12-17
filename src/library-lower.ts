import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import { serviceFront } from "./porter-fixed.ts";
import { PI } from "./build.ts";
import { archiveDoors } from "./porter-archives.ts";
import { partition, taskLight, armchair, studyChair } from "./student-room.ts";
import { monitor, groupTable } from "./library-stacks.ts";
import { range } from "./bookcase.ts";
import { glassLine } from "./library-main.ts";
import { levels } from "./library-floor.ts";
import { axes } from "./plan.ts";

const violet = "#3c386b",
  birch = 0xc6a67a,
  ivory = 0xe5e3da;
function cabinet(
  b: Build,
  x: number,
  z: number,
  w: number,
  a: number,
  count: number,
) {
  const { point } = axes(x, z, a);
  const part = (
    u: number,
    h: number,
    v: number,
    s: number,
    l: number,
    d: number,
    c: number,
  ) => {
    const [x, z] = point(u, v);
    b.box(x, h, z, s, l, d, c, a);
  };
  b.box(x, 0.727, z, w, 1.454, 0.616, 0x555657, a);
  part(0, 1.47, 0, w + 0.063, 0.037, 0.65, 0xb1aea2);
  for (let j = 0; j < count; j++) {
    const u = w * ((j + 0.5) / count - 0.5);
    for (let k = 0; k < 8; k++) {
      const h = k * 0.173 + 0.118;
      part(
        u,
        h,
        0.307,
        w / count - 0.017,
        0.16,
        0.046,
        k % 2 === 1 ? 0x777673 : 0x7f807d,
      );
      part(u - 0.104, h, 0.332, 0.148, 0.062, 0.013, 0xe3dbbd);
      part(u + 0.052, h, 0.349, 0.12, 0.031, 0.034, 0x494745);
    }
  }
  b.walls.add(point(-w * 0.5 + 0.241, 0), point(w * 0.5 - 0.241, 0), 0.306);
}
function microforms(b: Build, h: number) {
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  wall(68.139, 185.348, 68.139, 176.981);
  wall(68.139, 176.981, 86.534, 176.981);
  wall(86.534, 176.981, 86.534, 185.344);
  wall(68.139, 185.344, 68.82, 185.344);
  wall(69.998, 185.344, 74.694, 185.344);
  wall(74.694, 185.344, 74.694, 186.803);
  wall(74.694, 186.803, 77.924, 186.803);
  wall(77.924, 185.642, 77.924, 186.803);
  serviceFront(b, h, 0, 185.642, 79.423, 86.534, [[85.474, 1.035]]);
  b.box(68.519, (h + 2.265) / 2, 185.342, 3.3, h - 2.265, 0.144, ivory);
  b.box(78.642, (h + 2.265) / 2, 185.642, 1.59, h - 2.265, 0.144, ivory);
  b.sign(69.451, 2.568, 185.448, 2.246, 0.35, 0, "Microform Room", violet);
  cabinet(b, 68.663, 180.177, 5.752, PI / 2, 10);
  cabinet(b, 78.081, 177.499, 15.046, 0, 23);
  cabinet(b, 85.995, 181.801, 5.692, -PI / 2, 9);
  cabinet(b, 81.024, 179.579, 6.48, 0, 11);
  cabinet(b, 80.979, 181.552, 6.526, PI, 11);
  cabinet(b, 80.979, 182.293, 6.526, 0, 11);
  cabinet(b, 80.648, 185.035, 7.161, PI, 12);
  cabinet(b, 73.943, 184.128, 1.912, -PI / 2, 3);
  groupTable(b, 73.743, 181.025, 0);
  b.box(70.534, 0.742, 180.681, 0.722, 0.087, 3.064, birch);
  b.box(70.48, 0.34, 180.681, 0.423, 0.677, 2.918, 0x90897b);
  b.walls.rect(70.534, 180.681, 0.751, 3.115, false);
  b.box(71.466, 0.737, 185.014, 2.973, 0.074, 0.733, 0xdbc5a5);
  b.box(71.459, 0.347, 185.104, 2.853, 0.694, 0.338, 0x867e71);
  b.walls.rect(71.466, 185.012, 2.978, 0.768, false);
  // The reader faces into the room, with the paper tray below the sloped screen.
  b.box(71.188, 0.887, 185.038, 0.918, 0.196, 0.536, ivory);
  b.box(71.186, 1.214, 185.108, 0.842, 0.581, 0.316, 0xd2cfc8, 0.001, -0.125);
  b.box(71.186, 1.227, 184.945, 0.717, 0.467, 0.024, 0x494a45, 0.001, -0.125);
  b.box(71.186, 1.229, 184.933, 0.591, 0.389, 0.023, 0xdee4d7, 0.001, -0.125);
  b.box(71.192, 0.96, 184.797, 0.789, 0.069, 0.309, 0x343136);
  b.box(71.19, 0.997, 184.751, 0.422, 0.013, 0.239, 0xa39b91);
  monitor(b, 72.486, 185.075, PI);
}
export function lower(b: Build, world: World, h: number) {
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  // East and west service passages meet the two stairs on different sides.
  serviceFront(b, h, 0, 186.74, 37.19, 49.683, [
    [42.893, 1.035],
    [49.055, 1.035],
  ]);
  serviceFront(b, h, PI / 2, 37.19, 186.74, 188.941, [[187.842, 1.035]]);
  serviceFront(b, h, PI, 188.941, 37.19, 49.648, [[43.014, 1.035]]);
  wall(49.681, 186.74, 49.681, 186.222);
  serviceFront(b, h, 0, 186.222, 49.681, 61.468, [
    [54.108, 1.035],
    [59.878, 1.035],
  ]);
  wall(61.468, 186.222, 61.468, 185.348);
  wall(61.468, 185.348, 68.14, 185.348);
  serviceFront(b, h, PI, 188.893, 74.684, 86.481, [[77.416, 1.035]]);
  serviceFront(b, h, -PI / 2, 86.481, 185.344, 188.893, [[187.289, 1.035]]);
  b.sign(
    57.482,
    1.633,
    186.346,
    2.542,
    0.329,
    0,
    "Controlled Access Collection",
    violet,
  );
  microforms(b, h);
  // The long worktop with service terminals is opposite the lifts.
  b.box(66.521, 0.738, 191.142, 1.066, 0.072, 5.024, birch);
  b.box(66.521, 0.339, 191.142, 0.568, 0.677, 4.944, 0x978f81);
  b.box(66.51, 0.992, 191.134, 0.035, 0.545, 4.932, ivory);
  for (const z of [189.176, 190.499, 191.822, 193.145]) {
    monitor(b, 66.291, z, -PI / 2);
    monitor(b, 66.746, z, PI / 2);
    studyChair(b, 65.578, z, PI / 2);
    studyChair(b, 67.431, z, -PI / 2);
  }
  b.walls.rect(66.507, 191.142, 2.091, 5.021, false);
  range(b, 70.145, 191.009, 4.932, PI / 2, 3);
  groupTable(b, 59.676, 189.159, -0.753);
  groupTable(b, 61.686, 191.97, -0.743);
  groupTable(b, 63.481, 197.84, -0.743);
  wall(49.641, 193.78, 49.641, 204.912);
  wall(49.641, 193.822, 56.47, 193.822);
  wall(56.47, 193.822, 56.47, 194.902);
  wall(56.47, 194.902, 57.707, 194.902);
  serviceFront(b, h, PI / 2, 57.707, 194.902, 200.686, [
    [196.951, 1.011],
    [199.871, 1.011],
  ]);
  wall(57.707, 200.686, 58.067, 200.686);
  wall(58.067, 200.686, 58.067, 204.911);
  wall(49.641, 204.911, 58.067, 204.911);
  for (const z of [196.951, 199.871]) {
    b.sign(57.878, 1.47, z - 0.935, 0.713, 0.183, PI / 2, "Washroom", violet);
  }
  wall(70.476, 193.801, 66.408, 193.801);
  wall(66.408, 193.801, 66.408, 201.634);
  range(b, 66.024, 198.039, 7.083, PI / 2, 4);
  // High-backed lounge seats and writing tablets along the cross aisle.
  for (const [x, z, a, c] of [
    [60.19, 195.21, 1.654, 0xad722b],
    [62.936, 194.932, -0.945, 0x77382d],
    [64.174, 194.537, -1.637, 0x804d37],
    [59.518, 197.171, 0.897, 0x955b37],
    [59.578, 199.252, 2.351, 0x8e4933],
    [63.431, 201.361, -1.894, 0x7e3344],
    [61.236, 202.744, 2.149, 0x9a5632],
  ]) {
    armchair(b, x, z, a, c);
    const { point } = axes(x, z, a);
    for (const s of [-1, 1]) {
      const [u, v] = point(s * 0.367, -0.178);
      b.box(u, 0.918, v, 0.088, 0.819, 0.403, c, a);
    }
    const [u, v] = point(0, -0.321);
    b.box(u, 1.053, v, 0.8, 0.563, 0.161, c, a);
    const [tx, tz] = point(-0.187, 0.412);
    b.pole(tx, 0.671, tz, 0.391, 0.054, 0xbd925b);
    b.walls.add([x, z], [tx, tz], 0.336, false);
  }
  // Reception only. The public map ends at the two archive doors.
  archiveDoors(b, h);
  wall(49.641, 204.911, 49.641, 206.223);
  serviceFront(b, h, PI, 206.223, 49.641, 57.971, [[54.217, 0.998]]);
  wall(57.971, 206.223, 57.971, 208.815);
  serviceFront(b, h, PI, 208.815, 57.971, 62.098, [[58.621, 1.014]]);
  wall(62.098, 208.815, 62.098, 210.194);
  wall(62.098, 210.194, 66.395, 210.194);
  wall(66.395, 210.194, 66.395, 208.807);
  glassLine(b, [61.988, 207.312], [65.412, 207.312], 2.2);
  b.box(64.483, 0.529, 207.323, 3.69, 1.058, 0.698, 0x876043);
  b.box(64.483, 1.082, 207.313, 3.757, 0.074, 0.802, 0xd7c4a3);
  b.walls.rect(64.483, 207.323, 3.69, 0.767, false);
  b.sign(
    63.935,
    1.709,
    210.065,
    3.793,
    0.349,
    PI,
    "Doris Lewis Rare Book Room",
    violet,
  );
  for (const x of [58.157, 61.342, 64.528]) {
    for (const z of [
      188.453, 191.734, 195.015, 198.296, 201.577, 204.858, 208.139,
    ])
      taskLight(b, x, h - 0.117, z === 204.858 ? 203.704 : z, 1.814);
  }
  for (const x of [
    39.397, 43.124, 46.851, 50.578, 54.305, 68.451, 72.178, 75.905, 79.632,
    83.359, 86.141,
  ]) {
    taskLight(b, x, h - 0.101, 187.427, 1.992);
    if (x > 69)
      for (const z of [178.921, 182.021, 185.121])
        taskLight(b, x, h - 0.116, z, 1.521);
  }
  world.actions.push(
    {
      building: "LIB",
      x: 71.141,
      z: 183.969,
      y: levels[1],
      name: "Read microfilm",
    },
    {
      building: "LIB",
      x: 63.381,
      z: 203.988,
      y: levels[1],
      name: "Consult the archives",
    },
  );
}
