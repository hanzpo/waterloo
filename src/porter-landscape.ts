import type { Build } from "./build.ts";
import { drape } from "./paving.ts";
import { textures as t, PI } from "./build.ts";
import { contours, transects, westGrade } from "./porter-grade.ts";
function edging(b: Build, line: number[][], h = 0.139) {
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [u, v] = line[j],
      n = Math.ceil(Math.hypot(u - x, v - z) / 1.176);
    const at = (k: number): [number, number, number] => {
      const a = x + ((u - x) * k) / n,
        c = z + ((v - z) * k) / n;
      return [a, westGrade(a, c) ?? 0, c];
    };
    for (let k = 0; k < n; k++) {
      const [x, y, z] = at(k),
        [u, w, v] = at(k + 1);
      const a = -Math.atan2(v - z, u - x),
        d = Math.hypot(v - z, u - x);
      b.box(
        (x + u) / 2,
        (y + w) / 2 - 0.052,
        (z + v) / 2,
        Math.hypot(d, w - y) + 0.007,
        h * 2 + 0.117,
        0.184,
        0x9e9b92,
        a,
        0,
        Math.atan2(w - y, d),
      );
    }
  }
}
function bin(b: Build, x: number, z: number, a: number, c: number) {
  const y = westGrade(x, z)!;
  b.box(x, y + 0.516, z, 0.598, 0.87, 0.668, c, a);
  b.box(x, y + 0.984, z, 0.667, 0.134, 0.748, 0x43484a, a);
  b.box(x, y + 1.06, z, 0.517, 0.045, 0.607, 0x282b2d, a);
  const sx = Math.sin(a),
    sz = Math.cos(a);
  b.box(
    x + sx * 0.339,
    y + 0.647,
    z + sz * 0.339,
    0.207,
    0.17,
    0.018,
    0xe1e2da,
    a,
  );
  for (const s of [-1, 1])
    b.pole(
      x + s * 0.252 * sz - sx * 0.248,
      y + 0.125,
      z - s * 0.252 * sx - sz * 0.248,
      0.258,
      0.076,
      0x212426,
      a,
      0,
      PI / 2,
    );
  b.walls.below(y + 1.08).add([x, z], [x, z], 0.347, false);
}
export function northwest(b: Build) {
  // Grass bank, loading yard, west doors, and the foot of the NH walk.
  for (let j = 1; j < contours.length; j++) {
    const a = contours[j - 1],
      d = contours[j];
    for (let i = 0; i < d.length - 2; i++) {
      const x = transects[i],
        u = transects[i + 1];
      const pts = [
        [x, a[0]],
        [u, a[0]],
        [u, d[0]],
        [x, d[0]],
      ];
      b.face(
        pts.map(([x, z]) => [x, westGrade(x, z)! - 0.028, z]),
        t.grass,
        pts,
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  const walk = [
    [17.782, 152.018],
    [18.483, 156.536],
    [18.613, 161.722],
    [18.507, 169.813],
    [18.398, 181.726],
    [18.622, 184.736],
    [18.439, 186.032],
    [17.985, 187.375],
    [17.38, 188.306],
    [16.187, 189.314],
    [13.971, 190.373],
  ];
  const bend = [
    [26.186, 150.681],
    [25.565, 154.239],
    [25.44, 158.711],
    [25.741, 168.117],
    [25.896, 171.263],
    [26.231, 172.416],
    [26.826, 173.371],
    [27.717, 174.193],
    [28.796, 174.668],
    [29.982, 174.821],
    [36.366, 174.821],
  ];
  const foot = [
    [36.369, 181.287],
    [29.58, 181.287],
    [28.53, 181.411],
    [27.174, 181.952],
    [26.29, 182.72],
    [25.73, 183.582],
    [25.382, 184.591],
    [25.265, 185.799],
    [25.253, 189.354],
    [25.72, 202.309],
    [26.113, 212.941],
    [28.936, 215.172],
    [30.706, 216],
  ];
  drape(
    b,
    [
      [17.782, 152.018],
      [18.038, 146.446],
      [18.228, 141.892],
      [18.777, 137.12],
      [18.928, 133.537],
      [18.993, 129.314],
      [18.452, 123.781],
      [17.614, 119.294],
      [23.909, 119.368],
      [25.136, 123.814],
      [25.714, 130.447],
      [25.636, 135.763],
      [25.374, 142.704],
      [26.186, 150.681],
    ],
    0.016,
    t.road,
  );
  drape(
    b,
    [
      ...walk.slice(0, 6),
      [18.542, 194.44],
      [18.6, 212.105],
      [18.776, 216],
      ...foot.toReversed(),
      ...bend.toReversed(),
    ],
    0.016,
    t.road,
  );
  drape(
    b,
    [
      [25.721, 168.247],
      [27.658, 168.232],
      [27.687, 171.675],
      [33.081, 171.625],
      [33.685, 174.872],
      [29.921, 175.232],
      [27.196, 174.699],
      [25.87, 172.86],
    ],
    0.027,
    t.path,
  );
  drape(
    b,
    [
      [25.033, 186.329],
      [27.609, 186.31],
      [29.95, 185.791],
      [32.728, 185.812],
      [32.879, 183.363],
      [36.344, 183.386],
      [36.364, 192.788],
      [33.891, 192.792],
      [33.894, 189.168],
      [25.122, 189.406],
    ],
    0.032,
    t.path,
  );
  for (const line of [
    walk.slice(0, 3),
    walk.slice(3),
    bend.slice(0, 4),
    bend.slice(5),
    foot.slice(0, 8),
    foot.slice(9),
    [
      [18.525, 193.696],
      [18.6, 207.391],
      [18.591, 210.925],
    ],
  ])
    edging(b, line);
  // The south end of the sunken walk has a long low coping and open timber shade.
  const retaining = [
    [28.846, 189.312],
    [32.436, 189.084],
    [33.362, 189.339],
    [33.688, 190.511],
    [33.664, 199.936],
    [33.933, 201.52],
    [34.628, 202.379],
    [35.352, 202.898],
    [36.124, 203.131],
  ];
  edging(b, retaining, 0.463);
  for (let i = 1; i < retaining.length; i++)
    b.walls.below(-1.4).add(retaining[i - 1], retaining[i], 0.107, false);
  drape(
    b,
    [
      [33.916, 192.781],
      [36.369, 192.776],
      [36.369, 203.442],
      [35.367, 202.773],
      [34.128, 201.315],
    ],
    0.036,
    t.path,
  );
  const wood = 0x997349;
  for (const z of [194.561, 200.148]) {
    for (const x of [33.567, 36.006]) {
      b.box(x, -1.124, z, 0.163, 2.983, 0.159, wood);
      b.walls.below(0.37).rect(x, z, 0.173, 0.173);
      for (const s of [-1, 1])
        b.box(
          x,
          -0.029,
          z + s * 0.348,
          0.103,
          0.982,
          0.116,
          wood,
          0,
          s * -0.747,
        );
    }
    b.box(34.786, 0.391, z, 3.129, 0.209, 0.161, 0x865630);
  }
  for (const x of [33.565, 36.019])
    b.box(x, 0.512, 197.357, 0.163, 0.211, 6.472, wood);
  for (let j = 0; j < 18; j++)
    b.box(34.79, 0.669, 194.291 + 0.362 * j, 3.226, 0.123, 0.106, 0xb59168);
  for (const [x, z, col] of [
    [27.218, 172.741, 0x28447d],
    [27.931, 173.212, 0x214777],
    [28.699, 173.441, 0x204888],
    [29.569, 173.444, 0x40433f],
    [30.436, 173.471, 0x42554a],
  ])
    bin(b, x, z, -0.164, col);
  // Small mulch rings on the bank and under the trees facing Needles Hall.
  for (const [x, z, r] of [
    [31.558, 167.248, 1.442],
    [32.711, 161.416, 1.612],
    [17.44, 167.74, 1.029],
    [14.73, 183.582, 1.346],
    [11.427, 171.269, 1.133],
    [5.643, 184.522, 1.206],
    [9.642, 187.362, 1.057],
    [17.139, 193.061, 1.389],
    [28.557, 183.988, 1.19],
    [27.499, 192.927, 1.383],
    [28.673, 202.426, 1.283],
    [32.418, 210.179, 1.708],
  ]) {
    const edge = [
      [0.92, 0.18],
      [0.769, 0.669],
      [0.286, 0.873],
      [-0.237, 0.966],
      [-0.651, 0.858],
      [-0.926, 0.439],
      [-1.013, -0.039],
      [-0.863, -0.536],
      [-0.417, -0.833],
      [-0.069, -0.951],
      [0.382, -0.923],
      [0.817, -0.595],
      [0.909, -0.202],
    ];
    drape(
      b,
      edge.map(([a, c]) => [x + r * a, z + r * c]),
      -0.009,
      t.humus,
    );
  }
  // The stone service screen behind the row of bins.
  for (const x of [27.564, 28.835, 30.106, 31.377]) {
    b.box(x, -2.216, 172.17, 1.254, 1.473, 0.204, 0x80786c);
    b.box(x, -1.457, 172.17, 1.265, 0.078, 0.281, 0xacaa9e);
  }
  b.walls.below(-1.42).add([26.937, 172.171], [32.026, 172.171], 0.121);
  // A lamp and two sign poles line the approach from the science paths.
  for (const [x, z] of [
    [17.341, 166.008],
    [16.901, 181.275],
    [25.994, 157.52],
  ]) {
    const y = westGrade(x, z)!;
    b.pole(x, y + 2.239, z, 0.126, 4.492, 0x363536);
    b.pole(x, y + 4.508, z, 0.591, 0.162, 0xefede3);
    b.pole(x, y + 4.61, z, 0.745, 0.113, 0x343434);
    b.walls.below(y + 4.67).add([x, z], [x, z], 0.089);
  }
}
