import type { Campus } from "./types.ts";
import type { Flight } from "./levels.ts";
import { Build, PI, textures as t } from "./build.ts";
import {
  chemistryWalls,
  chemistryLevels,
  gardenSteps,
  laneSteps,
} from "./chemistry-floor.ts";
import {
  chemistryGrade as grade,
  chemistryX,
  chemistryRows,
  lectureCorner,
} from "./chemistry-grade.ts";
import { drape } from "./paving.ts";

const steel = 0x292928,
  aluminium = 0xadb0ad,
  curb = 0xa6a296,
  granite = 0x8e8c84;
function earth(b: Build) {
  for (let j = 1; j < chemistryRows.length; j++) {
    const a = chemistryRows[j - 1],
      d = chemistryRows[j];
    for (let i = 1; i < chemistryX.length; i++) {
      const l = chemistryX[i - 1],
        r = chemistryX[i];
      if (l < 98.041 && a[0] >= -81.795) continue; // MC court has its own survey.
      // This is the one well where the basement flight breaks through the first floor.
      const n = l === 113.332 && a[0] === -88.158 ? -88.009 : d[0];
      const edge =
        l >= lectureCorner[0] ? Math.max(a[0], lectureCorner[1]) : a[0];
      if (edge >= n) continue;
      const pts = [
        [l, edge],
        [r, edge],
        [r, n],
        [l, n],
      ];
      b.face(
        pts.map(([x, z]) => [x, grade(x, z)! - 0.026, z]),
        t.grass,
        pts,
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  const patch = (
    l: number,
    r: number,
    n: number,
    s: number,
    m = t.court,
    h = 0.029,
  ) =>
    drape(
      b,
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      h,
      m,
    );
  // At C2 the walk swells into a curved recess round the ivy bed
  // and then narrows again between two concrete cheeks.
  drape(
    b,
    [
      [97.841, -82.115],
      [97.227, -87.26],
      [97.535, -89.73],
      [98.427, -91.553],
      [100.347, -93.177],
      [104.086, -93.862],
      [123.989, -94.297],
      [134.86, -94.37],
      [139.16, -94.693],
      [143.726, -95.34],
      [151.987, -95.356],
      [151.987, -88.074],
      [147.482, -88.079],
      [147.482, -86.643],
      [141.425, -86.643],
      [141.425, -88.067],
      [140.781, -89.321],
      [139.852, -90.117],
      [138.414, -90.882],
      [136.756, -91.184],
      [131.625, -91.46],
      [110.452, -91.151],
      [106.006, -90.342],
      [103.514, -88.259],
      [103.777, -87.796],
      [103.735, -82.046],
    ],
    0.028,
    t.court,
  );
  // South of MC a tree grate divides the saw-cut walk from the unit pavers.
  drape(
    b,
    [
      [90.361, -84.408],
      [97.499, -91.024],
      [98.779, -88.391],
      [98.993, -82.095],
      [103.814, -82.097],
      [103.799, -70.374],
      [96.911, -70.386],
      [96.84, -58.055],
      [95.654, -57.796],
      [95.679, -48.329],
      [91.311, -45.104],
      [89.426, -45.882],
      [89.825, -74.124],
    ],
    0.021,
    t.path,
  );
  drape(
    b,
    [
      [96.383, -83.267],
      [98.116, -83.015],
      [103.713, -82.9],
      [103.715, -70.3],
      [97.18, -70.3],
      [95.928, -69.905],
      [94.881, -69.141],
      [94.208, -68.051],
      [94.151, -66.501],
      [94.312, -64.221],
      [93.524, -64.071],
      [93.237, -68.456],
      [93.394, -72.186],
      [94.568, -77.779],
    ],
    0.036,
    t.court,
  );
  drape(
    b,
    [
      [112.763, -95.812],
      [117.774, -96.867],
      [124.181, -98.011],
      [130.12, -99.763],
      [141.431, -99.838],
      [145.08, -99.316],
      [147.11, -98.058],
      [148.756, -95.362],
      [144.133, -95.287],
      [140.114, -94.569],
      [133.417, -94.376],
      [124.177, -94.291],
      [116.902, -94.185],
    ],
    0.003,
    t.humus,
  );
  // Top landing meets the service path. The stair itself has actual treads.
  drape(
    b,
    [
      [155.902, -94.729],
      [166.469, -95.351],
      [168.981, -96.95],
      [169.101, -99.401],
      [172.027, -99.401],
      [171.872, -92.336],
      [165.426, -92.284],
      [155.914, -91.247],
    ],
    0.028,
    t.court,
  );
  patch(170.49, 173.915, -99.224, -73.918, t.court, 0.034);
  drape(
    b,
    [
      [155.872, -85.335],
      [162.19, -85.335],
      [169.17, -87.341],
      [171.085, -87.359],
      [171.086, -84.842],
      [164.241, -83.518],
      [163.151, -81.784],
      [155.87, -81.951],
    ],
    0.026,
    t.court,
  );
  // East access road, four angled parking bays and curb return at Thomas.
  drape(
    b,
    [
      [169.623, -75.76],
      [183.11, -75.76],
      [183.111, -36.495],
      [179.676, -36.495],
      [176.193, -32.167],
      [175.519, -30.17],
      [175.22, -20.181],
      [167.774, -20.117],
      [167.774, -27.427],
      [168.573, -32.487],
      [169.56, -36.368],
    ],
    0.017,
    t.road,
  );
  patch(178.892, 183.207, -63.013, -36.824, t.court, 0.028);
  patch(163.083, 169.78, -75.755, -58.83, t.court, 0.032);
  patch(167.721, 169.65, -58.818, -55.77, t.path, 0.032);
  const mark = (x: number, z: number, u: number, v: number) => {
    const k = 0.041 / Math.hypot(x - u, z - v),
      a = (z - v) * k,
      c = (u - x) * k;
    drape(
      b,
      [
        [x + a, z + c],
        [x - a, z - c],
        [u - a, v - c],
        [u + a, v + c],
      ],
      0.033,
      t.line,
    );
  };
  for (const z of [-75.37, -72.182, -69.181, -66.097, -62.893])
    mark(174.43, z, 181.672, z);
  mark(174.43, -75.37, 174.43, -62.893);
  for (const z of [-75.372, -72.18, -69.18, -66.09])
    mark(174.44, z, 177.52, z + 3.023);
  // The sunken forecourt has a narrow gap between the bike rack and the bin.
  drape(
    b,
    [
      [156.107, -58.789],
      [163.875, -58.788],
      [163.985, -55.822],
      [165.038, -55.797],
      [165.033, -52.432],
      [164.34, -49.95],
      [162.678, -46.475],
      [161.451, -44.613],
      [158.386, -43.83],
      [157.172, -45.433],
      [158.061, -47.164],
      [158.279, -48.97],
      [157.946, -49.907],
      [157.003, -50.795],
      [155.127, -51.258],
      [152.659, -51.162],
      [150.223, -50.575],
      [149.174, -51.979],
      [155.73, -51.989],
      [156.229, -53.096],
    ],
    0.031,
    t.path,
  );
  patch(156.145, 160.514, -58.759, -52.119, t.pavers, 0.039);
  // Service yard, turning head under the two-storey link and the cycle corral.
  drape(
    b,
    [
      [89.831, -48.539],
      [120.268, -48.651],
      [120.268, -52.001],
      [133.956, -51.992],
      [133.956, -46.628],
      [137.141, -45.129],
      [138.471, -42.934],
      [136.179, -41.472],
      [132.322, -39.568],
      [132.063, -37.089],
      [127.633, -36.906],
      [126.522, -39.283],
      [124.016, -39.791],
      [116.527, -38.058],
      [95.111, -38.051],
      [91.436, -40.372],
      [88.701, -41.089],
    ],
    0.025,
    t.road,
  );
  patch(106.378, 110.762, -48.62, -46.932, t.court, 0.032);
  patch(107.135, 110.043, -39.606, -38.133, t.court, 0.033);
}

function rail(
  b: Build,
  x: number,
  y: number,
  z: number,
  u: number,
  h: number,
  v: number,
  col = aluminium,
  count = 4,
) {
  b.tube([x, y + 0.997, z], [u, h + 0.997, v], 0.051, col);
  for (let i = 0; i <= count; i++) {
    const k = i / count;
    b.pole(
      x + k * (u - x),
      y + k * (h - y) + 0.394,
      z + k * (v - z),
      0.044,
      1.208,
      col,
    );
  }
}
function stair(b: Build, f: Flight, col: number) {
  for (let i = 0; i < f.steps; i++) {
    const t = f.run / f.steps;
    const [x, z] = f.at(t * (i + 0.5), 0),
      y = f.surface(t * (i + 1));
    b.box(x, y - 0.133, z, t, 0.266, f.width, col);
    b.box(
      x - t * 0.5 + 0.026,
      y - 0.015,
      z,
      0.064,
      0.04,
      f.width + 0.003,
      granite,
    );
  }
}
function furnishings(b: Build, data: Campus) {
  const w = b.walls.between(-2.924, 0.545);
  stair(b, gardenSteps, curb);
  stair(b, laneSteps, granite);
  // Each landing is cut into an existing bank. Concrete returns on
  // the north steps and the low block wall along the east approach.
  for (const [a, q, c] of [
    [[151.831, -88.056], [151.831, -91.111], -1.103],
    [[151.829, -91.111], [155.941, -91.111], -1.092],
    [[151.861, -97.442], [151.861, -94.818], -0.936],
    [[151.861, -94.82], [155.961, -94.82], -1.085],
    [[141.973, -95.452], [147.681, -95.452], -2.139],
    [[147.693, -95.464], [151.781, -95.464], -1.763],
    [[163.181, -58.795], [167.819, -58.795], -0.626],
    [[167.819, -55.854], [165.045, -55.854], -0.624],
  ]) {
    b.line(
      a as number[],
      q as number[],
      ((c as number) - 2.983) * 0.5,
      0.21,
      (c as number) + 2.983,
      curb,
    );
    b.line(
      a as number[],
      q as number[],
      (c as number) + 0.027,
      0.224,
      0.054,
      granite,
    );
  }
  for (const [a, q, c] of [
    [[165.015, -55.904], [165.02, -52.441], -0.72],
    [[165.02, -52.441], [164.679, -50.489], -0.847],
    [[164.679, -50.489], [164.063, -49.061], -1.184],
    [[164.063, -49.061], [162.613, -46.959], -1.576],
  ]) {
    let j = 0;
    for (let y = -2.581; y < (c as number); y += 0.21) {
      const next = Math.min(c as number, y + 0.21);
      b.line(
        a as number[],
        q as number[],
        (next + y) * 0.5,
        0.331 + 0.009 * (j++ % 2),
        next - y - 0.007,
        granite,
      );
    }
    b.line(
      a as number[],
      q as number[],
      (c as number) + 0.051,
      0.395,
      0.102,
      curb,
    );
  }
  rail(b, 151.92, -2.533, -92.964, 155.866, -1.141, -92.964, steel, 2);
  w.add([151.931, -92.964], [155.859, -92.964], 0.034, false);
  rail(b, 167.804, -0.706, -55.809, 165.052, -0.706, -55.809, aluminium, 9);
  rail(b, 165.052, -0.706, -55.809, 165.062, -0.706, -52.211, aluminium, 12);
  rail(b, 163.292, -0.704, -58.829, 167.77, -0.709, -58.829, aluminium, 13);
  // Stop the wing wall at the bottom of the ramp. The side light
  // continues behind the concrete screen to the waste receptacle.
  b.box(160.197, -2.205, -52.522, 0.457, 0.829, 1.102, curb);
  b.box(160.196, -1.813, -52.522, 0.49, 0.089, 1.151, steel);
  b.box(160.201, -1.762, -52.518, 0.411, 0.021, 0.769, 0x141413);
  b.box(160.443, -2.049, -52.626, 0.018, 0.209, 0.43, 0xdad9cc);
  // Narrow enamel sign on three black uprights, beside the north stair.
  const angle = 0.121;
  for (const v of [-1.162, 0, 1.162])
    b.pole(
      137.883 + v * Math.cos(angle),
      -2.061,
      -89.561 - v * Math.sin(angle),
      0.066,
      1.241,
      steel,
    );
  b.box(137.883, -1.382, -89.561, 2.778, 0.354, 0.277, steel, 0.121);
  b.sign(
    137.865,
    -1.382,
    -89.708,
    2.623,
    0.286,
    angle + PI,
    "CHEMISTRY 2",
    "#dbd6bf",
    "#272727",
  );
  w.add([136.598, -89.377], [139.167, -89.729], 0.138, false);
  b.sign(
    137.901,
    -1.382,
    -89.414,
    2.623,
    0.286,
    angle,
    "CHEMISTRY 2",
    "#dbd6bf",
    "#272727",
  );
  // Pitched galvanized wheel stands on each side of the link. At the
  // east bank the row turns to follow the retaining wall.
  for (const [x, z, axis, count] of [
    [111.942, -47.613, 0, 5],
    [112.319, -39.124, 0, 5],
    [100.937, -47.652, 0, 4],
    [164.337, -54.992, -1.524, 7],
  ]) {
    const at = (k: number, r: number): [number, number] => [
      x + k * Math.cos(axis) + r * Math.sin(axis),
      z - k * Math.sin(axis) + r * Math.cos(axis),
    ];
    const base = (
      k: number,
      r: number,
      h: number,
    ): [number, number, number] => {
      const [u, v] = at(k, r);
      return [u, grade(u, v)! + h, v];
    };
    b.tube(
      base(-0.262, 0.123, 0.108),
      base(count * 0.781 - 0.52, 0.123, 0.108),
      0.042,
      aluminium,
    );
    for (let i = 0; i < count; i++) {
      const c = i * 0.781;
      for (const s of [-1, 1]) {
        b.tube(
          base(c + s * 0.362, 0.158, 0.089),
          base(c + s * 0.065, -0.132, 0.674),
          0.044,
          aluminium,
        );
        b.tube(
          base(c + s * 0.362, 0.158, 0.122),
          base(c + s * 0.362, 0.158, 0.016),
          0.057,
          aluminium,
        );
      }
      b.tube(
        base(c - 0.065, -0.132, 0.674),
        base(c + 0.065, -0.132, 0.674),
        0.047,
        aluminium,
      );
    }
    w.add(at(-0.19, 0), at(count * 0.781 - 0.507, 0), 0.461, false);
  }
  // Rolling bins stand just inside the two apron edges.
  for (const [u, v, a, col] of [
    [120.627, -48.097, -0.19, 0x274f98],
    [121.771, -48.036, 0.127, 0x2d3855],
    [123.13, -48.681, 0.497, 0x183885],
    [127.131, -49.281, 0.74, 0x343631],
    [128.364, -47.721, -0.277, 0x1d4c93],
    [129.642, -48.296, -0.6, 0x285597],
    [130.75, -49.152, 0.093, 0x164680],
  ]) {
    const y = grade(u, v)!;
    b.box(u, y + 0.603, v, 0.773, 0.991, 0.771, col, a);
    b.box(u, y + 1.086, v, 0.872, 0.082, 0.883, col, a);
    b.box(
      u + 0.398 * Math.sin(a),
      y + 0.774,
      v + 0.398 * Math.cos(a),
      0.256,
      0.168,
      0.021,
      0xd4d7d2,
      a,
    );
    for (const s of [-1, 1])
      b.pole(
        u + s * 0.338 * Math.cos(a) - 0.223 * Math.sin(a),
        y + 0.164,
        v - s * 0.338 * Math.sin(a) - 0.223 * Math.cos(a),
        0.258,
        0.079,
        steel,
        a,
        0,
        PI / 2,
      );
    w.rect(u, v, 0.783, 0.79, false);
  }
  // Storm drain and fold-away bar at the service door under the red trestle.
  for (const [x, z] of [
    [159.64, -88.31],
    [161.703, -50.135],
    [128.814, -46.047],
    [102.017, -43.813],
  ]) {
    const y = grade(x, z)!;
    b.box(x, y + 0.031, z, 0.547, 0.035, 0.393, steel);
    for (let i = -4; i <= 4; i++)
      b.box(x + i * 0.054, y + 0.054, z, 0.021, 0.026, 0.386, granite);
  }
  for (const x of [160.727, 162.998]) {
    const y = grade(x, -84.149)!;
    for (const s of [-1, 1])
      b.tube(
        [x, y, -84.149 + 0.379 * s],
        [x, y + 0.54, -84.149],
        0.072,
        0xe1dfd4,
      );
    b.box(x, y + 0.141, -84.149, 0.103, 0.072, 0.518, 0xe5e2d4);
  }
  b.box(
    161.941,
    grade(161.941, -84.15)! + 0.444,
    -84.149,
    3.37,
    0.109,
    0.151,
    0xc98d24,
  );
  w.add([160.598, -84.149], [163.218, -84.149], 0.091, false);
  for (const [x, z] of [
    [97.287, -76.231],
    [121.061, -94.833],
    [139.612, -95.976],
    [159.991, -94.857],
    [165.523, -75.49],
    [167.052, -51.864],
    [141.987, -45.707],
  ]) {
    const y = grade(x, z)!;
    b.pole(x, y + 0.206, z, 0.437, 0.47, curb);
    b.pole(x, y + 2.334, z, 0.089, 4.54, steel);
    if (x === 167.052) {
      b.box(x + 0.184, y + 4.576, z, 0.479, 0.112, 0.228, steel);
      b.box(x + 0.264, y + 4.515, z, 0.301, 0.037, 0.172, 0xebe9df);
    } else {
      b.pole(x, y + 4.384, z, 0.181, 0.183, steel);
      b.pole(x, y + 4.501, z, 0.362, 0.294, 0xdad7c8);
      b.pole(x, y + 4.677, z, 0.592, 0.062, steel);
      b.pole(x, y + 4.741, z, 0.381, 0.064, steel);
    }
    w.add([x, z], [x, z], 0.158, false);
  }
  // Ring seat beneath the west ribbon, on the unit-paver half of the walk.
  const x = 99.473,
    z = -74.274,
    y = grade(x, z)!;
  b.pole(x, y + 0.189, z, 2.503, 0.487, granite);
  b.pole(x, y + 0.443, z, 2.843, 0.127, curb);
  b.pole(x, y + 0.513, z, 1.784, 0.037, 0x443624);
  for (let i = 0; i < 56; i++) {
    const a = (i * PI) / 28;
    b.box(
      x + Math.sin(a) * 1.152,
      y + 0.528,
      z + Math.cos(a) * 1.152,
      0.121,
      0.067,
      0.475,
      0x965839,
      a,
    );
  }
  w.add([x, z], [x, z], 1.367, false);
  for (const [u, v] of [
    [160.036, -85.014],
    [160.036, -82.486],
    [169.995, -85.014],
    [169.995, -81.492],
    [179.981, -85.014],
    [179.981, -81.492],
  ])
    w.add([u, v], [u, v], 0.423, false);
  for (const [u, v, kind, size, turn] of [
    // The maple crown clears both the west ribbon and its brick return.
    [x, z, 0, 0.576, -0.576],
    [95.791, -88.366, 0, 0.823, -1.118],
    [108.347, -99.084, 0, 0.887, 0.742],
    [121.651, -98.191, 2, 0.795, 0.143],
    [130.277, -97.651, 2, 0.974, 2.448],
    [141.262, -97.031, 2, 0.886, -1.408],
    [146.791, -99.11, 2, 0.792, 0.285],
    [113.446, -103.499, 0, 0.857, -2.19],
    [158.021, -41.394, 2, 0.771, 0.396],
    [146.491, -39.473, 0, 0.879, -0.546],
    [156.151, -38.302, 0, 0.817, 0.466],
    [149.737, -45.676, 0, 0.728, -1.151],
  ])
    data.trees.push([u, v, kind, size, turn]);
}
function labels(b: Build) {
  const P = PI / 2;
  const board = (
    x: number,
    y: number,
    z: number,
    a: number,
    w: number,
    label: string,
  ) => {
    b.box(x, y, z, w, 0.243, 0.07, steel, a);
    for (const s of [-1, 1])
      b.sign(
        x + s * Math.sin(a) * 0.044,
        y,
        z + s * Math.cos(a) * 0.044,
        w - 0.047,
        0.215,
        s === 1 ? a : a + PI,
        label,
        "#23272a",
      );
  };
  const [B, F, , T] = chemistryLevels;
  board(110.611, B + 2.235, -86.716, -P, 1.798, "MATHEMATICS & COMPUTER");
  board(113.87, B + 2.254, -84.991, 0, 1.484, "STAIR B");
  board(155.51, T + 2.451, -83.263, -P, 1.884, "DAVIS CENTRE");
  for (let j = 0; j < 4; j++) {
    const y = chemistryLevels[j],
      tag = j || "B";
    b.sign(113.511, y + 1.531, -86.568, 0.39, 0.468, P, String(tag), "#243533");
    if (j > 0)
      b.sign(
        147.815,
        y + 1.531,
        -53.738,
        0.39,
        0.468,
        -P,
        String(tag),
        "#243533",
      );
  }
  const plate = (x: number, y: number, z: number, a: number, label: string) => {
    b.sign(
      x + 0.117 * Math.sin(a),
      y + 1.472,
      z + 0.117 * Math.cos(a),
      0.215,
      0.141,
      a,
      label,
      "#262729",
      "#f0ece1",
    );
  };
  for (const [x, z, a, label] of [
    [133.476, -57.793, 0, "061"],
    [141.586, -57.793, 0, "064"],
    [127.51, -55.57, PI, "060"],
    [134.373, -55.57, PI, "062"],
    [138.821, -55.57, PI, "063"],
    [142.874, -55.57, PI, "065"],
    [151.287, -55.57, 0, "066A"],
    [120.559, -85.079, 0, "0010"],
    [123.538, -85.079, 0, "0011"],
  ] as [number, number, number, string][])
    plate(x, B, z, a, label);
  for (const [x, z, a, label] of [
    [107.764, -85.079, 0, "388"],
    [110.975, -85.079, 0, "387"],
    [113.003, -85.079, 0, "385"],
    [120.993, -85.079, 0, "3011"],
    [124.856, -85.079, 0, "3010"],
    [127.007, -85.079, 0, "382"],
    [139.553, -85.079, 0, "380"],
    [142.596, -85.079, 0, "379"],
    [108.164, -82.139, PI, "386"],
    [115.194, -82.139, PI, "384"],
    [120.371, -82.139, PI, "383"],
    [128.898, -82.139, PI, "381A"],
    [133.184, -82.139, PI, "381"],
    [140.953, -82.139, PI, "378"],
    [150.6, -82.139, PI, "377"],
    [103.846, -68.032, P, "389"],
    [103.846, -64.528, P, "390"],
    [103.846, -60.671, P, "391"],
  ] as [number, number, number, string][])
    plate(x, T, z, a, label);
  for (const [x, y, z, a] of [
    [144.617, F, -86.427, 0],
    [155.97, F, -55.908, -P],
    [109.646, F, -48.835, PI],
  ]) {
    b.box(x, y + 2.394, z, 0.562, 0.225, 0.057, 0xdfded9, a);
    b.sign(
      x + 0.033 * Math.sin(a),
      y + 2.394,
      z + 0.033 * Math.cos(a),
      0.509,
      0.183,
      a,
      "EXIT",
      "#fffceb",
      "#b03725",
    );
  }
}
export function chemistry(b: Build, data: Campus) {
  chemistryWalls(b.walls);
  earth(b);
  const p = new Build(200);
  p.walls = b.walls;
  furnishings(p, data);
  labels(p);
  const group = p.finish();
  group.name = "C2 passages";
  group.userData.center = group.position.clone().set(127, 0, -66);
  group.userData.range = 125;
  b.group.add(group);
}
