import type { World } from "./world.ts";
// MC 04. Look from 4126 towards the M4 court. Each teaching block has
// its own returns, bearing piers and alcoves. Positive u points towards
// the Rock Garden, positive v towards the SLC stair.

import type { Walls } from "./motion.ts";
import { Vector3 } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { mcGrid, fourth } from "./mc-grid.ts";
import { fourthHeads } from "./mc-four-floor.ts";
import {
  officeCeiling,
  corridorTile,
  officeFronts,
} from "./mc-office-fronts.ts";
import { labPartitions } from "./mc-labs.ts";
import { classroomLintels } from "./mc-room-heads.ts";
import { csCentre } from "./mc-consulting.ts";
import { installFourthClasses } from "./mc-upper-teaching.ts";
const H = 3.104,
  paint = 0xe8e6dc,
  pier = 0xd7d3c9;
const right = PI / 2,
  left = -right;

function teachingStacks(b: Build) {
  const m = labPartitions(b, H);
  function across(u: number, n: number, s: number) {
    const cuts = fourthHeads
      .filter((d) => d.x === u && d.z > n && d.z < s)
      .sort((a, d) => a.z - d.z);
    for (const d of cuts) {
      const end = d.z - d.width / 2;
      if (end > n + 0.001) m(u - 0.073, u + 0.073, n, end);
      n = d.z + d.width / 2;
    }
    if (n < s - 0.001) m(u - 0.073, u + 0.073, n, s);
  }
  // 4020, 4021 and the closed 4017/4020A offices. The doubled frame
  // midway along 4127 opens only as far as the chase behind it.
  m(-28.688, -16.535, -19.133, -18.98);

  across(-26.632, -18.98, -17.399);
  m(-28.541, -26.705, -17.557, -17.399);
  m(-28.688, -28.541, -17.589, -11.172);
  m(-28.688, -28.541, -9.096, -3.95);
  m(-28.184, -28.021, -11.172, -9.096);
  m(-28.688, -28.021, -11.79, -11.172, pier);
  m(-28.688, -28.021, -9.096, -8.931, pier);
  officeFronts(
    b,
    [[-28.688, null, left, -11.172, -9.096, [[-10.134, null, 1, "pair"]]]],
    0,
    H,
  );
  m(-28.688, -27.769, -3.95, -3.691);
  across(-27.696, -3.95, 2.796);
  m(-28.671, -27.769, -2.118, 1.531, pier);
  m(-28.671, -27.769, 2.537, 2.796);
  m(-28.671, -28.509, 2.796, 16.932);
  m(-27.623, -16.535, -0.658, -0.496);
  m(-28.509, -17.791, 16.775, 16.933);
  m(-16.787, -16.535, 16.775, 16.933);
  m(-17.985, -17.916, 16.933, 20.394);
  m(-16.535, -16.388, -19.133, 20.401);
  // The rear doorway sits above 4126A, which doubles back alongside
  // the two closed rooms at the western end of the classroom.
  const returnTopo: [
    number | null,
    number | null,
    number,
    number,
    number,
    [number, string, number][],
  ][] = [
    [null, 20.401, 0, -26.699, -17.985, [[-25.01, "4017", 1]]],
    [-26.699, null, left, 16.933, 20.401, [[17.845, "4017", -1]]],
  ];
  closedFronts(b, returnTopo);

  // Door pockets and raised shared landing between 4059 and 4061.
  m(-16.388, -4.268, -19.133, -18.98);
  m(-16.388, -4.414, -11.758, -11.615);
  m(-16.388, -4.268, 20.244, 20.401);
  m(-16.388, -6.107, 4.24, 4.385);
  m(-6.107, -5.997, 3.2, 5.424);

  m(-5.03, -4.268, 3.2, 3.347);
  m(-5.03, -4.268, 5.278, 5.424);
  m(-4.414, -4.268, -17.589, -9.825);
  m(-4.414, -4.268, -8.3, 3.2);
  m(-4.414, -4.268, 5.424, 16.571);
  m(-4.414, -4.268, 18, 20.244);
  for (const [n, s] of [
    [-18.98, -17.589],
    [-9.825, -8.3],
    [16.571, 18],
  ]) {
    across(-5.251, n, s);
    m(-5.178, -4.268, n, n + 0.141);
    m(-5.178, -4.268, s - 0.141, s);
  }

  // Across 4129, 4062 has one single door opening into the room.
  m(-1.831, 16.268, -19.133, -18.98);
  m(-1.831, 18.868, 20.244, 20.401);
  m(-1.831, -1.669, -17.589, -9.128);
  m(-1.831, -1.669, -1.177, 7.207);
  m(-1.831, -1.669, 10.337, 18.816);
  across(-1.75, -7.736, -2.815);
  for (const [n, s] of [
    [-18.98, -17.589],
    [-9.128, -7.736],
    [-2.815, -1.177],
    [7.207, 8.845],
    [8.845, 10.337],
    [18.816, 20.244],
  ]) {
    across(-0.84, n, s);
    m(-1.831, -0.913, n, n + 0.149);
    m(-1.831, -0.913, s - 0.148, s);
  }
  m(-1.669, 7.462, -7.736, -7.57);
  m(-1.669, 7.462, -2.815, -2.653);
  m(-0.767, 7.462, 8.699, 8.845);
  m(7.462, 7.625, -18.98, 20.244);
  m(7.625, 19.501, -14.277, -14.135);
  m(7.625, 18.437, -4.745, -4.583);
  m(7.625, 18.437, 4.84, 5.002);
  closedFronts(b, [
    [16.268, null, right, -18.98, -14.277, [[-14.938, "4039", 1]]],
  ]);

  // East ends step out in the centre of each lecture room. The last
  // 4045 pier is shallower and leaves the southern fire-door set free.
  for (const [n, s] of [
    [-14.135, -12.645],
    [-8.051, -1.193],
    [3.38, 8.602],
    [16.681, 18.157],
  ]) {
    across(18.51, n, s);
    m(18.583, 19.501, n, n + 0.146);
    m(18.583, s > 18 ? 19.014 : 19.501, s - 0.146, s);
  }
  for (const [n, s] of [
    [-12.645, -8.051],
    [-1.193, 3.38],
    [8.602, 16.681],
  ])
    m(19.339, 19.501, n, s);
  m(18.868, 19.014, 18.157, 20.244);

  // The 4040 alcoves lie inside the two corners. 4044 and 4043
  // are separated by the short cross corridor to 4134.
  m(22.085, 30.89, -17.589, -17.446);
  m(30.744, 30.89, -17.446, 2.229);
  m(22.085, 30.744, -4.55, -4.388);
  m(22.085, 22.247, -16.258, -5.778);
  for (const [n, s] of [
    [-17.446, -16.1],
    [-5.927, -4.55],
  ]) {
    across(23.081, n, s);
    const start = n < -6 ? s - 0.158 : n;
    m(22.247, 23.008, start, start + 0.158);
  }
  closedFronts(b, [[22.085, null, left, -2.572, 2.229, [[-1.761, "4043", 1]]]]);
  m(22.085, 30.744, -2.724, -2.572);
  m(22.085, 30.744, 2.083, 2.229);
  across(22.166, 4.304, 8.553);
  m(22.085, 30.89, 4.158, 4.304);
  m(22.085, 30.89, 8.553, 8.699);
  m(30.744, 30.89, 4.304, 8.553);
  for (const [u, vs] of [
    [-28.25, [-17.29, -5.53, 6.34, 12.28]],
    [-16.465, [-17.29, -11.49, -5.53, 0.396, 6.34, 12.28, 18.31]],
    [-4.615, [-17.29, -11.49, -5.53, 0.396, 6.34, 12.28, 18.31]],
    [7.565, [-17.29, -11.49, -5.53, 0.396, 6.34, 12.28, 18.31]],
    [19.188, [-17.29, -11.49, -5.53, 0.396, 6.34, 12.28, 18.31]],
    [31.157, [-17.29, -11.49, -5.53, 0.396, 6.34, 12.28]],
  ] satisfies [number, number[]][]) {
    for (const v of vs) m(u - 0.316, u + 0.316, v - 0.304, v + 0.304, pier);
  }
}

