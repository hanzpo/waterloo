import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
// 037DC 01. The two lecture fans share a centre, but neither the nosings
// nor the two shorter walls at the presentation end mirror each other.
// Dimensions in metres, angles in degrees clockwise from the Tutte Way side.
export const degree = Math.PI / 180;
export const carpet = 0.046;
const cx = 216.359,
  cz = -130.198;
export const fanPoint = (radius: number, bearing: number): [number, number] => [
  cx + radius * Math.sin(bearing * degree),
  cz - radius * Math.cos(bearing * degree),
];
export function arc(radius: number, a: number, b: number, count: number) {
  const pts: number[][] = [];
  for (let i = 0; i <= count; i++)
    pts.push(fanPoint(radius, a + ((b - a) * i) / count));
  return pts;
}

// The short walls at the back of each bank double as light baffles.
// In 1302 the projector booth interrupts the rear cross-aisle.
export const outerWalls = [
  arc(13.69, -117.34, -76.01, 8),
  arc(13.69, -71.75, -59.21, 3),
  arc(13.69, -55.01, -42.32, 3),
  arc(13.69, -38.07, -12.5, 5),
  arc(13.69, -8.24, 6.3, 3),
  arc(13.69, 10.6, 31.06, 4),
  arc(13.69, 35.33, 70.54, 7),
];
export const fishbowl = [
  arc(10.87, -118.95, -130.9, 2),
  arc(10.87, -136.82, -172.08, 6),
  arc(10.87, 172.08, 89.66, 14),
  arc(10.87, 83.67, 72.09, 2),
];
const westSide = [205.345, -124.288],
  westHinge = [206.32, -124.712];
const eastSide = [228.175, -134.29],
  eastHinge = [227.19, -133.861];
export const returns = [
  [outerWalls[0][0], westSide],
  [outerWalls[6].at(-1), eastSide],
  [westHinge, [209.534, -126.108], [209.176, -127.068]],
  [eastHinge, [223.952, -132.454], [223.555, -133.311]],
  [westHinge, [206.114, -125.937]],
  [eastHinge, [226.522, -134.64]],
  [
    fanPoint(13.69, -64.6),
    fanPoint(11.195, -64.6),
    ...arc(11.195, -64.6, -49.85, 3).slice(1),
    fanPoint(13.69, -49.85),
  ],
  [
    [204.35, -132.885],
    [204.801, -134.406],
  ],
  [
    [207.836, -139.095],
    [208.988, -140.064],
  ],
  [
    [213.39, -142.163],
    [214.893, -142.435],
  ],
];
export const spine = [
  [216.359, -143.888],
  [216.359, -134.275],
];
export const stageWalls = [
  [
    [204.685, -125.577],
    [212.546, -128.99],
    [216.356, -134.469],
  ],
  [
    [216.356, -135.976],
    [221.292, -132.547],
    [227.792, -135.389],
  ],
];
export const counterWall = [
  [212.546, -128.99],
  [221.292, -132.547],
];

function entrance(room: string, p: number[], q: number[], hinge: number) {
  const width = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return {
    name: "DC " + room,
    rotunda: room,
    x: (p[0] + q[0]) / 2,
    z: (p[1] + q[1]) / 2,
    angle: -Math.atan2(q[1] - p[1], q[0] - p[0]),
    width,
    clear: width - 0.092,
    kind: "theatre",
    internal: true,
    single: true,
    hinge,
    swing: 1,
  };
}
export const rotundaDoors = [
  entrance("1302", westSide, westHinge, 1),
  entrance("1302", outerWalls[1][0], outerWalls[0].at(-1)!, 1),
  entrance("1302", outerWalls[3][0], outerWalls[2].at(-1)!, 1),
  entrance("1302", outerWalls[4][0], outerWalls[3].at(-1)!, 1),
  entrance("1304", outerWalls[5][0], outerWalls[4].at(-1)!, -1),
  entrance("1304", outerWalls[6][0], outerWalls[5].at(-1)!, -1),
  entrance("1304", eastHinge, eastSide, -1),
  entrance("1301", fishbowl[0].at(-1)!, fishbowl[1][0], -1),
  entrance("1301", fishbowl[2].at(-1)!, fishbowl[3][0], 1),
];
export const boothDoor = entrance(
  "1303",
  outerWalls[2][0],
  outerWalls[1].at(-1)!,
  1,
);

