import type { Campus, Point } from "./types.ts";
import type { Build } from "./build.ts";
import {
  drawYard,
  modernCut,
  riseRamp,
  modernSteps,
  porch,
  topRamp,
  rampY,
  modernGrade,
} from "./modern-grade.ts";
import { house, mLow, modernLevels } from "./modern-floor.ts";
import { textures as t } from "./build.ts";
import { plate, stepGuard } from "./health-detail.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
const [one, two] = modernLevels;
const bronze = 0x483b31;

function retain(
  b: Build,
  a: Point | number[],
  c: Point | number[],
  y: number,
  h = y,
) {
  b.face(
    [
      [...a.slice(0, 1), y - 0.023, a[1]],
      [c[0], h - 0.023, c[1]],
      [c[0], -3.29, c[1]],
      [a[0], -3.29, a[1]],
    ],
    t.stone,
    [
      [0, y],
      [3, h],
      [3, -3.29],
      [0, -3.29],
    ],
  );
  b.walls.between(-3.177, Math.max(y, h) - 0.051).add(a, c, 0.047);
}
function devices(b: Build) {
  for (const f of modernSteps) {
    staircase(b, f, 0.009);
    stairEdges(b.walls, f, false);
    for (const s of [-0.5, 0.5])
      retain(b, f.at(0, f.width * s), f.at(f.run, f.width * s), f.low, f.high);
  }
  plate(b, porch, two, [], 0.224, t.path);
  plate(b, topRamp, two, [], 0.182, t.path);
  for (const i of [0, 2]) {
    retain(b, porch[i], porch[i + 1], two);
    stepGuard(b, porch[i], porch[i + 1], two);
  }
  retain(b, topRamp[0], topRamp[1], two);
  stepGuard(b, topRamp[0], topRamp[1], two);
  const [l, r, u, v] = riseRamp;
  for (const k of [0, 1]) {
    const a = k ? 240.584 : l[1],
      c = k ? v[1] : 240.584;
    const q = [
      [l[0], a],
      [r[0], a],
      [u[0], c],
      [v[0], c],
    ];
    b.face(
      q.map(([x, z]) => [x, rampY(z), z]),
      t.path,
      q,
      [0, 2, 1, 0, 3, 2],
    );
  }
  for (const [a, c] of [
    [u, r],
    [[8.421, 240.584], l],
  ]) {
    retain(b, a, c, two, rampY(c[1]));
    stepGuard(b, a, c, two, rampY(c[1]));
  }
  // Stone seat wall atop the lower court facing EV1.
  for (const [a, c] of [
    [
      [-16.662, 276.476],
      [-1.786, 276.476],
    ],
    [
      [-1.786, 276.476],
      [-1.786, 273.911],
    ],
  ]) {
    b.line(a, c, -1.401, 0.292, 2.975, 0xbeb5a4);
    b.line(a, c, 0.055, 0.359, 0.115, 0xd7d1c4);
    b.walls.between(one - 0.148, 0.256).add(a, c, 0.181);
  }
  for (let i = 0; i < 6; i++) {
    const z = 265.754 + i * 0.701;
    b.box(
      -15.213,
      one + 0.481,
      z,
      0.591,
      0.874,
      0.559,
      i === 1 ? 0x374337 : 0x304d6c,
    );
    b.box(-15.2, one + 0.939, z, 0.642, 0.071, 0.598, 0x23354a);
    for (const u of [-0.179, 0.179])
      b.box(-15.455, one + 0.11, z + u, 0.142, 0.2, 0.071, 0x242628);
  }
  b.walls
    .between(one - 0.145, one + 0.986)
    .add([-15.218, 265.726], [-15.218, 269.273], 0.315, false);
}
export function modernGround(b: Build, data: Campus) {
  const east = house.findIndex(([x]) => Math.abs(x + 33.849) < 0.001);
  const foundation = [
    ...house.slice(0, east + 1),
    [-33.849, 240.174],
    ...mLow.slice(14),
    ...mLow.slice(0, 14),
    [-33.849, 249.352],
    ...house.slice(east + 1),
  ];
  foundation.splice(
    foundation.indexOf(mLow[1]),
    1,
    [1.759, 215.538],
    [1.759, 216.047],
    [2.422, 216.047],
  );
  drawYard(b, modernCut, t.grass, [foundation, riseRamp], -0.029);
  drawYard(
    b,
    [
      [-67.5, 213.766],
      [-40.282, 213.877],
      [-17.029, 213.153],
      [-14.279, 218.291],
      [-14.244, 226.672],
      [-22.436, 226.672],
      [-22.579, 214.972],
      [-67.5, 215.926],
    ],
    t.path,
    [],
    0.012,
  );
  drawYard(
    b,
    [
      [-36.74, 233.448],
      [-17.066, 223.525],
      [-14.244, 224.692],
      [-14.244, 240.145],
      [-33.788, 240.152],
      [-33.787, 237.948],
      [-35.476, 237.094],
    ],
    t.pebbled,
    [],
    0.012,
  );
  drawYard(
    b,
    [
      [-33.843, 249.381],
      [-14.277, 249.381],
      [-14.268, 254.754],
      [-15.636, 254.788],
      [-15.635, 262.627],
      [-14.254, 262.66],
      [-14.254, 265.055],
      [-15.589, 265.056],
      [-15.587, 270.361],
      [-14.263, 270.342],
      [-14.268, 273.926],
      [-1.628, 273.931],
      [-1.641, 276.49],
      [-19.84, 276.586],
      [-21.043, 268.721],
      [-33.212, 254.604],
    ],
    t.road,
    [],
    0.011,
  );
  drawYard(
    b,
    [
      [3.991, 238.226],
      [7.992, 238.846],
      [11.986, 238.279],
      [11.983, 251.093],
      [10.613, 255.606],
      [6.192, 255.694],
      [5.726, 249.302],
      [4.01, 249.211],
    ],
    t.path,
    [],
    0.009,
  );
  drawYard(
    b,
    [
      [6.663, 216.012],
      [9.316, 216.013],
      riseRamp[1],
      riseRamp[0],
      [8.421, 238.728],
      [7.992, 238.846],
      [6.979, 238.689],
    ],
    t.path,
    [],
    0.014,
  );
  drawYard(
    b,
    [
      [6.211, 255.418],
      [8.899, 255.328],
      [8.106, 276.98],
      [5.273, 276.98],
    ],
    t.path,
    [],
    0.017,
  );
  b.face(
    [
      [11.985, 0.015, 240.5],
      [21.5, -1.139, 241.311],
      [21.5, -1.139, 248.401],
      [11.985, 0.015, 249.007],
    ],
    t.path,
    [
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
    ],
    [0, 2, 1, 0, 3, 2],
  );
  data.trees = data.trees.filter(([x, z]) => modernGrade(x, z) === undefined);
  for (const p of [
    [-21.217, 232.112],
    [-39.409, 220.862],
    [-47.116, 219.124],
    [-55.356, 223.873],
    [-32.135, 227.251],
    [-19.941, 258.355],
    [-27.779, 261.788],
    [5.54, 230.143],
    [6.108, 263.441],
  ])
    data.trees.push(p);
  devices(b);
}
