import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { DoubleSide, MeshStandardMaterial, RepeatWrapping } from "three";
import { canvas, textures as t, PI } from "./build.ts";
import { drape } from "./paving.ts";
import { picnic } from "./wcri-court.ts";
import { landing } from "./wcri-grade.ts";
import {
  gazebo,
  gardenStairs,
  fenwickWalls,
  podium,
  terrace as H,
} from "./wcri-podium.ts";

const concrete = 0xb6afa5,
  zinc = 0x9b9f9d,
  charcoal = 0x303434;
const perimeter = [
  [
    [660.065, -230.731],
    [660.065, -194.106],
  ],
  [
    [660.065, -190.844],
    [660.065, -171.341],
  ],
  [
    [660.065, -171.341],
    [678.521, -171.341],
  ],
  [
    [681.227, -171.341],
    [685.573, -171.341],
  ],
];
function lower(b: Build) {
  const dir = PI * 0.5;
  // Express the galvanized infill blades in a single repeating mask.
  const map = canvas(128, 32, (g) => {
    g.fillStyle = "#9ba2a1";
    for (const x of [0, 32, 64, 96]) {
      g.fillRect(x, 0, 5, 32);
      g.fillStyle = "#7f8384";
      g.fillRect(x, 0, 1, 32);
      g.fillStyle = "#9ba2a1";
    }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  const fence = new MeshStandardMaterial({
    map,
    alphaTest: 0.44,
    side: DoubleSide,
    roughness: 0.494,
    metalness: 0.302,
  });
  for (const [a, c] of perimeter) {
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz),
      n = Math.ceil(w / 2.147);
    const p = (k: number, y: number): [number, number, number] => [
      a[0] + k * dx,
      H + y,
      a[1] + k * dz,
    ];
    const yaw = dx ? 0 : dir;
    b.box(...p(0.5, -1.286), w, 2.546, 0.26, concrete, yaw);
    b.wall(
      [a[0] - (dx ? 0 : 0.134), a[1] + (dx ? 0.134 : 0)],
      [c[0] - (dx ? 0 : 0.134), c[1] + (dx ? 0.134 : 0)],
      H - 2.59,
      2.491,
      t.stone,
    );
    b.box(...p(0.5, -0.047), w + 0.004, 0.124, 0.317, 0xd1d0c9, yaw);
    for (let i = 0; i <= n; i++)
      b.box(...p(i / n, 0.551), 0.057, 1.083, 0.063, zinc);
    b.box(...p(0.5, 1.104), w + 0.043, 0.071, 0.068, zinc, yaw);
    b.box(...p(0.5, 0.11), w + 0.011, 0.046, 0.044, zinc, yaw);
    b.face([p(0, 0.13), p(1, 0.13), p(1, 1.079), p(0, 1.079)], fence, [
      [0, 0],
      [w / 0.485, 0],
      [w / 0.485, 1],
      [0, 1],
    ]);
    b.walls.below(H + 1.14).add(a, c, 0.092);
  }
  // The stair runs split at the garden. The left descends to the
  // garage entrance and the right climbs to the terrace.
  for (const [i, f] of gardenStairs.entries()) {
    const pitch = f.run / f.steps;
    for (let k = 0; k < f.steps; k++) {
      const [x, z] = f.at((k + 0.5) * pitch, 0);
      const h = f.surface((k + 1) * pitch);
      b.box(
        x,
        (h + f.low - 0.225) * 0.5,
        z,
        pitch,
        h - f.low + 0.225,
        f.width,
        concrete,
        f.angle,
        0,
        0,
        t.stone,
      );
    }
    if (i < 2) continue;
    for (const side of [-1, 1]) {
      const q = (sign: number) =>
        f.at(f.run * sign, (f.width / 2 + 0.029) * side);
      const [x, z] = q(0),
        [u, v] = q(1);
      b.tube([x, f.low + 0.971, z], [u, f.high + 0.971, v], 0.069, zinc);
      for (const k of [0, 0.5, 1]) {
        const [x, z] = q(k);
        b.box(x, f.surface(f.run * k) + 0.408, z, 0.067, 1.139, 0.063, zinc);
      }
      b.walls.below(f.high + 1.01).add(q(0), q(1), 0.044);
    }
  }
  const { west, east, north, south, y } = landing;
  b.box(
    (west + east) / 2,
    y - 0.112,
    (north + south) / 2,
    east - west,
    0.224,
    south - north,
    concrete,
    0,
    0,
    0,
    t.stone,
  );
  // The high point of the concrete cheek is a separate inclined cap.
  // Do not fill the bottom approach against the neighbouring down stair.
  for (const [z, both] of [
    [-194.041, false],
    [-192.493, true],
    [-190.922, true],
  ] satisfies [number, boolean][]) {
    const sections = both
      ? [
          [654.299, 7.139],
          [655.579, 7.139],
          [657.991, 8.538],
          [660.064, 8.538],
        ]
      : [
          [654.299, 7.151],
          [656.792, 7.151],
          [657.326, 7.497],
          [660.055, 7.497],
        ];
    for (let i = 1; i < sections.length; i++) {
      const [l, a] = sections[i - 1],
        [r, c] = sections[i];
      const y = 4.008;
      for (const s of [-0.113, 0.113]) {
        const pts = [
          [l, y, z + s],
          [r, y, z + s],
          [r, c, z + s],
          [l, a, z + s],
        ];
        b.face(
          s < 0 ? pts.reverse() : pts,
          t.stone,
          pts.map(([x, y]) => [x, y]),
        );
      }
      const w = Math.hypot(r - l, c - a);
      b.box(
        (l + r) / 2,
        (a + c) / 2,
        z,
        w,
        0.084,
        0.271,
        0xc8c6bc,
        0,
        0,
        Math.atan2(c - a, r - l),
      );
    }
    b.box(654.284, 5.61, z, 0.084, 3.048, 0.245, concrete);
    b.walls.below(H + 1.1).add([654.267, z], [660.068, z], 0.112);
  }
  for (const f of gardenStairs.slice(0, 2)) {
    for (const side of [-1, 1]) {
      const v = side * (f.width / 2 - 0.094);
      const at = (u: number): [number, number, number] => [
        u,
        f.surface(u - f.at(0, 0)[0]) + 0.911,
        f.at(0, v)[1],
      ];
      const u0 = f.at(0, 0)[0],
        u1 = f.at(f.run, 0)[0];
      b.tube(at(u0), at(u1), 0.049, zinc);
      b.tube([u0 - 0.236, at(u0)[1], at(u0)[2]], at(u0), 0.049, zinc);
      b.tube(at(u1), [u1 + 0.264, at(u1)[1], at(u1)[2]], 0.049, zinc);
      for (const u of [u0 - 0.164, u0 + f.run * 0.5, u1 + 0.181]) {
        const [x, y, z] = at(u);
        b.box(x, y - 0.036, z + side * 0.063, 0.044, 0.091, 0.147, charcoal);
      }
    }
  }
  b.box(
    659.109,
    4.119,
    -193.267,
    1.994,
    0.235,
    1.34,
    concrete,
    0,
    0,
    0,
    t.stone,
  );
  // The garage jambs and sealed recessed leaf are in the Fenwick model.
  b.walls.below(H + 1.1).add([659.9, -193.938], [659.9, -192.587], 0.057);
  // High side of the stair above the retaining wall. The top gallery
  // continues into the landing. Keep this solid only on the parking side.
  b.box(659.937, 6.115, -191.707, 0.248, 2.331, 1.468, concrete);
  b.box(659.033, H - 0.094, -191.696, 2.05, 0.166, 1.521, concrete);
  b.box(658.446, 5.893, -194.553, 3.206, 2.942, 0.973, concrete);
  b.box(658.391, 5.869, -196.203, 3.397, 2.933, 2.262, concrete);
  b.walls.below(H + 1.1).rect(658.421, -195.701, 3.279, 3.153);
  b.box(658.413, 6.169, -188.93, 3.312, 0.683, 3.706, concrete);
  b.box(658.413, 6.499, -188.93, 3.374, 0.115, 3.728, 0xccc5bb);
  b.walls.below(H + 1.1).rect(658.413, -188.93, 3.337, 3.714, false);
}
// The raised garden is paved in a square grid. The rectangular strip
// west of the lobby and the smaller elbow at the north are turf.
function garden(b: Build, data: Campus) {
  const grass = t.grass.clone();
  grass.color.setRGB(0.743, 1.641, 0.421);
  const limestone = t.pavers.clone();
  limestone.color.setRGB(1.327, 1.237, 1.061);
  const border = t.slateTile.clone();
  border.color.setRGB(0.611, 0.596, 0.54);
  b.floor(podium, H, limestone);
  const panel = (
    l: number,
    n: number,
    r: number,
    s: number,
    y: number,
    mat: MeshStandardMaterial,
  ) =>
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      mat,
    );
  // Dark soldier-course strips. Preserve the opening at each side
  // of the gazebo and vary the spacing at the circulation lines.
  for (const x of [
    662.341, 665.703, 668.995, 671.263, 674.431, 677.691, 680.993, 684.271,
    687.577, 691.743, 695.156, 698.495, 701.713, 704.963, 708.293,
  ]) {
    panel(x, -216.962, x + 0.183, -171.414, H + 0.009, border);
  }
  for (const z of [
    -214.414, -211.116, -207.805, -204.522, -201.216, -197.861, -194.54,
    -191.228, -187.916, -184.628, -181.291, -177.975, -174.599,
  ]) {
    panel(660.114, z, 710.394, z + 0.186, H + 0.016, border);
  }
  panel(670.931, -193.773, 687.941, -184.083, H + 0.031, grass);
  b.floor(
    [
      [697.206, -212.467],
      [708.017, -212.467],
      [708.017, -207.991],
      [701.203, -207.991],
      [701.203, -202.044],
      [697.206, -202.044],
    ],
    H + 0.03,
    grass,
  );
  for (let i = 0; i < 8; i++)
    if (i !== 3 && i !== 7)
      b.walls.below(H + 3.1).add(gazebo[i], gazebo[(i + 1) % 8], 0.087);
  const cedar = 0xe8d8c7;
  function bed(l: number, n: number, r: number, s: number, bench: number) {
    const x = (l + r) / 2,
      z = (s + n) / 2,
      w = r - l,
      d = s - n;
    panel(l + 0.074, n + 0.074, r - 0.074, s - 0.074, H + 0.603, t.humus);
    b.walls.below(H + 0.66).rect(x, z, w, d, false);
    for (let k = 0; k < 4; k++) {
      const y = H + 0.093 + k * 0.165;
      // Alternate the through plank at each corner.
      for (let i of [-1, 1]) {
        b.box(
          x,
          y,
          z + i * (d / 2 - 0.071),
          w - 0.281 * (k % 2),
          0.151,
          0.142,
          cedar,
          0,
          0,
          0,
          t.wood,
        );
        b.box(
          x + i * (w / 2 - 0.071),
          y,
          z,
          d - 0.281 * ((k + 1) % 2),
          0.151,
          0.142,
          cedar,
          PI / 2,
          0,
          0,
          t.wood,
        );
      }
    }
    if (bench) {
      const v = z + bench * (d / 2 + 0.217),
        run = Math.min(3.277, w - 0.231);
      for (const a of [-0.116, 0.115])
        b.box(
          x,
          H + 0.451,
          v + a,
          run,
          0.079,
          0.218,
          0xe9d5be,
          0,
          0,
          0,
          t.wood,
        );
      for (const a of [-0.333, 0.333])
        b.box(x + a * run, H + 0.274, v, 0.147, 0.334, 0.314, 0x816141);
      b.walls.below(H + 0.49).rect(x, v, run, 0.447, false);
    }
  }
  for (const params of [
    [660.161, -213.473, 662.392, -209.657],
    [664.363, -206.234, 668.516, -201.57],
    [671.131, -212.342, 675.473, -207.881],
    [668.531, -199.332, 672.911, -197.143, 1],
    [677.648, -199.33, 682.019, -197.138, 1],
    [686.486, -199.353, 691.024, -197.129, 1],
    [664.304, -186.141, 668.658, -181.884, -1],
    [660.224, -179.834, 662.408, -175.413],
    [670.913, -179.775, 687.916, -175.399, -1],
    [691.691, -186.226, 696.118, -181.92, -1],
    [697.065, -186.222, 701.309, -175.423, -1],
    [701.338, -179.795, 705.719, -175.404],
    [707.351, -186.202, 709.968, -175.437],
    [710.053, -211.976, 712.197, -202.989],
  ])
    bed(...(params as [number, number, number, number, number]));
  picnic(b, 665.993, -198.427, H + 0.02, PI / 2);
  picnic(b, 683.873, -204.171, H + 0.02, 0.071);
  for (const [x, z] of [
    [670.46, -194.271],
    [688.384, -194.221],
    [670.44, -183.694],
    [688.4, -183.722],
  ]) {
    b.pole(x, H + 0.461, z, 0.162, 0.851, 0x333332);
    b.pole(x, H + 0.851, z, 0.154, 0.096, 0xe6e8d4, 0, 0, 0, t.lit);
    b.pole(x, H + 0.94, z, 0.181, 0.088, 0x252c2f);
    b.walls.below(H + 0.99).add([x, z], [x, z], 0.078, false);
  }
  data.trees.push(
    [666.25, -203.906, 1, 0.371, 2.11],
    [673.326, -210.56, 0, 0.342, 1.332],
    [673.293, -177.668, 1, 0.354, 1.772],
    [681.944, -177.691, 0, 0.319, 1.69],
    [685.442, -177.495, 1, 0.416, 0.073],
    [699.223, -183.581, 0, 0.384, 1.55],
    [708.801, -181.96, 1, 0.413, 1.663],
    [711.181, -205.473, 0, 0.396, 0.556],
    [708.613, -177.814, 0, 0.34, 1.344],
    [688.7, -198.207, 0, 0.246, 1.612],
  );
}
function parking(b: Build) {
  const road = (p: number[][]) => drape(b, p, 0.009, t.road);
  // North and south drives meet the single eastern aisle. The dark
  // strip between the two lots in the spring aerial is planted.
  road([
    [659.892, -250.917],
    [728.311, -250.917],
    [732.113, -249.185],
    [732.168, -245.912],
    [741.731, -245.94],
    [741.72, -232.984],
    [742.147, -231.577],
    [743.573, -230.856],
    [747.067, -230.851],
    [747.124, -159.286],
    [742.365, -159.301],
    [741.676, -158.401],
    [741.782, -156.184],
    [742.932, -153.366],
    [745.216, -150.937],
    [748.699, -149.454],
    [751.125, -149.331],
    [751.083, -143.294],
    [714.946, -143.305],
    [714.256, -142.053],
    [712.977, -142.08],
    [712.322, -143.284],
    [681.728, -143.362],
    [678.846, -142.87],
    [676.201, -141.884],
    [676.201, -148.985],
    [684.409, -149.082],
    [685.287, -149.869],
    [685.86, -151.467],
    [685.871, -155.128],
    [692.016, -155.122],
    [692.073, -151.743],
    [692.498, -150.533],
    [693.851, -149.465],
    [695.369, -149.404],
    [696.136, -150.394],
    [696.149, -155.071],
    [726.854, -155.041],
    [726.897, -149.389],
    [728.339, -149.344],
    [730.647, -149.959],
    [732.96, -151.439],
    [734.61, -153.693],
    [735.437, -156.069],
    [735.444, -157.426],
    [735.064, -158.37],
    [734.341, -158.617],
    [727.673, -158.596],
    [727.686, -229.683],
    [734.043, -229.744],
    [734.916, -230.169],
    [735.214, -231.167],
    [734.542, -233.147],
    [733.183, -234.856],
    [731.033, -236.051],
    [728.049, -236.398],
    [725.824, -235.616],
    [724.339, -234.266],
    [723.843, -232.197],
    [666.402, -232.192],
    [666.323, -236.73],
    [665.452, -237.699],
    [662.946, -237.824],
    [661.953, -236.671],
    [661.864, -233.293],
    [659.892, -233.289],
  ]);
  const paint = t.road.clone();
  paint.color.setRGB(7.738, 7.436, 6.841);
  const stripe = (x: number, z: number, w: number, d: number) =>
    drape(
      b,
      [
        [x, z],
        [x + w, z],
        [x + w, z + d],
        [x, z + d],
      ],
      0.024,
      paint,
    );
  for (const [x, z, n, w] of [
    [741.969, -230.379, 26, 5.034],
    [727.736, -229.209, 26, 5.189],
  ]) {
    for (let i = 0; i <= n; i++) stripe(x, z + i * 2.669, w, 0.078);
  }
  for (const [x, z, n, d] of [
    [696.323, -155.004, 11, 5.106],
    [667.246, -237.318, 21, 4.93],
    [660.126, -250.468, 24, 4.974],
  ]) {
    for (let i = 0; i <= n; i++) stripe(x + i * 2.67, z, 0.079, d);
  }
  // Paved strips against the two garage and stair projections.
  drape(
    b,
    [
      [672.843, -148.995],
      [676.209, -148.995],
      [676.287, -164.887],
      [678.519, -167.381],
      [678.542, -170.037],
      [681.222, -170.037],
      [681.272, -165.689],
      [682.079, -165.683],
      [682.072, -157.618],
      [685.638, -157.569],
      [685.682, -155.159],
      [681.924, -155.155],
      [681.934, -149.017],
    ],
    0.017,
    t.pavers,
  );
  drape(
    b,
    [
      [685.692, -156.792],
      [719.21, -156.764],
      [719.17, -157.771],
      [726.028, -157.787],
      [726.093, -155.109],
      [685.673, -155.105],
    ],
    0.018,
    t.path,
  );
  drape(
    b,
    [
      [727.085, -173.398],
      [728.795, -173.358],
      [728.786, -166.452],
      [727.088, -166.416],
    ],
    0.018,
    t.path,
  );
}
export function fenwick(b: Build, data: Campus) {
  const wall = b.walls.between(3.909, 43.194);
  let last = fenwickWalls.at(-1);
  for (const a of fenwickWalls) {
    wall.add(last!, a, 0.036);
    last = a;
  }
  garden(b, data);
  lower(b);
  parking(b);
}
