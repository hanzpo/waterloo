import type { ringPaving } from "./ring-paving.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { PI, textures as t } from "./build.ts";
import { northGrade as height } from "./north-grade.ts";
import { frame, post, turn, ringLamp } from "./north-fixtures.ts";

const zinc = 0x879598,
  graph = 0x343a3d;
function twin(b: Build, x: number, z: number) {
  const y = height(x, z) ?? 0;
  turn(
    b,
    t.zinc,
    x,
    y,
    z,
    [
      [-0.025, 0.128],
      [6.62, 0.049],
    ],
    6,
  );
  for (const s of [-1, 1]) {
    b.box(
      x + 0.246 * s,
      y + 6.823,
      z,
      0.638,
      0.059,
      0.058,
      zinc,
      0,
      0,
      0.831 * s,
    );
    b.box(
      x + 1.12 * s,
      y + 7.237,
      z,
      1.538,
      0.054,
      0.055,
      zinc,
      0,
      0,
      0.198 * s,
    );
    b.box(
      x + 2.314 * s,
      y + 7.405,
      z,
      0.981,
      0.092,
      0.296,
      graph,
      0,
      0,
      0.065 * s,
    );
    b.box(
      x + 2.379 * s,
      y + 7.357,
      z,
      0.747,
      0.024,
      0.244,
      0xe9e2ce,
      0,
      0,
      0.065 * s,
    );
  }
  post(b, x, z, 0.13, 7.7);
}

function sign(
  b: Build,
  x: number,
  z: number,
  a: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const y = height(x, z) ?? 0,
    at = frame(x, z, a);
  b.box(x, y + 1.107, z, 0.049, 2.316, 0.053, 0x7a8180, a);
  const [u, v] = at(0, 0.041);
  b.box(u, y + 1.922, v, 0.458, 0.715, 0.024, 0x858882, a);
  const [X, Z] = at(0, 0.061);
  b.panel(
    X,
    y + 1.922,
    Z,
    0.447,
    0.698,
    a,
    (g, w, h) => {
      g.fillStyle = "#e8e7dc";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#2d3136";
      g.lineWidth = 3;
      g.strokeRect(3, 3, w - 6, h - 6);
      g.textAlign = "center";
      draw(g, w, h);
    },
    128,
  );
  post(b, x, z, 0.043, 2.29);
}
function permit(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#151819";
  g.fillRect(4, 4, w - 8, 45);
  g.fillStyle = "#f2f5ed";
  g.font = "bold 34px Arial";
  g.fillText("L", 20, 40);
  g.font = "bold 19px Arial";
  g.fillText("LOT", 66, 33);
  g.fillStyle = "#e5bb43";
  g.fillRect(w - 29, 12, 16, 20);
  g.fillStyle = "#2b2d2e";
  g.font = "bold 15px Arial";
  for (const [i, text] of [
    "FACULTY/STAFF",
    "PERMIT",
    "PARKING",
    "ONLY",
  ].entries())
    g.fillText(text, w / 2, h * (0.42 + i * 0.101), w * 0.89);
  g.fillStyle = "#a03c2d";
  g.font = "bold 13px Arial";
  g.fillText("NO VISITOR", w / 2, h * 0.846);
  g.fillText("PARKING", w / 2, h * 0.928);
}
function restriction(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#141c20";
  g.font = "bold 66px Arial";
  g.fillText("P", w / 2, 85);
  g.strokeStyle = "#b43120";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(w * 0.5, 61, 46, 0, PI * 2);
  g.moveTo(32, 29);
  g.lineTo(96, 93);
  g.stroke();
  g.font = "bold 18px Arial";
  g.fillText("NO", w / 2, 139);
  g.fillText("PARKING", w / 2, 162);
  g.font = "bold 13px Arial";
  g.fillText("GATE ACCESS", w / 2, 185);
}
function grille(b: Build, x: number, z: number, u: number, v: number) {
  const y = height(x, z)!,
    L = Math.hypot(u - x, v - z),
    A = -Math.atan2(v - z, u - x),
    at = frame(x, z, A);
  b.pole(x, y + 0.572, z, 0.114, 1.194, zinc);
  for (const h of [0.44, 0.932])
    b.box(x, y + h, z, 0.131, 0.072, 0.125, 0xb78331, A);
  for (const h of [0.465, 1.022])
    b.line([x, z], [u, v], y + h, 0.041, 0.049, 0x95a2a4);
  const l = L * 0.25;
  for (let i = 0; i < 4; i++) {
    const [X, Z] = at((i + 0.5) * l);
    b.box(
      X,
      y + 0.741,
      Z,
      Math.hypot(l, 0.555),
      0.043,
      i % 2 ? 0.04 : 0.044,
      zinc,
      A,
      0,
      (i % 2 ? 1 : -1) * Math.atan2(0.555, l),
    );
  }
  b.box(u, y + 0.744, v, 0.083, 0.611, 0.068, 0x898f8f, A);
  b.box(u, y + 0.752, v, 0.094, 0.09, 0.074, 0xbc5933, A);
  b.walls.between(y - 0.214, y + 1.18).add([x, z], [u, v], 0.069, false);
}

