import type { Flight } from "./levels.ts";
import type { Walls } from "./motion.ts";

import { flight, stairEdges } from "./levels.ts";
import { physicsLevels } from "./physics-plan.ts";

const [g, two, three, four] = physicsLevels;

export const inBox = (x: number, z: number, [l, n, r, s]: number[]) =>
  x >= l && x <= r && z >= n && z <= s;
export interface PhysicsStair {
  name: string;
  style?: string;
  low: number;
  high: number;
  hole: number[];
  turn: number[];
  half: number;
  lower: Flight;
  upper: Flight;
}
export const physicsStairs: PhysicsStair[] = [];

// The entrance stair comes out from the west glazing, then doubles back
// over the vending recess. Cuts are given at the inside faces of the rails.
physicsStairs.push({
  name: "101",
  style: "open",
  low: g,
  high: two,
  hole: [152.551, 124.557, 155.961, 129.212],
  turn: [154.211, 124.557, 155.961, 126.124],
  half: 1.69,
  lower: flight([151.177, g, 125.34], [154.211, 1.69, 125.34], 1.567, 12),
  upper: flight([155.086, 1.69, 126.124], [155.086, two, 129.212], 1.75, 12),
});
physicsStairs.push({
  name: "201",
  style: "open",
  low: two,
  high: three,
  hole: [152.551, 124.557, 155.961, 129.212],
  turn: [152.551, 124.557, 155.961, 126.46],
  half: 5.57,
  lower: flight([153.367, two, 129.212], [153.367, 5.57, 126.46], 1.632, 11),
  upper: flight([155.118, 5.57, 126.46], [155.118, three, 129.212], 1.686, 11),
});

// The two main spine exits differ from the addition. The landing of
// 125 crosses over a street-level walk from the service yard.
function alongX(
  name: string,
  low: number,
  high: number,
  left: number,
  right: number,
  end: number,
  north: number,
  south: number,
  reverse = false,
  half = (low + high) / 2,
  steps = 12,
) {
  const mid = (north + south) * 0.5,
    width = mid - north - 0.042;
  const a = reverse ? south - width / 2 : north + width / 2;
  const b = north + south - a;
  physicsStairs.push({
    name,
    low,
    high,
    half,
    hole: [left, north, end, south],
    turn: [right, north, end, south],
    lower: flight([left, low, a], [right, half, a], width, steps),
    upper: flight([right, half, b], [left, high, b], width, steps),
  });
}
alongX(
  "129",
  g,
  two,
  171.449,
  174.88,
  177.397,
  45.434,
  49.041,
  false,
  1.69,
  13,
);
alongX(
  "225",
  two,
  three,
  172.594,
  175.283,
  177.397,
  45.434,
  49.041,
  false,
  5.57,
  11,
);
alongX(
  "125",
  g,
  two,
  171.407,
  174.751,
  177.398,
  82.31,
  85.415,
  false,
  1.93,
  13,
);
alongX(
  "219",
  two,
  three,
  172.602,
  175.303,
  177.398,
  82.31,
  85.415,
  false,
  5.57,
  11,
);
alongX(
  "111",
  g,
  two,
  171.449,
  174.768,
  177.369,
  147.791,
  150.973,
  false,
  1.946,
  13,
);
alongX(
  "209",
  two,
  three,
  172.502,
  175.127,
  177.369,
  147.791,
  150.973,
  false,
  5.57,
  11,
);
alongX(
  "1802",
  g,
  two,
  188.092,
  190.628,
  192.324,
  119.144,
  121.55,
  true,
  1.69,
  11,
);
alongX(
  "2804",
  two,
  three,
  188.092,
  190.628,
  192.324,
  119.144,
  121.802,
  true,
  5.57,
  11,
);

