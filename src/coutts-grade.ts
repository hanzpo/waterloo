import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { surveySurface } from "./survey-surface.ts";
// Ground returns around the three semicircles and the two banks of steps.
// Heights relative to the Davis concourse. Blend to the neighbouring aprons
// at Physics and Douglas Wright at the outside of the survey.
const stations = [
  157, 165, 176, 180, 190, 195.54, 198.05, 201.81, 204.13, 205.19, 210.1, 219,
  234.2, 246, 251, 258,
];
const edge = [
  0, 2.94, 1.693, 1.465, 1.416, 1.425, 0.62, -0.458, -1.69, -2.116, -2.351,
  -2.429, -2.487, -2.481, -2.469, -2.356,
];
// prettier-ignore
const apron=surveySurface(stations,[
  [162.6, 0,0,0,0,0,.024,.049,.075,.111,.106,-2.239,-2.393,-2.38,-2.219,-1.973,-1.753],
  [164.1, 0,.03,.07,.06,.1,.14,.16,.17,.17,.17,-2.58,-2.59,-2.46,-2.23,-1.97,-1.765],
  [168.4, 0,.055,.21,.26,.21,.18,.177,.18,.17,.17,-2.6,-2.6,-2.47,-2.23,-1.97,-1.765],
  [171.4, 0,.15,.26,.29,.22,.18,.177,.18,.17,.17,-2.6,-2.6,-2.48,-2.26,-1.97,-1.765],
  [181.9, 0,.69,.75,.76,.73,.38,.04,-.83,-2.6,-2.6,-2.6,-2.6,-2.46,-2.23,-2,-1.838],
  [193.4, 0,.93,.88,.91,.93,.92,.25,-1.11,-2.6,-2.6,-2.6,-2.6,-2.44,-2.23,-2,-1.838],
  [201.8, 0,1.51,1.04,1.23,1.34,1.34,.17,-1.26,-2.6,-2.6,-2.6,-2.6,-2.46,-2.22,-2,-1.838],
  [208.8, 0,2.32,1.3,1.33,1.34,1.34,.17,-1.26,-2.6,-2.6,-2.6,-2.6,-2.43,-2.29,-2,-1.838],
  [216.39, 0,2.66,1.43,1.24,1.34,1.34,.17,-1.26,-2.6,-2.6,-2.51,-2.49,-2.4,-2.34,-2,-1.838],
  [224, 0,2.91,1.64,1.31,1.34,1.34,.26,-1.1,-2.21,-2.23,-2.19,-2.27,-2.44,-2.38,-2.11,-2.121],
  [229, 0,2.94,1.78,1.389,1.35,1.35,.36,-.91,-1.63,-2.09,-2.19,-2.24,-2.41,-2.33,-2.15,-2.251],
  [234.5,...edge]
]);
export const couttsCut = apron.cut;
export const courtBase = apron.height;
const portal = 193.76;
const landing = 1.34;

const courtside = [
  // The three south runs flank a broad landing at the door. Heights
  // between each pair of stations are continuous for the character.
  {
    from: 195.54,
    to: 204.13,
    left: 210.84,
    right: 216.39,
    high: landing,
    low: -2.6,
    count: 24,
    rails: [210.84, 213.615, 216.39],
  },
  {
    from: 205.19,
    to: 210.1,
    left: 163.798,
    right: 170.924,
    high: 0.17,
    low: -2.6,
    count: 16,
    rails: [163.798, 167.361, 170.924],
  },
];
const stairDepth = 2.172;
const top = 166.942;
const toe = top - stairDepth;
export function couttsGrade(x: number, z: number) {
  const y = courtBase(x, z);
  if (y === undefined) return;
  if (Math.abs(x - portal) <= 1.638 && z >= toe && z <= 168.495)
    return 0.18 + (landing - 0.18) * Math.min(1, (z - toe) / stairDepth);
  for (const a of courtside)
    if (x >= a.from && x <= a.to && z >= a.left && z <= a.right)
      return a.high + ((a.low - a.high) * (x - a.from)) / (a.to - a.from);
  return y;
}

