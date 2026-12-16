import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import { serviceFront } from "./porter-fixed.ts";
import { westernStudies } from "./porter-study.ts";
import { PI } from "./build.ts";
import { seating } from "./porter-seating.ts";
import { frontages } from "./porter-interior.ts";
import { learningLab, sandbox } from "./porter-teaching.ts";
import { geospatial, sims } from "./porter-collections.ts";
import { partition, taskLight, armchair, studyChair } from "./student-room.ts";
import { groupTable, carrel } from "./library-stacks.ts";
import { copier, computers, counterRun } from "./library-main.ts";
import { range } from "./bookcase.ts";
import { levels } from "./library-floor.ts";

const violet = "#373169",
  pewter = 0x8f8c8c;
function westWing(b: Build, h: number) {
  westernStudies(b, h);
  computers(b, 45.074, 166.142, 3.61, 0, 2);
  b.box(46.723, 0.164, 168.512, 1.829, 0.183, 0.751, 0x3c3c41);
  b.box(46.755, 0.273, 168.512, 1.475, 0.054, 0.619, 0x5b5b5c);
  b.tube([47.449, 0.267, 168.552], [47.235, 1.311, 168.541], 0.096, pewter);
  b.box(47.177, 1.268, 168.52, 0.293, 0.052, 0.576, 0x393849, -PI / 2, -0.47);
  b.walls.rect(46.723, 168.512, 1.768, 0.74, false);
  // Shorter runs of government publications on either side of the rooms.
  for (let i = 0; i < 17; i++) range(b, 45.898, 170.526 + i * 1.505, 4.442);
  b.sign(
    43.619,
    1.746,
    182.568,
    0.541,
    0.261,
    -PI / 2,
    "Gov. Docs",
    "#e2d8c2",
    "#292821",
  );
}
function studyHub(b: Build, h: number) {
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  wall(49.535, 165.491, 49.535, 177.161);
  wall(49.535, 177.161, 67.269, 177.161);
  wall(49.535, 177.161, 49.535, 179.253);
  wall(49.535, 179.253, 51.784, 179.253);
  wall(51.784, 179.253, 51.784, 177.164);
  serviceFront(b, h, -PI / 2, 55.279, 177.173, 184.078, [[181.433, 1.047]]);
  wall(55.279, 184.078, 56.315, 184.078);
  wall(56.315, 184.078, 56.315, 185.74);
  wall(56.315, 185.74, 58.177, 185.74);
  wall(58.177, 185.74, 58.177, 184.066);
  serviceFront(b, h, 0, 184.066, 58.177, 66.297, [[65.314, 0.947]]);
  wall(66.297, 184.066, 66.297, 177.175);
  for (const x of [63.524, 64.679]) carrel(b, x, 184.572, 0);
  for (const [x, z, a] of [
    [55.126, 180.331, -PI / 2],
    [64.351, 184.219, 0],
  ])
    b.sign(x, 1.55, z, 0.667, 0.209, a, "Washroom", violet);
  for (let k = 0; k < 4; k++) carrel(b, 58.88 + k * 1.16, 184.586, 0);
  for (let j = 0; j < 4; j++) range(b, 62.04, 189.062 + 1.402 * j, 5.463);
  b.sign(59.232, 1.725, 189.062, 0.496, 0.234, -PI / 2, "Maps", violet);
  wall(67.669, 188.075, 70.529, 188.075);
  wall(67.669, 189.637, 70.529, 189.637);
  wall(67.669, 188.075, 67.669, 189.637);
  wall(67.669, 193.747, 70.514, 193.747);
  for (const z of [188.592, 189.759]) {
    b.box(67.096, 0.968, z, 0.884, 1.932, 1.097, 0x363942);
    b.box(66.641, 1.195, z, 0.037, 1.051, 0.764, 0x3a5064);
    b.box(66.631, 0.348, z, 0.068, 0.274, 0.654, 0x1a1d1f);
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 4; k++)
        b.box(
          66.618,
          0.781 + j * 0.163,
          z - 0.27 + k * 0.179,
          0.037,
          0.123,
          0.126,
          [0x955746, 0xbf9644, 0x6c8847, 0x975365][(k + j) % 4],
        );
    b.walls.rect(67.096, z, 0.926, 1.102);
  }
  for (const z of [190.844, 191.891, 192.931]) copier(b, 69.63, z, -PI / 2);
  for (const x of [67.332, 68.457])
    for (const z of [183.619, 184.687]) armchair(b, x, z, PI / 2, 0x344767);
  b.walls.add([67.67, 183.679], [67.67, 184.622], 0.677, false);
  for (const z of [179.114, 180.316])
    studyChair(b, 74.071, z, -PI / 2, 0x404152);
  counterRun(
    b,
    [
      [66.327, 196.413],
      [67.291, 197.117],
      [68.372, 197.738],
      [69.396, 197.936],
      [70.436, 197.616],
      [71.438, 197.549],
      [72.553, 197.962],
      [73.602, 198.701],
      [74.293, 199.563],
    ],
    0xd9bd94,
    0x484859,
    true,
    true,
  );
}
export function third(b: Build, world: World, h: number) {
  westWing(b, h);
  studyHub(b, h);
  frontages(b, h);
  learningLab(b);
  geospatial(b, h);
  sandbox(b);
  sims(b);
  seating(b);
  const rows = (start: number, end: number, z: number, count: number) => {
    for (let j = 0; j < count; j++)
      range(b, (start + end) * 0.5, z + j * 1.495, end - start, 0, 6, true);
  };
  rows(40.058, 48.116, 196.078, 11);
  rows(49.684, 56.063, 196.078, 11);
  rows(57.792, 64.026, 196.078, 11);
  rows(71.043, 73.738, 202.056, 5);
  rows(75.815, 83.039, 202.056, 7);
  rows(65.712, 74.623, 209.528, 2);
  for (let j = 0; j < 11; j++) carrel(b, 38.543, 196.168 + j * 1.477, PI / 2);
  for (let j = 0; j < 31; j++) carrel(b, 38.961 + j * 1.539, 213.216, PI);
  for (const z of [201.824, 204.559, 207.249, 209.882])
    groupTable(b, 84.927, z, 0);
  for (const x of [
    40.016, 43.531, 47.046, 50.561, 54.076, 57.591, 61.106, 64.621, 68.136,
    71.651, 75.166, 78.681, 82.196, 85.147,
  ]) {
    for (const z of [
      167.804, 171.451, 175.098, 178.745, 182.392, 186.039, 189.686, 193.333,
      196.98, 200.627, 204.274, 207.921, 211.568,
    ]) {
      if (
        (x > 49.3 && x < 66.9 && z < 177) ||
        (x > 67.3 && z < 181.31) ||
        (x > 76.31 && z < 200.649) ||
        (z > 187 &&
          z < 194 &&
          ((x > 49.55 && x < 54.15) || (x > 70.21 && x < 74.811)))
      )
        continue;
      taskLight(b, x, h - 0.085, z, 1.557);
    }
  }
  world.actions.push(
    {
      building: "LIB",
      x: 78.103,
      z: 195.641,
      y: levels[3],
      name: "Read the newspapers",
    },
    {
      building: "LIB",
      x: 77.462,
      z: 177.478,
      y: levels[3],
      name: "Browse the maps",
    },
  );
}
