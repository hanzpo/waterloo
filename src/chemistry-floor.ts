import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import { flight, stairEdges } from "./levels.ts";
import { first } from "./mc-floor.ts";
import { onAcademicFloor } from "./math-link.ts";
import { chemistryGrade, lectureCorner } from "./chemistry-grade.ts";

export const chemistryLevels = [-6.492, -2.546, 1.514, 5.53];
const [basement, ground, second, third] = chemistryLevels;
export const chemistryDoors = [
  // Recessed doors at grade. The service-lane entrance is a full bay
  // back from the upper storeys, beside the low concrete extension.
  {
    name: "Food court walk",
    x: 144.617,
    z: -86.731,
    angle: Math.PI,
    width: 2.171,
    y: ground,
  },
  {
    name: "Service lane",
    x: 156.318,
    z: -55.911,
    angle: Math.PI / 2,
    width: 2.168,
    y: ground,
  },
  {
    name: "Earth Sciences",
    x: 109.65,
    z: -48.479,
    angle: 0,
    width: 2.142,
    y: ground,
  },
  {
    name: "2832",
    x: 155.911,
    z: -83.253,
    angle: Math.PI / 2,
    width: 2.182,
    y: third,
    internal: true,
    kind: "lecture",
  },
  {
    name: "1103",
    x: 82.216,
    z: -84.657,
    angle: -Math.PI / 2,
    width: 2.094,
    clear: 1.924,
    swing: -1,
    y: first,
    internal: true,
    kind: "tunnel",
  },
].map((d) => ({ building: "C2", ...d }));

