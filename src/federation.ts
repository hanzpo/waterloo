import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { fed, fedArc, landing, grade } from "./federation-floor.ts";
import { site } from "./site.ts";
import { textures as t, PI } from "./build.ts";

const iron = 0x303035,
  brass = 0x8b744f,
  linen = 0xe3dacc,
  stained = 0x6d4434;
export function federation(b: Build, data: Campus) {
  const { point, floor, quad, slope, box, pole, path, barrier, sign } = site(
    b,
    fed,
    9.88,
  );
  const { path: wing } = site(b, fed, 4.82);
  // The two entrance doors meet at the same crown, with a third set
  // separating the outer vestibule from the long interior ramp.
  path([26.33, 2.47], [28.169, 2.47], [28.169, -1.48]);
  path([28.169, -3.827], [28.169, -5.08], [27.53, -5.08]);
  path([25.197, -5.08], [21.103, -5.08], [21.103, 0.011]);
  path([21.103, 0], [22.919, 0], [22.919, 11.67]);
  path([22.919, 13.775], [22.919, 20.884]);
  path([22.919, 22.999], [22.919, 23.251]);
  path([22.91, 2.378], [23.407, 2.378]);
  path(
    [25.943, 2.378],
    [26.35, 2.378],
    [26.357, 11.87],
  );
  wing([26.357, 11.87], ...fedArc, [21.532, 32.154]);
  wing(
    [21.34, 34.337],
    [21.238, 39.739],
    [19.994, 39.85],
    [19.338, 42.65],
    [9.557, 41.056],
    [-7.734, 37.81],
    [-28.345, 33.246],
  );
  path(
    [-28.345, 33.246],
    [-20.743, -6.95],
    [-11.527, -5.029],
    [-12.054, -2.841],
    [-0.259, 0.022],
    [1.59, 0.022],
  );
  barrier([3.616, 0], [18.977, 0], 0.07);
  path([0.008, 0], [0.008, 20.889]);
  // Stage and risers sit against the short blank wall.
  path(
    [0.011, 5.068],
    [0.853, 5.068],
    [0.853, 3.792],
    [2.844, 3.792],
    [2.844, 19.155],
    [0.853, 19.155],
    [0.853, 18.012],
    [0.011, 18.012],
  );
  path([-0.023, 13.121], [-3.869, 13.121], [-7.737, 33.86], [-7.737, 37.79]);
  path([-6.129, 22.817], [-4.375, 22.817]);
  path([-2.879, 23.02], [2.728, 23.24]);
  path([5.726, 23.228], [5.57, 30.914]);
  wing([-4.144, 23.894], [-4.829, 29.735], [5.537, 31.757], [6.027, 31.849]);
  wing([7.799, 32.022], [15.326, 33.938], [15.673, 30.822]);
  path([17.295, 30.904], [18.543, 31.052], [19.557, 24.876]);
  wing([-7.153, 31.337], [-6.378, 31.487]);
  wing([-4.528, 31.77], [5.382, 33.755], [4.071, 39.893]);
  wing([5.382, 33.755], [16.009, 35.701], [20.994, 35.686]);
  barrier([19.379, 23.239], [21.179, 23.239], 0.075);
  for (const [u, v] of [
    [5.57, 23.245],
    [19.56, 23.98],
    [-4.75, 23.86],
  ])
    barrier([u - 0.38, v], [u + 0.38, v], 0.432);
  for (const [u, v] of [
    [2.628, 23.22],
    [5.631, 23.23],
    [19.4, 23.244],
  ])
    barrier([u, v], [u + 0.612, v], 0.38);
  floor(quad(21.038, 28.14, -5.094, -0.021), landing, t.tile);
  floor(quad(22.925, 28.14, -0.021, 2.541), landing, t.tile);
  slope(
    quad(22.925, 26.388, 2.541, 11.636),
    [landing, landing, grade, grade],
    t.tile,
  );
  floor(quad(0, 22.931, 0.005, 23.238), grade, t.broadloom);
  floor(
    [
      [-0.012, 13.114],
      [-0.012, 23.238],
      [22.933, 23.238],
      [22.934, 11.641],
      [26.355, 11.641],
      ...fedArc,
      [21.229, 39.767],
      [19.998, 39.816],
      [19.322, 42.652],
      [-7.737, 37.81],
      [-7.724, 33.841],
      [-3.879, 13.114],
    ],
    grade,
    t.broadloom,
  );
  // Oval circulation and daylight at the curved reception.
  for (const [u, v] of [
    [27.321, 17.836],
    [29.592, 23.082],
    [27.319, 28.241],
    [23.304, 28.583],
  ]) {
    pole(u, 0.593, v, 0.07, 1.087, iron);
    pole(u, 0.121, v, 0.526, 0.105, iron);
    pole(u, 1.127, v, 0.895, 0.063, stained);
    barrier([u, v], [u, v], 0.446, false);
    b.contact(...point(u, v), 1.44, 1.44, 0.06);
  }
  // Checkerboard parquet in the event photos. Keep the lanes on both
  // sides clear between the foyer, stage and Columbia rooms.
  // The temporary dance floor has square sections with alternating grain.
  const parquet = t.wood.clone();
  parquet.color.setRGB(1.862, 0.842, 0.461);
  parquet.roughness = 0.427;
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 13; i++) {
      const a = 3.222 + (15.463 * i) / 13,
        c = 6.056 + (10.921 * j) / 9;
      const q = quad(
        a + 0.003,
        a + 15.463 / 13 - 0.003,
        c + 0.003,
        c + 10.921 / 9 - 0.003,
      );
      const uv = q.map(([x, z]) => ((i + j) % 2 ? [x, z] : [z, -x]));
      b.face(
        q.map(([u, v]) => {
          const [x, z] = point(u, v);
          return [x, grade + 0.016, z];
        }),
        parquet,
        uv,
        [0, 2, 1, 0, 3, 2],
      );
    }
  for (const v of [6.005, 17.019])
    box(10.947, grade + 0.007, v, 15.663, 0.017, 0.104, iron);
  for (const u of [3.194, 18.724])
    box(u, grade + 0.006, 11.508, 0.09, 0.016, 10.952, iron);
  for (const [u, v] of [
    [5.58, 3.396],
    [9.693, 3.638],
    [13.923, 3.396],
    [17.24, 3.687],
    [6.196, 19.461],
    [10.616, 19.414],
    [15.002, 19.416],
    [20.579, 16.833],
    [20.484, 7.114],
    [8.86, 26.559],
    [14.534, 27.06],
  ]) {
    pole(u, 0.448, v, 1.47, 0.752, linen);
    pole(u, 0.831, v, 1.662, 0.059, 0xfffbec);
    pole(u, 0.912, v, 0.343, 0.104, brass);
    pole(u, 1.072, v, 0.123, 0.218, 0x556544);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        dx = Math.sin(a),
        dz = Math.cos(a);
      box(
        u + dx * 1.118,
        0.568,
        v + dz * 1.118,
        0.408,
        0.094,
        0.404,
        0x48403a,
        a,
      );
      for (const k of [-1, 1]) {
        box(
          u + dx * 1.267 + dz * k * 0.178,
          0.566,
          v + dz * 1.267 - dx * k * 0.178,
          0.024,
          0.977,
          0.028,
          brass,
          a,
        );
        box(
          u + dx * 0.96 + dz * k * 0.174,
          0.313,
          v + dz * 0.96 - dx * k * 0.174,
          0.027,
          0.513,
          0.029,
          brass,
          a,
        );
      }
      for (const y of [0.797, 0.907, 1.021])
        box(u + dx * 1.267, y, v + dz * 1.267, 0.362, 0.031, 0.024, brass, a);
      pole(u + dx * 0.586, 0.878, v + dz * 0.586, 0.24, 0.018, 0xe3dcce);
    }
    barrier([u, v], [u, v], 1.302, false);
    b.contact(...point(u, v), 3.71, 3.71, 0.061);
  }
  // Westmount boardroom table.
  box(-0.516, 0.872, 35.644, 6.18, 0.103, 1.274, stained, -0.193);
  barrier([-3.461, 35.064], [2.434, 36.214], 1.193, false);
  for (let j = -2; j <= 2; j++) {
    const u = -0.516 + j * 1.128,
      v = 35.644 + j * 0.221;
    box(u, 0.479, v, 0.116, 0.79, 1.07, iron, -0.193);
    for (const k of [-1, 1]) {
      box(
        u - 0.188 * k,
        0.548,
        v + 0.966 * k,
        0.542,
        0.097,
        0.493,
        iron,
        -0.193,
      );
      box(
        u - 0.237 * k,
        0.791,
        v + 1.176 * k,
        0.542,
        0.428,
        0.085,
        iron,
        -0.193,
      );
      pole(u - 0.188 * k, 0.296, v + 0.966 * k, 0.064, 0.462, iron);
    }
  }
  sign(22.762, 2.803, 12.696, 2.082, 0.272, -PI / 2, "Foyer    →");
  sign(23.078, 2.817, 12.688, 2.097, 0.265, PI / 2, "MAIN HALL");
  sign(5.579, 2.461, 22.756, 0.749, 0.292, PI, "COLUMBIA");
  sign(21.195, 2.739, 33.276, 1.92, 0.258, -PI / 2 + 0.086, "EXIT", "#255443");
  sign(-4.027, 2.043, 31.784, 1.121, 0.204, -0.197, "Westmount");
  // Ramped sidewalk and cheek walls from the two street paths.
  const side = (a: number[], c: number[], h0: number, h1: number) => {
    const [x, z] = point(...(a as [number])),
      [u, v] = point(...(c as [number]));
    const len = Math.hypot(x - u, z - v);
    b.face(
      [
        [x, 0, z],
        [u, 0, v],
        [u, h1, v],
        [x, h0, z],
      ],
      t.stone,
      [
        [0, 0],
        [len, 0],
        [len, h1],
        [0, h0],
      ],
    );
    barrier(a, c, 0.036, false, Math.max(h0, h1) + 0.75);
  };
  floor(
    [
      [21.06, -7.961],
      [28.479, -7.961],
      [29.043, -5.553],
      [29.043, 0.843],
      [28.321, 2.61],
      [28.14, 2.613],
      [28.14, -5.094],
      [21.05, -5.094],
    ],
    landing,
    t.court,
  );
  slope(
    quad(29.027, 46.26, -4.747, -0.552),
    [landing, 0.031, 0.031, landing],
    t.court,
  );
  // The rail separates the walking surface from a second strip of block paving.
  slope(
    quad(29.027, 46.26, -5.629, -4.747),
    [landing, 0.031, 0.031, landing],
    t.court,
  );
  barrier([29.027, -4.701], [46.155, -4.701], 0.078, false, landing + 0.95);
  side([29.027, -5.629], [46.26, -5.629], landing, 0.031);
  side([29.027, -0.553], [46.26, -0.553], landing, 0.031);
  // Tapered turf meets the long edge. The concrete return keeps the short cut to the doors open.
  slope(
    quad(29.027, 46.26, -0.546, 3.748),
    [landing - 0.016, 0.031, 0.007, 0.019],
    t.grass,
  );
  side([29.027, -0.552], [29.027, 3.748], landing - 0.016, 0.019);
  pole(45.523, 2.331, -4.671, 0.194, 4.529, 0x878377);
  pole(45.523, 4.677, -4.671, 0.307, 0.152, iron);
  pole(45.523, 4.907, -4.671, 0.423, 0.411, 0xf1eddb);
  barrier([45.523, -4.671], [45.524, -4.671], 0.153, true, 5.11);
  // Direction pylon on the outside of the semicircle.
  box(45.062, 1.363, 15.703, 0.167, 2.696, 1.494, iron);
  sign(
    45.159,
    1.931,
    15.703,
    1.446,
    0.671,
    PI / 2,
    "FED",
    "#21232a",
    "#f8da55",
  );
  sign(
    45.167,
    1.464,
    15.703,
    1.446,
    0.282,
    PI / 2,
    "Federation Hall",
    "#21232a",
  );
  box(45.161, 2.62, 15.703, 0.063, 0.185, 1.503, 0xedd141);
  barrier([45.062, 14.962], [45.062, 16.446], 0.119, true, 2.71);
  // Service apron and bin opposite the recessed loading canopy.
  floor(
    [
      [-31.271, 32.218],
      [-27.953, 32.938],
      [-7.236, 37.399],
      [1.377, 39.343],
      [4.799, 47.134],
      [-1.377, 52.534],
      [-20.961, 45.642],
      [-29.752, 39.415],
    ],
    0.037,
    t.road,
  );
  box(-10.984, 0.917, 47.549, 3.123, 1.706, 1.843, 0x28332c, -0.412);
  box(-10.985, 1.807, 47.548, 3.207, 0.181, 1.977, iron, -0.412);
  sign(
    -11.439,
    1.113,
    48.542,
    0.681,
    0.377,
    -0.412,
    "Recycling",
    "#dbd8ce",
    "#2e5149",
  );
  barrier([-12.419, 46.931], [-9.554, 48.172], 0.909, true, 1.9);
  barrier([-24.091, 42.85], [-14.797, 46.948], 0.07, true, 2.14);
  b.contact(...point(-10.984, 47.546), 4.46, 2.913, 0.049, fed.angle - 0.412);

  slope(
    quad(23.037, 29.037, -18.854, -7.956),
    [0.038, 0.038, landing, landing],
    t.court,
  );
  for (const u of [23.037, 29.038])
    side([u, -18.854], [u, -7.956], 0.038, landing);
  side([21.019, -7.953], [21.019, -5.076], landing, landing);
  side([28.391, 2.619], [29.023, 0.836], landing, landing);
  side([29.023, 0.836], [29.023, -0.541], landing, landing);
  side([29.021, -4.761], [29.021, -7.949], landing, landing);
  for (const u of [21.04, 22.703])
    barrier([u, -9.571], [u, -7.934], 0.042, false, 1.39);
  floor(quad(-1.042, 21.032, -2.101, -0.001), 0.027, t.path);
  for (const [u, v, s] of [
    [31.76, 2.217, 0.442],
    [36.86, 4.941, 0.283],
    [30.223, 10.93, 0.989],
    [20.722, 44.915, 0.781],
    [-17.49, 42.35, 0.543],
  ]) {
    data.trees.push([...point(u, v), 0, s]);
  }
}