// Each entry describes the inside of a desk, then its angular limits
// and number of fixed chairs. 1302 gives the bank outlines alone. For
// 1304 the smaller return rows, chairs and three open places are drawn.
export const fans = [
  {
    room: "1302",
    corners: [
      [216.215, -134.425],
      [212.503, -129.046],
    ],
    steps: [5.86, 6.92, 7.99, 9.06, 10.13],
    rise: 0.158,
    segments: 30,
    banks: [
      [5.962, -101.28, -61.35, 8],
      [5.962, -51.68, -11.64, 8],
      [7.023, -103.36, -60.81, 9],
      [7.023, -52.21, -9.63, 9],
      [8.093, -104.51, -60.27, 10],
      [8.093, -52.77, -8.48, 10],
      [9.165, -105.52, -59.84, 11],
      [9.165, -53.18, -7.49, 11],
      [10.23, -106.25, -70.27, 11],
      [10.23, -44.2, -6.73, 11],
    ],
    strips: [
      [5.13, -86],
      [5.18, -28],
      [7.86, -94],
      [7.86, -56.52],
      [7.86, -19],
      [10.416, -98],
      [10.416, -71],
      [10.416, -42],
      [10.416, -15],
      [12.553, -102],
      [12.553, -80],
      [12.553, -34],
      [12.553, -13],
    ],
    front: [214.403, -131.661, -124.8],
  },
  {
    room: "1304",
    corners: [
      [221.271, -132.607],
      [216.5, -135.937],
    ],
    steps: [8.15, 9.25, 10.35, 11.45],
    rise: 0.164,
    segments: 18,
    banks: [
      [8.218, 8.3, 58.36, 10],
      [9.316, 7.08, 59.49, 12],
      [10.416, 6.58, 60.07, 13],
      [11.515, 28.57, 60.34, 9],
      [12.485, 38.4, 60.85, 7],
    ],
    strips: [
      [6.274, 16],
      [6.274, 51],
      [8.434, 12],
      [8.434, 34],
      [8.434, 55],
      [11.65, 13],
      [11.65, 34],
      [11.65, 55],
    ],
    front: [218.847, -134.25, 145.19],
  },
];
export function tierEdge(f: (typeof fans)[number], r: number) {
  // The two returns stop on different parallel chords. Intersect
  // each ring with its own chord so the edge of every tread lies on
  // the cut in the gallery slab, without any overlapping carpet.
  const west = f.room === "1302";
  const [x, z] = f.corners[west ? 1 : 0];
  const v =
    (x - cx) * Math.sin(23.46 * degree) + (z - cz) * Math.cos(23.46 * degree);
  const offset = Math.asin(-v / r) / degree;
  const end = Math.asin((f.corners[west ? 0 : 1][0] - cx) / r) / degree;
  return west
    ? arc(r, -113.46 + offset, end, f.segments)
    : arc(r, end, 66.54 - offset, f.segments);
}
export const bottom = (f: (typeof fans)[number]) =>
  carpet - f.steps.length * f.rise;
export const rotundaCuts = fans.map((f) => [
  ...tierEdge(f, 13.392),
  ...f.corners,
]);

// Independent of the concentric theatres, this datum runs along the
// storage wall in the Fishbowl. Positive v faces the yellow 1301C drum.
export const lobbyAngle = 23.46 * degree;
const c = Math.cos(lobbyAngle),
  s = Math.sin(lobbyAngle);
export const lounge = (u: number, v: number): [number, number] => [
  cx + c * u + s * v,
  cz - s * u + c * v,
];
// The Cheriton lunch photos show wingbacks pulled around circular
// green stone tables. Place 29 chairs in four groups, leaving a clear
// lane along the buffet from one glass door to the other.
export const coffee: [number, number, number[]][] = [
  [-6.65, 5.876, [-131, -87, -43, 41, 87, 133, 179]],
  [-2.1, 6.629, [-138, -92, -47, 39, 85, 132, 176]],
  [2.272, 7.728, [-159, -119, -78, -39, 39, 79, 120, 161]],
  [6.819, 5.861, [-136, -86, -38, 47, 94, 138, 182]],
];
export const clubs = coffee.flatMap(([u, v, angles], i) =>
  angles.map((turn, j) => {
    const angle = lobbyAngle + turn * degree,
      [x, z] = lounge(u, v);
    const at = (r: number): [number, number] => [
      x - Math.sin(angle) * r,
      z - Math.cos(angle) * r,
    ];
    const entry =
      Math.abs(turn) < 50
        ? lounge(u - 0.083 * Math.sign(turn), v - 1.419)
        : undefined;
    return { id: "DC/1301/" + i + "/" + j, at, angle, entry };
  }),
);
export const buffet = [-6.6, -4.7, -2.8, 6.492];
export const lobbyLights = [
  [-8.582, 3.54],
  [-4.866, 2.52],
  [-0.015, 2.448],
  [4.71, 2.615],
  [8.395, 3.467],
  [-6.516, 6.675],
  [-2.395, 6.478],
  [2.214, 6.662],
  [6.182, 6.675],
];
export const rotundaLamps = [
  ...fans.flatMap((f) => f.strips.map(([r, a]) => fanPoint(r, a))),
  ...lobbyLights.map(([u, v]) => lounge(u, v)),
].map(([x, z]) => [x, 3.302, z]);

