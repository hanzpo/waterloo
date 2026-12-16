import type { Pen } from "./north-trim.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t, PI } from "./build.ts";
import { northGrade } from "./north-grade.ts";
import { northStop, post, board, ringLamp } from "./north-fixtures.ts";

import { clubPoint as at, landing } from "./north-boarding.ts";
function edge(points: number[][]) {
  return points.map(([u, v, h]) => [...at(u, v), h]);
}
const loopSouth = [-206.96, -300.02],
  loopNorth = [-202.61, -307.674];
const westSide = [
  [-225.123617, -295.184896],
  ...edge([
    [-39.937, -1.791],
    [-36.195, -2.696],
    [-34.517, -3.213],
    [-32.267, -4.044],
    [-30.989, -4.807],
    [-29.961, -5.699],
    [-29.13, -6.719, 0.069],
    [-28.198, -8.558, 0.05],
    [-27.512, -10.424, 0.048],
    [-26.456, -13.392],
  ]),
  [-228.027563, -315.890909],
];
const westWalk = [
  [-227.88721, -293.633283],
  [-229.059496, -295.784619],
  ...edge([
    [-41.018, -4.227],
    [-38.713, -4.991],
    [-35.328, -5.889],
    [-33.205, -6.747],
    [-31.825, -7.578],
    [-30.764, -8.42],
  ]),
  [-227.806389, -311.155276],
  [-225.818544, -312.587398],
];
// Upper half of the west walk ends at Federation's existing apron.
const outer = [
  [-224.062354, -318.936745],
  ...edge([
    [-21.022, -12.26, 0.065],
    [-20.643, -10.793, 0.047],
    [-20.081, -9.432, 0.047],
    [-19.105, -8.152, 0.05],
    [-17.855, -7.06, 0.064],
    [-16.417, -6.376],
    [-14.063, -5.767],
    [-9.626, -5.575],
    [-3.169, -5.329],
    [1.253, -4.898],
    [6.566, -4.274],
    [12.14, -3.229],
    [17.909, -1.809],
    [23.667, -0.224],
    [28.442, 1.428],
    [31.164, 2.498],
    [33.02, 3.364, 0.056],
  ]),
  [-180.882, -356.526, 0.047],
];
const outerBack = edge([
  [-18.683, -8.931],
  [-17.145, -8.854],
  [-10.358, -8.624],
  [-3.143, -8.105],
  [1.691, -7.729],
  [6.965, -7.142],
  [12.927, -6.118],
  [18.246, -4.743],
  [24.207, -3.187],
  [28.992, -1.507],
  [32.234, -0.192],
  [33.782, 1.141],
]);
const eastSide = [
  [-218.636383, -292.555104],
  ...edge([
    [-38.781, 5.427],
    [-37.492, 5.587, 0.064],
    [-36.345, 5.743, 0.046],
    [-35.042, 6.011, 0.047],
    [-33.917, 6.356, 0.058],
    [-32.381, 6.998, 0.045],
    [-31.271, 7.662, 0.047],
    [-30.081, 8.536, 0.048],
    [-29.03, 9.659, 0.065],
    [-28.086, 10.587],
  ]),
  loopSouth,
];
const eastWalk = [
  [-216.965833, -295.107323],
  [-214.692953, -294.192711],
  ...edge([
    [-35.235, 8.544],
    [-34.03, 8.976],
    [-32.491, 9.727],
    [-31.437, 10.546],
  ]),
  [-207.676, -297.712],
];
// Asphalt, upstand, three-metre concrete bus landing, then the shelter
// pad. The coloured blocks stand on the separate walk beyond the taper.
const curbside = [
  loopNorth,
  ...edge([
    [-19.093, 10.258, 0.078],
    [-18.849, 9.517, 0.052],
    [-18.406, 8.726, 0.046],
    [-17.702, 8.036, 0.046],
    ...landing.map(([u, v, , y]) => [u, v, Math.max(0.055, y + 0.002)]),
    [12.553, 5.976],
    [16.912, 7.005],
    [21.871, 8.531],
    [26.528, 10.084],
    [29.978, 11.383, 0.059],
  ]),
  [-175.74, -349.67, 0.048],
];
const eastBack = edge([
  [-18.728, 10.061],
  ...landing.map(([u, , v]) => [u, v]),
  [11.969, 8.886],
  [16.249, 9.891],
  [20.775, 11.171],
  [25.923, 12.719],
  [29.083, 13.633],
]);
function paving(b: Build, p: Pen) {
  const { curb, slab } = p;
  const paving = (outline: number[][], mat = t.path) =>
    slab(outline, mat, 0.034);
  // The last station is cut across the crown of Ring Road. Match its
  // three road levels and both sidewalk joins with a short ruled band.
  const upper = outer.slice(0, -1),
    lower = curbside.slice(0, -1);
  slab([
    ...westSide,
    ...upper,
    at(31.595, 7.257),
    ...lower.reverse(),
    ...eastSide.slice().reverse(),
  ]);
  const centres = [at(31.595, 7.257), [-178.392, -353.206]];
  const joins = [
    [outerBack.at(-1), [-182.291, -358.404]],
    outer.slice(-2),
    centres,
    curbside.slice(-2),
    [eastBack.at(-1), [-174.294, -347.742]],
  ];
  // Split the final skew band where the centre stripe joins the old
  // crown. These triangles are the only non-level ones in the apron.
  for (let i = 1; i < joins.length; i++) {
    const pts = [
      [...joins[i - 1][0]!],
      [...joins[i - 1][1]!],
      [...joins[i][1]!],
      [...joins[i][0]!],
    ].map(([x, z]) => [x, z]);
    const walk = i === 1 || i === 4;
    b.face(
      pts.map(([x, z]) => [
        x,
        (northGrade(x, z) ?? 0) + (walk ? 0.034 : 0.014),
        z,
      ]),
      walk ? t.court : t.road,
      pts,
      [0, 2, 1, 0, 3, 2],
    );
  }
  curb(westSide, 1);
  curb(outer, 1);
  curb(eastSide, -1);
  curb(curbside, -1);
  paving([...westSide.slice(0, 9), ...westWalk.slice().reverse()], t.court);
  paving([...upper.slice(3), ...outerBack.slice().reverse()], t.court);
  paving([...eastSide.slice(2), ...eastWalk.slice().reverse()]);
  paving([...curbside.slice(1, 6), eastBack[1], eastBack[0]]);
  landingSlab(b);
  paving([...curbside.slice(15, -1), ...eastBack.slice(11).reverse()], t.court);
}
function landingSlab(b: Build) {
  function point([u, v]: number[], y: number): [number, number, number] {
    return [u, y, v];
  }
  function skirt(a: number[], c: number[], u: number, v: number) {
    b.face(
      [point(a, -0.012), point(a, u), point(c, v), point(c, -0.012)],
      t.pebbled,
      [
        [0, 0],
        [0, u],
        [1, v],
        [1, 0],
      ],
    );
  }
  for (let i = 1; i < landing.length; i++) {
    const a = curbside[i + 4],
      c = curbside[i + 5],
      d = eastBack[i + 1],
      e = eastBack[i];
    const h = landing[i - 1][3],
      y = landing[i][3];
    b.face(
      [point(a, h), point(c, y), point(d, y), point(e, h)],
      t.path,
      [a, c, d, e],
      [0, 2, 1, 0, 3, 2],
    );
    if (i !== 4) skirt(d, e, y, h);
  }
  const a = eastBack[4],
    c = eastBack[5],
    d = at(-1.456, 12.098),
    e = at(-6.078, 12.098);
  b.floor([a, c, d, e], 0.111, t.path);
  for (const [start, end] of [
    [c, d],
    [d, e],
    [e, a],
  ])
    skirt(start, end, 0.111, 0.111);
}
function paint(p: Pen) {
  const { line, yellow } = p;
  line(at(-27.29, -9.724), at(-23.305, -9.513), 0.415);
  line(at(-23.105, -9.51), at(-23.659, -12.611), 0.097, yellow);
  const top = edge([
    [-16.29, -1.203],
    [-10.321, -1.256],
    [-5.735, -1.088],
    [0, -0.69],
    [6.152, 0.033],
    [12.491, 1.116],
    [18.618, 2.695],
    [24.052, 4.251],
    [28.044, 5.764],
    [31.595, 7.257],
  ]);
  p.stripe([...top, [-178.392, -353.206]], 0.095, yellow, 0.024);
  line([-221.88, -293.87], at(-33.252, 0.61), 0.091, yellow, 0.023);
  const scope = edge([
    [-14.939, 6.283],
    [-11.836, 2.924],
    [-6.066, 3.117],
    [-0.725, 3.343],
    [3.391, 4.013],
    [7.524, 5.174],
  ]);
  p.stripe(scope, 0.108, yellow, 0.024);
  for (const [a, c, u, v] of [
    [-13.594, 5.001, -12.478, 6.54],
    [-11.821, 3.063, -9.635, 6.531],
    [-8.932, 3.176, -6.332, 6.524],
    [-6.035, 3.259, -3.292, 6.468],
    [-3.149, 3.398, -0.381, 6.36],
    [-0.447, 3.564, 2.181, 6.166],
    [2.599, 4.024, 4.903, 5.68],
  ])
    line(at(a, c), at(u, v), 0.103, yellow, 0.026);
}
export function clubStop(b: Build, p: Pen) {
  paving(b, p);
  paint(p);
  shelter(b);
  busFlag(b);
  stopDetails(b, p);
}

