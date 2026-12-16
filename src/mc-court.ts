// The two glazed pairs at the south end of the fifth-floor court are
// closed. Reading from 5821 the student sees the coloured centre screen
// first, then the paving and seating outside the grad lounge.
import type { World } from "./world.ts";
import { Build, PI, textures as t } from "./build.ts";
import { Vector3, MeshStandardMaterial, DoubleSide } from "three";
import { mcGrid, fifth } from "./mc-grid.ts";
import { visionGlass } from "./vision-glass.ts";

const steel = 0x505355,
  limestone = 0xc8c2b7,
  mullion = 0xa4a49d,
  anodised = 0x555654;
const pole = (
  b: Build,
  x: number,
  y: number,
  z: number,
  d: number,
  h: number,
  c: number,
) => b.pole(x, y, z, d, h, c, 0, 0, 0, t.zinc);

function paving(b: Build) {
  const gravel = t.ballast.clone();
  gravel.color.setHex(0x989697);
  gravel.userData.scale = 1.347;
  const limestonePaving = t.bridgePaving.clone();
  limestonePaving.color.setRGB(1.816, 2.03, 2.364);
  limestonePaving.userData.scale = 2.319;
  limestonePaving.roughness = 0.831;
  const terrace = [
    [-3.251, -5.781],
    [-0.398, -5.781],
    [2.783, -1.586],
    [2.783, 2.329],
    [-0.398, 6.475],
    [-3.251, 6.475],
  ];
  b.floor(
    [
      [-3.251, -10.154],
      [17.828, -10.154],
      [17.828, 10.897],
      [-3.251, 10.897],
      ...terrace.slice().reverse(),
    ],
    -0.069,
    gravel,
  );
  b.floor(terrace, 0.003, limestonePaving);
  for (let i = 1; i < terrace.length; i++)
    b.wall(terrace[i], terrace[i - 1], -0.069, 0.072, t.stone);
  // The exposed north terrace uses loose powder-coated tables and
  // slatted chairs. Keep the opening from the swing door clear.
  for (const [u, v] of [
    [-0.811, -2.431],
    [-1.383, 3.134],
  ]) {
    b.box(u, 0.747, v, 1.103, 0.043, 1.571, 0x666863);
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        b.box(
          u + side * 0.491,
          0.356,
          v + end * 0.718,
          0.041,
          0.726,
          0.039,
          steel,
        );
        const x = u + side * 0.885,
          z = v + end * 0.403;
        b.box(x, 0.426, z, 0.465, 0.049, 0.477, 0x34393b);
        for (const y of [0.527, 0.636, 0.745])
          b.box(
            x + side * 0.226,
            y,
            z,
            0.037,
            0.071,
            0.457,
            0x3b4141,
            0,
            0,
            side * 0.042,
          );
        for (const edge of [-0.214, 0.214]) {
          b.box(x + side * 0.209, 0.397, z + edge, 0.029, 0.794, 0.029, steel);
          b.box(x - side * 0.185, 0.224, z + edge, 0.028, 0.448, 0.031, steel);
        }
      }
  }
}