function contains(
  points: number[][] | (number[] | undefined)[],
  x: number,
  z: number,
) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i]!,
      [p, q] = points[j]!;
    if (b > z !== q > z && x < ((p - a) * (z - b)) / (q - b) + a)
      inside = !inside;
  }
  return inside;
}
export function rotundaSurface(x: number, z: number, y: number | Matrix4 = 0) {
  if (
    (y as number) > 1.8 ||
    (y as number) < -1.75 ||
    z < -142.04 ||
    z > -125.23 ||
    x < 204.6 ||
    x > 228.1
  )
    return;
  const index = +(x >= cx),
    f = fans[index];
  const r = Math.hypot(x - cx, z - cz);
  if (r > f.steps.at(-1)! + 0.4 || !contains(rotundaCuts[index], x, z)) return;
  // Keep a level centre on each tread. A short eased transition at its
  // nosing prevents foot-height and camera jumps on both side aisles.
  let y0 = bottom(f);
  for (const step of f.steps) {
    const t = Math.min(1, Math.max(0, (r - step + 0.27) / 0.54));
    y0 += f.rise * t * t * (3 - 2 * t);
  }
  return y0;
}
const loungeEdge = [
  ...fishbowl.flat(),
  eastHinge,
  ...returns[3].slice(1),
  ...returns[2].slice(1).reverse(),
  westHinge,
];
const theatreEdges = [
  [
    ...outerWalls.slice(0, 4).flat(),
    fanPoint(13.69, 0),
    spine[1],
    ...stageWalls[0].slice(1).reverse(),
    ...returns[2].slice().reverse(),
    westSide,
  ],
  [
    fanPoint(13.69, 0),
    ...outerWalls.slice(4).flat().slice(1),
    eastSide,
    ...returns[3],
    stageWalls[1][1],
    stageWalls[1][0],
  ],
];
export function rotundaLabel(x: number, z: number) {
  if (x < 202.51 || x > 230.2 || z < -144.02 || z > -119.2) return;
  if (contains(loungeEdge, x, z)) return "DC 1301 · Fishbowl";
  if (contains(theatreEdges[0], x, z)) return "DC 1302 · Colloquium";
  if (contains(theatreEdges[1], x, z)) return "DC 1304 · Theatre";
}
export function frontPoint(
  f: (typeof fans)[number],
  u: number,
  v: number,
): [number, number] {
  const [x, z, bearing] = f.front,
    a = bearing * degree;
  return [
    x + Math.cos(a) * u + Math.sin(a) * v,
    z - Math.sin(a) * u + Math.cos(a) * v,
  ];
}
export function rotundaWalls(walls: Walls) {
  const w = walls.between(-1.45, 2.205);
  const path = (
    points: (number[] | undefined)[] | number[][],
    r = 0.098,
    high = true,
  ) => {
    for (let j = 1; j < points.length; j++)
      w.add(points[j - 1]!, points[j]!, r, high);
  };
  for (const a of [...outerWalls, ...returns, ...stageWalls, counterWall])
    path(a);
  path(spine, 0.247);
  path([outerWalls[1].at(-1), outerWalls[2][0]]);
  for (const a of fishbowl) path(a, 0.049);
  for (const f of fans) {
    for (const [r, a, b] of f.banks) {
      const inset = 0.389 / ((r + 0.424) * degree);
      path(
        arc(r + 0.424, a + inset, b - inset, Math.ceil((b - a) / 9)),
        0.419,
        false,
      );
    }
    // The audience-right teaching console.
    if (f.room === "1302")
      w.add(
        frontPoint(f, 1.159, 1.517),
        frontPoint(f, 2.44, 1.517),
        0.355,
        false,
      );
  }
  path(arc(11.667, 13.1, 24.58, 3), 0.247, false);
  for (const z of [-126.22, -121.23]) w.rect(cx, z, 0.505, 0.505);
  for (const [u, v] of coffee) w.add(lounge(u, v), lounge(u, v), 0.754, false);
  for (const seat of clubs) {
    const point = seat.at(1.28);
    w.add(point, point, 0.42, false);
  }
  for (const u of buffet)
    w.add(lounge(u - 0.612, 0.589), lounge(u + 0.612, 0.589), 0.358, false);
}