// PATTISON flat roof on bronze uprights with an offset windscreen.
const theta = Math.atan2(0.8480887, 0.5298543);
function shelter(b: Build) {
  const part = (
    u: number,
    h: number,
    v: number,
    w: number,
    l: number,
    d: number,
    col: number,
    a = theta,
  ) => {
    const [x, z] = at(u, v);
    b.box(x, h, z, w, l, d, col, a);
  };
  const left = -5.527,
    right = -2.137;
  const front = 10.115,
    rear = 11.677;
  const um = (left + right) / 2,
    vm = (front + rear) / 2;
  const uprights = 0x655547,
    join = 0x71675a;
  for (const u of [left, right])
    for (const v of [front, rear]) {
      part(
        u,
        1.194,
        v,
        0.079,
        2.176,
        0.075,
        u === right && v === rear ? 0x342f2b : uprights,
      );
      part(u, 0.134, v, 0.115, 0.038, 0.114, join);
    }
  part(
    um,
    2.311,
    vm,
    right - left + 0.173,
    0.151,
    rear - front + 0.158,
    uprights,
  );
  part(
    um,
    2.404,
    vm,
    right - left + 0.067,
    0.041,
    rear - front + 0.064,
    0x9d9992,
  );
  part(
    um,
    2.223,
    vm,
    right - left - 0.075,
    0.035,
    rear - front - 0.076,
    0xaaa79e,
  );
  const yellow = t.zinc.clone();
  yellow.side = t.insideGlass.side;
  yellow.color.set(0xdfbb2d);
  const w = b.walls.between(-0.064, 2.256);
  function pane(a: number[], c: number[]) {
    w.add(a, c, 0.023);
    function strip(lo: number, hi: number, m: MeshStandardMaterial) {
      const [x, z] = a,
        [u, v] = c;
      b.face(
        [
          [x, lo, z],
          [u, lo, v],
          [u, hi, v],
          [x, hi, z],
        ],
        m,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    }
    strip(0.169, 1.249, t.insideGlass);
    strip(1.249, 1.279, yellow);
    strip(1.279, 2.206, t.insideGlass);
  }
  for (const u of [left, right]) pane(at(u, front), at(u, rear));
  pane(at(left, rear), at(right, rear));
  pane(at(-4.371, front), at(-3.292, front));
  for (const u of [-4.368, -3.297]) {
    part(u, 0.181, front, 0.025, 0.144, 0.037, join);
    part(u, 2.18, front, 0.071, 0.069, 0.039, join);
    part(u, 0.176, rear, 0.031, 0.129, 0.032, join);
  }
  const [x, z] = at(-2.684, rear - 0.018);
  b.panel(
    x,
    1.7,
    z,
    0.398,
    0.718,
    theta + PI,
    (g, w, h) => {
      g.fillStyle = "#252d31";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#97bcc8";
      g.fillRect(0, 0, w, 19);
      g.fillStyle = "#f8f6e6";
      g.font = "bold 11px Arial";
      for (const [i, s] of [
        "Your",
        "WATCARD",
        "is your ticket",
        "to ride!",
      ].entries())
        g.fillText(s, 4, 39 + 13 * i, w - 7);
      g.fillStyle = "#b7c894";
      g.fillRect(3, h - 7, w - 6, 2);
      g.fillStyle = "#d5eae9";
      g.font = "bold italic 10px Arial";
      g.fillText("GRT", 4, h - 13);
    },
    64,
  );
  const [u, v] = at(left - 0.095, vm);
  b.panel(
    u,
    2.311,
    v,
    0.441,
    0.099,
    theta - PI * 0.5,
    (g, w, h) => {
      g.fillStyle = "#174661";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#d3e2ed";
      g.textAlign = "center";
      g.font = "bold 10px Arial";
      g.fillText("PATTISON", w / 2, h * 0.762, w - 4);
    },
    64,
  );
}
function busFlag(b: Build) {
  const [x, z] = at(-0.597, 10.223);
  const a = theta - PI * 0.5;
  b.box(x, 0.083, z, 0.807, 0.164, 0.351, 0x252928, theta);
  b.box(x, 0.197, z, 0.548, 0.084, 0.25, 0x191b1b, theta);
  b.box(x, 0.934, z, 0.051, 1.565, 0.052, 0x888b87, theta, 0, -0.049);
  // A weighted rubber base supports the narrow double-sided flag. The
  // temporary post is much shorter than the campus stop on the next block.
  const [px, pz] = at(-0.548, 10.053);
  b.box(px, 1.293, pz, 0.311, 0.748, 0.013, 0xb6b7ab, a);
  for (const dir of [-1, 1]) {
    const [u, v] = at(-0.548 + dir * 0.011, 10.053);
    b.panel(
      u,
      1.298,
      v,
      0.331,
      0.891,
      a + (dir === 1 ? PI : 0),
      (g, w, h) => {
        g.fillStyle = "#ededdf";
        g.beginPath();
        g.moveTo(0, 28);
        g.arc(w / 2, 28, w / 2, PI, 2 * PI);
        g.lineTo(w, h - 10);
        g.quadraticCurveTo(w, h, w - 10, h);
        g.lineTo(10, h);
        g.quadraticCurveTo(0, h, 0, h - 10);
        g.fill();
        g.fillStyle = "#174399";
        g.beginPath();
        g.arc(w * 0.5, 27, w * 0.438, PI, 2 * PI);
        g.lineTo(w - 3, 40);
        g.lineTo(3, 40);
        g.fill();
        g.fillRect(3, h - 23, w - 6, 17);
        g.fillStyle = "#f5f8ec";
        g.fillRect(17, 13, 22, 18);
        g.fillRect(18, 30, 4, 4);
        g.fillRect(34, 30, 4, 4);
        g.fillStyle = "#164281";
        g.fillRect(20, 16, 16, 7);
        g.fillStyle = "#152027";
        g.font = "bold 34px Arial";
        g.textAlign = "center";
        g.fillText("30", w * 0.5, 79);
        g.font = "bold 10px Arial";
        g.fillText("GRT 2518", w * 0.5, h - 26, w - 6);
      },
      56,
    );
  }
  post(b, x, z, 0.244, 1.79);
}
function stopDetails(b: Build, p: Pen) {
  const [x, z] = at(-18.361, 11.725);
  northStop(b, x, z, theta - PI * 0.5, 0);
  const a = at(-29.811, -10.936);
  northStop(b, ...a, theta, 0);
  ringLamp(b, ...at(-4.41, -8.581), theta - PI * 0.5);
  // Direction sign behind the village approach, separate from the FED blade.
  board(
    b,
    ...at(-13.389, -9.832),
    theta + PI * 0.5,
    2.938,
    1.117,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#171a1c";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ecc354";
      g.font = "bold 25px Arial";
      g.fillText("›", 11, 29);
      g.fillStyle = "#f5f1e4";
      g.font = "bold 17px Arial";
      g.fillText("Campus Housing", 36, 25);
      g.font = "15px Arial";
      g.fillText("V1, MKV, REV", 36, 49);
      g.fillText("Visitors Parking", 36, 72);
      g.fillText("J, V", 189, 72);
      g.beginPath();
      g.arc(173, 67, 10, 0, PI * 2);
      g.fillStyle = "#248c59";
      g.fill();
      g.fillStyle = "#f1f6ee";
      g.font = "bold 14px Arial";
      g.fillText("P", 168, 72);
    },
    256,
  );
  const red = p.white.clone();
  red.color.set(0xa8593b);
  for (const [u, v, q] of [
    [-17.622, 8.866, -0.731],
    [-32.017, 8.641, 0.538],
    [-35.018, 7.063, 0.305],
  ]) {
    const co = Math.cos(q),
      si = Math.sin(q);
    const pts = [
      [-0.787, -0.257],
      [0.787, -0.257],
      [0.787, 0.257],
      [-0.787, 0.257],
    ].map(([a, b]) => at(u + a * co - b * si, v + a * si + b * co));
    p.slab(pts, red, 0.042);
  }
}
