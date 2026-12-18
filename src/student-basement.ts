import { rectangle } from "./plan.ts";
import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { PI, textures as t } from "./build.ts";
import { westApproach } from "./student-floor.ts";
import { partition, taskLight, frame, chalk, white } from "./student-room.ts";
import { service } from "./student-stalls.ts";
import {
  spot,
  ceiling,
  limestone,
  lowerHeaders,
  privateLeaf,
  fixedLight,
  whiteMetal,
  plaque,
} from "./student-lower-room.ts";
import { workshop, thriftDisplay } from "./student-workshop.ts";
import { lowerAtrium } from "./student-lower-atrium.ts";

const east = PI / 2;
const navy = 0x424e5c;
const rubber = 0x252426;
const alloy = 0xb6b0a6;

function bikeCentre(b: Build) {
  b.box(-15.668, 1.075, 23.682, 0.707, 0.099, 1.815, 0xae8860);
  b.box(-15.659, 0.494, 23.682, 0.59, 0.966, 1.744, frame);
  b.walls.rect(-15.668, 23.682, 0.702, 1.827);
  b.sign(
    -15.141,
    2.612,
    23.67,
    1.381,
    0.228,
    -east,
    "BIKE CENTRE",
    "#163430",
    "#f4d655",
  );
  b.box(-15.058, 1.779, 23.679, 0.066, 1.236, 1.923, 0xc9c7be);
  const rim = new T.TorusGeometry(0.296, 0.021, 5, 26);
  const bead = new T.TorusGeometry(0.274, 0.01, 4, 26);
  for (const z of [23.19, 24.16]) {
    b.shape(rim, -15.209, 1.533, z, 1, 1, 1, rubber, east);
    b.shape(bead, -15.209, 1.533, z, 1, 1, 1, alloy, east);
    b.pole(-15.21, 1.533, z, 0.063, 0.101, alloy, 0, 0, east);
    for (let i = 0; i < 7; i++)
      b.box(-15.209, 1.533, z, 0.004, 0.552, 0.004, alloy, 0, (i * PI) / 7);
  }
  const tube = ([z, y]: number[], [r, h]: number[], d = 0.034, c = 0x315365) =>
    b.tube([-15.244, y, z], [-15.244, h, r], d, c);
  const seat = [23.461, 1.976],
    crank = [23.581, 1.472],
    stem = [24.003, 1.978];
  tube([23.19, 1.533], seat, 0.017);
  tube([23.19, 1.533], crank, 0.018);
  tube(crank, seat);
  tube(seat, stem);
  tube(crank, [24.042, 1.861], 0.046);
  tube(stem, [24.16, 1.533], 0.024, rubber);
  tube(seat, [23.428, 2.098], 0.023, alloy);
  tube(stem, [23.985, 2.107], 0.029, alloy);
  b.box(-15.245, 2.119, 23.445, 0.126, 0.046, 0.205, rubber);
  b.pole(-15.245, 2.107, 23.985, 0.03, 0.342, rubber, 0, 0, east);
  b.pole(-15.278, 1.472, 23.581, 0.166, 0.024, alloy, 0, 0, east);
  for (const z of [23.091, 23.238, 23.443]) {
    b.pole(-15.625, 1.23, z, 0.106, 0.206, rubber);
    b.pole(-15.625, 1.342, z, 0.089, 0.024, 0xccae5e);
  }
}

