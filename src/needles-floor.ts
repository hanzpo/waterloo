// The north addition is rotated 35 degrees to the original office block.
// Its main corridor meets the STC bridge at the centre of the pair on 03.
import type { Matrix4 } from "three";
import type { Point } from "./types.ts";
import type { Frame } from "./plan.ts";
import { axes, onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { westGrade } from "./porter-grade.ts";
import { scienceFloors } from "./science-levels.ts";
const PI = Math.PI,
  W = -PI / 2,
  E = PI / 2;
export const needlesFrame = axes(-16.5575, 82.8675, (-35 * PI) / 180);
const { point: p, angle: a } = needlesFrame;
export const needlesLevels = [-1.933, 1.677, 5.646, scienceFloors[3]];
export const entryY = 0.191;
const [park, one, two, three] = needlesLevels;
const rect = (
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const rotate = (
  q: [[number, number], [number, number], [number, number], [number, number]],
) => q.map((v) => p(...v));
const nh = (
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "glass",
  extra: { assist?: boolean; swing: number; internal?: boolean } = {} as any,
) => {
  const single = width < 1.425;
  return {
    building: "NH",
    name,
    x,
    z,
    y,
    angle,
    width,
    kind,
    single,
    clear: width - (single ? 0.108 : 0.143),
    internal: true,
    ...extra,
  };
};
const north = (
  name: string,
  u: number,
  v: number,
  angle: number,
  width: number,
  y: number,
  kind: string,
  opt: { assist?: boolean; swing: number },
) => nh(name, ...p(u, v), angle + a, width, y, kind, opt);
const entry = { assist: true, swing: 1, internal: false };
// The lower glass vestibule and the switchback ramp serve different
// landings. The rise between them is visible through the sloped glass.
export const lowGate = [[-49.36, 107.94], p(-13.87, 33.83)];
const gateAngle =
  -Math.atan2(lowGate[1][1] - lowGate[0][1], lowGate[1][0] - lowGate[0][0]) +
  PI;
export const gateFrame = axes(
  (lowGate[0][0] + lowGate[1][0]) / 2,
  (lowGate[0][1] + lowGate[1][1]) / 2,
  gateAngle,
);
const glass = (name: string, d: number, out?: boolean) =>
  nh(
    name,
    ...gateFrame.point(0, d),
    gateAngle,
    1.92,
    entryY,
    "glass",
    out ? entry : { swing: 1, assist: true },
  );
export const needlesDoors = [
  glass("1831", 0, true),
  glass("1831 inner", -2.034),
  nh("1838", -37.54, 114.045, W, 1.09, one, "glass", entry),
  nh("1813", -33.105, 114.96, PI, 1.883, one, "glass", { swing: 1 }),
  nh("1834", -33.105, 107.59, 0, 1.883, one, "glass", { swing: 1 }),
  nh("1801", -42.165, 145.428, W, 2.101, one, "glass", entry),
  nh("1801 inner", -37.384, 145.428, W, 2.101, one, "glass", {
    assist: true,
    swing: 1,
  }),
  nh("1809", -2.584, 163.443, 0, 1.866, one, "glass", entry),
  nh("2100", -6.96, 158.557, E, 1.969, two, "glass", entry),
  nh("2100 inner", -18.841, 158.557, E, 1.969, two, "glass", {
    swing: 1,
    assist: true,
  }),
  nh("2101", -22.365, 153.623, 0, 1.849, two, "glass", { swing: 1 }),
  nh("2115", -5.854, 156.908, 0, 1.062, two, "passage", { swing: -1 }),
  nh("1808", -5.946, 156.908, 0, 1.075, one, "passage", { swing: -1 }),
  nh("3087", -6.96, 155.538, W, 1.054, three, "passage", { swing: -1 }),
  nh("3088", -21.256, 157.584, 0, 1.162, three, "glass", { swing: 1 }),
  nh("2834", -33.095, 114.962, 0, 1.974, two, "glass", {
    assist: true,
    swing: 1,
  }),
  north("1401", -3.011, 26.48, 0, 1.819, one, "glass", {
    assist: true,
    swing: 1,
  }),
  north("1403", -1.439, 16.051, E, 1.074, one, "lecture", { swing: -1 }),
  north("1441", -3.485, 4.373, PI, 1.071, one, "lecture", { swing: -1 }),
  north("2447", -11.576, 12.983, W, 1.026, two, "lecture", { swing: -1 }),
  north("3841 · Science Teaching Complex", 0, 0, PI, 1.994, three, "glass", {
    assist: true,
    swing: -1,
  }),
  north("3318", 1.374, 4.795, W, 1.918, three, "lecture", { swing: -1 }),
  north("3308", 3.254, 21.855, W + 0.555, 1.061, three, "lecture", {
    swing: -1,
  }),
  north("3407 north", -1.338, 1.212, E, 1.95, three, "lecture", { swing: -1 }),
  north("3407 south", -2.36, 18.901, E - PI / 4, 1.967, three, "lecture", {
    swing: -1,
  }),
  nh("0018", -36.016, 123.688, 0, 1.919, park, "glass", entry),
];
const westShaft = [-43.59, -40.993, 149.11, 153.311];
const stairA = rotate(rect(3.032, 7.095, -0.349, 2.368));
const stairB = rotate(rect(-18.646, -14.198, 30.073, 33.513));
const middle = [-37.451, -34.854, 115.112, 119.147];
const tower = [-3.978, 0.488, 154.17, 156.708];
const atrium = [
  [-34.906, 148.121],
  [-31.296, 148.121],
  [-25.05, 154.367],
  [-25.05, 157.432],
  [-34.906, 157.432],
];
export const skylight = [
  [-31.83, 147.693],
  [-25.126, 154.397],
  [-31.83, 154.397],
];
const axis = axes(0, 0, 0);
export const nhStairs: any[] = [],
  nhLandings: {
    y: number;
    q:
      | number[][]
      | Point[]
      | [
          number[] | Point,
          number[] | Point,
          number[] | Point,
          number[] | Point,
          (number[] | undefined)?,
          (number[] | undefined)?,
          (number[] | undefined)?,
          (number[] | undefined)?,
        ];
    outer: boolean;
  }[] = [],
  nhPlates: { q: number[][]; holes: any; y: number; i: number }[] = [],
  nhGuards: (number | number[])[][] = [];
function landing(
  y: number,
  q:
    | Point[]
    | number[][]
    | [
        number[] | Point,
        number[] | Point,
        number[] | Point,
        number[] | Point,
        number[]?,
        number[]?,
        number[]?,
        number[]?,
      ],
  outer = false,
) {
  nhLandings.push({ y, q, outer });
}
function step(
  x: number,
  y: number,
  z: number,
  u: number,
  t: number,
  v: number,
  w: number,
  n: number,
  outer = false,
) {
  const f = flight([x, y, z], [u, t, v], w, n);
  nhStairs.push(Object.assign(f, { outer }));
  return f;
}
const edge = (a: number[], b: number[], y: number) => nhGuards.push([a, b, y]);
function turn(
  frame: Frame,
  u: number,
  v: number,
  dir: number,
  reach: number,
  lane: number,
  gap: number,
  levels: number[],
  n: number,
) {
  const point = frame.point,
    far = u + dir * reach,
    end = far + dir * 1.052;
  const low = v + lane / 2,
    hi = v + lane * 1.5 + gap;
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i - 1],
      t = levels[i],
      h = (t + y) / 2;
    const side = (
      x: number,
      z: number,
      y: number,
    ): [number, number, number] => {
      const [a, c] = point(x, z);
      return [a, y, c];
    };
    step(...side(u, low, y), ...side(far, low, h), lane, n);
    landing(
      h,
      rect(far, end, v, v + 2 * lane + gap).map((q) => point(...q)),
    );
    step(...side(far, hi, h), ...side(u, hi, t), lane, n);
  }
}
turn(
  needlesFrame,
  3.032,
  -0.349,
  1,
  3.011,
  1.3135,
  0.09,
  [one, two, three],
  12,
);
turn(
  needlesFrame,
  -14.198,
  30.073,
  -1,
  3.396,
  1.668,
  0.104,
  [park, one, two, three],
  12,
);
turn(
  axes(-43.59, 149.11, -PI / 2),
  0,
  -2.597,
  1,
  3.149,
  1.2485,
  0.1,
  needlesLevels,
  12,
);
turn(
  axes(-34.854, 119.147, PI / 2),
  0,
  -2.597,
  1,
  2.983,
  1.2485,
  0.1,
  [one, two, three],
  12,
);
turn(axis, -3.978, 154.17, 1, 3.414, 1.219, 0.1, [one, two, three], 12);
// Open stair beside The Centre. Its two flights turn through the
// angled landing directly beneath the triangular roof monitor.
const half = (one + two) / 2;
step(-34.906, one, 149.345, -31.296, half, 149.345, 2.448, 12);
landing(half, [
  [-31.296, 148.121],
  [-25.05, 154.367],
  [-25.05, 154.456],
  [-27.496, 154.456],
  [-31.296, 150.569],
]);
edge([-31.296, 148.121], [-25.05, 154.367], half);
edge([-31.296, 150.569], [-27.496, 154.456], half);
step(-26.273, half, 154.456, -26.273, two, 157.432, 2.446, 12);
for (const i of [0, 1, 2, 4]) edge(atrium[i], atrium[(i + 1) % 5], two);
edge([-27.496, 157.432], [-34.906, 157.432], two);
const L = p(-2.378, 33.83),
  R = p(1.969, 29.12);