// The undercroft passes below the upper washrooms, inside the white fascia.
// Trace the actual masonry at level two, including the three circular drums.
const wing = (s: number) => {
  const points = [
    [-25, s * 6.04],
    [-22.57, s * 6.04],
    [-22.57, s * 11.46],
    [-17.51, s * 11.46],
    [-17.51, s * 18.72],
    [12.86, s * 18.72],
    [12.86, s * 17.69],
  ];
  for (let k = 0; k <= 20; k++) {
    const a = (k * Math.PI) / 20;
    points.push([13.86 + Math.sin(a) * 3.57, (14 + Math.cos(a) * 3.57) * s]);
  }
  points.push(
    [12.86, s * 10.31],
    [12.86, s * 8.13],
    [18.86, s * 8.13],
    [23.56, s * 18.12],
    [24.03, s * 18.45],
  );
  return points;
};
const curve = (x: number, r: number, angle: number, sweep: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((angle + (i * sweep) / n) * Math.PI) / 180;
    return [x + r * Math.cos(a), r * Math.sin(a)];
  });
const shell = [
  ...wing(-1),
  ...curve(16.02, 20.186, -63.8, 127.6, 40),
  ...wing(1).reverse(),
  ...curve(-25, 3.099, 90, 180, 20),
].map(([x, z]) => [x + 197.39, z + 189.97]);

// Trace the grass strips to their concrete margins in the municipal ortho.
// Two narrow links across the lawn lead to the fluted wall.
const lawns = [
  [
    [157, 175.27],
    [164.44, 188.64],
    [173.59, 202.69],
    [179.63, 214.12],
    [180.27, 234.5],
    [176, 234.5],
    [176, 208.8],
    [157, 208.8],
  ],
  [
    [185.06, 220.79],
    [185.46, 234.29],
    [231.69, 234.38],
    [232.88, 227.08],
    [214.85, 221.87],
    [205.36, 218.98],
    [196.72, 219.37],
    [189.8, 219.86],
  ],
  [
    [223.74, 165.69],
    [227.96, 165.02],
    [231.04, 165.68],
    [234.67, 167.51],
    [237.77, 170.87],
    [240.77, 175.91],
    [235.28, 177.83],
    [233.82, 174.45],
    [230.44, 170.84],
    [226.03, 167.88],
  ],
  [
    [236.02, 179.49],
    [241.34, 177.46],
    [242.81, 182.41],
    [243.83, 188.06],
    [244.02, 193.92],
    [243.35, 199.83],
    [235.24, 197.13],
    [235.89, 192.43],
    [236.32, 185.96],
  ],
  [
    [234.8, 198.84],
    [242.96, 201.81],
    [241.48, 205.12],
    [238.42, 208.63],
    [234.23, 210.78],
    [230.06, 211.44],
    [225.21, 208.96],
    [228.97, 206.26],
    [232.02, 202.96],
  ],
  [
    [231.82, 219.16],
    [235.22, 216.22],
    [238.31, 214.41],
    [240.11, 214.77],
    [242.35, 217.24],
    [245.03, 222.81],
    [244.91, 223.73],
    [238.14, 222.67],
    [233.36, 220.82],
  ],
  [
    [248.65, 168.95],
    [254.11, 168.91],
    [254.11, 179.73],
    [248.61, 179.74],
  ],
  [
    [251.82, 186.4],
    [257.86, 184.93],
    [257.91, 212.68],
    [251.41, 212.54],
    [250.91, 210.06],
    [251.08, 195.11],
  ],
];
const south = [195.54, 210.84, 204.13, 216.39],
  north = [205.19, 163.798, 210.1, 170.924];
