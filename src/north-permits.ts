import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";
import { interpolate } from "./ring-paving.ts";

// An incline across both rows changes the paint at the centre seam.
// The edge-line endpoints deliberately stop short of that seam.
function row(
  p: any,
  x: number,
  z: number,
  a: number,
  c: number,
  n: number,
  d: number,
  shift = 0,
) {
  for (let i = 0; i <= n; i++) {
    const [u, v] = interpolate([x, z], [a, c], i / n);
    p.line([u, v], [u + shift, v + d], 0.071);
  }
}
function pair(
  p: any,
  x: number,
  z: number,
  a: number,
  c: number,
  n: number,
  d: number,
  e = d,
) {
  p.line([x, z], [a, c], 0.076);
  row(p, x, z - 0.046, a, c - 0.046, n, -d, 0.038);
  row(p, x, z + 0.046, a, c + 0.046, n, e, -0.038);
}
function lateral(
  p: any,
  x: number,
  z: number,
  zz: number,
  n: number,
  d: number,
) {
  for (let i = 0; i <= n; i++) {
    const u = z + ((zz - z) * i) / n;
    p.line([x, u], [x + d, u + 0.031], 0.073);
  }
}
function hatch(
  p: any,
  x: number,
  a: number,
  z: number,
  d: number,
  reverse = false,
) {
  for (let v = 0.132; v < Math.abs(d) - 0.26; v += 1.069) {
    const steps = Math.min(1.078, Math.abs(d) - v - 0.054);
    const A = reverse ? a - 0.066 : x + 0.066,
      C = reverse ? x + 0.066 : a - 0.066;
    p.line(
      [A, z + Math.sign(d) * v],
      [A + ((C - A) * steps) / 1.078, z + Math.sign(d) * (v + steps)],
      0.081,
    );
  }
}
function access(
  p: any,
  points: number[],
  z: number,
  d: number,
  aisles: number[],
  blue: number[],
) {
  for (const x of points) p.line([x, z], [x, z + d], 0.076);
  for (const i of aisles) hatch(p, points[i], points[i + 1], z, d);
  for (const i of blue)
    p.decal(
      (points[i] + points[i + 1]) / 2,
      z + Math.sign(d) * 0.838,
      d > 0 ? 0 : PI,
      1.348,
      1.348,
      2,
    );
}