function sculpture(b: Build) {
  // The Faculty film shows a low centre joint, then a long shallow
  // sweep and a much tighter return at the high red end. A capped
  // extrusion keeps both sides legible through the opposite doors.
  const yellow = new MeshStandardMaterial({ color: 0xeeb63b, roughness: 0.48 });
  const red = new MeshStandardMaterial({ color: 0xda3d4d, roughness: 0.424 });
  const top = new MeshStandardMaterial({
    color: 0xabaaa2,
    side: DoubleSide,
    roughness: 0.431,
  });
  const centre = 0.392;
  const profile = [
    [0.226, 0.742],
    [1.554, 0.806],
    [2.885, 0.892],
    [4.208, 1.064],
    [5.551, 1.317],
    [6.233, 1.512],
    [6.927, 1.757],
    [7.238, 1.912],
    [7.572, 2.109],
    [7.91, 2.351],
    [8.207, 2.632],
    [8.446, 2.94],
  ];
  for (const side of [-1, 1]) {
    const panel = side > 0 ? red : yellow;
    for (let i = 1; i < profile.length; i++) {
      const [p, y] = profile[i - 1],
        [q, h] = profile[i];
      const l = centre + p * side,
        r = centre + q * side;
      const start = 7.253,
        end = 7.331;
      const back = [
        [end, 0.096, l],
        [end, 0.096, r],
        [end, h, r],
        [end, y, l],
      ];
      const face = back.map(([, y, v]) => [start, y, v]);
      const uv = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
      b.face(side > 0 ? face : face.reverse(), panel, uv);
      b.face(side > 0 ? back.reverse() : back, panel, uv);
      b.face(
        [
          [start, y, l],
          [end, y, l],
          [end, h, r],
          [start, h, r],
        ],
        top,
        uv,
      );
    }
    b.box(7.291, 0.017, centre + side * 4.355, 0.23, 0.162, 8.29, anodised);
    b.box(7.292, 0.409, centre + side * 0.22, 0.096, 0.664, 0.038, mullion);
    b.box(7.292, 1.496, centre + side * 8.446, 0.085, 2.931, 0.051, mullion);
  }
  b.box(7.29, 0.098, centre, 0.349, 0.248, 0.383, anodised);
  pole(b, 7.292, 1.219, centre, 0.061, 2.412, mullion);
  b.box(7.29, 1.282, centre, 0.177, 0.617, 0.227, 0x547e73);
}

function doors(b: Build, v: number, sign: number, glass: MeshStandardMaterial) {
  const l = 16.089,
    r = 17.828;
  b.box((l + r) / 2, 2.819, v, r - l, 0.54, 0.175, limestone);
  b.box((l + r) / 2, 2.495, v, r - l, 0.119, 0.139, steel);
  b.box((l + r) / 2, 2.187, v, r - l, 0.124, 0.139, steel);
  b.box((l + r) / 2, 0.009, v, r - l, 0.018, 0.167, steel);
  for (const u of [l + 0.033, r - 0.033])
    b.box(u, 1.266, v, 0.066, 2.532, 0.146, anodised);
  for (const side of [-1, 1]) {
    const u = (l + r) / 2 + side * 0.403;
    b.box(u, 0.112, v, 0.797, 0.191, 0.062, mullion);
    b.box(u, 2.061, v, 0.797, 0.111, 0.062, mullion);
    for (const j of [-1, 1])
      b.box(u + j * 0.354, 1.105, v, 0.088, 1.795, 0.062, mullion);
    b.box(u, 1.006, v, 0.653, 0.122, 0.061, mullion);
    b.box(u, 1.019, v + sign * 0.061, 0.554, 0.069, 0.071, steel);
    b.box(u, 1.019, v + sign * 0.104, 0.578, 0.037, 0.025, mullion);
    const x = u - side * 0.291;
    for (const y of [0.896, 1.211])
      b.box(x, y, v - sign * 0.072, 0.025, 0.024, 0.098, steel);
    pole(b, x, 1.052, v - sign * 0.119, 0.034, 0.334, steel);
    b.box(
      u + side * 0.196,
      2.073,
      v + sign * 0.071,
      0.258,
      0.078,
      0.086,
      steel,
    );
    // One pane per leaf. The rails mask the interior of the glass.
    b.wall([u - 0.327, v], [u + 0.327, v], 0.205, 1.808, glass);
  }
  b.wall([l + 0.065, v], [r - 0.065, v], 2.246, 0.201, glass);
}

