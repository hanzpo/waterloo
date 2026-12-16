import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { pollockGrade, pollockGround } from "./cph-grade.ts";
import { eastCut, eastGrade } from "./east-grade.ts";
import { couttsCut, courtBase, shortPool, longPool } from "./coutts-grade.ts";
import { surveySurface } from "./survey-surface.ts";
import { waterSurface } from "./water-surface.ts";

// NRCan bare-earth returns at the two Engineering courts. A metre-wide
// shoulder at the brickwork holds the first floor below the Physics walk.
// The toe of the ramp is the same point on both drawings.
// Joint samples on the east face of Physics and the bike court below.
// [northing in game Z, relative ground level]
const physicsLine = [
  [110.31, 0],
  [114, -0.28],
  [118, -0.3],
  [126, -0.35],
  [138, -0.33],
  [145.165, -0.24],
  [150, -0.23],
  [156, -0.34],
  [158, -0.33],
  [162.6, 0],
];
const boundary = 325;
export const e2Limit = [boundary, 82.316];
const northX = [252.95, 266.62, 271, 274, 279, 286, 294, 316, 319, boundary];
const edge = (x: number, z: number) => eastGrade(x, z) ?? 0;
const edgeAt = (z: number) => edge(boundary, z);
const base = -1.742;
// prettier-ignore
const loading = surveySurface(northX, [
  [82.316, ...northX.map(x=>edge(x,82.316))],
  [90,0,0,.12,.19,.14,.24,.28,.55,.58,edgeAt(90)],
  [92.4,0,-1.76,-1.76,-.34,-.38,-.49,.07,.56,.56,edgeAt(92.4)],
  [96.18,0,-1.76,-1.76,-1.71,-1.82,-1.61,-.91,.07,.17,edgeAt(96.18)],
  // The short concrete path below 2123 lines up with the two door sills.
  [99.94,0,-1.76,-1.76,-1.76,-1.814,-1.724,-1.734,-.51,-.33,edgeAt(99.94)],
  [103.6,0,-1.76,-1.76,-1.76,-1.89,-1.702,-1.702,-1.78,-.57,edgeAt(103.6)],
  [106.15,0,-1.76,-1.76,-1.76,-1.93,-1.83,-1.88,-1.78,-.61,edgeAt(106.15)],
  [110.31,0,-1.76,-1.76,-1.76,-1.94,-1.84,-1.88,-1.78,-.68,0],
]);
const mainX = [
  191.35,
  194.5,
  198.78,
  201.81,
  204.13,
  205.19,
  210.1,
  219,
  234.2,
  246,
  251,
  252.95,
  258,
  266.62,
  271,
  274,
  279,
  286,
  294,
  316,
  319,
  boundary,
];
const grade = (x: number) => courtBase(x, 162.6)!;
const under = mainX.slice(2, 20).map(() => base);
const eastApron = [
  -1.76, -1.76, -1.76, -1.76, -1.82, -1.84, -1.88, -1.78, -0.68, 0,
];
// prettier-ignore
const linkRows: number[][] = [
  [110.31, ...mainX.map(x=>loading.height(x,110.31)??0)],
  [114,0,-.34,-.4,-.42,-.44,-.45,-.37,.14,.46,.73,.81,.86,...eastApron],
  [119,0,-.35,-.32,-.23,-.14,-.16,-.08,.21,.65,.87,.9,.92,...eastApron],
  [124,0,-.38,-.31,-.31,-.37,0,-.68,-.83,.6,.96,.96,.91,...eastApron],
  [129,0,-.36,-.32,-.46,-.54,-.64,-.81,-.81,-.16,1.01,1.02,.96,-1.76,-1.76,-1.76,-1.77,-1.79,-1.77,-1.79,-1.73,-1.76,0],
  [133.51,0,-.34,-.27,-.59,-.68,-.71,-.72,-.71,-.69,-.3,-.08,-.21,-1.76,-1.76,-1.76,-1.76,-1.77,-1.75,-1.78,-1.75,-1.76,0],
  [134.12,0,-.33,...under,-1.65,0],
  [144.83,0,-.24,...under,-1.68,0],
  [150.54,0,-.24,-.21,...under.slice(1),-1.57,0],
  [153,0,-.23,-.204,...under.slice(1),-1.69,0],
  [154.88,0,-.28,-.245,-.21,-.18,-1.76,-1.81,-1.82,-1.85,-1.92,-1.889,-1.84,-1.764,-1.76,-1.76,-1.76,-1.81,-1.82,-1.82,-1.79,-1.71,0],
  [158.4,0,-.25,-.19,-.148,-.11,-1.76,-1.86,-1.82,-1.82,-2.15,-2.05,-1.98,-1.783,-1.76,-1.81,-1.87,-1.96,-1.84,-1.76,-1.8,-1.71,0],
  [161.7,0,-.03,-.03,.02,.11,.09,-2.1,-2.27,-2.3,-2.17,-1.99,-1.945,-1.765,-1.756,-1.883,-1.91,-1.96,-1.89,-1.76,-1.85,-1.71,0],
  [162.6,...mainX.slice(0,13).map(grade),-1.73,-1.81,-1.91,-1.94,-1.865,-1.74,-1.86,-1.73,0],
];
for (const row of linkRows) {
  row[row.length - 1] = pollockGrade(325, row[0])!;
  const i = physicsLine.findIndex(([z]) => z >= row[0]);
  if (i > 0) {
    const [a, u] = physicsLine[i - 1],
      [b, v] = physicsLine[i];
    row[1] = u + ((v - u) * (row[0] - a)) / (b - a);
  }
}
const link = surveySurface(mainX, linkRows);
export const westStations = linkRows.map(([z]) => z);