// The fourth floor only rises out of the centre bay of the long bar.
// 344 and 304 turn in opposite directions, with separate return doors.
function alongZ(
  name: string,
  low: number,
  high: number,
  l: number,
  r: number,
  start: number,
  bend: number,
  far: number,
  reverse = false,
  steps = 11,
  half = (low + high) * 0.5,
) {
  const width = (r - l) / 2 - 0.043;
  const a = reverse ? r - width / 2 : l + width / 2;
  const b = l + r - a;
  physicsStairs.push({
    name,
    low,
    high,
    half,
    hole: [l, Math.min(start, far), r, Math.max(start, far)],
    turn: [l, Math.min(bend, far), r, Math.max(bend, far)],
    lower: flight([a, low, start], [a, half, bend], width, steps),
    upper: flight([b, half, bend], [b, high, start], width, steps),
  });
}
alongZ(
  "156",
  g,
  two,
  111.574,
  113.97,
  130.196,
  132.262,
  133.45,
  true,
  11,
  1.949,
);
alongZ("266", two, three, 111.574, 113.97, 130.196, 133.224, 135.051, true);
alongZ(
  "344",
  three,
  four,
  162.101,
  164.267,
  112.439,
  113.923,
  114.882,
  false,
  10,
);
alongZ(
  "304",
  three,
  four,
  162.101,
  164.267,
  135.668,
  134.201,
  133.202,
  true,
  10,
);

export function physicsStairLevel(x: number, z: number, h: number) {
  for (const { low, high, half, turn, lower, upper } of physicsStairs) {
    if (h < low - 0.19 || h > high + 0.52) continue;
    if (inBox(x, z, turn) && Math.abs(half - h) < 0.74) return half;
    for (const f of [lower, upper]) {
      const y = f.tread(x, z);
      if (y !== undefined && Math.abs(h - y) < 0.644) return y;
    }
  }
  return undefined;
}

export function physicsStairWalls(walls: Walls) {
  for (const {
    lower,
    upper,
    turn,
    half,
    hole,
    low,
    high,
    style,
  } of physicsStairs) {
    stairEdges(walls, lower, false);
    stairEdges(walls, upper, false);
    const edge = walls.between(half - 0.451, half + 1.2);
    const [l, n, r, s] = turn;
    if (style === "open") {
      edge.add([l, n], [r, n]);
      edge.add([r, n], [r, s]);
      if (low === two) edge.add([l, n], [l, s]);
      else edge.add([l, s], [l - 0.096, s]);
      continue;
    }
    if (n === hole[1] && s === hole[3]) {
      edge.add([r, n], [r, s]);
      edge.add([l, n], [r, n]);
      edge.add([l, s], [r, s]);
    } else {
      edge.add([l, n], [l, s]);
      edge.add([r, n], [r, s]);
      const far = n === hole[1] ? n : s;
      edge.add([l, far], [r, far]);
    }
    // At a full landing the next ascending run starts alongside
    // the descending run. Close the unpaired side on the top floor.
    const [u, v] = lower.at(0, 0);
    const next = physicsStairs.find(
      (f) =>
        f.low === high &&
        inBox(u, v, [
          f.hole[0] - 1.3,
          f.hole[1] - 0.41,
          f.hole[2] + 0.38,
          f.hole[3] + 0.41,
        ]),
    );
    if (!next) {
      const cover = walls.between(high - 0.33, high + 1.05);
      cover.add(
        lower.at(0, -lower.width / 2),
        lower.at(0, lower.width / 2),
        0.031,
      );
    }
  }
  const end = walls.between(three - 0.42, three + 1.1);
  end.add([152.551, 129.213], [154.204, 129.213], 0.027);
  // Beneath the first half flights there is a wall at the service access
  // and a low, enclosed recess in the entrance hall.
  for (const [a, b] of [
    [82.263, 83.948],
    [147.755, 149.42],
  ]) {
    const w = walls.between(-0.78, 0.38);
    w.add([171.425, b], [174.671, b], 0.041);
    w.add([174.671, a], [174.671, b], 0.04);
  }
}
