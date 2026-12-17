import type { Material } from "three";
import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import { convectors, strips } from "./porter-reading-lights.ts";
import { furnishWindows } from "./porter-furniture.ts";
import { LatheGeometry, Vector2 } from "three";
import { upperStudies } from "./porter-tower-rooms.ts";
import { serviceFront } from "./porter-fixed.ts";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { range } from "./bookcase.ts";
import { partition, taskLight, studyChair } from "./student-room.ts";
import { levels, directory, reflectionDoor } from "./library-floor.ts";
const birch = 0xc48d5a,
  linen = 0xe7e5d7,
  grey = 0x5b5c5c;
export function monitor(b: Build, x: number, z: number, a = 0, y = 0.782) {
  const p = axes(x, z, a).point;
  const part = (
    u: number,
    h: number,
    v: number,
    w: number,
    l: number,
    d: number,
    c: number,
    m?: Material,
  ) => {
    const [x, z] = p(u, v);
    b.box(x, y + h, z, w, l, d, c, a, 0, 0, m);
  };
  part(0, 0.018, 0, 0.232, 0.036, 0.172, 0x38383a);
  part(0, 0.187, -0.012, 0.059, 0.314, 0.061, 0x3d3b3f);
  part(0, 0.365, 0.025, 0.571, 0.336, 0.05, 0x29292e);
  part(0, 0.366, 0.054, 0.536, 0.296, 0.011, 0x315677);
  part(-0.146, 0.364, 0.061, 0.188, 0.167, 0.01, 0x89b5c2);
  part(-0.137, 0.406, 0.069, 0.11, 0.009, 0.012, 0xd5dbcb);
  part(0, 0.017, 0.316, 0.454, 0.023, 0.144, 0x444444);
  part(0.342, 0.022, 0.322, 0.074, 0.044, 0.087, 0x36363a);
}
export function carrel(
  b: Build,
  x: number,
  z: number,
  a: number,
  finish = birch,
) {
  const { point } = axes(x, z, a);
  const part = (
    u: number,
    h: number,
    v: number,
    w: number,
    H: number,
    d: number,
    c: number,
    rx = 0,
  ) => {
    const [X, Z] = point(u, v);
    b.box(X, h, Z, w, H, d, c, a, rx);
  };
  part(0, 0.742, 0, 1.129, 0.061, 0.728, 0xe8dfcc);
  part(0, 0.946, -0.351, 1.117, 0.538, 0.033, finish);
  part(0, 0.131, -0.312, 1.112, 0.122, 0.054, grey);
  for (const s of [-1, 1]) {
    part(0.547 * s, 0.516, 0, 0.037, 1.025, 0.72, finish);
    part(0.548 * s, 1.107, -0.117, 0.041, 0.205, 0.493, finish);
    part(0.548 * s, 1.072, 0.22, 0.041, 0.132, 0.274, finish, 0.312);
    part(0.544 * s, 0.045, 0, 0.041, 0.076, 0.745, grey);
    part(0.201 * s, 0.225, 0.496, 0.035, 0.423, 0.031, grey);
    part(0.201 * s, 0.232, 0.874, 0.035, 0.417, 0.031, grey);
    part(0.18 * s, 0.632, 0.886, 0.028, 0.45, 0.028, grey, 0.107);
  }
  part(0, 0.427, 0.67, 0.449, 0.089, 0.475, 0x424658);
  part(0, 0.738, 0.902, 0.495, 0.329, 0.074, 0x49526b, 0.184);
  b.contact(...point(0, 0.268), 1.699, 1.939, 0.016, a);
  b.walls.add(point(-0.342, 0.153), point(0.342, 0.153), 0.417, false);
}
function row(
  b: Build,
  x: number,
  z: number,
  length: number,
  depth: number,
  n: number,
) {
  const ctr = x + length * 0.5;
  for (let j = 0; j < n; j++) range(b, ctr, z + j * depth, length);
}
// The Libraries describe a carpeted reflection room with chairs,
// cushions and mats. Their arrangement can change between visits.
const cushion = new LatheGeometry(
  [
    [0, 0],
    [0.191, 0.006],
    [0.224, 0.023],
    [0.237, 0.078],
    [0.232, 0.127],
    [0.217, 0.138],
    [0.22, 0.143],
    [0.169, 0.162],
    [0.043, 0.151],
    [0, 0.143],
  ].map(([r, y]) => new Vector2(r, y)),
  12,
);
function wellness(b: Build, h: number) {
  b.floor(
    [
      [68.041, 188.24],
      [70.447, 188.24],
      [70.447, 193.941],
      [68.041, 193.941],
    ],
    0.009,
    t.broadloom,
  );
  for (const z of [189.683, 192.334]) taskLight(b, 69.236, h - 0.083, z, 1.556);
  for (const [x, z, a] of [
    [68.593, 192.408, 0.021],
    [69.72, 192.368, -0.029],
  ]) {
    b.box(x, 0.019, z, 0.726, 0.015, 1.984, 0x587877, a);
    for (const edge of [-0.926, 0.926])
      b.box(
        x + Math.sin(a) * edge,
        0.027,
        z + Math.cos(a) * edge,
        0.704,
        0.003,
        0.038,
        0x9ca494,
        a,
      );
    b.shape(cushion, x, 0.026, z + 0.69, 1.076, 1, 0.938, 0x995f45, a);
    b.contact(x, z + 0.69, 0.77, 0.72, 0.03, a);
  }
  for (const z of [188.926, 189.893]) {
    studyChair(b, 70.027, z, -PI / 2, 0x43415b);
    b.walls.add([70.027, z], [70.027, z], 0.219, false);
  }
}
function commons(b: Build, n: number, h: number) {
  // The west room fronts and the east washroom return move on 10.
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  const tenth = n === 10;
  const end = n === 6 ? 182.223 : 182.15;
  wall(56.902, 176.994, 66.555, 176.994);
  serviceFront(b, h, -PI / 2, 56.902, 176.994, end, [[181.591, 1.016]]);
  serviceFront(b, h, PI / 2, 66.555, 176.994, tenth ? 185.211 : 184.106, [
    [tenth ? 183.232 : 182.353, 1.016],
  ]);
  wall(56.902, end, n === 6 ? 61.068 : 61.107, end);
  if (n === 6) wall(61.068, 184.179, 66.555, 184.179);
  for (const [x, z, a] of [
    [56.81, 180.608, -PI / 2],
    [66.647, 181.505, PI / 2],
  ])
    b.sign(x, 1.55, z, 0.758, 0.228, a, "Washroom", "#3b347c");
  upperStudies(b, n, h);
  if (!tenth && n !== 6) {
    const xx = 60.084;
    b.box(xx, 0.745, 184.723, 2.963, 0.063, 0.78, birch);
    for (const x of [xx - 0.874, xx, xx + 0.874]) {
      b.box(x, 0.347, 184.649, 0.146, 0.735, 0.723, grey);
      monitor(b, x, 184.504, 0);
    }
    b.walls.add([xx - 1.233, 184.722], [xx + 1.233, 184.722], 0.347, false);
  } else if (tenth) {
    b.box(66.476, 0.736, 187.166, 1.262, 0.086, 0.837, linen);
    b.box(66.476, 0.34, 187.042, 1.055, 0.671, 0.244, grey);
    monitor(b, 66.476, 186.921);
    b.walls.rect(66.476, 187.166, 1.162, 0.737, false);
  }
  // The central east room changes use and depth between the plans.
  if (n === 6) {
    for (const x of [67.875, 68.291, 68.707, 69.123, 69.539, 69.955]) {
      for (let i = 0; i < 3; i++) {
        b.box(x, 0.413 + i * 0.649, 193.421, 0.398, 0.627, 0.496, 0xb4b1a5);
        b.box(
          x + 0.112,
          0.389 + i * 0.649,
          193.159,
          0.074,
          0.109,
          0.032,
          0x535559,
        );
        for (const y of [0.552, 0.588, 0.624])
          b.box(x, y + i * 0.649, 193.164, 0.201, 0.013, 0.024, grey);
      }
    }
    b.walls.rect(68.974, 193.402, 2.493, 0.478);
    for (const z of [189.468, 190.923, 192.378])
      range(b, 68.818, z, 2.448, 0, 4);
  } else if (tenth) {
    // Enclosed Stair D continues into the service levels above the roof.
    wall(68.654, 188.169, 68.654, 190.846);
    wall(68.654, 190.846, 67.969, 190.846);
    wall(67.969, 190.846, 67.969, 194.017);
    wall(67.969, 194.017, 70.519, 194.017);
    wall(68.654, 188.169, 70.519, 188.169);
    taskLight(b, 68.298, h - 0.123, 189.187, 0.846, PI / 2);
  } else {
    const { x, z, width } = reflectionDoor;
    const left = 67.969,
      right = 70.514;
    wall(left, z, left, 194.017);
    wall(left, 194.017, right, 194.017);
    wall(right, 193.812, right, 194.017);
    if (n === 7) {
      wall(left, z, x - width / 2, z);
      wall(x + width / 2, z, right, z);
      b.box(x, (h + 2.18) / 2, z, width, h - 2.18, 0.146, 0xedece3);
      b.sign(
        69.901,
        1.571,
        z - 0.086,
        1.039,
        0.252,
        PI,
        "702   /   Reflection Space",
        "#463775",
      );
      wellness(b, h);
    } else {
      // 802 and 902 have a doorway in the facilities plans, but both
      // interiors are omitted from the public floor maps.
      serviceFront(b, h, PI, z, left, right, [[x, width, 1]]);
    }
  }
  b.sign(
    69.27,
    2.175,
    n === 6 ? 193.849 : 194.101,
    1.651,
    0.317,
    0,
    "FLOOR " + n,
    "#413578",
  );
}
export function groupTable(
  b: Build,
  x: number,
  z: number,
  a: number,
  seat = 0x364250,
) {
  const { point } = axes(x, z, a);
  b.box(x, 0.731, z, 1.907, 0.076, 1.04, 0xd6ba8e, a);
  for (const u of [-0.821, 0.821])
    for (const s of [-1, 1]) {
      const [X, Z] = point(u, s * 0.409);
      b.box(X, 0.359, Z, 0.061, 0.724, 0.061, grey, a);
    }
  for (const side of [-1, 1])
    for (const u of [-0.439, 0.439]) {
      const [X, Z] = point(u, side * 0.783);
      const theta = a + (side > 0 ? PI : 0);
      b.box(X, 0.444, Z, 0.48, 0.08, 0.48, seat, theta);
      const [x0, z0] = point(u, 0.984 * side);
      b.box(x0, 0.682, z0, 0.485, 0.339, 0.072, seat, theta, -0.153);
      for (const v of [-0.199, 0.199])
        for (const r of [-0.19, 0.19]) {
          const [x1, z1] = point(u + v, side * 0.783 + r);
          b.box(x1, 0.225, z1, 0.034, 0.41, 0.032, grey, theta);
        }
    }
  b.walls.add(point(-0.221, 0), point(0.221, 0), 0.813, false);
  b.contact(x, z, 3.061, 2.951, 0.017, a);
}
export function tower(b: Build, world: World, n: number, h: number) {
  // The limestone returns, paint and recessed sash belong to the LIB shell.
  // Below the lights the convector cabinet projects to the study desks.
  commons(b, n, h);
  const tenth = n === 10;
  convectors(b, n);
  for (const [x, z, w, q] of [
    [52.629, 177.83, 3.641, 2],
    [49.995, 180.993, n === 6 ? 5.974 : 6.276, 4],
    [67.843, 178.229, 5.841, 1],
    [67.843, 179.611, 6.182, 5],
    [58.717, 188.074, tenth ? 8.4 : 6.923, 5],
    [50.288, 195.846, 5.801, 6],
    [58.24, 195.862, 7.449, 6],
    [67.913, 195.818, 5.796, 6],
  ]) {
    if (n === 6 && x === 58.717) {
      // The short two-shelf bank sits below the eye line to Devitt.
      range(b, x + w / 2, z, w, 0, 2);
      b.box(x + w / 2, 0.851, z, w + 0.097, 0.046, 0.653, 0xc4aa51);
      row(b, x, z + 1.34, w, 1.34, q - 1);
    } else row(b, x, z, w, 1.34, q);
  }
  b.box(51.329, 1.482, 178.574, 2.141, 2.957, 2.093, 0xc9bfab);
  b.walls.rect(51.329, 178.574, 2.149, 2.104);
  furnishWindows(b, n);
  strips(b, n, h);
  b.sign(
    56.468,
    2.497,
    188.587,
    0.748,
    0.2,
    PI / 2,
    n === 10
      ? "Group study"
      : [7, 8].includes(n)
        ? "Silent study"
        : "Quiet study",
    "#30416c",
  );
  const shelfTag = n === 6 ? 0.687 : 1.55;
  b.box(58.687, shelfTag, 188.074, 0.019, 0.125, 0.526, 0x463e34);
  b.sign(
    58.673,
    shelfTag,
    188.074,
    0.504,
    0.11,
    -PI / 2,
    directory[n],
    "#f3ebdb",
    "#2b2821",
  );
  world.actions.push({
    building: "LIB",
    name:
      n === 10
        ? "Meet a study group"
        : n === 7 || n === 8
          ? "Read in silence"
          : "Study by the windows",
    x: 57.183,
    y: levels[n],
    z: 202.884,
  });
}
