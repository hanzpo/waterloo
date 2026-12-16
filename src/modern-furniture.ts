import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail, sign, rect } from "./health-detail.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import { mlChairs, mlTables } from "./modern-seats.ts";
import { modernDoors, modernLevels } from "./modern-floor.ts";
const [one, two, three] = modernLevels;
const dark = 0x23282d,
  aluminium = 0x909290,
  oak = 0xbf976b,
  cherry = 0x90563c,
  cream = 0xe0d9c9;
const N = Math.PI,
  E = N / 2,
  S = 0;
function table(
  b: Build,
  {
    x,
    z,
    floor: y,
    width: w,
    depth: d,
    style,
    angle: a,
  }: {
    x: number;
    z: number;
    floor: number;
    width: number;
    depth: number;
    style: string;
    angle: number;
  },
) {
  const box = (
    u: number,
    h: number,
    v: number,
    W: number,
    H: number,
    D: number,
    m: number,
  ) =>
    b.box(
      x + u * Math.cos(a) + v * Math.sin(a),
      y + h,
      z - u * Math.sin(a) + v * Math.cos(a),
      W,
      H,
      D,
      m,
      a,
    );
  const board = style === "board",
    diner = style === "diner";
  const top = diner
    ? 0xab7152
    : style === "laptop"
      ? cream
      : board
        ? 0xa67b57
        : oak;
  box(0, 0.737, 0, w, 0.057, d, top);
  if (board) box(0, 0.772, 0, w * 0.82, 0.027, 0.136, dark);
  if (diner) {
    box(0, 0.38, 0, 0.101, 0.654, 0.107, dark);
    box(0, 0.046, 0, 0.728, 0.086, 0.516, dark);
  } else
    for (const side of [-1, 1]) {
      box(
        (w / 2 - 0.264) * side,
        0.375,
        0,
        board ? 0.234 : 0.077,
        0.679,
        board ? 0.745 : 0.136,
        aluminium,
      );
      box((w / 2 - 0.264) * side, 0.046, 0, 0.106, 0.076, d - 0.043, aluminium);
    }
  const r = d * 0.485;
  b.walls
    .between(y - 0.133, y + 0.741)
    .add(
      [x - (w * 0.5 - r) * Math.cos(a), z + (w * 0.5 - r) * Math.sin(a)],
      [x + (w * 0.5 - r) * Math.cos(a), z - (w * 0.5 - r) * Math.sin(a)],
      r,
      false,
    );
}
function chair(
  b: Build,
  {
    x,
    z,
    floor: y,
    angle: a,
    style,
  }: { x: number; z: number; floor: number; angle: number; style: string },
) {
  const dining = style === "diner";
  b.shape(
    chairShell,
    x,
    y + 0.007,
    z,
    1,
    1,
    1,
    dining ? 0x913433 : style === "board" ? 0x3b4147 : dark,
    a,
  );
  b.shape(
    chairSled,
    x,
    y + 0.007,
    z,
    1,
    1,
    1,
    dining ? cherry : aluminium,
    a,
    0,
    0,
    t.zinc,
  );
  b.walls.between(y - 0.125, y + 0.718).add([x, z], [x, z], 0.197, false);
  if (style !== "desktop" && style !== "laptop") return;
  const laptop = style === "laptop",
    h = laptop ? 0.899 : 1.107;
  b.box(x, y + 0.788, z - 0.529, laptop ? 0.342 : 0.458, 0.036, 0.211, dark);
  if (!laptop) {
    b.box(x, y + 0.91, z - 0.819, 0.064, 0.283, 0.082, dark);
    b.box(x + 0.287, y + 0.917, z - 0.804, 0.053, 0.146, 0.084, aluminium);
  }
  b.box(
    x,
    y + h,
    z - (laptop ? 0.637 : 0.827),
    laptop ? 0.351 : 0.528,
    laptop ? 0.221 : 0.356,
    0.037,
    dark,
    0,
    -0.086,
  );
}
export function lamp(
  b: Build,
  x: number,
  y: number,
  z: number,
  w = 1.258,
  d = 0.497,
) {
  b.box(x, y + 0.031, z, w, 0.071, d, 0xc4c5be);
  b.box(
    x,
    y - 0.022,
    z,
    w - 0.041,
    0.038,
    d - 0.051,
    0xfff9ed,
    0,
    0,
    0,
    t.sidelight,
  );
}
function furnish(b: Build, y: number) {
  for (const t of mlTables) if (t.floor === y) table(b, t);
  for (const c of mlChairs) if (c.floor === y) chair(b, c);
  for (const d of modernDoors) {
    if (
      d.y !== y ||
      d.name.includes("inner") ||
      d.name.includes("259") ||
      d.name.startsWith("149")
    )
      continue;
    const label =
      d.name === "201"
        ? "Modern Languages"
        : d.name === "108"
          ? "ML · Café"
          : d.name;
    const h = d.internal ? 0.124 : 0.166;
    sign(
      b,
      d.x + Math.sin(d.angle) * h,
      y + 2.705,
      d.z + Math.cos(d.angle) * h,
      d.angle,
      label,
      label.length > 6 ? 1.812 : 0.668,
    );
  }
}
function teaching(b: Build) {
  furnish(b, one);
  for (const [x, z, bottom, room] of [
    [-1.184, 254.349, 262.528, 109],
    [-1.184, 229.596, 239.26, 113],
    [-10.654, 226.897, 239.486, 117],
  ]) {
    if (room === 113) {
      b.box(x, one + 1.701, z + 0.018, 6.329, 3.381, 0.116, 0x435269);
      for (const [i, k] of [0xbf6c38, 0x84a451, 0x8c4c49].entries())
        b.box(1.874, one + 1.739, z + 3.2 + 1.478 * i, 0.084, 0.968, 0.725, k);
    }
    b.box(x, one + 1.632, z + 0.127, 4.301, 1.415, 0.082, aluminium);
    b.box(x, one + 1.64, z + 0.175, 4.251, 1.347, 0.026, 0xecece4);
    b.box(x, one + 2.661, z + 0.217, 3.852, 0.189, 0.187, cream);
    if (room !== 109) {
      const podium = room === 117 ? x - 2.102 : x + 2.033;
      b.box(podium, one + 0.551, z + 1.019, 1.076, 1.102, 0.695, 0x675941);
      b.box(podium, one + 1.117, z + 1.019, 1.167, 0.063, 0.772, dark);
      b.box(podium, one + 1.334, z + 1.161, 0.473, 0.297, 0.061, dark);
    }
    for (const u of [x - 1.428, x + 1.428])
      for (let v = z + 1.69; v < bottom; v += 2.992) lamp(b, u, one + 3.275, v);
    b.box(x, one + 3.141, z + 3.727, 0.452, 0.171, 0.373, cream);
    b.box(x, one + 3.319, z + 3.727, 0.071, 0.319, 0.091, aluminium);
  }
  // Sunk cafeteria counter to the left of the lower passage.
  b.box(-9.294, one + 0.517, 268.947, 3.331, 0.984, 0.661, cherry);
  b.box(-9.294, one + 1.014, 268.952, 3.536, 0.096, 0.806, 0xc5b399);
  b.box(-9.588, one + 1.196, 269.171, 0.429, 0.288, 0.062, dark);
  b.box(-8.417, one + 1.28, 268.849, 0.842, 0.413, 0.531, 0x80502c);
  b.box(-9.458, one + 2.462, 270.26, 3.218, 0.526, 0.151, 0x90332b);
  b.sign(
    -9.458,
    one + 2.469,
    270.348,
    3.117,
    0.404,
    S,
    "Tim Hortons",
    "#912e26",
    "#fff8e8",
  );
  for (const x of [-4.548, -7.144])
    for (const z of [264.064, 267.824, 271.446]) {
      if (x < -5 && z < 271) continue;
      b.box(x, one + 1.767, z, 0.295, 3.542, 0.276, 0x715038);
      b.walls.between(one - 0.195, two - 0.254).add([x, z], [x, z], 0.173);
    }
  for (const z of [265.446, 269.464, 272.484])
    for (const x of [-2.151, -7.847]) lamp(b, x, one + 3.242, z);
  for (const z of [
    224.956, 228.571, 233.421, 238.272, 243.901, 247.994, 253.993, 258.837,
    262.006,
  ])
    lamp(b, -5.78, one + 3.274, z, 0.391, 1.488);
}
function upper(b: Build, y: number) {
  furnish(b, y);
  const top = y === three,
    h = top ? 7.843 : 4.215;
  for (const z of top ? [255.372, 234.816] : [235.982, 253.912, 262.973]) {
    const x = !top && z > 260 ? -4.086 : -5.851;
    b.floor(
      rect(x - 1.99, x + 1.99, z - 3.189, z + 3.04),
      y + 0.007,
      t.broadloom,
    );
    for (const u of [x - 1.139, x + 1.139])
      for (const v of [z - 2.208, z + 1.906]) lamp(b, u, h, v, 0.274, 1.477);
  }
  for (const x of [-11.158, -0.649])
    for (const z of [
      221.237, 225.438, 229.977, 234.352, 238.83, 243.495, 247.4, 252.107,
      256.831, 261.556, 266.281, 269.081,
    ]) {
      if (top || Math.abs(z - 244) > 4.2) lamp(b, x, h, z, 0.248, 1.376);
    }
  for (const [x, z, a] of top
    ? [
        [-5.778, 230.194, S],
        [-5.724, 259.955, N],
      ]
    : [
        [-5.88, 229.991, S],
        [-5.84, 257.73, N],
      ]) {
    b.box(x, y + 1.634, z, 3.629, 1.728, 0.13, dark, a);
    b.box(
      x,
      y + 1.646,
      z + Math.cos(a) * 0.076,
      3.55,
      1.644,
      0.047,
      0xdcded8,
      a,
    );
  }
  if (!top) {
    // Shelves and a reading table in the German Reading Room.
    for (const x of [-5.451, -4.468, -3.475, -2.499]) {
      b.box(x, y + 1.106, 267.515, 0.941, 2.208, 0.302, cherry);
      for (let i = 0; i < 5; i++) {
        b.box(
          x,
          y + 0.261 + i * 0.416,
          267.32,
          0.884,
          0.285,
          0.145,
          [0x81614b, 0x767764, 0x857153, 0x610f1a, 0x73705b][i],
        );
        b.box(x, y + 0.081 + i * 0.416, 267.303, 0.934, 0.041, 0.22, oak);
      }
    }
    for (const x of [-17.874, -21.756, -25.638, -29.52, -33.402, -36.95])
      lamp(b, x, 4.118, 241.877);
    b.box(-16.028, two + 2.724, 242.007, 0.141, 0.527, 2.711, dark);
    b.sign(-15.939, two + 2.724, 242.007, 2.6, 0.409, E, "THEATRE OF THE ARTS");
  } else
    for (const x of [-7.684, -4.187])
      for (const z of [243.158, 246.339]) lamp(b, x, h, z, 2.465, 0.287);
}

export function modernFurniture(b: Build) {
  detail(
    b,
    "ML · Lower studios and café",
    -7.432,
    one + 1.188,
    245.036,
    46,
    teaching,
  );
  for (const y of [two, three])
    detail(
      b,
      "ML · Offices on " + (y === two ? "02" : "03"),
      -8.823,
      y + 1.167,
      244.781,
      43,
      (g) => upper(g, y),
    );
}