function vestibule(b: Build) {
  // WUSA's route from the service drive. The right side of 0501 is
  // a convector, the opposite side is painted concrete block.
  for (const [v, c] of [
    [20.494, 0xd4d2c6],
    [22.716, navy],
  ]) {
    b.box(-17.46, 1.556, v, 4.99, 3.112, 0.156, c);
    b.box(-17.46, 0.066, v, 4.99, 0.131, 0.198, 0x71706c);
  }
  b.wall([-19.897, 20.577], [-14.961, 20.577], 0.12, 2.178, limestone());
  b.box(-17.393, 0.51, 22.553, 3.45, 0.998, 0.195, 0xcec7b6);
  for (const y of [0.139, 0.876])
    for (const u of [-18.251, -16.549]) {
      b.box(u, y, 22.451, 1.498, 0.096, 0.014, 0x8c877a);
      for (const dh of [-0.024, 0.013])
        b.box(u, y + dh, 22.439, 1.494, 0.016, 0.013, 0xc7c1b2);
    }
  b.box(-17.458, 2.367, 21.611, 5.008, 0.143, 2.178, chalk);
  b.box(
    -17.469,
    0.012,
    21.617,
    3.655,
    0.018,
    1.868,
    0x514941,
    0,
    0,
    0,
    t.broadloom,
  );
  b.box(-19.842, 2.702, 21.609, 0.237, 0.954, 2.274, 0xc7c8bd);
  b.box(-19.842, 2.702, 23.662, 0.235, 0.954, 2.146, 0xc7c8bd);
  b.box(-14.936, 1.568, 23.011, 0.179, 3.136, 0.693, chalk);
  b.box(-13.136, 1.572, 23.316, 3.671, 3.144, 0.178, chalk);
  b.box(-14.936, 1.559, 19.946, 0.17, 3.118, 1.199, chalk);
  b.box(-17.466, 1.544, 19.482, 5.017, 3.088, 0.307, 0xc7c8bd);
  for (const u of [-18.627, -15.596]) {
    spot(b, u, 2.288, 21.611);
    spot(b, u, 2.997, 23.663);
  }
  b.pole(-16.56, 1.065, 20.592, 0.118, 0.027, alloy, 0, east);
  b.pole(-16.56, 1.065, 20.612, 0.086, 0.017, 0x495b77, 0, east);
  bikeCentre(b);
  workshop(b);
  // Nine columns, three tiers. The open orange door breaks the line
  // just before the service leaf, as seen from the inner pair.
  b.box(-11.615, 1.003, 20.055, 0.533, 2.006, 2.976, 0x303538);
  b.walls.rect(-11.615, 20.055, 0.533, 2.976);
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 3; k++) {
      const v = 18.742 + 0.329 * j,
        y = 0.413 + 0.623 * k,
        open = j === 7 && k === 1;
      const x = open ? -12.025 : -11.901,
        z = open ? v + 0.119 : v;
      const a = open ? 1.261 : 0;
      b.box(x, y, z, 0.044, 0.607, 0.316, j % 2 ? 0xdf6429 : 0x465569, a);
      b.box(
        open ? -12.133 : -11.936,
        y + 0.063,
        z - 0.094 * Math.cos(a),
        0.026,
        0.149,
        0.047,
        0x272631,
        a,
      );
      b.box(
        open ? -12.148 : -11.951,
        y + 0.071,
        z - 0.094 * Math.cos(a),
        0.014,
        0.064,
        0.031,
        alloy,
        a,
      );
    }
  b.box(-11.481, 2.533, 20.253, 0.226, 1.082, 5.412, navy);
  privateLeaf(b, -11.406, 22.342, -east, 0.937, 0x777e85);
  for (const x of [-14.344, -13.365])
    privateLeaf(b, x, 23.23, PI, 0.938, 0x8f9092);
  b.box(-13.092, 2.488, 20.596, 3.44, 0.149, 5.51, chalk);
  for (const z of [18.924, 22.032]) spot(b, -13.29, 2.416, z);
}