function envelope(b: Build) {
  const glass = visionGlass(t.atrium, "MC south vision");
  const inside = t.insideGlass.clone();
  inside.opacity = 0.156;
  const north = -10.154,
    south = 10.897;
  // Each ring of rooms has a different window spacing. The upper fins
  // and head are in MC.blend, the lower screens attach below them.
  for (const [v, dir] of [
    [north, -1],
    [south, 1],
  ]) {
    b.box(6.419, 0.285, v, 19.34, 0.664, 0.127, limestone);
    b.box(6.419, 2.79, v, 19.34, 0.624, 0.129, limestone);
    b.box(6.419, 2.443, v, 19.34, 0.073, 0.174, anodised);
    b.box(6.419, 0.621, v, 19.34, 0.045, 0.173, anodised);
    const breaks = [
      -3.25, -1.794, -0.333, 1.147, 2.62, 4.099, 5.594, 7.056, 8.546, 10.034,
      11.507, 12.98, 14.439, 16.089,
    ];
    for (const x of breaks) b.box(x, 1.518, v, 0.061, 1.834, 0.079, steel);
    b.wall(
      [dir < 0 ? -3.25 : 16.089, v],
      [dir < 0 ? 16.089 : -3.25, v],
      0.623,
      1.791,
      t.windows,
    );
    doors(b, v, dir, inside);
  }
  b.box(17.861, 0.287, 0.371, 0.076, 0.684, 21.045, limestone);
  b.box(17.861, 2.78, 0.371, 0.076, 0.647, 21.045, limestone);
  b.wall([17.839, north], [17.839, south], 0.623, 1.844, t.windows);
  for (const v of [
    -10.143, -8.673, -7.134, -5.53, -4.024, -2.562, -1.079, 0.394, 1.891, 3.381,
    4.869, 6.333, 7.846, 9.369, 10.879,
  ])
    b.box(17.808, 1.54, v, 0.102, 1.846, 0.062, steel);
  for (const height of [0.632, 2.463])
    b.box(17.794, height, 0.371, 0.086, 0.054, 21.032, anodised);

  // The flanking 5417 and 5479 windows start behind a short return.
  const u = -3.251;
  for (const [l, r] of [
    [north, -5.781],
    [6.433, south],
  ]) {
    const d = r - l,
      v = (l + r) / 2;
    b.box(u, 0.303, v, 0.128, 0.727, d, limestone);
    b.box(u, 2.806, v, 0.128, 0.631, d, limestone);
    b.box(u, 0.682, v, 0.186, 0.066, d, anodised);
    b.box(u, 2.46, v, 0.174, 0.076, d, anodised);
    for (const z of [l + 0.032, l + d / 3, l + (d * 2) / 3, r - 0.032])
      b.box(u, 1.568, z, 0.09, 1.781, 0.061, steel);
    b.wall([u, r], [u, l], 0.688, 1.771, glass);
  }
  b.box(u, 2.847, 0.391, 0.151, 0.474, 12.118, limestone);
  b.box(u, 2.598, 0.391, 0.144, 0.069, 12.062, anodised);
  for (const v of [
    -5.262, -3.807, -2.266, -0.821, 0.042, 1.014, 2.623, 4.284, 6.207,
  ])
    b.box(u, 1.302, v, 0.127, 2.604, 0.067, mullion);
  for (const [l, r] of [
    [-5.278, 0.042],
    [1.014, 6.23],
  ]) {
    b.box(u, 0.146, (l + r) / 2, 0.128, 0.319, r - l, limestone);
    b.wall([u, r], [u, l], 0.298, 2.274, inside);
  }
  for (const v of [0.107, 0.951])
    b.box(u, 1.072, v, 0.071, 2.117, 0.094, mullion);
  for (const [y, h] of [
    [0.118, 0.212],
    [1.018, 0.114],
    [2.097, 0.137],
  ])
    b.box(u, y, 0.529, 0.079, h, 0.771, mullion);
  b.wall([u, 0.914], [u, 0.14], 0.108, 2.567, inside);
  b.box(u - 0.087, 2.106, 0.259, 0.091, 0.085, 0.254, steel);
  b.box(u - 0.073, 1.012, 0.814, 0.118, 0.225, 0.099, anodised);
}