export function lotN(
  b: Build,
  p: any,
  west: number[],
  east: number[],
  a: number[],
  c: number[],
) {
  const { slab, curb } = p;
  // The entrance to N fans out between two long grass islands. The
  // post carrying the parking machine stands in the neck of that fan.
  const gutter1 = [
    [51.514, -384.981],
    [86.863, -384.744],
    [87.034, -399.576],
    [87.132, -410.039],
  ];
  const mouth1 = [
    west,
    [91.775, -402.28],
    [91.602, -403.685],
    [91.125, -405.109],
    [90.292, -406.516],
    [87.132, -410.039],
  ];
  const mouth2 = [
    east,
    [98.683, -402.135],
    [98.869, -403.728],
    [99.407, -405.206],
    [100.261, -406.428],
    [104.638, -409.933],
  ];
  const gut = [mouth2.at(-1), [104.54, -399.528], [104.343, -384.662]];
  const left = [51.681, -410.214],
    right = [246.121, -408.979];
  const westTop = [51.763, -424.633],
    eastTop = [246.201, -423.311],
    tip = [245.986, -383.897];
  const tip2 = [193.136, -384.273];
  slab([left, westTop, eastTop, right, mouth2.at(-1), mouth1.at(-1)]);
  slab([left, ...gutter1]);
  slab([...mouth1, ...mouth2.toReversed()]);
  slab([...gut, tip2, a, c, tip, right]);
  curb(
    [
      west,
      ...mouth1.slice(1),
      ...gutter1.slice(1, -1).reverse(),
      [64.306, -384.896],
      [63.591, -384.901, 0.046],
      [60.902, -384.924, 0.046],
      [60.131, -384.925],
      gutter1[0],
      left,
      westTop,
      eastTop,
      right,
      tip,
      c,
    ],
    1,
  );
  curb(
    [
      east,
      ...mouth2.slice(1),
      ...gut.slice(1),
      [115.119, -384.597],
      [116.134, -384.583, 0.047],
      [118.716, -384.568, 0.047],
      [119.652, -384.574],
      tip2,
      a,
    ],
    -1,
  );
  // Recessed spaces on the two outside walls. The long centre bank
  // is split at the hatched bay and staggered along the north kerb.
  row(p, 56.974, -424.304, 241.276, -423.073, 71, 5.358, -0.048);
  lateral(p, 51.92, -418.543, -390.979, 11, 5.003);
  lateral(p, 245.877, -417.313, -390.056, 11, -5.093);
  pair(p, 64.933, -405.018, 86.617, -404.902, 8, 5.142);
  pair(p, 104.932, -404.847, 125.431, -404.693, 8, 5.031);
  pair(p, 131.367, -404.66, 231.593, -403.912, 38, 5.069);
  hatch(p, 125.468, 131.291, -409.631, 9.901, true);
  p.line([125.446, -409.78], [131.332, -409.74], 0.066);
  p.line([125.386, -399.602], [131.274, -399.57], 0.066);
  hatch(p, 231.696, 233.744, -403.941, 5.011);
  p.line([233.823, -403.983], [233.782, -398.883], 0.071);
  access(
    p,
    [51.918, 57.129, 61.502, 64.18, 66.761, 69.329, 71.892, 75.321],
    -390.481,
    5.302,
    [0, 2],
    [1, 3, 4, 6],
  );
  row(p, 77.967, -390.367, 86.568, -390.312, 3, 5.257);
  access(
    p,
    [104.584, 107.536, 109.136, 112.291, 115.213, 118.775, 121.612],
    -390.289,
    5.292,
    [1, 4],
    [0, 2, 3, 5],
  );
  row(p, 124.231, -390.268, 159.97, -390.023, 14, 5.071, -0.047);
  hatch(p, 160.021, 164.918, -389.952, 5.177);
  row(p, 164.965, -389.952, 238.193, -389.515, 28, 5.194, -0.046);
}

