import type { Door } from "./types.ts";
import type { Flight } from "./levels.ts";
import type { Group } from "three";
import { ev1Ecology } from "./ev1-ecology.ts";
import { studentSpaces } from "./ev1-coffee.ts";
import { ev1CourtGarden } from "./ev1-courtyard.ts";
import { ev1Halls } from "./ev1-halls.ts";
import { teachingAids } from "./ev1-instruction.ts";
import { ev1Furniture } from "./ev1-tables.ts";
import {
  ev1Slabs,
  ev1Levels,
  ev1Stairs,
  ev1Court,
  ev1Porches,
  ev1Centre,
  porchWidth,
} from "./ev1-floor.ts";
import { Build, textures as t } from "./build.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import { plate, rect, stepGuard } from "./health-detail.ts";
import { ev1Walls } from "./ev1-walls.ts";
import { insetFrame } from "./door-panels.ts";
import {
  pane,
  rail,
  hingedLeaves,
  pull,
  exitBar,
  hinges,
} from "./door-joinery.ts";

const [one, two, three] = ev1Levels;
function sideStairs(b: Build, y: number) {
  // The plate at the crossing stops at the edge of EV1. The
  // lower landing west of the pair at 153 is in EV2.
  if (y !== one)
    plate(
      b,
      [
        [-60.603, 325.159],
        [-61.389, 325.159],
        [-61.389, 324.412],
        [-63.596, 324.412],
        [-63.596, 328.294],
        [-61.389, 328.294],
        [-61.389, 327.505],
        [-60.603, 327.505],
      ],
      y,
    );
  const z = y === one ? 334.234 : 335.22;
  plate(
    b,
    [
      [4.123, z],
      [4.123, 336.245],
      [3.375, 336.245],
      [3.375, 338.524],
      [7.116, 338.524],
      [7.116, 336.245],
      [6.429, 336.245],
      [6.429, z],
    ],
    y,
  );
}
export interface Kit {
  id: string;
  opening:
    | number[][]
    | [[number, number], [number, number], [number, number], [number, number]];
  runs: { out: Flight; back: Flight; mid: number }[];
}

function stair(b: Build, s: Kit) {
  const [base, upper] = s.runs;
  const east = s.id === "east";
  const west = s.id === "west";
  const turn = -29.652;
  const landing = west
    ? [
        [-66.474, 324.625],
        [-66.524, 324.625],
        [-66.524, 323.001],
        [-68.174, 323.001],
        [-68.174, 329.627],
        [-66.524, 329.627],
        [-66.524, 328.033],
        [-66.474, 328.033],
      ]
    : east
      ? [
          [3.549, 341.345],
          [3.549, 341.359],
          [2.097, 341.359],
          [2.097, 343.018],
          [8.465, 343.018],
          [8.465, 341.359],
          [6.99, 341.359],
          [6.99, 341.345],
        ]
      : rect(-31.952, turn, 318.244, 322.089);
  for (const { out, back, mid } of s.runs) {
    plate(b, landing, mid, [], 0.247, t.terrazzo);
    for (const f of [out, back]) {
      staircase(b, f);
      stairEdges(b.walls, f, false);
    }
  }
  // The low return is enclosed. A guard across the top flight protects
  // the void but leaves the adjacent down flight clear.
  const edge = (f: Flight, u: number, k: number) => f.at(u, (k * f.width) / 2);
  const a = edge(base.back, base.back.run, -1),
    c = edge(base.back, base.back.run, 1);
  b.line(a, c, one + 1.906, 0.118, 3.799, 0xe3dfd9);
  b.walls.between(one - 0.12, one + 2.05).add(a, c, 0.058);
  stepGuard(b, edge(upper.out, 0, -1), edge(upper.out, 0, 1), three);
  for (const run of s.runs) {
    const w = b.walls.between(run.mid - 1.67, run.mid + 1.67);
    if (east || west) {
      for (let j = 0; j < landing.length - 1; j++) {
        // The lower east landing continues to 024 under the Arts quad.
        if (east && run === base && j === 3) {
          w.add(landing[j], [4.352, 343.018], 0.053);
          w.add([6.201, 343.018], landing[j + 1], 0.053);
        } else w.add(landing[j], landing[j + 1], 0.053);
      }
    } else {
      for (const j of [0, 2, 3]) w.add(landing[j], landing[(j + 1) % 4], 0.053);
    }
  }
}
function entryEdges(b: Build) {
  for (const { top, front, foot, tip } of ev1Porches) {
    const layer = b.walls.between(foot - 0.162, two + 1.436);
    for (const k of [-1, 1]) {
      const x = ev1Centre + k * porchWidth(0);
      layer.add([x, front], [x, top], 0.061);
      layer.add([x, top], [ev1Centre + k * porchWidth(1), tip], 0.067);
    }
  }
}
export function environmentOne(b: Build) {
  for (const [i, p] of ev1Slabs.entries()) {
    const holes = i ? [ev1Stairs[1].opening] : [];
    if (i === 2) holes.push(ev1Court);
    plate(b, p, ev1Levels[i], holes, i ? 0.295 : 0.183, t.terrazzo);
    sideStairs(b, ev1Levels[i]);
  }
  for (const well of ev1Stairs) stair(b, well);
  entryEdges(b);
  ev1Walls(b);
  ev1Furniture(b);
  teachingAids(b);
  ev1Halls(b);
  ev1CourtGarden(b);
  studentSpaces(b);
  ev1Ecology(b);
}

// Each leaf at 270 and 271 has a painted middle rail and two separate lights.
export function ev1Vestibule(pivot: Group, d: Door) {
  const frame = new Build(Infinity);
  const high = 2.152,
    colour = 0xe2e2d8;
  insetFrame(frame, d, {
    high,
    crown: 2.483,
    colour,
    backing: colour,
    returnDepth: 0.155,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, width: number) => {
    const b = new Build(Infinity),
      x = (-side * width) / 2,
      clear = width - 0.223;
    for (const s of [-1, 1])
      rail(
        b,
        x + (s * (width - 0.1115)) / 2,
        1.081,
        0,
        0.1115,
        2.13,
        0.054,
        colour,
      );
    for (const [h, k] of [
      [0.016, 0.194],
      [0.914, 1.073],
      [2.047, 2.146],
    ])
      rail(b, x, (h + k) / 2, 0, clear, k - h, 0.054, colour);
    for (const [h, k] of [
      [0.194, 0.914],
      [1.073, 2.047],
    ]) {
      for (const y of [h + 0.008, k - 0.008])
        b.box(x, y, 0, clear, 0.016, 0.046, 0x62645e);
      for (const s of [-1, 1])
        b.box(
          x + (s * (clear - 0.015)) / 2,
          (h + k) / 2,
          0,
          0.015,
          k - h - 0.032,
          0.046,
          0x62645e,
        );
      pane(b, x, (h + k) / 2, 0, clear - 0.03, k - h - 0.032, t.insideGlass);
    }
    pull(b, -side * (width - 0.066), 1.036, 1, 0x747571, 0.43);
    exitBar(b, x, 1.022, width, side, -1);
    hinges(b, side, 1, 0.018, high, 0x848683);
    return b.finish();
  });
}