function raisedEntries(b: Build) {
  const up = (
    x: number,
    z: number,
    angle: number,
    w: number,
    d: number,
    h = 0.16,
  ) => {
    const at = (u: number): [number, number] => [
      x + Math.sin(angle) * u,
      z + Math.cos(angle) * u,
    ];
    for (let j = 0; j < 3; j++) {
      const [u, v] = at(((j + 0.5) * d) / 3);
      const rise = h * (j + 1);
      b.box(u, rise / 2, v, w, rise, d / 3, 0xb9b4a6, angle);
      const [p, q] = at(((j + 0.1) * d) / 3);
      b.box(p, rise + 0.003, q, w - 0.016, 0.009, 0.041, 0x4c4b48, angle);
    }
  };
  up(-17.225, 20.401, PI, 1.38, 0.737);
  b.box(-17.225, 0.24, 18.2195, 1.38, 0.48, 2.889, 0xb9b4a6);
  up(-4.268, 4.312, left, 1.931, 0.764);
  b.box(-5.533, 0.24, 4.312, 1.002, 0.48, 2.077, 0xb9b4a6);
  up(-28.7, -18.282, right, 1.392, 0.798, 0.168);
  b.box(-27.267, 0.252, -18.282, 1.27, 0.504, 1.391, 0xb9b4a6);
}

