import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import {
  DoubleSide,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
} from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { phillipX } from "./phillip-grade.ts";
import { wcriGrade } from "./wcri-grade.ts";
import { entrances } from "./wcri-floor.ts";

const black = 0x2c3132,
  cedar = 0x866448,
  grain = 0xbda582;
const fence = 0x876a55;
const globe = new SphereGeometry(0.5, 10, 6);
function surface(b: Build, p: number[][], m = t.path, h = 0.009) {
  drape(b, p, h, m);
}
function shelterEnds(b: Build) {
  // Two islands at the turns. The short rack is diagonal to leave
  // enough room to pass on the south side.
  const islands = [
    [
      [706.241, -117.233],
      [707.031, -120.791],
      [708.105, -121.777],
      [709.727, -122.072],
      [711.756, -121.234],
      [712.967, -119.731],
      [713.521, -117.173],
      [713.244, -115.947],
      [712.187, -115.331],
      [709.839, -115.484],
      [708.023, -116.832],
    ],
    [
      [708.574, -70.752],
      [710.496, -70.616],
      [711.983, -69.749],
      [712.019, -68.979],
      [709.588, -65.346],
      [708.976, -65.168],
      [708.506, -65.449],
      [708.257, -67.584],
    ],
  ];
  for (const p of islands) {
    surface(b, p, t.grass, 0.016);
    for (const [j, [x, z]] of p.entries()) {
      const [u, v] = p[(j + 1) % p.length],
        h = wcriGrade(x, z)!,
        k = wcriGrade(u, v)!;
      const run = Math.hypot(u - x, v - z);
      b.box(
        (x + u) * 0.5,
        (h + k) * 0.5 + 0.069,
        (z + v) * 0.5,
        run + 0.014,
        0.136,
        0.137,
        0xbcb3a0,
        -Math.atan2(v - z, u - x),
        0,
        Math.atan2(k - h, run),
        t.stone,
      );
    }
  }
  const posts = b.walls.between(7.8, 10.551);
  for (const [x, z, yaw, l, d, slot] of [
    [709.681, -119.34, -0.081, 2.3135, 1.256, 1.538],
    [710.018, -68.372, 1.267, 1.5755, 0.9765, 0.879],
  ]) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const at = (u: number, v: number): [number, number] => [
      x + c * u + s * v,
      z - s * u + c * v,
    ];
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const p = at((l - 0.297) * a, (d - 0.265) * b);
        posts.add(p, p, 0.087, false);
      }
    posts.add(at(-slot, 0), at(slot, 0), 0.414, false);
  }
}
function paving(b: Build) {
  // Two asymmetrical drive aprons. The north and south parking aisles
  // follow the splay of the housing blocks. Both finish at the same
  // strip along the toe of the Clayfield retaining wall.
  const n = -131.692,
    s = -123.789;
  surface(
    b,
    [
      [phillipX(n), n],
      [622.568, -131.411],
      [623.252, -137.272],
      [664.631, -135.972],
      [690.246, -134.683],
      [716.018, -134.106],
      [718.226, -133.428],
      [720.273, -131.515],
      [721.041, -129.038],
      [721.168, -122.116],
      [725.821, -121.897],
      [726.032, -111.982],
      [720.708, -111.871],
      [720.818, -101.854],
      [725.917, -101.976],
      [725.884, -96.197],
      [724.675, -96.127],
      [721.632, -96.209],
      [721.537, -98.923],
      [719.603, -98.914],
      [718.771, -98.196],
      [718.776, -89.063],
      [719.475, -88.334],
      [721.543, -88.35],
      [721.595, -91.107],
      [724.616, -91.17],
      [725.917, -91.081],
      [725.916, -85.073],
      [720.823, -85.156],
      [720.855, -76.134],
      [726.118, -76.098],
      [725.967, -68.558],
      [720.733, -68.142],
      [720.797, -60.114],
      [719.781, -57.663],
      [716.917, -56.291],
      [687.603, -55.178],
      [653.611, -54.102],
      [636.467, -53.459],
      [628.528, -53.279],
      [625.47, -53.639],
      [phillipX(-53.358), -53.358],
      [phillipX(-61.168), -61.168],
      [624.672, -61.339],
      [625.034, -65.999],
      [685.551, -68.364],
      [708.758, -69.244],
      [710.702, -70.754],
      [711.464, -72.544],
      [711.16, -83.546],
      [705.391, -83.517],
      [705.382, -89.014],
      [711.302, -89.047],
      [711.376, -98.971],
      [705.271, -99.051],
      [705.289, -104.188],
      [711.36, -104.097],
      [711.307, -114.248],
      [710.499, -116.138],
      [708.789, -117.061],
      [623.128, -120.117],
      [622.393, -123.529],
      [phillipX(s), s],
    ],
    t.road,
  );
  surface(
    b,
    [
      [718.771, -98.196],
      [719.603, -98.914],
      [721.537, -98.923],
      [721.632, -96.209],
      [724.675, -96.127],
      [724.616, -91.17],
      [721.595, -91.107],
      [721.543, -88.35],
      [719.475, -88.334],
      [718.776, -89.063],
    ],
    t.pavers,
    0.012,
  );
  for (const z of [-102.913, -84.137])
    surface(b, [
      [720.823, z - 1.019],
      [725.217, z - 0.936],
      [725.216, z + 0.937],
      [720.818, z + 1.059],
    ]);
  // Raised beds below the two low windows either side of reception.
  // The car noses stop just short of the two concrete lips.
  for (const [n, s] of [
    [-101.825, -96.071],
    [-91.068, -85.195],
  ]) {
    const end = (s + n) * 0.5;
    b.box(726.013, 9.012, end, 0.164, 0.683, s - n, 0xc7bda8, 0, 0, 0, t.stone);
    for (const z of [n, s])
      b.box(726.726, 9.012, z, 1.416, 0.694, 0.148, 0xc7bda8, 0, 0, 0, t.stone);
    // Bed the turf beneath the three inside lips. The exposed east
    // edge remains at the window line.
    b.box(
      726.765,
      9.167,
      end,
      1.387,
      0.267,
      s - n - 0.122,
      0x8f8348,
      0,
      0,
      0,
      t.grass,
    );
    b.walls.below(9.36).rect(726.722, end, 1.492, s - n, false);
  }
  const paint = t.road.clone();
  paint.color.setRGB(7.1, 7.04, 6.43);
  for (const [x, z, n, skew, depth] of [
    [624.118, -120.007, 29, 0.037, -5.027],
    [624.313, -136.726, 22, 0.038, 5.223],
    [691.877, -134.219, 8, 0.035, 5.16],
    [625.783, -65.896, 31, -0.039, 5.121],
    [634.217, -53.853, 24, -0.038, -5.049],
  ]) {
    for (let i = 0; i <= n; i++) {
      const a = x + 2.657 * i,
        c = z + 2.657 * i * skew;
      surface(
        b,
        [
          [a, c],
          [a + 0.072, c],
          [a + 0.072 - depth * skew, c + depth],
          [a - depth * skew, c + depth],
        ],
        paint,
        0.022,
      );
    }
  }
  // The routes flank the lowered central deck. They are deliberately
  // separate from the parked car aisles and the raised office walk.
  surface(b, [
    [phillipX(-102.377), -102.377],
    [633.373, -102.029],
    [651.495, -101.173],
    [682.178, -100.108],
    [690.124, -100.059],
    [690.152, -98.85],
    [682.191, -98.924],
    [651.483, -99.979],
    [633.359, -100.798],
    [phillipX(-101.109), -101.109],
  ]);
  surface(b, [
    [phillipX(-86.742), -86.742],
    [635.537, -86.568],
    [659.866, -87.477],
    [690.214, -88.586],
    [690.226, -87.389],
    [660.012, -86.29],
    [635.546, -85.352],
    [phillipX(-85.543), -85.543],
  ]);
  surface(
    b,
    [
      [699.703, -94.516],
      [711.237, -94.58],
      [711.271, -92.715],
      [699.727, -92.66],
    ],
    t.pavers,
  );
  // Individual threshold walks. Their far ends stop at the inner
  // walk edge or the back line of parking rather than continuing under it.
  for (const e of entrances) {
    if (!e.stair) continue;
    const [x, z] = e.stair.at(0, 0);
    if (e.row.name === "Clayfield") {
      const end = z < -95 ? 721.144 : 720.865;
      surface(b, [
        [end, z - 0.706],
        [x, z - 0.734],
        [x, z + 0.726],
        [end, z + 0.72],
      ]);
      continue;
    }
    const inner = e.side === e.row.court;
    let end: number;
    if (e.row.name === "Kershaw")
      end = inner ? -102.231 + (x - 627) * 0.036 : -119.829 + (x - 630) * 0.036;
    else
      end = inner ? -85.414 - (x - 635) * 0.039 : -65.986 - (x - 625) * 0.039;
    surface(
      b,
      [
        [x - 1.029, z],
        [x + 1.029, z],
        [x + 0.773, end],
        [x - 0.781, end],
      ],
      t.path,
      0.016,
    );
  }
}
export function picnic(b: Build, x: number, z: number, h: number, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const at = (u: number, y: number, v: number): [number, number, number] => [
    x + c * u + s * v,
    h + y,
    z - s * u + c * v,
  ];
  for (const u of [-0.381, -0.19, 0, 0.19, 0.381])
    b.box(...at(u, 0.758, 0), 0.182, 0.053, 1.927, grain, yaw, 0, 0, t.wood);
  for (const side of [-1, 1]) {
    for (const u of [0.631, 0.801])
      b.box(
        ...at(u * side, 0.453, 0),
        0.163,
        0.054,
        1.953,
        0xa08a6d,
        yaw,
        0,
        0,
        t.wood,
      );
    for (const dir of [-1, 1]) {
      b.box(
        ...at(0.426 * side, 0.372, 0.659 * dir),
        0.093,
        0.863,
        0.093,
        cedar,
        yaw,
        0,
        side * 0.531,
      );
    }
    b.box(...at(0, 0.394, side * 0.677), 1.809, 0.081, 0.087, cedar, yaw);
  }
  const w = b.walls.between(h - 0.207, h + 1.261);
  const p = [
    [-0.839, -0.933],
    [0.839, -0.933],
    [0.839, 0.933],
    [-0.839, 0.933],
    [-0.839, -0.933],
  ];
  for (let i = 1; i < p.length; i++) {
    const point = ([u, v]: number[]): [number, number] => [
      x + c * u + s * v,
      z - s * u + c * v,
    ];
    w.add(point(p[i - 1]), point(p[i]), 0.016, false);
  }
}
function pergola(b: Build) {
  const h = 6.524;
  // Trellis behind the benches. One clipped repeating mesh map keeps
  // the diamond openings legible without modelling each crossing.
  const lattice = canvas(96, 96, (g) => {
    g.clearRect(0, 0, 96, 96);
    g.strokeStyle = "#8b7053";
    g.lineWidth = 11;
    for (const x of [-96, -48, 0, 48, 96, 144, 192]) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 96, 96);
      g.stroke();
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x - 96, 96);
      g.stroke();
    }
  });
  lattice.wrapS = lattice.wrapT = RepeatWrapping;
  const slats = new MeshStandardMaterial({
    map: lattice,
    alphaTest: 0.54,
    side: DoubleSide,
  });
  for (const x of [659.519, 661.681, 663.856, 666.059, 668.223]) {
    for (const z of [-98.022, -95.436]) {
      b.box(x, h + 1.213, z, 0.153, 2.463, 0.156, cedar, 0, 0, 0, t.wood);
      b.walls.below(h + 2.65).add([x, z], [x, z], 0.107);
    }
    b.box(x, h + 2.414, -96.73, 0.144, 0.207, 3.355, grain, 0, 0, 0, t.wood);
  }
  for (const z of [-98.023, -95.436])
    b.box(663.861, h + 2.354, z, 9.366, 0.194, 0.132, cedar, 0, 0, 0, t.wood);
  for (let i = 0; i < 23; i++)
    b.box(
      659.099 + i * 0.432,
      h + 2.571,
      -96.731,
      0.083,
      0.146,
      3.321,
      grain,
      0,
      0,
      0,
      t.wood,
    );
  for (const [a, c] of [
    [
      [659.493, -98.053],
      [668.236, -98.053],
    ],
    [
      [659.528, -98.053],
      [659.528, -95.436],
    ],
    [
      [668.214, -98.053],
      [668.214, -95.436],
    ],
  ]) {
    const len = Math.hypot(a[0] - c[0], a[1] - c[1]);
    const xyz = (p: number[], y: number): [number, number, number] => [
      p[0],
      y + h,
      p[1],
    ];
    b.face(
      [xyz(a, 0.078), xyz(c, 0.078), xyz(c, 2.316), xyz(a, 2.316)],
      slats,
      [
        [0, 0],
        [len * 3.264, 0],
        [len * 3.264, 7.34],
        [0, 7.34],
      ],
    );
    b.walls.below(h + 2.65).add(a, c, 0.041);
  }
  b.box(663.86, h + 0.251, -97.72, 8.511, 0.411, 0.502, cedar, 0, 0, 0, t.wood);
  b.box(
    663.86,
    h + 0.457,
    -97.722,
    8.541,
    0.069,
    0.614,
    grain,
    0,
    0,
    0,
    t.wood,
  );
  b.walls.below(h + 0.5).rect(663.86, -97.739, 8.536, 0.572, false);
}
function light(b: Build, x: number, z: number, h: number) {
  b.pole(x, h + 1.213, z, 0.072, 2.448, black);
  b.pole(x, h + 2.424, z, 0.204, 0.143, black);
  b.shape(
    globe,
    x,
    h + 2.666,
    z,
    0.426,
    0.428,
    0.426,
    0xf8f3da,
    0,
    0,
    0,
    t.lit,
  );
  b.walls.below(h + 2.88).add([x, z], [x, z], 0.056);
}
function flags(b: Build) {
  const map = canvas(256, 384, (g) => {
    g.fillStyle = "#efede6";
    g.fillRect(0, 0, 256, 384);
    for (const [i, tone] of [
      "#bf252b",
      "#dc7625",
      "#eece3e",
      "#2a7554",
      "#2a5184",
      "#644585",
    ].entries()) {
      g.fillStyle = tone;
      g.fillRect(0, (i * 128) / 6, 256, 128 / 6 + 0.5);
    }
    g.fillStyle = "#762932";
    g.font = "bold 49px Georgia";
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.fillText("WCRI", 128, 193, 202);
    g.fillStyle = "#c32626";
    for (const x of [0, 192]) g.fillRect(x, 256, 64, 128);
    const spikes = [
      [0, 15],
      [10, 31],
      [18, 26],
      [13, 58],
      [27, 44],
      [30, 51],
      [44, 48],
      [39, 64],
      [46, 67],
      [24, 85],
      [26, 93],
      [2, 90],
      [2, 113],
    ];
    g.beginPath();
    g.moveTo(128, 271);
    for (const [x, y] of spikes) g.lineTo(128 + x, 256 + y);
    for (const [x, y] of spikes.reverse()) g.lineTo(128 - x, 256 + y);
    g.fill();
  });
  const bunting = new MeshStandardMaterial({
    map,
    side: DoubleSide,
    roughness: 0.797,
  });
  for (const [i, x, z] of [
    [0, 719.469, -96.863],
    [1, 720.657, -95.972],
    [2, 719.588, -90.538],
  ]) {
    const y = wcriGrade(x, z)!;
    b.pole(x, y + 3.71, z, 0.085, 7.42, 0xbfc2bf, 0, 0, 0, t.zinc);
    b.shape(globe, x, y + 7.47, z, 0.112, 0.112, 0.112, 0xac8b4e);
    b.walls.below(y + 7.53).add([x, z], [x, z], 0.047);
    // The selvages follow shallow folds in the cloth. Keep the halyard
    // edge taut and let the windward corner dip below the fly.
    const edge = [
      [0, 0, 0, 0],
      [0.148, 0.021, 0.169, 0.111],
      [0.319, 0.044, 0.22, 0.212],
      [0.502, 0.103, 0.209, 0.311],
      [0.667, 0.154, 0.238, 0.402],
      [0.795, 0.186, 0.43, 0.536],
      [0.925, 0.202, 0.519, 0.63],
      [1.092, 0.261, 0.502, 0.73],
      [1.304, 0.386, 0.427, 0.853],
      [1.489, 0.505, 0.47, 1],
    ];
    const corner = (
      [dx, dy, dz, f]: number[],
      j: number,
    ): [number, number, number] => [
      x - dx + j * f * 0.183,
      y + 7.332 - 0.897 * j - dy * (1 + 0.163 * i) - j * f * 0.048,
      z + dz * (0.78 + 0.25 * i) + f * j * 0.125,
    ];
    const uv = ([, , , u]: number[], j: number): [number, number] => [
      u,
      1 - (i + 0.006 + 0.988 * j) / 3,
    ];
    for (let j = 1; j < edge.length; j++) {
      const a = edge[j - 1],
        c = edge[j];
      b.face(
        [corner(a, 0), corner(c, 0), corner(c, 1), corner(a, 1)],
        bunting,
        [uv(a, 0), uv(c, 0), uv(c, 1), uv(a, 1)],
      );
    }
  }
}
export function court(b: Build, data: Campus) {
  paving(b);
  shelterEnds(b);
  pergola(b);
  picnic(b, 651.025, -96.344, 6.346, PI / 2);
  picnic(b, 664.633, -91.783, 6.524, PI / 2);
  picnic(b, 682.137, -93.566, 6.985, 0);
  picnic(b, 693.348, -97.591, 8.481, 0.076);
  picnic(b, 696.091, -97.499, 8.481, 0.069);
  picnic(b, 697.817, -89.456, 8.481, PI / 2);
  flags(b);
  // Timber retaining face and seating edge at the east end of the walk.
  for (let i = 0; i < 8; i++)
    b.box(
      688.243,
      7.091 + i * 0.185,
      -93.559,
      0.163,
      0.176,
      8.921,
      0xb99c73,
      0,
      0,
      0,
      t.wood,
    );
  for (const [x, z, y] of [
    [649.831, -89.379, 6.346],
    [657.639, -89.355, 6.346],
    [671.535, -89.454, 6.524],
    [678.129, -89.336, 6.985],
    [685.457, -89.354, 6.985],
  ]) {
    b.box(x, y + 0.212, z, 3.709, 0.399, 0.688, fence, 0, 0, 0, t.wood);
    b.box(x, y + 0.423, z, 3.772, 0.063, 0.761, grain, 0, 0, 0, t.wood);
    b.walls.below(y + 0.46).rect(x, z, 3.706, 0.693, false);
  }
  for (const [x, z] of [
    [632.697, -100.42],
    [645.893, -99.685],
    [659.7, -100.171],
    [678.712, -98.583],
    [691.345, -99.862],
    [701.986, -88.325],
    [687.742, -88.169],
    [664.166, -87.978],
    [642.163, -87.003],
    [624.543, -86.779],
  ])
    light(b, x, z, wcriGrade(x, z)!);
  // Preserve the trees marking the ends of the court. Shift the two
  // points that otherwise stand inside the open walk to its planting bed.
  for (let i = 0; i < data.trees.length; i++) {
    const [x, z] = data.trees[i];
    if (x === 658.4 && z === -89.35)
      data.trees[i] = [657.983, -88.52, 0, 0.461, 0.38];
    if (x === 673.62 && z === -90.68)
      data.trees[i] = [673.188, -88.464, 2, 0.406, 1.859];
    if (x === 697.97 && z === -98.59)
      data.trees[i] = [698.319, -99.28, 2, 0.402, 1.162];
  }
  data.trees.push(
    [620.463, -115.486, 1, 0.915, 0.152],
    [622.376, -100.419, 1, 0.711, 0.87],
    [627.094, -87.923, 0, 0.429, 0.059],
    [649.551, -98.819, 2, 0.431, 2.193],
    [670.041, -98.586, 0, 0.641, 1.591],
    [690.64, -96.922, 1, 0.381, 2.67],
    [704.171, -99.517, 1, 0.654, 1.198],
    [700.577, -89.154, 2, 0.41, 1.754],
  );
}