const topEdge = [p(-22.94, -1.08), p(10.94, -1.08)];
const side = p(10.94, 22.8);
const returnCorner = p(-19.022, 33.83);
export const northLobby = [
  p(-13.87, 33.83),
  L,
  [-37.54, 112.54],
  ...lowGate.slice(0, 1),
];
const lower = [
  p(-22.94, -1.08),
  p(10.94, -1.08),
  side,
  p(1.969, 22.8),
  R,
  [-31.66, 111.9],
  [-34.98, 111.9],
  [-34.98, 123.688],
  [-51.101, 123.688],
  [-51.101, 117.466],
  [-37.571, 117.466],
  [-37.571, 112.221],
  L,
  returnCorner,
  p(-19.022, 28.25),
  p(-22.94, 28.25),
];
const southBase = [
  [-51.101, 123.688],
  [-34.98, 123.688],
  [-31.433, 123.688],
  [-13.137, 142.021],
  [-11.135, 139.979],
  [1.66, 139.979],
  [1.66, 163.394],
  [-3.638, 163.394],
  [-3.638, 175.062],
  [-53.419, 175.062],
  [-53.419, 172.187],
  [-54.805, 172.187],
  [-54.805, 154.11],
  [-53.476, 154.11],
  [-53.476, 151.687],
  [-51.101, 149.317],
];
const basement = [
  ...lower.slice(0, 8),
  ...southBase.slice(2),
  ...lower.slice(9),
];
function occupied(i: number) {
  const old =
    i === 1
      ? [
          [-13.137, 142.021],
          [-13.137, 156.908],
          [-6.96, 156.908],
          [-6.96, 153.961],
          [0.644, 153.961],
          [0.644, 156.908],
          [1.639, 156.908],
          [1.639, 163.443],
          [-3.638, 163.443],
        ]
      : [
          [-6.96, 148.111],
          [-6.96, 153.961],
          [0.644, 153.961],
          [0.644, 156.908],
          [-6.96, 156.908],
          [-6.96, 160.014],
          [-3.638, 163.443],
        ];
  const west =
    i === 1
      ? [
          [-53.476, 151.687],
          [-50.14, 148.111],
          [-49.173, 146.815],
          [-42.165, 146.815],
          [-42.165, 143.956],
          [-49.173, 143.956],
          [-50.14, 142.021],
          [-50.14, 118.742],
        ]
      : i === 2
        ? [
            [-53.476, 151.687],
            [-50.14, 148.111],
            [-50.14, 118.742],
          ]
        : [
            [-53.476, 146.32],
            [-51.101, 143.92],
            [-51.101, 117.466],
          ];
  return [
    topEdge[0],
    ...(i === 3
      ? [p(-1.553, -1.08), p(-1.553, 0), p(1.553, 0), p(1.553, -1.08)]
      : []),
    topEdge[1],
    side,
    ...(i === 1 ? [p(1.969, 22.8)] : []),
    R,
    [-31.647, 123.109],
    [-31.433, 123.688],
    ...old,
    [-3.638, 175.062],
    [-53.419, 175.062],
    [-53.419, 172.187],
    [-54.805, 172.187],
    [-54.805, 154.11],
    [-53.476, 154.11],
    ...west,
    [-37.54, i === 3 ? 117.466 : 118.742],
    [-37.54, 112.54],
    L,
    returnCorner,
    p(-19.022, 28.25),
    p(-22.94, 28.25),
  ];
}
function slab(i: number, q: number[][], holes: Point[][] = []) {
  nhPlates.push({ q, holes, y: needlesLevels[i], i });
}
slab(0, basement);
for (const i of [1, 2, 3]) {
  const holes = [
    rect(...(westShaft as [number, number, number, number])),
    stairB,
  ];
  if (i >= 2)
    holes.push(
      rect(...(middle as [number, number, number, number])),
      rect(...(tower as [number, number, number, number])),
      stairA,
    );
  if (i === 2) holes.push(atrium as any);
  if (i === 3) holes.push(skylight as any);
  slab(i, occupied(i), holes);
}