// The stairs at MC drop before the building line. Only people on the
// lower level can enter the connector under the walk past the loading bay.
export const tunnelDown = flight(
  [82.614, first, -84.657],
  [92.132, basement, -84.657],
  2.005,
  30,
  1.262,
);
export const tunnelNorth = [
  [82.124, -85.719],
  [92.132, -85.719],
  [103.437, -87.787],
  [110.518, -87.787],
];
export const tunnelSouth = [
  [82.124, -83.595],
  [92.132, -83.595],
  [103.437, -85.663],
  [110.518, -85.663],
];
export const gardenSteps = flight(
  [151.852, -2.592, -92.967],
  [155.948, -1.154, -92.967],
  3.57,
  9,
);
export const laneSteps = flight(
  [163.93, -2.592, -57.311],
  [167.83, -0.721, -57.311],
  2.723,
  11,
);
// 3007 to the basement, and 3008 to the east end of corridor 3001.
// Each half landing is distinct from the floor directly above and below.
export const wells = [
  {
    left: 113.332,
    start: 114.908,
    turn: 118.216,
    right: 119.781,
    outer: -87.998,
    back: -85.079,
    from: 0,
  },
  {
    left: 147.988,
    start: 146.617,
    turn: 143.379,
    right: 142.014,
    outer: -52.221,
    back: -55.217,
    from: 1,
  },
].map((well, i) => {
  const { start, turn, outer, back, from } = well;
  const s = i === 0 ? 1 : -1;
  const a = outer + 0.779 * s,
    b = back - 0.779 * s;
  const returns: number[] = [],
    flights: Flight[] = [];
  for (let j = from; j < 3; j++) {
    const y = chemistryLevels[j],
      h = chemistryLevels[j + 1],
      mid = (y + h) * 0.5;
    returns.push(mid);
    flights.push(
      flight([start, y, a], [turn, mid, a], 1.276, 12),
      flight([turn, mid, b], [start, h, b], 1.276, 12),
    );
  }
  return { ...well, a, b, s, flights, returns };
});
export function wellAt(x: number, z: number) {
  return wells.find(
    ({ left, right, outer, back, s }) =>
      (x - left) * s >= 0 &&
      (right - x) * s >= 0 &&
      (z - outer) * s >= 0 &&
      (back - z) * s >= 0,
  );
}
function stairY(w: any, x: number, z: number, y: any) {
  for (const f of w.flights) {
    const value = f.sample(x, z, y);
    if (value !== undefined) return value;
  }
  if ((x - w.turn) * w.s >= -0.001)
    for (const mid of w.returns) if (Math.abs(y - mid) < 0.16) return mid;
}
// Measured circulation outline of C2 03. The short bay to 3006 is
// offset from the long west corridor. The central passage is 3013.
export const northCorridor = [103.846, 155.915, -85.079, -82.139];
export const southCorridor = [103.846, 155.512, -58.046, -55.217];
export const westCorridor = [103.846, 105.999, -82.139, -58.046];
export const eastCorridor = [145.847, 148.075, -82.139, -58.046];
export const centreCorridor = [105.999, 145.847, -70.981, -69.189];
// Hand-set outlines of the public paths, including door recesses. Keep
// their exact outlines for both the walking surface and walls.
export const halls = [
  [
    [110.518, 112.679, -87.787, -82.113],
    [112.679, 129.736, -85.079, -82.113],
    [124.895, 127.126, -82.113, -57.793],
    [127.126, 144.959, -82.113, -80.186],
    [142.919, 144.959, -80.186, -70.919],
    [127.126, 148.597, -70.919, -68.873],
    [146.641, 148.597, -68.873, -57.793],
    [103.864, 148.597, -57.793, -55.57],
    [146.621, 154.808, -55.57, -53.705],
  ],
  [
    [103.857, 148.075, -85.079, -82.139],
    [141.441, 147.489, -86.731, -85.079],
    westCorridor,
    eastCorridor,
    centreCorridor,
    [103.846, 148.075, -58.046, -55.217],
    [148.075, 156.318, -58.046, -54.239],
    [106.897, 110.805, -55.217, -48.479],
  ],
  [
    [103.846, 148.075, -85.079, -82.139],
    westCorridor,
    eastCorridor,
    centreCorridor,
    southCorridor,
    [106.897, 110.286, -55.217, -37.813],
  ],
  [
    northCorridor,
    westCorridor,
    eastCorridor,
    centreCorridor,
    southCorridor,
    [148.075, 155.493, -70.981, -69.189],
    [106.897, 110.286, -55.217, -37.813],
  ],
];
// Rectangles only share an edge. Remove all such edges so changes of
// corridor width never leave an invisible wall across a through passage.
const portals = [
  [[110.518, -87.787, 110.518, -85.663]],
  [
    [143.531, -86.731, 145.703, -86.731],
    [156.318, -56.995, 156.318, -54.827],
    [108.579, -48.479, 110.721, -48.479],
  ],
  [[107.583, -37.813, 109.668, -37.813]],
  [
    [155.915, -84.344, 155.915, -82.162],
    [107.583, -37.813, 109.668, -37.813],
  ],
];
const entryWidths = wells.map((w) => [
  w.left + w.s * 0.074,
  w.back,
  w.start - w.s * 0.047,
  w.back,
]);
function boundaries(level: number) {
  const sides: number[][] = [];
  for (const [l, r, n, s] of halls[level])
    sides.push([l, n, l, s], [r, n, r, s], [l, n, r, n], [l, s, r, s]);
  const gaps = [...portals[level]];
  for (let i = 0; i < wells.length; i++)
    if (level >= wells[i].from) gaps.push(entryWidths[i]);
  const result: [number, number][][] = [];
  for (const edge of sides) {
    const axis = edge[0] === edge[2] ? 1 : 0,
      line = edge[1 - axis];
    const pos = (u: number): [number, number] => (axis ? [line, u] : [u, line]);
    let pieces = [[edge[axis], edge[axis + 2]]];
    for (const other of [...sides, ...gaps]) {
      if (
        other === edge ||
        other[1 - axis] !== line ||
        other[3 - axis] !== line
      )
        continue;
      const lo = Math.min(other[axis], other[axis + 2]),
        hi = Math.max(other[axis], other[axis + 2]);
      pieces = pieces.flatMap(([a, b]) =>
        [
          [a, Math.min(b, lo)],
          [Math.max(a, hi), b],
        ].filter(([p, q]) => q - p > 0.0001),
      );
    }
    for (const [a, b] of pieces) result.push([pos(a), pos(b)]);
  }
  return result;
}
export const corridors = halls.map((_, i) => boundaries(i));