const sideX = [
  258, 259.83, 265.5, 267.31, 269.13, 274, 280, 286, 292, 302, 316, 325,
];
const row = (z: number, ...data: number[]) => [
  z,
  courtBase(258, z)!,
  ...data,
  pollockGrade(325, z)!,
];
// prettier-ignore
const pollock = surveySurface(sideX, [
  [162.6,...sideX.map(x=>link.height(x,162.6)!)],
  row(164.26,-1.68,-1.725,-1.729,-1.68,-1.89,-1.92,-1.83,-1.73,-1.62,-1.9),
  row(166.1,-1.79,-1.753,-1.726,-1.74,-1.83,-1.84,-1.77,-1.74,-1.61,-1.84),
  row(170,-1.78,-1.748,-1.74,-1.743,-1.85,-1.79,-1.68,-1.57,-1.57,-1.77),
  row(177,-1.77,-1.75,-1.75,-1.74,-1.7,-1.73,-1.59,-1.46,-1.73,-1.76),
  row(185,-1.87,-1.75,-1.75,-1.74,-1.68,-1.79,-1.55,-1.52,-1.71,-1.79),
  row(197,-1.84,-1.75,-1.75,-1.74,-1.72,-1.91,-1.67,-1.76,-1.76,-1.08),
  row(207,-1.85,-1.75,-1.75,-1.74,-1.77,-2.01,-1.92,-1.82,-2.13,-1.06),
  row(212.526,-1.84,-1.75,-1.75,-1.74,-1.804,-2.117,-2.227,-2.153,-2.201,-2.316),
  row(219,-1.85,-1.75,-1.75,-1.74,-1.82,-2.17,-2.33,-2.27,-2.25,-2.33),
  row(224,-2.25,-1.75,-1.75,-1.76,-1.97,-2.2,-2.21,-2.24,-2.41,-2.34),
  row(225.27,-2.22,-1.684,-1.68,-1.69,-2.07,-2.21,-2.21,-2.26,-2.4,-2.34),
  row(227.54,-2.23,-2.12,-2.085,-2.12,-2.13,-2.16,-2.24,-2.28,-2.38,-2.32),
]);
export const engineeringCuts = [loading.cut, link.cut, pollock.cut, couttsCut];
export function e2Grade(x: number, z: number) {
  return (
    link.height(x, z) ??
    pollock.height(x, z) ??
    loading.height(x, z) ??
    pollockGrade(x, z)
  );
}

// This is one continuous outline with the east bank and the Coutts court.
// No original 0 m grass faces remain below the sunken rooms and paths.
export function joinEngineering(cut: number[][]) {
  return cut.flatMap((point) =>
    point === eastCut[3]
      ? [
          [258, 227.54],
          couttsCut[2],
          couttsCut[3],
          couttsCut[0],
          link.cut[3],
          link.cut[0],
          loading.cut[3],
          loading.cut[0],
          [266.62, 82.316],
        ]
      : [point],
  );
}