function pedestal(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  x: number,
  z: number,
  length: number,
  width: number,
) {
  const y = height(x, z)!,
    h = length / 2,
    r = width / 2;
  const path = [
    [x - r, z - h + 0.194],
    [x - r + 0.174, z - h],
    [x + r - 0.174, z - h],
    [x + r, z - h + 0.194],
    [x + r, z + h - 0.194],
    [x + r - 0.174, z + h],
    [x - r + 0.174, z + h],
    [x - r, z + h - 0.194],
  ];
  // The island top and its sides follow the lane slope together.
  const top = path.map(([u, v]) => [u, height(u, v)! + 0.159, v]);
  b.face(
    top,
    t.stone,
    path,
    [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 6, 5, 0, 7, 6],
  );
  for (let i = 0; i < 8; i++) {
    const a = top[i],
      c = top[(i + 1) % 8];
    b.face(
      [a, c, [c[0], c[1] - 0.218, c[2]], [a[0], a[1] - 0.218, a[2]]],
      t.stone,
      [
        [0, 0],
        [0.89, 0],
        [0.89, 0.18],
        [0, 0.18],
      ],
    );
  }
  b.walls.between(y - 0.291, y + 2.422).add([x, z - h + r], [x, z + h - r], r);
}
function entry(b: Build, p: ReturnType<typeof ringPaving>) {
  // Ticket terminal for N, visible between the two grass banks.
  pedestal(b, p, 95.186, -399.942, 4.441, 1.143);
  const y = height(95.186, -399.942)!;
  b.box(95.186, y + 0.858, -399.942, 0.531, 1.398, 0.319, 0x333a39);
  b.box(95.186, y + 1.57, -399.942, 0.613, 0.063, 0.407, 0xc19336);
  b.box(95.186, y + 1.23, -399.771, 0.336, 0.247, 0.048, 0x15282b);
  for (const [x, z] of [
    [95.531, -398.295],
    [94.827, -401.558],
  ]) {
    const floor = height(x, z)!;
    b.pole(x, floor + 0.582, z, 0.077, 0.923, graph);
    b.box(x, floor + 0.995, z, 0.123, 0.327, 0.132, 0xe1ac45);
  }
  // L has a pair of transponder cabinets and yellow protective posts.
  // Keep the aisle clear between the cabinet and each rounded curb.
  const x = 202.06,
    z = -361.35;
  pedestal(b, p, x, z, 6.178, 1.116);
  for (const k of [-1, 1]) {
    const Z = z + k * 1.894,
      Y = height(x, Z)!,
      X = x + k * 0.139;
    b.box(X, Y + 0.723, Z, 0.413, 1.151, 0.417, 0xc0bcb3);
    b.box(X, Y + 1.323, Z, 0.44, 0.058, 0.453, 0x777977);
    b.box(X + k * 0.213, Y + 0.869, Z - k * 0.117, 0.123, 0.32, 0.175, graph);
    for (const a of [-1, 1]) {
      const v = z + k * 2.759,
        u = x + a * 0.247;
      b.pole(u, height(u, v)! + 0.739, v, 0.101, 1.18, 0xe9a82f);
      b.box(u, height(u, v)! + 1.264, v, 0.104, 0.077, 0.104, 0xefd299);
    }
    b.box(
      X + 0.34 * k,
      Y + 2.811,
      Z,
      0.085,
      3.378,
      0.066,
      0xe8e6dc,
      0,
      0,
      -0.045 * k,
    );
    for (const a of [0.481, 1.14, 1.864, 2.574, 3.177])
      b.box(
        X + k * (0.263 + 0.045 * a),
        Y + 1.12 + a,
        Z,
        0.099,
        0.194,
        0.07,
        0xb74836,
        0,
        0,
        -0.045 * k,
      );
  }
  sign(b, x - 0.234, z - 2.69, PI, permit);
  // Open leaves stay on the lawn. The secondary drive terminates at
  // a permanently closed gate across the parking row.
  grille(b, 91.056, -383.511, 90.531, -387.186);
  grille(b, 99.094, -383.427, 99.826, -387.145);
  grille(b, 89.596, -361.531, 89.319, -358.077);
  grille(b, 96.669, -361.426, 97.167, -358.069);
  grille(b, 198.84, -383.918, 202.981, -383.896);
  grille(b, 207.277, -383.838, 203.188, -383.881);
  sign(b, 198.803, -383.513, -0.078, restriction);
  sign(b, 88.314, -363.246, PI, restriction);
}

