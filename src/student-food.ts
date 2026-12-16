import type { Material } from "three";
import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import type { World } from "./world.ts";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { dining } from "./student-dining.ts";
import { courtPoint } from "./pac.ts";
import { juice } from "./pac-atrium.ts";
import { cooler, shopAisle } from "./student-flock.ts";
import { union, flock } from "./student-floor.ts";
import { service } from "./student-stalls.ts";
import {
  frame,
  oak,
  chalk,
  white,
  taskLight,
  spot,
  desk,
  partition,
} from "./student-room.ts";

const side = PI / 2;
function brubakers(b: Build) {
  // The three bays in the tour footage share pale laminate kick panels.
  // The jambs are small black tile and the piers have ochre wraps.
  for (const [x, z, a, w, name, color] of [
    [-11.785, -43.369, 1.047, 5.071, "TERIYAKI", "#252328"],
    [-9.104, -48.158, 1.167, 5.336, "Quesada", "#a12027"],
    [-6.782, -54.098, 1.246, 5.022, "SUBWAY", "#026137"],
  ] as [number, number, number, number, string, string][]) {
    const { point } = axes(x, z, a);
    const panel = (
      u: number,
      y: number,
      v: number,
      d: number,
      h: number,
      l: number,
      c: number,
      m?: Material,
    ) => {
      const [p, q] = point(u, v);
      b.box(p, y, q, d, h, l, c, a, 0, 0, m);
    };
    panel(0, 0.604, 0.464, w - 0.281, 0.908, 0.062, 0xf1ede1);
    panel(0, 0.119, 0.478, w - 0.263, 0.14, 0.057, frame);
    panel(0, 1.076, 0.48, w - 0.26, 0.073, 0.116, 0xe7e5df);
    panel(0, 2.994, 0.611, w, 0.814, 0.271, 0x8c8170);
    panel(0, 2.778, 0.829, 3.239, 0.572, 0.219, frame);
    const [p, q] = point(0, 0.951);
    b.panel(p, 2.776, q, 3.241, 0.547, a, (g, W, H) => {
      g.fillStyle = color;
      g.fillRect(0, 0, W, H);
      g.textBaseline = "middle";
      g.fillStyle = "#fff6f0";
      if (name === "SUBWAY") {
        g.font = "italic 900 " + 0.94 * H + "px Arial";
        g.textAlign = "right";
        g.fillStyle = "#ffcb25";
        g.fillText("SUB", W * 0.48, H * 0.55);
        g.fillStyle = "#ffffff";
        g.textAlign = "left";
        g.fillText("WAY", W * 0.48, H * 0.55);
      } else if (name === "Quesada") {
        g.font = "bold " + H * 0.84 + "px Arial";
        g.fillText("Quesada", W * 0.045, H * 0.511, W * 0.621);
        g.font = "bold " + H * 0.21 + "px Arial";
        g.fillText("BURRITOS", W * 0.727, H * 0.358);
        g.fillText("& TACOS", W * 0.727, H * 0.653);
      } else {
        g.font = "italic 900 " + H * 0.593 + "px Georgia";
        g.fillText("Teriyaki", W * 0.143, H * 0.443);
        g.fillStyle = "#ee503d";
        g.fillRect(W * 0.122, H * 0.776, W * 0.741, H * 0.04);
        g.fillStyle = "#ffffff";
        g.font = "bold " + H * 0.195 + "px Arial";
        g.fillText("EXPERIENCE", W * 0.587, H * 0.551);
      }
    });
    panel(0, 3.682, 0.067, w + 0.45, 0.695, 2.289, 0xb3a799);
    panel(0, 3.453, 1.183, w + 0.232, 0.059, 0.171, frame);
    for (let i = -1; i <= 1; i++)
      spot(b, ...spotAt(point, i * 1.549, 2.502, 0.081));
    for (const s of [-1, 1]) {
      panel(s * (w * 0.5 - 0.073), 1.324, 0.338, 0.232, 2.603, 0.862, 0x15171a);
      for (let j = 1; j < 21; j++)
        panel(
          s * (w * 0.5 - 0.073),
          j * 0.122,
          0.778,
          0.229,
          0.009,
          0.02,
          0x909192,
        );
    }
    if (name === "SUBWAY") {
      cooler(b, ...point(-1.934, 0.833), a, "Stay Cool", "#40314c");
      panel(-3.055, 1.173, 0.229, 1.116, 2.309, 0.405, chalk);
      panel(-3.074, 1.489, 0.451, 0.234, 1.466, 0.05, frame);
    }
    if (name === "Quesada") {
      for (const u of [-1.64, 1.64]) {
        const [X, Z] = point(u, 2.147);
        b.pole(X, 0.555, Z, 0.043, 1.084, frame);
        b.pole(X, 0.066, Z, 0.339, 0.091, frame);
      }
      for (const u of [-1.64, 1.64]) {
        const [X, Z] = point(u, 1.34);
        b.box(X, 0.955, Z, 0.024, 0.083, 1.594, frame, a);
        b.walls.add(point(u, 0.604), point(u, 2.147), 0.081, false);
      }
    }
  }
  for (const [x, z, a] of [
    [-12.479, -40.901, 1.051],
    [-9.281, -45.317, 1.062],
    [-7.312, -50.336, 1.188],
    [-5.017, -56.817, 1.307],
  ]) {
    const [l, r] = axes(x, z, a).point(0, 0.31);
    b.pole(x, 1.982, z, 0.596, 3.964, 0xcd8c3f);
    b.walls.add([x, z], [x, z], 0.303);
    b.panel(
      l,
      1.416,
      r,
      0.289,
      2.537,
      a,
      (g, W, H) => {
        g.fillStyle = "#302317";
        g.font = "bold " + W * 0.998 + "px Arial";
        g.textAlign = "center";
        [..."BRUBAKERS"].forEach((s, i) =>
          g.fillText(s, W * 0.5, ((i + 0.869) * H) / 9),
        );
      },
      64,
    );
  }
  function spotAt(
    point: (u: number, v: number) => Point,
    u: number,
    y: number,
    d: number,
  ): [number, number, number] {
    const [x, z] = point(u, d);
    return [x, y, z];
  }
}
// The 1518 passage and the two shafts separate Brubakers Kitchen from
// the PAC link. Face the counters across a recessed aisle in 1117.
// The drawing shows the counters but does not identify each tenant.
function kitchen(b: Build) {
  b.floor(
    [
      [-20.733, -35.595],
      [-20.733, -48.499],
      [-13.876, -48.499],
      [-12.752, -41.093],
      [-10.904, -35.595],
    ],
    0.018,
    t.clay,
  );
  b.box(-17.273, 3.566, -42.199, 6.957, 0.184, 12.937, frame);
  b.box(-15.824, 3.017, -35.739, 4.572, 0.729, 0.166, 0x1c1b1e);
  b.sign(-15.832, 3.139, -35.646, 3.181, 0.386, 0, "BRUBAKERS", "#222224");
  b.sign(
    -15.107,
    2.81,
    -35.644,
    1.328,
    0.231,
    0,
    "kitchen",
    "#211f21",
    "#f24031",
  );
  cooler(b, -19.251, -35.218, side, "COLD DRINKS", "#312b2c");
  for (const h of [0.714, 1.287, 1.86, 2.433])
    b.box(-18.787, h, -35.216, 0.141, 0.053, 0.857, 0x764a39);
  // Red tile with a single staggered green run down the centre. The
  // slats, exposed pipes and cooler sit clear of the serving aisle.
  for (let j = 0; j < 38; j++)
    b.box(
      -16.491 + (j % 2) * 0.293,
      0.022,
      -36.131 - j * 0.307,
      0.298,
      0.006,
      0.298,
      0x526c5a,
    );
  for (const [u, r] of [
    [-15.86, 0.244],
    [-15.619, 0.142],
  ]) {
    b.tube([u, 3.246, -46.771], [u, 3.246, -36.062], r, 0x483c33);
  }
  for (const v of [-37.178, -40.046, -42.918, -45.794])
    taskLight(b, -16.705, 3.241, v, 0.943, side);

  // The lift faces Brubakers. The opposite side of the core is reached
  // through 1519 from the 1518 vestibule, off the main traffic path.
  partition(b, [-22.804, -25.086], [-15.933, -25.086], 4.037, 0xd2c7af);
  partition(b, [-15.933, -25.086], [-15.933, -31.339], 4.037, 0xd2c7af);
  const strike = -27.719;
  b.box(-15.833, 1.147, strike, 0.104, 2.293, 1.847, frame);
  for (const d of [-1, 1]) {
    b.box(-15.758, 1.083, strike + d * 0.408, 0.052, 2.163, 0.797, 0x98968f);
    b.box(-15.753, 1.108, strike + d * 0.856, 0.106, 2.216, 0.084, 0xc7c3b9);
  }
  b.box(-15.776, 1.089, strike + 1.076, 0.169, 0.266, 0.108, 0x616061);
  b.sign(-15.805, 2.503, strike, 1.47, 0.22, side, "ELEVATOR  •  1806");
  b.sign(-15.807, 2.527, -30.015, 1.722, 0.24, side, "1518  /  EXIT  →");
}