function closedFronts(
  b: Build,
  faces:
    | [number, null, number, number, number, [number, string, number][]][]
    | [
        number | null,
        number | null,
        number,
        number,
        number,
        [number, string, number][],
      ][]
    | [
        number | null,
        number | null,
        number,
        number,
        number,
        [number, string, number, (string | undefined)?][],
      ][],
) {
  for (const [u, v, , lo, hi] of faces) {
    if (u == null) b.walls.add([lo, v!], [hi, v!], 0.012);
    else b.walls.add([u, lo], [u, hi], 0.012);
  }
  officeFronts(b, faces, 0, H);
}

const offices: [
  number | null,
  number | null,
  number,
  number,
  number,
  [number, string, number, string?][],
][] = [
  [
    null,
    -21.864,
    0,
    -28.688,
    19.501,
    [
      [-25.942, "4023", -1, "narrow"],
      [-21.734, "4024", -1],
      [-15.625, "4026", -1],
      [-11.189, "4027", 1],
      [-9.833, "4028", -1, "narrow"],
      [-6.258, "4029", 1],
      [-3.602, "4030", -1],
      [0.687, "4031", 1],
      [2.028, "4032", -1],
      [6.463, "4033", 1],
      [8.136, "4034", -1],
      [12.572, "4035", 1, "narrow"],
      [13.912, "4036", -1, "narrow"],
      [18.632, "4037", 1],
    ],
  ],
  [
    null,
    22.897,
    PI,
    -28.671,
    19.462,
    [
      [-26.787, "4016", 1],
      [-21.766, "4014", 1],
      [-17.298, "4013", -1],
      [-15.625, "4012", 1],
      [-11.165, "4011", -1],
      [-9.882, "4010", 1],
      [-6.145, "4009", -1],
      [-3.602, "4008", 1],
      [0.72, "4007", -1],
      [2.003, "4006", 1],
      [6.463, "4005", -1],
      [8.136, "4004", 1, "narrow"],
      [12.507, "4003", -1],
      [15.724, "4002", -1],
      [17.194, "4001", 1],
    ],
  ],
  [
    -30.946,
    null,
    right,
    -19.133,
    20.401,
    [
      [-17.103, "4022", 1],
      [-5.933, "4019H", -1, "pair"],
      [5.921, "4018", -1, "pair"],
      [17.431, "4018F", 1],
      [19.563, "4108", -1],
    ],
  ],
  [19.501, null, left, -24.008, -19.133, [[-20.716, "4119", 1, "pair"]]],
  [22.085, null, left, -23.441, -20.656, [[-22.015, "4122", 1, "pair"]]],
  [
    null,
    -19.924,
    0,
    22.085,
    33.884,
    [
      [23.184, "4123", -1],
      [25.416, "4122", 1],
    ],
  ],
  [null, 4.158, PI, 30.89, 32.986, [[31.873, "4069", 1]]],
  [
    22.085,
    null,
    left,
    8.699,
    17.937,
    [
      [11.538, "4046", 1],
      [16.046, "4048", 1],
    ],
  ],
  [23.874, null, left, 17.937, 20.795, [[18.965, "4049", -1]]],
  [null, 20.795, PI, 21.26, 23.874, [[22.078, "4106", 1]]],
  [null, -29.175, 0, -34.543, -31.556, [[-33.41, "4114", 1]]],
  [-31.556, null, right, -29.175, -19.133, [[-20.912, "4111", -1, "pair"]]],
  [
    -28.688,
    null,
    left,
    -28.418,
    -21.864,
    [
      [-26.689, "4117", -1],
      [-22.841, "4118", 1],
    ],
  ],
  [null, -28.418, 0, -29.418, -28.688, []],

  [-31.744, null, right, 19.984, 23.831, [[21.623, "4109", -1, "pair"]]],
];
function elevators(
  b: Build,
  at: number[],
  from: number,
  to: number,
  v: number,
  a: number,
  formerly = false,
) {
  const d = Math.cos(a);
  b.box((from + to) / 2, 1.552, v - d * 0.193, to - from, H, 0.386, 0xc4c1b8);
  b.walls.add([from, v], [to, v]);
  for (const u of at) {
    b.box(u, 1.136, v + 0.05 * d, 1.975, 2.272, 0.136, 0x524e4c);
    b.box(u, 1.124, v + 0.123 * d, 1.825, 2.211, 0.018, 0x171918);
    for (const side of [-1, 1])
      b.box(
        u + side * 0.437,
        1.103,
        v + 0.151 * d,
        0.861,
        2.166,
        0.034,
        0xbcb7ae,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(u, 2.449, v + 0.033 * d, 0.542, 0.239, 0.066, 0x292a29);
    b.sign(u, 2.449, v + 0.07 * d, 0.477, 0.163, a, "4", "#232624", "#e3aa67");
  }
  const call = (at[0] + at[1]) / 2;
  b.box(call, 1.151, v + 0.024 * d, 0.171, 0.396, 0.048, 0x8b8882);
  for (const y of [1.077, 1.207])
    b.box(call, y, v + 0.061 * d, 0.049, 0.051, 0.021, 0xd4cabc);
  if (formerly) {
    // 4113 was once the upper of the two covered links. The old
    // vestibule is closed for the Math 4 construction period.
    b.box(from - 0.081, 1.552, -30.753, 0.162, H, 3.16, paint);
    b.walls.add([from, -32.333], [from, -29.173]);
    b.box(from + 0.037, 1.267, -30.416, 0.068, 2.534, 2.442, 0x8d8a83);
    for (const z of [-31.003, -29.829])
      b.box(from + 0.084, 1.235, z, 0.027, 2.446, 1.157, 0xcbc6b8);
    b.sign(
      from + 0.101,
      1.536,
      -30.416,
      0.839,
      0.244,
      right,
      "LINK CLOSED",
      "#a12224",
    );
  }
}
function halls(b: Build) {
  const m = labPartitions(b, H);
  closedFronts(b, offices);
  m(-31.556, -30.946, -19.284, -19.133);
  m(-31.744, -30.946, 19.984, 20.108);
  m(-31.744, -30.946, 20.108, 20.401);
  m(-31.744, -28.671, 23.748, 23.886);
  m(-28.831, -28.671, 22.897, 23.822);
  m(-31.73, -29.413, -32.333, -32.167);
  m(-29.418, -29.264, -32.333, -28.418);
  m(-31.684, -31.556, -29.32, -29.175);
  elevators(b, [-33.242, -30.864], -34.543, -29.414, -32.333, 0, true);
  m(19.467, 22.085, -24.211, -24.008);
  m(21.927, 22.085, -24.008, -23.441);
  m(21.989, 22.085, -20.656, -19.924);

  m(33.884, 34.038, -19.924, -14.157, 0x3e4953);
  m(34.026, 35.179, -14.157, -14.008);
  m(23.874, 24.036, 17.796, 17.937);
  m(22.085, 23.874, 17.796, 17.937);
  m(21.26, 21.44, 20.795, 21.079);
  m(19.305, 19.462, 22.897, 26.017);
  m(16.53, 19.462, 26.017, 26.188);
  m(16.53, 16.689, 26.188, 33.202);
  m(21.11, 21.26, 24.67, 33.202);
  elevators(b, [17.771, 20.027], 16.689, 21.11, 33.202, PI);
  m(33.903, 34.041, -8.684, -2.446);
  m(34.028, 35.114, -8.838, -8.684);
  m(34.041, 35.103, -2.568, -2.419);
  m(32.986, 33.146, 4.158, 12.13);
  m(33.146, 35.159, 4.158, 4.324);
  m(33.884, 42.19, -20.079, -19.924);

  m(35.105, 42.19, -11.552, -11.409);

  m(35.033, 35.179, -14.008, -12.915);
  m(35.033, 35.179, -11.869, -11.552);
  closedFronts(b, [
    [35.106, null, left, -11.409, -8.838, [[-10.565, "4066", 1]]],
    [
      35.106,
      null,
      left,
      -2.419,
      4.158,
      [
        [-0.527, "4066", 1],
        [1.336, "4067", -1],
      ],
    ],
  ]);

  // The piers return through the depth of the concrete canopy. Stop
  // both the inner lining and jambs at the clerestory edge in MC.blend.
  b.walls.add([41.57, -19.924], [41.57, -11.552]);
  const liner = (
    n: number,
    s: number,
    lo: number,
    hi: number,
    to = 42.207,
    c = 0x65747b,
  ) => {
    b.box(
      (41.567 + to) / 2,
      (lo + hi) / 2,
      (n + s) / 2,
      to - 41.567,
      hi - lo,
      s - n,
      c,
    );
  };
  liner(-19.924, -11.552, 0, 1.401);
  liner(-19.924, -11.552, 1.631, H);
  for (const [n, s] of [
    [-19.924, -19.869],
    [-18.329, -17.995],
    [-15.335, -15.001],
    [-12.341, -11.552],
  ])
    liner(n, s, 1.401, 1.631, 42.203);
  b.box(41.536, 1.394, -15.738, 0.192, 0.024, 8.364, 0xbcb8aa);
  b.box(41.54, 1.643, -15.738, 0.129, 0.031, 8.364, 0x928e87);
  for (const [n, s] of [
    [-19.869, -18.329],
    [-17.995, -15.335],
    [-15.001, -12.341],
  ]) {
    for (const y of [1.389, 1.644])
      b.box(42.758, y, (n + s) / 2, 0.119, 0.025, s - n, 0x625c52);
    for (const z of [n, s])
      b.box(42.751, 1.515, z, 0.124, 0.254, 0.041, 0x625c52);
  }

  b.sign(
    34.999,
    1.527,
    -13.541,
    0.782,
    0.264,
    left,
    "CS  CONSULTING",
    "#303838",
  );
  m(21.262, 23.888, 20.867, 20.952);
  b.sign(21.146, 2.745, 22.861, 1.171, 0.237, left, "STAIRS    4", "#31332f");
  for (const [u, v, a, w] of [
    [0.658, 20.432, 0, 1.84],
    [-12.479, 20.432, 0, 3.044],
    [6.828, -19.167, PI, 2.41],
    [-23.412, -19.167, PI, 1.958],
  ]) {
    const edge = u;
    b.box(edge, 1.527, v, w, 1.116, 0.069, 0xb8b7b4);
    b.box(
      edge,
      1.526,
      v + 0.036 * Math.cos(a),
      w - 0.052,
      1.061,
      0.023,
      0xd8d7d3,
    );
  }
  for (const [u, v] of [
    [-19.823, 21.041],
    [9.157, -19.375],
    [18.941, 21.165],
  ]) {
    b.box(u, 2.994, v, 0.248, 0.224, 0.173, 0xcac7c0);
    b.box(u, 2.869, v, 0.181, 0.108, 0.181, 0x474949);
  }
  b.sign(-3.279, 2.664, -21.831, 1.062, 0.224, 0, "MC   4128", "#343531");
  b.sign(-1.291, 2.661, 22.873, 1.071, 0.222, PI, "MC   4126", "#343531");
}

function hallsLighting(b: Build) {
  const fixture = (u: number, v: number, a = 0) => {
    b.box(u, H - 0.021, v, 0.604, 0.056, 1.197, 0x9a9892, a);
    b.box(u, H - 0.054, v, 0.543, 0.024, 1.136, 0xffffff, a, 0, 0, t.lit);
  };
  for (const u of [
    -27.631, -23.535, -19.439, -15.343, -11.247, -7.151, -3.055, 1.041, 5.137,
    9.233, 13.329, 17.425,
  ]) {
    fixture(u, -20.487, right);
    fixture(u, 21.655, right);
  }
  for (const v of [
    -17.607, -13.63, -9.653, -5.676, -1.699, 2.278, 6.255, 10.232, 14.209,
    18.186,
  ]) {
    fixture(-29.862, v);
    fixture(-3.049, v);
    fixture(20.752, v);
  }
  for (const [u, v] of [
    [-30.354, -21.057],
    [-30.354, -25.293],
    [-31.764, -30.5],
    [-29.835, 21.921],
    [18.702, 24.346],
    [18.722, 27.487],
    [18.722, 31.108],
    [20.748, -21.324],
    [24.723, -18.712],
    [28.586, -18.712],
    [32.226, -18.712],
    [25.387, -3.458],
    [29.061, -3.458],
    [24.413, 3.212],
    [28.182, 3.212],
    [32.249, 3.212],
    [32.335, -15.143],
    [32.335, -11.309],
    [32.335, -7.475],
    [32.335, -3.641],
    [32.335, 0.193],
  ])
    fixture(u, v);
}

// The west stair occupies its own rectangle. Widening the floor outline
// to cover it would seal off the climb from 3080 at head height.
const slab = [
  [-34.578, -32.427],
  [-29.29, -32.427],
  [-29.29, -24.071],
  [33.966, -24.071],
  [33.966, -20.328],
  [42.29, -20.328],
  [42.29, 18.04],
  [24.023, 18.04],
  [24.023, 21.059],
  [21.262, 21.059],
  [21.262, 33.257],
  [16.559, 33.257],
  [16.559, 25.261],
  [-32.022, 25.261],
  [-32.022, -29.203],
  [-34.578, -29.203],
];
export function installFourth(world: World) {
  const b = new Build(Infinity);
  b.walls = floorWalls(
    world.walls.between(fourth - 0.474, fourth + 1.965),
    mcGrid,
  ) as Walls;
  const terrazzo = corridorTile().clone();
  terrazzo.color.setRGB(1.443, 2.034, 2.199);
  terrazzo.roughness = 0.31;
  b.floor(slab, 0, terrazzo);
  b.floor(slab, H, officeCeiling(), [], true);
  classroomLintels(b, fourthHeads, fourth, H, paint);
  teachingStacks(b);
  raisedEntries(b);
  halls(b);
  hallsLighting(b);
  installFourthClasses(world);
  csCentre(world);
  const group = b.finish();
  group.name = "MC 04";
  group.rotation.y = mcGrid.angle;
  group.position.set(60.38, fourth, -101.58);
  const y = fourth + (world.datum ?? 0);
  group.userData.center = new Vector3(60.38, y + 1.36, -101.58);
  group.userData.range = 76;
  group.userData.eyeMin = y - 0.77;
  group.userData.eyeMax = y + 3.54;
  for (const mesh of group.children) mesh.castShadow = false;
  world.group.add(group);
}