export function e2Ground(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  data: Campus,
) {
  reflectingPools(b, tx, data);
  pollockGround(b, tx);
  // The strip north of the teaching rooms has a curved mouth opposite
  // the loading court. Its narrow east end runs past the substation.
  const north = [
    [199.153, 133.441],
    [199.153, 120.417],
    [199.419, 119.084],
    [200.187, 117.963],
    [201.451, 117.232],
    [202.852, 117.054],
    [204.473, 117.45],
    [210.293, 120.07],
    [219.431, 122.003],
    [229.791, 123.546],
    [238.417, 124.693],
    [244.146, 126.919],
    [245.712, 127.587],
    [245.715, 133.449],
  ];
  // City orthophoto. Distinct islands leave a level path to the main
  // entrance, a long shortcut beside Civil and the fork at the patio.
  const westStrip = [
    [269.31, 170.287],
    [273.899, 170.287],
    [275.423, 171.664],
    [276.23, 174.73],
    [276.754, 187.551],
    [276.98, 211.147],
    [277.061, 224.989],
    [269.309, 224.989],
  ];
  const bend = [
    [280.079, 174.852],
    [280.763, 171.823],
    [282.481, 169.292],
    [284.394, 169.943],
    [285.327, 171.694],
    [285.701, 177.834],
    [286.84, 184.527],
    [288.204, 190.611],
    [289.568, 194.553],
    [291.351, 198.708],
    [294.433, 203.876],
    [297.498, 208.281],
    [300.362, 211.649],
    [304.873, 215.734],
    [304.919, 218.591],
    [303.948, 220.522],
    [300.428, 222.456],
    [297.429, 222.777],
    [283.127, 224.333],
    [280.794, 223.28],
    [280.217, 221.256],
    [279.813, 190.097],
  ];
  const pollockCorner = [
    [305.661, 191.409],
    [305.536, 209.779],
    [304.087, 209.259],
    [301.61, 207.162],
    [298.824, 203.184],
    [296.833, 199.059],
    [296.079, 195.094],
    [296.36, 193.339],
    [297.631, 192.111],
    [299.545, 191.564],
  ];
  const eastLawn = [
    [277.279, 162.627],
    [316.343, 162.627],
    [316.343, 165.088],
    [306.158, 165.088],
    [306.159, 170.322],
    [303.162, 170.322],
    [302.286, 179.444],
    [302.456, 186.915],
    [296.187, 186.438],
    [293.533, 185.917],
    [291.908, 184.692],
    [290.122, 181.373],
    [289.472, 178.247],
    [288.714, 169.125],
    [287.306, 165.429],
    [284.995, 163.887],
    [281.277, 163.104],
  ];
  const islands = [westStrip, bend, pollockCorner, eastLawn];
  const southStrip = [
    [271.043, 155.151],
    [316.296, 155.148],
    [316.296, 162.6],
    [277.278, 162.6],
    [273.947, 160.114],
    [271.043, 159.942],
  ];
  loading.draw(
    b,
    [
      [252.95, 82.316],
      [325, 82.316],
      [325, 110.31],
      [316.427, 110.31],
      [316.427, 103.94],
      [286.813, 103.94],
      [286.813, 110.31],
      [272.94, 110.31],
      [272.94, 92.411],
      [253.116, 92.411],
      [253.116, 110.31],
      [252.95, 110.31],
    ],
    tx.path,
    // E3 1101 is below the loading court. The two upper floors
    // continue south over the path to WEEF.
    [
      [
        [286.53, 84.22],
        [304.11, 84.22],
        [304.11, 99.76],
        [286.53, 99.76],
      ],
    ],
  );
  link.draw(
    b,
    [
      [191.35, 110.31],
      [253.12, 110.31],
      [253.12, 133.52],
      [198.902, 133.52],
      [198.902, 154.951],
      [259.84, 154.951],
      [259.84, 162.417],
      [260.955, 162.417],
      [260.955, 162.6],
      [191.35, 162.6],
    ],
    tx.path,
    [north, shortPool],
  );
  link.draw(b, north, tx.grass);
  link.draw(
    b,
    [
      [272.933, 110.31],
      [286.813, 110.31],
      [286.813, 129.561],
      [288.079, 129.561],
      [288.079, 133.551],
      [272.933, 133.551],
    ],
    tx.grass,
  );
  link.draw(
    b,
    [
      [316.431, 110.31],
      [325, 110.31],
      [325, 111.822],
      [322, 111.822],
      [322, 137.213],
      [317.97, 137.213],
      [317.97, 142.92],
      [316.444, 142.92],
      [316.444, 152.189],
      [319.48, 152.189],
      [319.48, 160.114],
      [318.81, 160.114],
      [318.81, 162.6],
      [267.997, 162.6],
      [267.997, 162.417],
      [269.114, 162.417],
      [269.114, 154.959],
      [316.431, 154.959],
    ],
    tx.path,
    [southStrip],
  );
  link.draw(b, southStrip, tx.grass);
  pollock.draw(
    b,
    [
      [258, 162.6],
      [260.954, 162.6],
      [260.954, 166.115],
      [259.84, 166.115],
      [259.84, 225.278],
      [269.116, 225.278],
      [269.116, 166.115],
      [267.998, 166.115],
      [267.998, 162.6],
      [318.81, 162.6],
      [318.81, 165.203],
      [306.348, 165.203],
      [306.348, 170.627],
      [304.211, 170.627],
      [304.211, 180.016],
      [306.348, 180.016],
      [306.348, 186.331],
      [325, 186.331],
      [325, 193.744],
      [322.819, 193.744],
      [322.819, 197.045],
      [325, 197.045],
      [325, 198.979],
      [318.936, 198.979],
      [318.936, 200.238],
      [316.018, 200.238],
      [316.018, 205.356],
      [323.844, 205.356],
      [323.844, 210.17],
      [325, 210.17],
      [325, 227.54],
      [258, 227.54],
      [258, longPool[2][1]],
      longPool[2],
      longPool[1],
      [258, longPool[1][1]],
    ],
    tx.path,
    islands,
  );
  for (const lawn of islands) pollock.draw(b, lawn, tx.grass);
  gardenBench(b);
}

