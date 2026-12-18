import type { Walls } from "./motion.ts";
import { Build, canvas, PI, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { swivel } from "./davis-reading.ts";
import {
  meetingDoors,
  meetingSeats,
  sideTables,
  spineTables,
} from "./davis-seminar-floor.ts";

const sand = 0xbfa784,
  metal = 0x565352,
  bronze = 0x574234,
  bone = 0xe4ded2,
  ink = 0x24242b;
const right = PI / 2;

function walls(b: Build, w: Walls) {
  // The double doors beside 1826C sit in an inset of the stair wall.
  const [a, c, d] = meetingDoors;
  function wall(
    x: number,
    z: number,
    width: number,
    depth: number,
    finish = sand,
  ) {
    b.box(x, 1.947, z, width, 3.808, depth, finish);
    b.box(x, 0.106, z, width + 0.016, 0.122, depth + 0.018, bronze);
    w.rect(x, z, width, depth);
  }
  const side = (x: number, z1: number, z2: number, col?: number) =>
    wall(x, (z1 + z2) / 2, 0.125, z2 - z1, col);
  wall(188.659, -47.811, 10.963, 0.135);
  side(a.x, -52.674, a.z - a.width / 2, bone);
  side(a.x, a.z + a.width / 2, c.z - c.width / 2, bone);
  side(c.x, c.z + c.width / 2, -35.876, bone);
  for (const z of [-46.54, -40.326]) wall(192.23, z, 3.692, 0.123);
  side(190.377, -46.54, -40.326);
  wall(191.798, -38.845, 4.88, 0.136);
  side(190.377, -38.845, -35.876);
  side(d.x, -38.845, d.z - d.width / 2);
  side(d.x, d.z + d.width / 2, -35.883);
  wall(183.309, -41.853, 0.171, 11.856);
  wall(186.475, -35.978, 6.038, 0.17);
  for (const [x, z] of [
    [183.668, -46.544],
    [183.668, -41.523],
    [183.668, -36.527],
  ]) {
    b.box(x, 1.951, z, 0.52, 3.838, 0.485, 0x867b6b);
    b.box(x, 0.107, z, 0.537, 0.13, 0.511, bronze);
    w.rect(x, z, 0.52, 0.485);
  }
  for (const [i, door] of meetingDoors.entries()) {
    const { x, z, width } = door;
    b.box(x, 3.057, z, 0.129, 1.57, width, i === 2 ? sand : bone);
    b.box(
      x + (i === 2 ? -0.083 : 0.083),
      2.451,
      z,
      0.039,
      0.244,
      0.584,
      0x1d2b38,
    );
    b.sign(
      x + (i === 2 ? -0.106 : 0.106),
      2.451,
      z,
      0.573,
      0.225,
      i === 2 ? -right : right,
      i === 2 ? "1568D" : "1568",
      "#132333",
    );
  }
  // KWLUG's entrance photo has navy jambs, glazed leaves and cream
  // partitions. Keep the washrooms and 1568A closed, with their actual
  // doors distinguished from the public 1568 route.
  for (const [id, z] of [
    ["1569", -45.915],
    ["1570", -40.964],
  ] satisfies [string, number][]) {
    b.box(194.156, 1.142, z, 0.04, 2.193, 1.008, 0x1b304a);
    b.box(194.18, 1.116, z, 0.031, 2.136, 0.898, 0x263b57);
    b.box(194.212, 1.043, z + 0.29, 0.092, 0.032, 0.17, 0xacaba7);
    b.sign(194.205, 1.611, z, 0.245, 0.152, right, id, "#122639");
  }
  b.box(190.453, 1.14, -47.724, 1.009, 2.19, 0.053, 0xafa492);
  b.box(190.453, 1.114, -47.687, 0.899, 2.13, 0.046, 0xe8e4de);
  b.box(190.453, 1.662, -47.66, 0.676, 0.647, 0.018, metal);
  b.box(
    190.453,
    1.662,
    -47.648,
    0.633,
    0.605,
    0.012,
    0x89908d,
    0,
    0,
    0,
    t.painted,
  );
  b.box(
    190.117,
    1.188,
    -47.661,
    0.121,
    0.457,
    0.012,
    0xa3a09b,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(190.453, 0.149, -47.661, 0.879, 0.17, 0.011, 0xa19c96, 0, 0, 0, t.zinc);
  b.sign(189.808, 1.596, -47.734, 0.248, 0.133, 0, "1568A");
  // Brown impact rail, exposed wire moulding and small receptacles.
  {
    const x = 190.231,
      start = -46.48,
      end = -40.372;
    const z = (start + end) / 2,
      len = end - start;
    b.box(x + 0.052, 1.065, z, 0.076, 0.113, len, bronze);
    for (const [h, width] of [
      [0.229, 0.035],
      [2.372, 0.021],
      [3.306, 0.052],
    ])
      b.box(x + 0.061, h, z, width, width, len, 0xe8ded1);
    for (const v of [-45.221, -42.813, -41.566]) {
      b.box(x + 0.051, 0.241, v, 0.069, 0.112, 0.112, 0xe5ddd1);
      for (const s of [-1, 1])
        b.box(x + 0.014, 0.236, v + s * 0.022, 0.009, 0.032, 0.026, metal);
      b.box(x + 0.06, 1.826, v, 0.029, 3.135, 0.029, bone);
    }
    for (const v of [-45.617, -42.533]) {
      b.box(x - 0.032, 2.79, v, 0.226, 0.319, 0.297, bone);
      b.box(x - 0.148, 2.795, v, 0.014, 0.254, 0.229, 0xcbc5b7);
    }
  }
  const blind = t.sidelight.clone();
  blind.emissiveIntensity = 0.492;
  blind.map = canvas(128, 128, (g, w, h) => {
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#7e867e");
    shade.addColorStop(0.41, "#a9bcc7");
    shade.addColorStop(0.87, "#cddbe1");
    shade.addColorStop(1, "#73868a");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#20353827";
    for (const y of [54, 55, 85, 86]) g.fillRect(0, y, w, 1);
    for (const x of [3, 4, 122, 124]) g.fillRect(x, 1, 1, h - 2);
  });
  for (const [x, z, a, width] of [
    [183.421, -44.251, right, 2.327],
    [183.421, -39.222, right, 2.327],
    [186.894, -36.085, PI, 3.543],
  ]) {
    const offset = (d: number): [number, number] => [
      x + Math.sin(a) * d,
      z + Math.cos(a) * d,
    ];
    const casing = (h: number, d: number, y: number, w: number, c: number) => {
      const [u, v] = offset(d);
      b.box(u, y, v, w, h, 0.061, c, a);
    };
    casing(2.385, 0.013, 1.395, width + 0.116, bronze);
    const [u, v] = offset(0.051);
    pane(b, u, 1.427, v, width, 2.263, blind, 0xa0b6c5, a);
    // The roller shades are lowered in the library's photograph.
    casing(0.085, 0.124, 2.573, width + 0.12, bone);
    casing(0.044, 0.117, 0.282, width + 0.055, 0xd4c8ad);
    casing(0.207, 0.15, 0.153, width + 0.128, ink);
  }
}

function av(b: Build, w: Walls) {
  // Teaching wall and rail as seen from the long line of tables.
  const x = 186.896;
  b.box(x, 1.794, -47.697, 2.553, 1.371, 0.074, 0xc6c2bd, 0, 0, 0, t.zinc);
  b.box(x, 1.796, -47.65, 2.495, 1.318, 0.032, 0x353137);
  b.box(x, 1.129, -47.607, 2.557, 0.045, 0.144, 0xb9b5ae, 0, 0, 0, t.zinc);
  b.box(186.954, 0.915, -47.711, 3.729, 0.081, 0.124, bone);
  for (const [offset, c] of [
    [-0.721, 0xe9e3d5],
    [-0.246, 0xb74e31],
    [0.277, 0xe9e3d5],
    [0.636, 0x9d9990],
  ])
    b.box(x + offset, 1.169, -47.563, 0.099, 0.024, 0.032, c);
  b.box(186.788, 3.137, -47.453, 4.16, 0.132, 0.149, bone);
  b.box(186.788, 3.064, -47.453, 4.017, 0.026, 0.036, metal);
  b.box(188.776, 1.741, -47.719, 0.688, 1.012, 0.042, 0x142337);
  b.panel(
    188.776,
    1.741,
    -47.693,
    0.673,
    0.999,
    0,
    (g, width, height) => {
      g.fillStyle = "#142337";
      g.fillRect(0, 0, width, height);
      g.textAlign = "left";
      g.fillStyle = "#f4efe3";
      g.font = "bold 26px Arial";
      for (const [i, line] of [
        "CURIOUS AND",
        "CREATIVE",
        "EMPATHY",
        "TAKE ACTION",
        "WATERLOO",
      ].entries()) {
        g.fillStyle = i === 1 || i === 4 ? "#f7ca2f" : "#f4efe3";
        g.fillText(line, 12, 57 + i * 69, width - 23);
      }
    },
    256,
  );
  b.pole(189.312, 2.217, -47.686, 0.354, 0.064, ink, 0, right);
  b.panel(
    189.312,
    2.217,
    -47.649,
    0.335,
    0.335,
    0,
    (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.fillStyle = "#282c32";
      g.beginPath();
      g.arc(0, 0, 0.49 * w, 0, 2 * PI);
      g.fill();
      g.fillStyle = "#fcf4e1";
      for (let i = 0; i < 12; i++) {
        g.fillRect(-1, -w * 0.429, 2, 7);
        g.rotate(PI / 6);
      }
      g.rotate(PI / 3);
      g.fillRect(-2, -0.287 * h, 4, 0.327 * h);
      g.rotate(-1.927);
      g.fillRect(-1.35, -0.385 * h, 2.7, 0.409 * h);
    },
    128,
  );
  b.box(189.492, 1.579, -47.705, 0.685, 0.249, 0.055, 0x44382d);
  for (const u of [-0.252, 0, 0.252])
    b.box(
      189.492 + u,
      1.619,
      -47.642,
      0.021,
      0.106,
      0.075,
      0xcbc6b6,
      0,
      0,
      0,
      t.zinc,
    );
  b.box(189.031, 0.39, -47.362, 0.421, 0.713, 0.439, 0x66635e);
  b.box(189.031, 0.759, -47.362, 0.441, 0.091, 0.458, ink);
  w.rect(189.031, -47.362, 0.452, 0.458, false);
  b.box(184.598, 0.851, -46.754, 0.961, 0.046, 0.722, 0xb7a27d);
  b.box(184.598, 0.345, -46.754, 0.915, 0.051, 0.659, metal);
  b.box(184.598, 0.518, -46.755, 0.756, 0.292, 0.528, ink);
  for (const dx of [-0.408, 0.408])
    for (const dz of [-0.211, 0.211])
      b.box(184.598 + dx, 0.461, -46.754 + dz, 0.041, 0.763, 0.04, metal);
  b.box(184.598, 1.013, -46.991, 0.052, 0.271, 0.052, ink);
  b.box(184.598, 1.275, -46.993, 0.549, 0.34, 0.06, ink, -0.286);
  b.box(
    184.589,
    1.277,
    -46.958,
    0.516,
    0.305,
    0.014,
    0x3f464f,
    -0.286,
    0,
    0,
    t.painted,
  );
  b.box(184.591, 0.887, -46.619, 0.412, 0.028, 0.152, ink);
  w.rect(184.598, -46.754, 0.984, 0.749, false);
}
function canopy(b: Build) {
  // White pipework and a single deep teal cable tray, intersected by
  // straight fluorescent fittings and the suspended projector frame.
  const turquoise = 0x146566;
  b.box(187.918, 3.124, -41.798, 0.34, 0.109, 11.835, turquoise);
  b.box(183.659, 3.063, -41.856, 0.537, 0.347, 11.928, 0x9e886b);
  for (const [x, r] of [
    [183.946, 0.091],
    [184.075, 0.062],
  ]) {
    b.tube([x, 3.025, -47.411], [x, 3.025, -36.072], r, bone);
    b.tube([x, 3.025, -47.411], [x, 2.672, -47.411], r, bone);
    b.tube([x, 2.672, -47.411], [x, 2.672, -47.753], r, bone);
    for (const z of [-45.773, -42.711, -39.718, -36.723])
      b.box(x, 3.024, z, r + 0.018, r + 0.015, 0.044, metal);
  }
  for (const x of [184.287, 185.96, 189.873])
    b.box(x, 3.626, -41.84, 0.058, 0.063, 11.773, bone);
  for (const z of [-46.66, -42.54, -38.451]) {
    for (const x of [185.358, z > -39 ? 188.581 : 189.578]) {
      const span = x < 188 ? 3.282 : 1.213;
      b.box(x, 3.574, z, span, 0.073, 0.095, metal);
      b.box(x, 3.526, z, span - 0.045, 0.039, 0.074, 0xfbf1dc, 0, 0, 0, t.lit);
      for (const s of [-1, 1])
        b.box(x + 0.394 * span * s, 3.73, z, 0.014, 0.263, 0.014, metal);
    }
    b.box(186.911, 3.313, z - 0.356, 6.86, 0.062, 0.081, metal);
    b.box(187.921, 3.061, z - 0.356, 0.504, 0.031, 0.138, turquoise);
    for (const s of [-1, 1])
      b.box(187.921 + s * 0.22, 3.429, z - 0.356, 0.012, 0.713, 0.012, bronze);
    for (const x of [184.958, 188.563])
      b.pole(x, 3.829, z + 0.973, 0.246, 0.092, metal);
  }
  b.box(186.332, 3.561, -43.112, 0.039, 0.604, 0.033, metal);
  b.box(186.332, 3.311, -43.112, 0.29, 0.046, 0.126, metal);
  b.box(186.332, 3.183, -43.112, 0.428, 0.163, 0.339, bone);
  b.box(186.332, 3.188, -43.287, 0.378, 0.116, 0.021, metal);
  b.pole(186.232, 3.193, -43.322, 0.096, 0.075, ink, 0, right);
  for (const [p, q] of [
    [
      [186.426, 3.266, -43.113],
      [186.603, 3.411, -43.145],
    ],
    [
      [186.603, 3.411, -43.145],
      [186.563, 3.764, -43.184],
    ],
    [
      [186.563, 3.764, -43.184],
      [186.327, 3.792, -43.172],
    ],
    [
      [190.242, 2.849, -45.584],
      [190.255, 2.807, -45.12],
    ],
    [
      [190.255, 2.807, -45.12],
      [190.287, 3.053, -45.028],
    ],
  ])
    b.tube(p, q, 0.017, ink);
}
function conference(b: Build, w: Walls) {
  const chair = swivel(true);
  function table(x: number, z: number, a = 0, len = 1.824) {
    b.box(x, 0.79, z, len, 0.032, 0.747, 0xc8b692, a);
    b.box(x, 0.764, z, len - 0.012, 0.022, 0.739, bronze, a);
    for (const s of [-1, 1]) {
      const u = x + (len / 2 - 0.17) * s * Math.cos(a),
        v = z - (len / 2 - 0.17) * s * Math.sin(a);
      b.box(u, 0.419, v, 0.063, 0.684, 0.05, metal, a);
      b.box(u, 0.098, v, 0.058, 0.056, 0.623, metal, a);
      for (const t of [-1, 1])
        b.box(
          u + 0.233 * t * Math.sin(a),
          0.071,
          v + 0.233 * t * Math.cos(a),
          0.052,
          0.049,
          0.063,
          ink,
          a,
        );
    }
  }
  for (const z of sideTables) {
    table(184.946, z - 0.376);
    table(184.946, z + 0.376);
    w.rect(184.926, z, 2.338, 2.431, false);
  }
  for (const z of spineTables) table(187.926, z, right, 1.523);
  w.rect(188.195, -42.6585, 1.371, 6.111, false);
  table(186.667, -47.266, 0, 1.416);
  table(188.092, -47.266, 0, 1.416);
  w.rect(187.379, -47.266, 2.838, 0.756, false);
  for (const seat of meetingSeats) {
    const { x, z, angle } = seat;
    chair(b, x, z, angle + PI, 0xffffff);
    b.contact(x, z, 0.845, 0.873, 0.055, angle);
    w.add([x, z], [x, z], 0.292, false);
  }
}
export function seminarRoom(world: Build) {
  const b = new Build(Infinity);
  const w = world.walls;
  walls(b, w);
  canopy(b);
  av(b, w);
  conference(b, w);
  const room = b.finish();
  room.name = "DC 1568";
  room.userData.center = room.position.clone().set(187, 1.23, -42.097);
  room.userData.range = 52;
  world.group.add(room);
  // Turning left at this blade leads into the narrow run of library
  // carrels. The two doors are at its far end, beyond the washrooms.
  const x = 200.446,
    z = -95.435;
  world.box(x, 2.746, z, 0.079, 0.497, 1.689, 0x342d25);
  for (const side of [-1, 1])
    world.pole(x, 3.501, z + side * 0.564, 0.019, 1.054, metal);
  world.panel(
    x + 0.041,
    2.746,
    z,
    1.681,
    0.485,
    right,
    (g, width, h) => {
      g.fillStyle = "#393129";
      g.fillRect(0, 0, width, h);
      g.fillStyle = "#e9dfcc";
      g.fillRect(0, 0, 81, h);
      g.fillStyle = "#332b20";
      g.font = "bold 63px Arial";
      g.fillText("←", 8, h * 0.691);
      g.fillStyle = "#fff4e1";
      g.font = "bold 34px Arial";
      for (const [i, line] of [
        "MEETING ROOM 1568",
        "STUDY ROOMS M & N",
        "WASHROOMS",
      ].entries())
        g.fillText(line, 98, 41 + 44 * i, width - 111);
    },
    512,
  );
}