// The short lower flight and the longer switchback both meet 1838.
const lerpAt = (x: number, [u, v]: number[], [a, c]: number[] | Point) =>
  v + ((x - u) * (c - v)) / (a - u);
const tn = (x: number) => lerpAt(x, northLobby[0], L);
const ts = (x: number) => lerpAt(x, lowGate[0], [-37.54, 112.54]);
const stairBegin = -41.604,
  stairEnd = -39.118;
const lobbySide = (x: number): [[number, number], [number, number]] => [
  [x, tn(x)],
  [x, ts(x)],
];
const [n1, s1] = lobbySide(stairBegin),
  [n2, s2] = lobbySide(stairEnd);
const throat = [n2, L, [-37.54, 112.54], s2];
landing(entryY, [northLobby[0], n1, s1, lowGate[0]]);
landing(one, throat);
const lobbyLane = [108.583, 110.823];
step(stairBegin, entryY, 109.703, stairEnd, one, 109.703, 2.24, 9);
landing(entryY, [n1, n2, [stairEnd, lobbyLane[0]], [stairBegin, lobbyLane[0]]]);
landing(entryY, [s1, s2, [stairEnd, lobbyLane[1]], [stairBegin, lobbyLane[1]]]);
export const lowLobby = [lowGate[0], [-37.54, 112.54], L, northLobby[0]];
const doorP = (u: number, d: number) => gateFrame.point(u, d);
const entrance = (
  u: number,
  d: number,
  y: number,
): [number, number, number] => {
  const [x, z] = doorP(u, d);
  return [x, y, z];
};
landing(
  entryY,
  [doorP(-2.408, 0), doorP(2.408, 0), doorP(2.408, 1.87), doorP(-2.408, 1.87)],
  true,
);
step(
  ...entrance(0, 3.737, -0.726),
  ...entrance(0, 1.87, entryY),
  4.816,
  6,
  true,
);
export const nhRamps: {
  l: number;
  r: number;
  q: number[][];
  y: number;
  t: number;
}[] = [];
function ramp(
  l: number,
  r: number,
  n: number,
  s: number,
  a: number,
  c: number,
  y: number,
  t: number,
) {
  const q = [
    [l, n],
    [r, a],
    [r, c],
    [l, s],
  ];
  nhRamps.push({ l, r, q, y, t });
}
ramp(-55.254, -45.155, 112.694, 114.29, 109.657, 111.207, -0.33, entryY);
ramp(-50.124, -45.155, 112.966, 114.531, 111.428, 113.001, 0.722, entryY);
ramp(-50.124, -41.273, 114.767, 116.433, 112.453, 114.172, 0.722, one);
landing(
  entryY,
  [
    [-45.155, ts(-45.155)],
    [-42.849, ts(-42.849)],
    [-42.849, 112.32],
    [-45.155, 113.001],
  ],
  true,
);
landing(0.722, rect(-52.123, -50.124, 112.966, 116.433), true);
landing(
  one,
  [
    [-41.273, 112.453],
    [-39.275, 111.865],
    [-37.54, 112.54],
    [-37.54, 115.661],
    [-41.273, 115.661],
  ],
  true,
);
// Recessed Ring Road entrance under the west offices.
step(-56.814, 0, 145.428, -55.269, 0.839, 145.428, 4.736, 5, true);
landing(0.839, rect(-55.269, -53.588, 143.06, 147.796), true);
step(-53.588, 0.839, 145.428, -52.06, one, 145.428, 4.736, 5, true);
landing(
  one,
  [
    [-52.06, 143.06],
    [-49.625, 143.06],
    [-49.173, 143.956],
    [-42.165, 143.956],
    [-42.165, 146.815],
    [-49.173, 146.815],
    [-49.91, 147.796],
    [-52.06, 147.796],
  ],
  true,
);
// The east entrance is a full floor above the offices facing ML. The
// final landing meets the retained bank running down to the library.
const eastZ = 158.557,
  eastTail = westGrade(16.982, eastZ)!;