function gardenBench(b: Build) {
  const x = 291.442,
    z = 199.753,
    y = pollock.height(x, z)!;
  const a = 1.981,
    c = Math.cos(a),
    s = Math.sin(a);
  const point = (u: number, v: number): [number, number] => [
    x + c * u + s * v,
    z - s * u + c * v,
  ];
  for (const k of [-1, 1]) {
    const [u, v] = point(0.913 * k, 0);
    b.box(u, y + 0.211, v, 0.238, 0.491, 0.715, 0xbab0a4, a);
    b.box(u, y + 0.48, v, 0.267, 0.107, 0.711, 0xc4bbb0, a);
  }
  for (let i = -3; i <= 3; i++) {
    const [u, v] = point(0, 0.097 * i);
    b.box(u, y + 0.469, v, 1.611, 0.089, 0.081, 0x96623f, a);
  }
  b.contact(x, z, 3.28, 1.329, y + 0.045, a);
  b.walls
    .between(y - 0.457, y + 0.578)
    .add(point(-0.933, 0), point(0.933, 0), 0.325, false);
}

function reflectingPools(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  data: Campus,
) {
  // The two shallow basins are cut apart by the walk at the west entry.
  // Their tops are level. The walls take up the fall across the court.
  data.water = data.water.filter(
    (p) => p[0][0] !== 254.86 && p[0][0] !== 254.67,
  );
  const water = waterSurface(tx.water);
  water.color.set(0x2a999f);
  water.roughness = 0.181;
  water.envMapIntensity = 0.67;
  water.normalScale.setScalar(0.413);
  for (const corners of [shortPool, longPool]) {
    const [[x1, start], , [x2, end]] = corners;
    const surface = -1.669;
    b.floor(corners, surface, water);
    b.floor(corners, surface - 0.177, tx.stone);
    for (const x of [x1, x2]) {
      b.box(
        x,
        -1.926,
        (start + end) * 0.5,
        0.248,
        0.673,
        end - start,
        0xaf9e85,
      );
      b.box(
        x,
        -1.59,
        (start + end) * 0.5,
        0.301,
        0.096,
        end - start + 0.142,
        0xb8af9e,
      );
    }
    for (const z of [start, end]) {
      b.box((x1 + x2) * 0.5, -1.926, z, x2 - x1, 0.673, 0.27, 0xaf9e85);
      b.box((x1 + x2) * 0.5, -1.59, z, x2 - x1 + 0.317, 0.096, 0.307, 0xb8af9e);
    }
    b.walls.between(-2.831, -0.934).poly([...corners, corners[0]]);
  }
}