function seating(b: Build) {
  // Radial counter over the lower hall. Individual stools follow the kink
  // in the balustrade, as seen in the University reopening photos.
  for (const [x, z, p, q, count] of [
    [2.644, -44.781, 6.613, -41.799, 6],
    [6.613, -41.799, 8.737, -38.197, 5],
    [8.737, -38.197, 9.79, -34.893, 4],
  ]) {
    const a = -Math.atan2(q - z, p - x);
    const length = Math.hypot(q - z, p - x);
    const { point } = axes(x, z, a);
    const [X, Z] = point(length / 2, -0.278);
    b.box(X, 1.002, Z, length + 0.123, 0.103, 0.676, chalk, a);
    b.walls.add(point(0, -0.91), point(length, -0.91), 0.236, false);
    for (let i = 0; i < count; i++) {
      const [u, v] = point(((i + 0.557) / count) * length, -1.059);
      b.pole(u, 0.411, v, 0.079, 0.784, frame);
      b.pole(u, 0.798, v, 0.402, 0.085, oak);
      b.pole(u, 0.06, v, 0.326, 0.052, frame);
    }
  }
  for (const [u, v, a, n] of [
    [15.072, -35.889, 0, 2],
    [18.477, -35.889, 0, 2],
    [21.88, -35.889, 0, 2],
    [25.28, -35.889, 0, 2],
    [13.818, -40.129, 0, 2],
    [17.39, -40.129, 0, 2],
    [21.111, -40.129, 0, 2],
    [12.197, -44.188, 0.023, 3],
    [16.913, -44.188, 0.023, 3],
    [8.994, -49.038, 0.674, 3],
    [12.342, -51.525, 0.674, 3],
  ]) {
    desk(b, u, v, n === 2 ? 1.862 : 2.62, a, n, 0x9c7750);
  }
  for (const v of [-35.269, -39.749, -44.229]) {
    for (const u of [14.281, 18.989, 23.701]) {
      taskLight(b, u, 3.673, v, 3.094, 0.113);
    }
  }
}
export function foodCourt(b: Build, world: World) {
  const add = service(b, world);
  add(0, 25.597, 20.104, 0, 10.613, 1.31, flock);
  // Look across the left aisle, clear of the two rows of shelving.
  add(1, 4.291, 19.333, -1.026, 0, 0, flock);
  add(2, -6.294, 7.337, PI);
  add(3, ...union.local(...courtPoint(juice.u, juice.v - 1.725)), side);
  add(4, 24.176, -25.758, PI, 7.813);
  add(5, 26.473, 3.472, PI, 7.153, 1.31, flock);
  add(6, 17.316, -25.758, PI, 5.813);
  add(7, -18.21, -46.315, side, 4.252);
  add(8, -9.104, -48.158, 1.167, 5.336);
  add(9, -6.782, -54.098, 1.246, 5.022);
  add(10, -18.21, -37.881, side, 4.147);
  add(11, -18.21, -42.072, side, 4.163);
  add(12, -11.785, -43.369, 1.047, 5.071);
  // The expansion kitchen in 1200 supplies outlet 13.
  add(14, -13.046, 8.137, side);
  dining(b);
  shopAisle(b);
  brubakers(b);
  kitchen(b);
  seating(b);
}