export function inTunnel(x: number, z: number, y: any) {
  if (x < 82.097 || x > 110.52 || z < -87.79 || z > -83.591) return false;
  if (x < 89.817) return y < -0.865;
  return y < -4.142;
}
function within(x: number, z: number, rect: number[]) {
  return x >= rect[0] && x <= rect[1] && z >= rect[2] && z <= rect[3];
}
function floorIndex(y: any) {
  if (y < -4.464) return 0;
  if (y < -0.566 || y === 0) return 1;
  return y < 3.581 ? 2 : 3;
}
export function chemistryY(x: number, z: number, y: number | Matrix4 = 0) {
  if (x < 82.097 || x > 183.081 || z < -129.046 || z > -25.529) return;
  if (x > lectureCorner[0] && z < lectureCorner[1]) return;
  if (inTunnel(x, z, y)) return tunnelDown.surface(x - 82.614);
  if (x < 85.621) return;
  if (x >= 103.433 && x <= 156.322 && z >= -88.01 && z <= -37.8) {
    const w = wellAt(x, z);
    if (w) {
      const h = stairY(w, x, z, y);
      if (h !== undefined) return h;
    }
    const n = floorIndex(y);
    if ((w && n >= w.from) || halls[n].some((rect) => within(x, z, rect)))
      return chemistryLevels[n];
  }
  if (x >= 155.902 && z >= -84.446 && z <= -82.064 && (y as number) > 2.563)
    return x < 155.99 ? third : undefined;
  // Tie the high landing at the road to the low entrance court.
  if (x >= 163.93 && x <= 167.83 && z >= -58.729 && z <= -55.884)
    return laneSteps.surface(x - 163.93);
  // The upper MC office ring projects over the paved lane to C2.
  // Only the surface below that floor should inherit this grade.
  if (onAcademicFloor(x, z, y)) return;
  return chemistryGrade(x, z);
}
export function chemistryLabel(x: number, z: number, y: number) {
  if (inTunnel(x, z, y)) return "MC – C2 · Pedestrian tunnel";
  if (x < 103.415 || x > 156.33 || z < -88 || z > -37.811) return "";
  const w = wellAt(x, z);
  if (w)
    return w.s === 1
      ? "Chemistry 2 · North stair"
      : "Chemistry 2 · South stair";
  const n = floorIndex(y);
  if (!halls[n].some((rect) => within(x, z, rect))) return "";
  if (n >= 2 && z > -48.48) return "C2 – Earth Sciences · Bridge";
  return [
    "Chemistry 2 · Basement",
    "Chemistry 2 · First floor",
    "Chemistry 2 · Second floor",
    "Chemistry 2 · Third floor",
  ][n];
}
export function chemistryWalls(walls: Walls) {
  for (let n = 0; n < 4; n++) {
    const floor = walls.between(
      chemistryLevels[n] - 1.178,
      chemistryLevels[n] + 1.215,
    );
    for (const [a, b] of corridors[n]) floor.add(a, b, 0.044);
  }
  for (const w of wells) {
    const { left, right, start, turn, a, b, outer, back, s, from, flights } = w;
    const all = walls.between(chemistryLevels[from] - 0.63, 6.872);
    all.poly([
      [left, back],
      [left, outer],
      [right, outer],
      [right, back],
      [start - s * 0.047, back],
    ]);
    all.add([left, back], [left + s * 0.074, back]);
    all.add([start, (a + b) / 2], [turn, (a + b) / 2], 0.072, false);
    for (const f of flights) stairEdges(walls, f);
    // At the bottom there is no flight down. At the top, close the edge
    // which would otherwise let the player step out into a void.
    walls
      .between(chemistryLevels[from] - 0.4, chemistryLevels[from] + 0.6)
      .add([start, b - 0.636 * s], [start, b + 0.636 * s], 0.048, false);
    walls
      .between(4.956, 6.612)
      .add([start, a - 0.636 * s], [start, a + 0.636 * s], 0.048, false);
  }
  const below = walls.between(-7.222, -3.188);
  const throat = walls.between(-7.129, -0.729);
  for (const line of [tunnelNorth, tunnelSouth]) {
    throat.add(line[0], [89.817, line[0][1]]);
    below.add([89.817, line[0][1]], line[1]);
    below.poly(line.slice(1));
  }
  const outer = walls.between(-3.398, 0.494);
  outer.poly([
    [143.531, -86.731],
    [141.441, -86.731],
    [141.441, -88.158],
    [103.421, -88.158],
    [103.421, -70.476],
    [96.949, -70.476],
    [96.949, -57.847],
    [95.271, -57.847],
    [95.271, -48.479],
    [108.579, -48.479],
  ]);
  outer.poly([
    [110.721, -48.479],
    [120.344, -48.479],
    [120.344, -51.967],
    [129.994, -51.967],
    [129.994, -49.594],
    [134.011, -49.594],
    [134.011, -51.967],
    [155.736, -51.967],
    [155.736, -53.094],
    [156.318, -53.094],
    [156.318, -54.827],
  ]);
  outer.poly([
    [156.318, -56.995],
    [156.318, -58.875],
    [163.158, -58.875],
    [163.158, -81.695],
    [155.929, -81.695],
    [155.929, -87.928],
    [147.489, -87.928],
    [147.489, -86.731],
    [145.703, -86.731],
  ]);
  outer.rect(160.215, -52.574, 0.473, 1.136);
  // ESC is joined on two levels. There is a public passage beneath the
  // two-storey bridge with two round piers and recessed doors on each side.
  for (const x of [107.013, 110.052])
    outer.add([x, -43.498], [x, -43.498], 0.258);
  outer.poly([
    [151.829, -88.093],
    [151.829, -91.107],
    [155.978, -91.107],
  ]);
  outer.poly([
    [151.829, -97.388],
    [151.829, -94.815],
    [155.993, -94.815],
  ]);
  outer.add([163.208, -58.806], [167.817, -58.806], 0.051);
  outer.poly([
    [167.817, -55.876],
    [165.021, -55.876],
    [165.021, -52.441],
    [164.685, -50.493],
    [164.067, -49.058],
  ]);
}