function lounge(b: Build) {
  // Only the part of the closed 5511 lounge seen through the glazing.
  // The sinks and island are at the locations marked on the plan.
  b.box(-13.577, 1.569, 0.357, 0.052, 3.073, 11.331, limestone);
  b.box(-8.905, 1.391, -5.239, 9.186, 2.779, 0.075, 0xcebca5);
  for (const x of [-12.88, -11.524, -10.19, -8.826, -7.442]) {
    b.box(x, 0.45, -4.901, 1.322, 0.876, 0.598, 0xa9a398);
    b.box(x, 2.057, -5.018, 1.321, 0.749, 0.433, 0xc1bfb3);
    b.box(x, 0.925, -4.882, 1.345, 0.048, 0.676, 0xe0dac8);
  }
  b.box(-12.738, 1.529, -2.655, 1.384, 3.058, 3.184, 0xa3a09c);
  b.box(-10.618, 0.445, -0.15, 1.187, 0.913, 1.748, 0xc7c2b3);
  b.box(-10.618, 0.944, -0.15, 1.29, 0.082, 1.871, 0xe0dbc9);
  b.box(-10.482, 1.161, -0.609, 0.315, 0.373, 0.365, 0x373535);
  b.box(-7.456, 0.523, -1.759, 1.049, 1.029, 3.525, 0xbdb29c);
  b.box(-7.456, 1.071, -1.759, 1.21, 0.083, 3.674, 0xd3cbbd);
  b.box(-5.897, 1.338, 0.165, 2.278, 2.676, 0.142, 0x7f7c78);
  b.box(-10.091, 1.714, 1.821, 6.791, 2.459, 0.061, 0xb0bab8);
  for (const x of [-9.567, -6.471]) {
    b.pole(x, 0.754, 3.924, 1.449, 0.061, 0xe4e1d1);
    pole(b, x, 0.379, 3.924, 0.14, 0.709, steel);
    for (const side of [-1, 1])
      for (const dir of [-1, 1]) {
        const u = x + side * 0.804,
          v = 3.924 + dir * 0.549;
        b.box(u, 0.425, v, 0.564, 0.099, 0.462, 0x354844);
        b.box(u + side * 0.212, 0.666, v, 0.101, 0.493, 0.48, 0x354844);
        pole(b, u, 0.213, v, 0.082, 0.413, mullion);
      }
  }
  for (const [v, d] of [
    [-2.78, 4.309],
    [3.604, 4.527],
  ]) {
    b.box(-3.797, 0.441, v, 0.938, 0.771, d, 0x42413c);
    b.box(-4.081, 0.746, v, 0.72, 0.061, d - 0.123, 0xe6e0da);
    for (const z of [v - 1.028, v + 0.099, v + 1.047]) {
      b.box(-4.832, 0.433, z, 0.436, 0.068, 0.435, 0xb5bca1);
      b.box(-5.062, 0.602, z, 0.072, 0.324, 0.411, 0x9aaf76);
      pole(b, -4.832, 0.21, z, 0.113, 0.42, steel);
    }
  }
  for (const v of [-2.041, 3.607]) {
    for (const x of [-8.367, -6.456])
      b.box(x, 2.708, v, 0.119, 0.231, 3.23, 0xe9be88);
    for (const z of [-1.581, 1.581])
      b.box(-7.414, 2.708, v + z, 1.873, 0.231, 0.117, 0xe9be88);
  }
}
export function installCourt(world: any) {
  const b = new Build(Infinity);
  paving(b);
  sculpture(b);
  envelope(b);
  lounge(b);
  const group = b.finish();
  group.name = "MC Fifth court";
  group.rotation.y = mcGrid.angle;
  group.position.set(60.38, fifth, -101.58);
  const y = fifth + (world.datum ?? 0);
  group.userData.center = new Vector3(60, y + 3, -101.58);
  group.userData.range = 53;
  group.userData.eyeMin = y - 0.58;
  world.group.add(group);
}