function cibc(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  // Walk into the tiled ATM alcove. Its red reveal is set behind the
  // glass bank partition on the far side of the 0106 shopfront.
  b.floor(rectangle(-8.141, -4.193, -5.063, 1.884), 0.011, t.quartz);
  b.floor(rectangle(-8.042, 2.031, -4.701, 8.013), 0.011, t.quartz);
  partition(b, [-5.028, 1.921], [-8.14, 1.921], ceiling, 0xd7cdbe);
  fixedLight(b, [-8.136, 1.97], [-8.136, 8.123], alloy, 5, 0.157);
  b.box(-6.132, 1.289, 4.425, 0.796, 2.585, 4.963, 0xa98260);
  b.box(-6.157, 0.531, 6.382, 1.422, 1.061, 1.431, 0xece6d8);
  b.box(-6.157, 1.087, 6.382, 1.539, 0.057, 1.51, 0x9b744f);
  b.box(-8.253, 2.473, -1.194, 5.491, 0.157, 6.063, chalk);
  b.box(-7.419, 2.104, -4.035, 2.339, 0.429, 0.156, 0x80142b);
  b.sign(-7.06, 2.109, -3.91, 1.026, 0.228, 0, "Deposit and Cash", "#84142a");
  b.box(-9.632, 2.473, 5.077, 2.721, 0.157, 6.442, chalk);
  for (const y of [-2.894, 0.33, 3.464, 6.682]) spot(b, -9.494, 2.385, y);
  for (const x of [-7.028, -5.792]) {
    b.box(x, 1.138, -4.021, 1.204, 2.276, 0.217, 0x80142b);
    b.box(x, 0.992, -3.799, 0.917, 1.946, 0.276, 0x460f1c);
    b.box(x, 1.277, -3.583, 0.798, 1.198, 0.295, 0x383437);
    b.box(x, 1.294, -3.398, 0.711, 0.618, 0.168, 0x83898a, 0, -0.094);
    b.box(x - 0.064, 1.339, -3.302, 0.478, 0.372, 0.032, 0x1c2028, 0, -0.094);
    b.box(x - 0.064, 1.339, -3.278, 0.424, 0.307, 0.024, 0x61839a, 0, -0.094);
    b.box(x, 0.939, -3.263, 0.909, 0.057, 0.451, 0xcfb893);
    b.box(x + 0.131, 0.987, -3.194, 0.137, 0.037, 0.184, 0x4c4744);
    b.box(x + 0.289, 1.276, -3.297, 0.076, 0.037, 0.077, 0x315548);
    b.sign(x, 1.735, -3.416, 0.648, 0.203, 0, "CIBC", "#921438");
    b.walls.rect(x, -3.658, 1.003, 0.976);
    b.contact(x, -3.419, 1.538, 1.887, 0.024);
  }
  add(2, -7.028, -3.136, 0, 0, 1.135);
}

function thrift(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  const ink = 0x35424e;
  partition(b, [-16.47, -10.641], [-11.001, -10.641], ceiling, 0xdec991);
  partition(b, [-16.47, -0.054], [-10.83, -0.054], ceiling, 0xeae6da);
  partition(b, [-11.001, -10.753], [-11.001, -6.552], ceiling, chalk);
  partition(b, [-11.001, -4.544], [-11.001, -0.054], ceiling, chalk);
  // The shutter rolls into the box over the short north-facing entrance.
  b.box(-11.003, 2.715, -5.55, 0.19, 0.906, 2.114, 0xb9b8b0);
  for (const y of [2.25, 2.302, 2.354, 2.406])
    b.box(-11.001, y, -5.551, 0.213, 0.037, 2.096, alloy);
  b.sign(
    -10.884,
    2.656,
    -5.55,
    1.892,
    0.31,
    east,
    "WUSA THRIFT",
    "#e9c851",
    "#30373b",
  );
  b.floor(rectangle(-16.405, -10.597, -11.08, -0.149), 0.012, t.broadloom);
  const garments = [
    0xc8a586, 0x59304c, 0x485662, 0x35716e, 0x44494a, 0xe0d5c6, 0x703e24,
    0x6c7988, 0xbdb18a,
  ];
  const rack = (u: number, v: number, reverse: boolean) => {
    for (const sign of [-1, 1]) {
      const z = v + sign * 0.826;
      b.pole(u, 0.762, z, 0.039, 1.52, alloy);
      b.box(u, 0.102, z, 0.71, 0.047, 0.086, ink);
    }
    b.pole(u, 1.519, v, 0.041, 1.736, alloy, 0, east);
    for (let i = 0; i < 9; i++) {
      const z = v + (i - 4) * 0.169,
        lean = [0.052, -0.129, 0.06, -0.012][i % 4];
      const colour = garments[reverse ? 8 - i : i],
        length = [0.677, 0.731, 0.83, 0.991][i % 4];
      b.box(u, 1.463, z, 0.014, 0.133, 0.019, alloy);
      b.box(u, 1.367 - length / 2, z, 0.443, length, 0.08, colour, lean);
      for (const sign of [-1, 1])
        b.box(
          u + sign * 0.216,
          1.22,
          z,
          0.153,
          0.307,
          0.087,
          colour,
          lean,
          0,
          sign * 0.402,
        );
    }
    b.contact(u, v, 1.27, 2.183, 0.024);
    b.walls.rect(u, v, 0.629, 1.646, false);
  };
  rack(-15.641, -8.59, false);
  rack(-15.641, -5.916, true);
  rack(-12.944, -2.622, false);
  b.box(-13.877, 0.497, -8.786, 2.113, 0.924, 0.761, 0xbe9d6b);
  b.box(-13.877, 0.987, -8.786, 2.174, 0.058, 0.804, 0xead8bf);
  b.box(-14.281, 1.194, -8.782, 0.369, 0.358, 0.169, ink, -0.11);
  b.walls.rect(-13.877, -8.786, 2.17, 0.808);
  add(1, -13.877, -8.341, 0, 0, 1.027);
  thriftDisplay(b);
  for (const v of [-8.28, -5.483, -2.58])
    taskLight(b, -13.438, 2.884, v, 1.627);
}