function paintL(p: any) {
  access(
    p,
    [104.349, 107.307, 109.737, 112.504],
    -356.101,
    -5.123,
    [1],
    [0, 2],
  );
  row(p, 115.094, -356.014, 192.385, -355.647, 30, -5.145);
  pair(p, 108.391, -342.748, 192.342, -342.298, 32, 5.455, 5.381);
  pair(p, 108.252, -324.706, 192.252, -324.193, 32, 5.478, 5.281);
  lateral(p, 212.303, -351.244, -332.891, 7, -5.428);
  lateral(p, 212.307, -329.793, -324.732, 2, -5.431);
  access(
    p,
    [90.644, 92.733, 95.79, 98.051, 101.47],
    -312.984,
    5.128,
    [0, 2],
    [3],
  );
  row(p, 104.058, -312.974, 119.779, -312.894, 6, 5.146);
  access(p, [122.41, 124.151], -312.924, 5.142, [0], []);
  p.decal(121.115, -312.029, 0, 1.34, 1.34, 2);
  row(p, 126.652, -312.836, 163.495, -312.586, 14, 5.023);
  hatch(p, 163.564, 166.139, -312.545, 4.996);
  row(p, 166.225, -312.522, 192.479, -312.356, 10, 4.969);
  // Three marked spaces beside the southern charging point.
  for (const x of [174.087, 176.731, 179.391]) {
    p.line([x + 0.27, -312.12], [x + 2.293, -312.117], 0.085);
    p.line([x + 0.27, -310.536], [x + 2.293, -310.534], 0.085);
    p.line([x + 0.296, -311.985], [x + 0.294, -310.666], 0.085);
    p.line([x + 2.268, -311.981], [x + 2.266, -310.664], 0.085);
  }
}
export function lotL(
  b: Build,
  p: any,
  west: number[],
  east: number[],
  a: number[],
  c: number[],
) {
  const { slab, curb } = p;
  // The narrow western service lane continues to the receiving yard.
  // A separate diagonal walk arrives on its west edge from BMH.
  const w = [
    west,
    [89.927, -335.163, 0.049],
    [89.286, -332.759, 0.049],
    [89.164, -328.834],
    [88.871, -327.562],
    [88.272, -326.785],
    [87.554, -326.467],
    [84.554, -326.378],
    [84.554, -318.873],
    [84.554, -317.896, 0.046],
    [84.553, -315.213, 0.046],
    [84.553, -314.463],
    [84.552, -308.58, 0.04],
  ];
  const e = [
    east,
    [95.896, -325.671],
    [96.359, -324.132],
    [97.178, -322.664],
    [98.439, -321.476],
    [99.755, -320.867],
    [101.419, -320.446],
  ];
  const westernPoint = [101.464, -361.446];
  const northernPoint = [192.559, -360.84];
  const jaw = [
    a,
    [197.539, -359.402],
    [197.101, -358.114],
    [196.458, -356.789],
    [195.204, -355.548],
    [193.507, -354.974],
    [192.645, -355.342],
    northernPoint,
  ];
  const far = [
    c,
    [206.757, -355.04],
    [212.595, -354.996],
    [212.471, -324.135, 0.043],
    [208.151, -324.161, 0.044],
    [207.543, -323.614, 0.044],
    [206.935, -321.213, 0.042],
    [205.372, -319.045],
    [203.11, -316.927],
    [200.904, -315.618],
    [196.109, -313.689],
    [192.824, -312.785, 0.044],
    [192.826, -307.166, 0.045],
  ];
  slab([...w, ...e.toReversed()]);
  const foot = [
    [101.304, -307.733, 0.047],
    [89.10438, -308.572302, 0.046],
    [86.654387, -308.566696, 0.046],
    w.at(-1),
  ];
  slab([w.at(-1), e.at(-1), ...foot.slice(0, -1)]);
  slab(
    [
      [80.31374, -313.524398],
      [82.462, -314.668],
      [84.553, -315.213],
      [84.554, -317.896],
      [82.014, -317.146],
      [78.614565, -315.289421],
    ],
    t.path,
    0.023,
  );
  slab([
    ...e.slice(-1),
    westernPoint,
    northernPoint,
    jaw.at(-2),
    jaw[5],
    [193.114, -320.039],
  ]);
  slab([
    [101.304, -307.733],
    e.at(-1),
    [193.114, -320.039],
    far.at(-2),
    far.at(-1),
  ]);
  slab([
    ...jaw.slice(0, 6),
    [193.114, -320.039],
    ...far.slice(0, -1).reverse(),
  ]);
  curb(w, -1);
  curb(
    [
      ...e,
      westernPoint,
      [106.923, -361.417],
      [107.66, -361.4, 0.048],
      [110.127, -361.38, 0.048],
      [110.812, -361.374],
      northernPoint,
      ...jaw.slice(0, -1).reverse(),
    ],
    1,
  );
  curb(far, 1);
  curb([far.at(-1), ...foot], 1);
  paintL(p);
  walks(p, far);
}
function walks(p: any, far: number[][]) {
  const path = (
    points: [
      number[],
      number[] | undefined,
      number[],
      number[],
      number[],
      number[],
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
    ],
  ) => p.slab(points, t.path, 0.033);
  path([
    [127.917, -307.574],
    [192.826, -307.166],
    [192.869, -305.248],
    [184.626, -305.336],
    [184.213, -304.483],
    [170.166, -304.691],
    [168.813, -305.541],
    [167.194, -305.568],
    [167.185747, -307.184908],
    [164.738157, -307.293562],
    [164.663, -305.58],
    [127.995, -305.743],
  ]);
  path([
    [125.463, -307.585],
    [127.917, -307.574],
    [127.995, -305.743],
    [128.050826, -298.74782],
    [125.6011, -298.71112],
    [125.47114, -307.481314],
  ]);
  path([
    [192.826, -307.166],
    far.at(-2),
    [196.109, -313.689],
    [195.912, -307.412],
    [195.707, -301.851],
    [199.104, -296.208],
    [198.151198, -293.645419],
    [193.324, -298.471],
    [193.192, -305.828],
    [192.869, -305.248],
  ]);
}