landing(two, rect(-6.96, -0.495, 157.1, 160.014), true);
for (let i = 0; i < 4; i++) {
  const x = -0.495 + i * 4.676;
  const y = (k: number) => two + ((eastTail - two) * k) / 4;
  step(x, y(i), eastZ, x + 3.449, y(i + 1), eastZ, 2.914, 13, true);
  if (i < 3)
    landing(y(i + 1), rect(x + 3.449, x + 4.676, 157.1, 160.014), true);
}
const southern = rect(-3.638, 1.639, 163.443, 166.84);
landing(one, southern, true);
step(-2.584, one, 166.84, -2.584, 0, 170.347, 2.047, 10, true);
// Access road under the building. The bank is flush with parking 0017.
export function annexAt(x: number, z: number) {
  const [u, v] = needlesFrame.local(x, z);
  return u > -22.94 && u < 10.94 && v > -1.08 && v <= 33.83;
}
function onLanding(x: number, z: number, y: any) {
  let best!: number;
  for (const l of nhLandings) {
    if (!l.outer && Math.abs(y - l.y) > 1.3) continue;
    if (l.outer && l.y > 2.01 && y < l.y - 2.1 && x < 1.89) continue;
    if (
      onPlan(x, z, l.q as any) &&
      (best === undefined || Math.abs(y - l.y) < Math.abs(y - best))
    )
      best = l.y;
  }
  return best;
}
export function needlesLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (x < -57.5 || x > 17.03 || z < 68.6 || z > 175.12) return;
  for (const f of nhStairs) {
    if (
      f.outer &&
      x < 1.67 &&
      z > 156.95 &&
      z < 160.08 &&
      x > -1.03 &&
      (h as number) < 2.01
    )
      continue;
    const r = f.outer ? f.tread(x, z) : f.sample(x, z, h);
    if (r !== undefined) return r;
  }
  for (const { q, l, r, y, t } of nhRamps)
    if (onPlan(x, z, q)) return y + ((x - l) * (t - y)) / (r - l);
  const landing = onLanding(x, z, h);
  if (landing !== undefined) return landing;
  let best!: number;
  for (const s of nhPlates) {
    if (
      Math.abs((h as number) - s.y) > (s.i === 0 ? 1.22 : 2.05) ||
      !onPlan(x, z, s.q)
    )
      continue;
    if (s.holes.some((q: number[][]) => onPlan(x, z, q))) continue;
    if (
      best === undefined ||
      Math.abs((h as number) - s.y) < Math.abs((h as number) - best)
    )
      best = s.y;
  }
  return best;
}