function physiotherapy(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  // The cross-passage 0502 turns past the clinic's recessed single leaf.
  partition(b, [-7.914, -12.945], [-7.914, -15.756], ceiling, chalk);
  partition(b, [-7.914, -12.945], [1.372, -12.945], ceiling, chalk);
  partition(b, [1.372, -12.945], [1.372, -15.735], ceiling, chalk);
  partition(b, [1.372, -15.735], [2.982, -15.735], ceiling, chalk);
  partition(b, [2.982, -15.735], [2.982, -13.835], ceiling, whiteMetal);
  partition(b, [2.982, -12.729], [2.982, -11.695], ceiling, whiteMetal);
  privateLeaf(b, -3.626, -11.785, PI, 0.865, 0xdebd31);
  b.sign(2.819, 2.171, -14.643, 1.52, 0.197, -east, "PHYSIOTHERAPY", "#385765");
  plaque(b, 2.844, 1.432, -14.229, -east, "0108", "Campus\nPhysio");
  b.box(5.915, 1.568, -15.606, 0.175, 3.136, 6.297, 0x708b8f);
  b.box(5.657, 0.545, -15.372, 0.786, 1.081, 2.782, 0xb69167);
  b.box(5.606, 1.123, -15.372, 0.864, 0.072, 2.853, 0xe4ddce);
  b.box(5.451, 1.317, -14.817, 0.206, 0.365, 0.447, frame);
  b.walls.rect(5.632, -15.372, 0.876, 2.862);
  b.walls.add([5.915, -18.861], [5.915, -12.444], 0.084);
  b.box(4.962, 1.58, -12.414, 2.044, 3.16, 0.153, chalk);
  b.walls.add([4.007, -12.414], [5.982, -12.414], 0.08);
  partition(b, [2.918, -15.848], [2.918, -18.83], ceiling, whiteMetal);
  for (const u of [-7.216, -4.105, -1.005, 2.033])
    taskLight(b, u, 2.903, -12.266, 1.283);
  for (const v of [-14.345, -16.982]) taskLight(b, 4.582, 2.921, v, 1.56);
  add(3, 5.143, -15.269, -east, 0, 0.931);
}