function stations(b: Build) {
  // Three charging points stand at the foot of the south row.
  for (const x of [175.361, 178.018, 180.611]) {
    const z = -306.905,
      y = height(x, z)!;
    b.box(x, y + 0.613, z, 0.189, 1.17, 0.148, graph);
    b.box(x, y + 1.283, z, 0.252, 0.363, 0.189, 0x568074);
    b.box(x, y + 1.303, z - 0.102, 0.168, 0.143, 0.026, 0x142628);
    b.box(x, y + 1.396, z - 0.103, 0.104, 0.024, 0.027, 0x93b8a9);
    post(b, x, z, 0.123, 1.56);
  }
}
export function permitFixtures(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  data: Campus,
) {
  entry(b, p);
  stations(b);
  for (const [x, z, a] of [
    [80.46, -383.14, -1.59],
    [108.645, -383.212, -1.565],
    [135.68, -382.81, -1.56],
    [174.931, -382.83, -1.595],
    [209.562, -382.223, -1.738],
    [252.91, -372.77, -2.164],
  ])
    ringLamp(b, x, z, a);
  for (const [x, z] of [
    [127.88, -427.07],
    [168.3, -426.53],
    [247.98, -404.19],
    [194.451, -342.389],
    [194.387, -324.144],
    [151.39, -342.51],
    [103.692, -342.839],
    [103.557, -324.609],
  ])
    twin(b, x, z);
  // Existing campus trees use the local surveyed base. The north row
  // follows the back of the lot, leaving the openings between islands.
  data.trees.push(
    [53.167, -431.716, 0, 0.791, 0.426],
    [73.423, -432.551, 2, 0.942, 1.43],
    [89.268, -433.711, 0, 0.737, 1.618],
    [104.456, -432.639, 1, 0.801, 0.221],
    [118.661, -430.691, 0, 0.868, 3.23],
    [151.256, -431.328, 0, 0.74, 2.642],
    [195.077, -428.718, 2, 0.841, 2.227],
    [209.026, -433.432, 0, 0.827, 1.273],
    [241.919, -427.723, 2, 0.79, 2.309],
    [88.126, -395.771, 0, 0.929, 0.039],
    [102.161, -395.009, 2, 0.835, 1.32],
    [97.904, -348.814, 2, 0.831, 2.41],
    [86.442, -349.877, 2, 1.042, 0.364],
    [78.177, -338.222, 0, 0.998, 4.17],
    [81.064, -357.052, 0, 0.74, 1.337],
    [187.58, -382.337, 0, 0.714, 0.37],
    [105.151, -382.396, 0, 0.68, 3.27],
    [219.37, -351.649, 2, 0.873, 1.42],
    [214.693, -340.257, 1, 0.834, 3.091],
    [235.576, -381.633, 0, 0.925, 2.984],
    [248.675, -386.121, 0, 1.099, 1.763],
    [218.711, -382.945, 0, 0.879, 1.131],
    [288.07, -373.172, 2, 0.727, 0.357],
    [282.046, -367.23, 1, 0.591, 2.631],
    [280.417, -374.849, 0, 0.597, 1.63],
    [266.231, -364.515, 0, 0.559, 0.398],
    [253.229, -338.275, 1, 0.437, 1.715],
    [238.109, -345.806, 0, 0.329, 2.251],
    [223.413, -332.152, 1, 0.298, 0.131],
    [279.146, -344.336, 0, 0.49, 0.126],
    [284.743, -332.688, 0, 0.713, 0.273],
    [283.872, -307.928, 2, 0.509, 2.661],
  );
}