export function needlesName(x: number, z: number, y: number) {
  if (x < -55.101 || x > 1.666 || z < 68.65 || z > 175.066) return "";
  if (onPlan(x, z, lowLobby)) return "Needles Hall North · Ring Road entrance";
  const i = nhPlates.findLastIndex((s) => onPlan(x, z, s.q) && y > s.y - 1.22);
  if (i < 0) return "";
  if (!i) return "Needles Hall · Lower level";
  if (z < 109.5) {
    const [u, v] = needlesFrame.local(x, z);
    if (i === 3) {
      if (u < -1.338 && v < 19.93) return "NH 3407 · Board and Senate Chambers";
      if (u > 1.7 && v < 22.18)
        return v < 15 ? "NH 3318 · Meeting room" : "NH 3308 · Meeting room";
    }
    if (i === 1 && u < 0.01 && v < 26.4)
      return "NH 1401 · AccessAbility Services";
    return "Needles Hall North · Floor " + i;
  }
  if (i === 1 && x > -35.2 && z < 154.3) return "NH 1020 · The Centre";
  if (i === 2 && z < 149.1) return "Needles Hall · Registrar’s Office";
  if (i === 3 && z > 142 && z < 157.56 && x > -34.91 && x < -19.29)
    return "Needles Hall · Roof patio";
  return "Ira G. Needles Hall · Floor " + i;
}
export function needlesCeiling(x: number, z: number, y: number) {
  if (x < -56 || x > 2 || z < 68 || z > 176) return;
  if (y < -1.21 && onPlan(x, z, basement)) return one - 0.295;
  if (y < one - 0.321 && onPlan(x, z, lowLobby)) return 5.642;
  if (y < one - 0.27) return;
  if (!nhPlates.some((s) => onPlan(x, z, s.q))) return;
  if (z > 146 && z < 158 && x > -35 && x < -24) return;
  const h = y < two - 0.17 ? two : y < three - 0.17 ? three : 13.446;
  if (h - y > 2.432) return h - 0.295;
}