function corridor(b: Build) {
  // Navy reveals, white block infill and the two yellow cupboard doors
  // on the kink in the route from the Bike Centre to Imprint.
  partition(b, [-14.892, 19.413], [-14.892, 5.952], ceiling, chalk);
  partition(b, [-14.892, 5.952], [-14.892, -0.054], ceiling, chalk);
  partition(b, [-14.892, 5.952], [-11.001, 5.952], ceiling, chalk);
  partition(b, [-11.001, 5.952], [-11.001, -0.054], ceiling, chalk);
  partition(b, [-14.892, -10.69], [-14.892, -22.856], ceiling, chalk);
  b.wall([-14.811, -10.73], [-14.811, -22.831], 0.136, 2.271, limestone());
  b.wall([-10.919, 5.936], [-10.919, -0.031], 0.136, 2.27, limestone());
  b.wall([-10.919, -6.552], [-10.919, -10.735], 0.136, 2.27, limestone());
  partition(b, [-14.892, -22.856], [-14.257, -22.856], ceiling, chalk);
  partition(b, [-11.383, -22.856], [-10.887, -22.856], ceiling, chalk);
  privateLeaf(b, -14.747, -24.726, east, 0.948, 0x929087);
  b.box(-10.969, 1.438, -18.695, 0.038, 2.876, 6.048, navy);
  b.box(-10.993, 0.063, -18.695, 0.058, 0.126, 6.058, 0x646560);
  b.box(-11.003, 1.691, -19.791, 0.014, 0.435, 0.324, 0xe8e4de);
  b.box(-12.742, 2.435, -15.622, 3.676, 0.016, 0.079, 0x867f6e);
  partition(b, [-8.129, 10.18], [-8.129, 8.16], ceiling, navy);

  for (const v of [0.742, 1.669, 3.277, 4.204])
    privateLeaf(b, -10.919, v, east, 0.892, 0xf2efe7);
  privateLeaf(b, -14.815, 17.813, east, 0.963, 0x8a8983);
  privateLeaf(b, -14.815, 16.797, east, 0.963, 0x8a8983);
  for (const u of [-10.191, -9.229])
    privateLeaf(b, u, -15.672, 0, 0.919, 0xeac31a);
  // A continuous low soffit lined with recessed cans.
  b.box(-13.088, 2.488, 11.711, 3.702, 0.15, 11.531, chalk);
  b.box(-9.421, 2.488, -7.394, 3.158, 0.15, 6.344, chalk);
  b.box(-13.045, 2.493, -16.757, 3.736, 0.15, 12.183, chalk);
  for (const v of [
    16.979, 13.983, 10.875, 7.663, -13.112, -16.271, -19.363, -21.401,
  ])
    spot(b, -12.773, 2.416, v);
  for (const v of [-6.703, -9.474]) spot(b, -9.519, 2.416, v);
  b.box(-12.821, 2.295, -22.724, 0.447, 0.176, 0.091, white, 0, 0, 0, t.lit);
  b.sign(-12.821, 2.295, -22.675, 0.404, 0.151, 0, "EXIT", "#b23a21");
  b.box(-14.787, 1.516, -18.934, 0.064, 1.144, 2.884, 0xecac1e);
  b.panel(-14.749, 1.526, -18.935, 2.803, 1.096, east, (g, w, h) => {
    g.fillStyle = "#eab12d";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#241e18";
    g.font = "bold 16px Arial";
    g.fillText("Services offered by your Student Association", 12, 25);
    g.fillText("WUSA", w - 63, 25);
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 2; k++) {
        const x = 13 + i * 82,
          y = 38 + k * 78;
        g.fillStyle = "#f6f2e8";
        g.fillRect(x, y, 75, 72);
        g.fillStyle = "#353746";
        g.fillRect(x + 4, y + 6, 42, 5);
        g.fillRect(x + 4, y + 16, 63, 3);
        g.fillStyle = ["#6a5289", "#edaf7b", "#549c8a", "#897973"][i % 4];
        g.fillRect(x + 4, y + 32, 67, 34);
        g.fillStyle = "#25242b";
        g.fillRect(x + 4, y + 62, 67, 4);
      }
  });
}

export function lowerLane(b: Build, world: World) {
  const add = service(b, world, "SLCB");
  for (let i = 0; i < westApproach.length - 1; i++) {
    const a = westApproach[i],
      d = westApproach[i + 1];
    b.line(a, d, ceiling / 2, 0.153, ceiling, 0xe0dbd0);
    b.line(a, d, 0.083, 0.17, 0.166, 0x706c67);
  }
  lowerHeaders(b);
  vestibule(b);
  add(0, -16.021, 23.706, -east, 0, 0.85);
  corridor(b);
  thrift(b, add);
  cibc(b, add);
  physiotherapy(b, add);
  lowerAtrium(b, add);
}