function strip(
  x: number,
  z: number,
  u: number,
  v: number,
): [[number, number], [number, number], [number, number], [number, number]] {
  return [
    [x, z],
    [u, z],
    [u, v],
    [x, v],
  ];
}
// The long reflecting pool straddles the seam between the two surveys.
export const shortPool = strip(254.738, 158.708, 258.245, 162.236);
export const longPool = strip(254.738, 165.993, 258.245, 183.932);
export function couttsGround(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  data: Campus,
) {
  // Follow the edge of the western lawn around the Graduate House hill.
  const plaza = [
    couttsCut[0],
    couttsCut[1],
    [258, longPool[0][1]],
    longPool[0],
    longPool[3],
    [258, longPool[3][1]],
    couttsCut[2],
    ...lawns[0].slice(0, 5).reverse(),
  ];
  apron.draw(b, plaza! as number[][], tx.path, [
    shell,
    ...lawns.slice(1),
    strip(...(south as [number, number, number, number])),
    strip(...(north as [number, number, number, number])),
  ]);
  for (const lawn of lawns) apron.draw(b, lawn, tx.grass);
  function rail(A: number[], B: number[]) {
    const [x, y, z] = A,
      [u, h, v] = B;
    for (const f of [0.57, 0.99])
      b.tube([x, y + f, z], [u, h + f, v], 0.045, 0x4c4641);
    const length = Math.hypot(x - u, z - v);
    const n = Math.ceil(length / 1.47);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.pole(
        x + (u - x) * t,
        y + (h - y) * t + 0.493,
        z + (v - z) * t,
        0.048,
        1.056,
        0x49443e,
      );
    }
    b.walls
      .between(Math.min(y, h, 0) - 0.58, Math.max(y, h) + 1.13)
      .add([x, z], [u, v], 0.052);
  }
  for (const { from, to, left, right, high, low, count, rails } of courtside) {
    const d = (to - from) / count,
      rise = (high - low) / count;
    for (let j = 0; j < count; j++) {
      const y = high - (j + 0.49) * rise;
      b.box(
        from + (j + 0.5) * d,
        y - rise * 0.5,
        (left + right) / 2,
        d,
        rise,
        right - left,
        0xc0b5a6,
      );
      b.box(
        from + (j + 0.919) * d,
        y + 0.004,
        (left + right) / 2,
        0.044,
        0.012,
        right - left - 0.03,
        0x736d65,
      );
    }
    for (const z of rails) rail([from, high, z], [to, low, z]);
    for (const z of [left, right]) {
      const h = high - low;
      b.box(
        (to + from) / 2,
        high - h * 0.5,
        z,
        0.15 + Math.hypot(h, to - from),
        0.745,
        0.24,
        0xa99d90,
        0,
        0,
        -Math.atan2(h, to - from),
      );
      for (let i = 0; i < 3; i++) {
        const x = from + ((to - from) * (i + 0.5)) / 3,
          y = high - (h * (i + 0.5)) / 3;
        b.box(x, y - 0.426, z, (to - from) / 3, 1.569, 0.215, 0xaba192);
      }
    }
  }
  b.box(portal, 0.742, 167.708, 3.307, 1.19, 1.532, 0xb2a895);
  for (let i = 0; i < 7; i++) {
    const delta = (landing - 0.18) / 7;
    const y = 0.18 + (i + 0.5) * delta;
    b.box(
      portal,
      y - (y - 0.119) * 0.5,
      toe + ((i + 0.5) * stairDepth) / 7,
      3.227,
      y - 0.119,
      stairDepth / 7,
      0xbab3a8,
    );
    b.box(
      portal,
      y + 0.006,
      toe + ((i + 0.071) * stairDepth) / 7,
      3.178,
      0.015,
      0.039,
      0x494640,
    );
  }
  for (const s of [-1, 1]) {
    const x = portal + 1.588 * s;
    rail([x, 0.18, toe], [x, landing, top]);
    rail([x, landing, top], [x, landing, 168.407]);
  }
  // Mature deciduous trees at the two garden ends. The map places a bench
  // beside the north link. Move it off the wall onto its pad.
  const bench = data.benches.find(([x, z]) => x === 232.3 && z === 177.11);
  if (bench) bench.splice(0, 2, 233.63, 170.27);
  data.trees.push(
    [230.242, 206.391, 0, 0.592, 0.62],
    [239.582, 183.081, 1, 0.491, 0.34],
  );
}
