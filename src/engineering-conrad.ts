import type { World } from "./world.ts";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Build, textures as t } from "./build.ts";
import {
  addRoom,
  ceiling,
  diffuser,
  strip,
  projector,
  lectern,
  wallClock,
  display,
} from "./engineering-furniture.ts";
import {
  conrad,
  pitch,
  mbet,
  lecture,
  hub,
  seminar,
  teamRooms,
  pitchChairs,
  ping,
} from "./engineering-conrad-floor.ts";
import { studyTables } from "./engineering-study.ts";

const pi = Math.PI,
  black = 0x28272a,
  silver = 0x999996,
  ivory = 0xdad7cd;
function floor(b: Build, outline: number[][], y: number) {
  b.floor(outline, 0.009, t.broadloom);
  const xs = outline.map((p) => p[0]),
    zs = outline.map((p) => p[1]);
  ceiling(
    b,
    Math.min(...xs),
    Math.min(...zs),
    Math.max(...xs),
    Math.max(...zs),
    y,
  );
}
// A shallow recess hides the roller and pelmet. The aluminium tray and
// full-width writing surface stay visible below the projected image.
function boards(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  down = true,
) {
  function section(
    h: number,
    delta: number,
    width: number,
    H: number,
    d: number,
    c: number,
    m?: T.MeshStandardMaterial,
  ) {
    b.box(
      x + Math.sin(a) * delta,
      h,
      z + Math.cos(a) * delta,
      width,
      H,
      d,
      c,
      a,
      0,
      0,
      m,
    );
  }
  section(1.648, 0.026, w, 1.91, 0.052, silver);
  section(1.648, 0.067, w - 0.076, 1.826, 0.04, ivory, t.painted);
  section(0.732, 0.096, w - 0.041, 0.053, 0.126, silver);
  section(2.892, 0.166, w + 0.072, 0.132, 0.213, 0xb1afa9);
  if (down) {
    const height = ((w - 0.186) * 9) / 16;
    section(
      2.814 - height * 0.5,
      0.16,
      w - 0.091,
      height + 0.051,
      0.021,
      black,
    );
    section(2.814 - height * 0.5, 0.182, w - 0.186, height, 0.022, 0xeeede6);
    section(2.783 - height, 0.178, w - 0.037, 0.046, 0.059, 0x363337);
  } else section(2.804, 0.157, w - 0.044, 0.044, 0.077, black);
}
function foldingWall(
  b: Build,
  x: number,
  z: number,
  width: number,
  angle: number,
  count: number,
) {
  const span = width / count,
    c = Math.cos(angle),
    s = Math.sin(angle);
  for (const sign of [-1, 1]) {
    const dx = x + sign * s * 0.103,
      dz = z + sign * c * 0.103;
    b.box(dx, 0.099, dz, width, 0.135, 0.06, 0x716e69, angle);
    b.box(dx, 3.238, dz, width, 0.108, 0.082, 0x8e8983, angle);
    for (let j = 0; j < count; j++) {
      const offset = span * (j + 0.5) - width * 0.5;
      b.box(
        dx + c * offset,
        1.672,
        dz - s * offset,
        span - 0.017,
        3.001,
        0.044,
        0xccc6bb,
        angle,
      );
    }
  }
}
function northRooms(b: Build) {
  for (const [i, c] of [2.735, 12.699].entries()) {
    const lo = i === 0 ? -2.232 : 7.753,
      hi = i === 0 ? 7.753 : 17.635;
    const l = i === 0 ? 0.116 : 15.458;
    const p = [
      [-13.046, lo],
      [-3.296, lo],
    ];
    if (i === 0) p.push([-3.296, l], [-2.28, l], [-2.28, hi]);
    else p.push([-2.28, lo], [-2.28, l], [-3.296, l], [-3.296, hi]);
    p.push([-13.046, hi]);
    floor(b, p, 3.297);
    for (const d of [-3.047, 0, 3.047]) {
      const len = (i === 0 && d < 0) || (i === 1 && d > 0) ? 8.875 : 9.943;
      strip(b, -12.548 + len * 0.5, 3.222, c + d, len);
    }
    for (const x of [-10.967, -7.312, -4.266]) {
      for (const d of [-1.524, 1.524]) diffuser(b, x, 3.297, c + d);
    }
    const z = i === 0 ? 3.562 : 12.173;
    boards(b, -2.372, z, -pi / 2, 3.173, !i);
    projector(b, -7.318, 3.297, z, pi / 2);
    wallClock(b, -2.416, 2.48, i === 0 ? 6.24 : 9.15, -pi / 2);
    studyTables(b, [mbet[i]]);
  }
  foldingWall(b, -7.633, 7.753, 10.416, 0, 3);
  // A pale sill behind the three columns at the north exterior.
  b.box(-12.833, 0.184, 7.671, 0.342, 0.332, 19.605, 0xbcb5a9);
  b.box(-12.828, 0.376, 7.671, 0.367, 0.057, 19.609, ivory);
  for (const z of [-1.671, 3.874, 11.626, 16.949]) {
    b.box(-12.653, 0.165, z, 0.026, 0.082, 0.198, black);
  }
}
function hall(b: Build) {
  // Both halves have a screen along the back. The first room also
  // has a larger projection surface on the end opposite the divider.
  floor(
    b,
    [
      [0.102, 0],
      [26.94, 0],
      [26.94, 9.678],
      [15.704, 9.678],
      [15.704, 8.411],
      [13.121, 8.411],
      [13.121, 9.678],
      [0.102, 9.678],
    ],
    3.363,
  );
  foldingWall(b, 14.442, 4.252, 8.237, -pi / 2, 4);
  for (const z of [1.526, 3.96, 6.397, 8.833]) {
    const r = z > 8 ? 12.729 : 14.044;
    const a = z > 8 ? 16.092 : 14.895;
    strip(b, (0.486 + r) * 0.5, 3.281, z, r - 0.486);
    strip(b, (a + 26.472) * 0.5, 3.281, z, 26.472 - a);
  }
  for (const x of [3.047, 7.312, 11.576, 17.669, 21.325, 24.977]) {
    for (const z of [2.746, 7.617]) diffuser(b, x, 3.363, z);
    b.pole(x, 3.352, 5.18, 0.241, 0.03, 0xaca9a5);
    b.pole(x, 3.329, 5.18, 0.188, 0.02, 0xd2d0c8);
  }
  boards(b, 0.193, 4.767, pi / 2, 3.947);
  boards(b, 6.532, 9.586, pi, 3.375, false);
  boards(b, 20.823, 9.585, pi, 3.227);
  projector(b, 7.185, 3.366, 4.767, -pi / 2);
  projector(b, 20.823, 3.366, 4.11, 0);
  lectern(b, 1.796, 0.009, 7.961, pi / 2);
  wallClock(b, 13.799, 2.637, 0.114, 0);
  wallClock(b, 17.154, 2.604, 9.541, pi);
  studyTables(b, [lecture, hub]);
  b.panel(26.954, 1.327, 4.86, 4.03, 0.249, pi / 2, (g, w, h) => {
    g.fillStyle = "#e5e8e75f";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#f4f6f3b5";
    g.font = "bold " + h * 0.787 + "px Arial";
    for (const column of [0.165, 0.5, 0.835])
      g.fillText("Conrad", w * column, h * 0.52, w * 0.213);
  });
  // A resettable room gets the factory extrusion and edge seals on
  // both faces of the stacked partition pocket between the doors.
  b.box(14.437, 1.502, 8.514, 2.478, 2.951, 0.046, 0xbbafa0);
  b.box(14.437, 2.993, 8.525, 2.511, 0.063, 0.067, silver);
}
function meeting(b: Build) {
  // 2343 has a presentation wall and direct light from the sidelight.
  floor(
    b,
    [
      [0.102, 9.678],
      [7.163, 9.678],
      [7.163, 15.488],
      [0.102, 15.488],
    ],
    3.212,
  );
  for (const z of [11.275, 13.708]) strip(b, 3.636, 3.136, z, 6.181);
  for (const x of [2.451, 5.494]) diffuser(b, x, 3.212, 12.493);
  boards(b, 0.194, 12.517, pi / 2, 3.124, false);
  projector(b, 4.131, 3.212, 12.51, -pi / 2);
  wallClock(b, 5.338, 2.591, 9.837, 0);
  studyTables(b, [seminar]);
  for (const { a, b: r, mid, group } of teamRooms) {
    floor(
      b,
      [
        [a, 17.796],
        [r, 17.796],
        [r, 22.79],
        [a, 22.79],
      ],
      3.043,
    );
    studyTables(b, [group]);
    strip(b, mid, 2.961, 20.375, 4.484, pi / 2);
    diffuser(b, mid + 0.687, 3.043, 18.582);
    display(b, a + 0.139, 1.662, 20.617, pi / 2, 1.19);
    b.box(r - 0.096, 1.659, 20.566, 0.036, 1.111, 2.064, 0x928f8a);
    b.box(
      r - 0.123,
      1.66,
      20.566,
      0.02,
      1.039,
      1.991,
      0xd6d7d3,
      0,
      0,
      0,
      t.painted,
    );
    b.box(r - 0.158, 1.125, 20.566, 0.081, 0.047, 2.035, silver);
  }
  // 2826 is the long, narrow connection between the two halves.
  // Continue the luminous strips along the two short side corridors.
  for (const [x, z, length] of [
    [-1.112, 7.656, 14.753],
    [20.767, 10.568, 9.424],
    [14.416, 12.361, 6.973],
  ]) {
    const axis = x < 15 ? pi / 2 : 0;
    strip(b, x, 3.092, z, length, axis);
    const n = Math.ceil(length / 2.81);
    for (let i = 0; i <= n; i++) {
      const offset = (length - 0.311) * (i / n - 0.5);
      b.box(
        x + Math.cos(axis) * offset,
        3.559,
        z - Math.sin(axis) * offset,
        0.017,
        0.831,
        0.019,
        silver,
      );
    }
  }
  // Two separate banks of shallow lockers above the old RoboHub return.
  for (const [l, r, count] of [
    [15.873, 18.033, 7],
    [18.739, 25.906, 24],
  ]) {
    b.box((l + r) / 2, 0.967, 11.978, r - l, 1.91, 1.018, 0x5b5c5c);
    const w = (r - l) / count;
    for (let i = 0; i < count; i++) {
      const x = l + w * (i + 0.5);
      b.box(x, 1.025, 11.43, w - 0.012, 1.78, 0.064, 0xadaaa5);
      b.box(x + w * 0.282, 1.031, 11.389, 0.037, 0.141, 0.03, 0x3b3a3a);
      b.box(x, 1.734, 11.393, w * 0.458, 0.033, 0.018, ivory);
    }
  }
  b.sign(12.254, 2.627, 15.596, 0.442, 0.154, 0, "2349");
}
const soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.086);
function lounge(b: Build, x: number, z: number, a: number) {
  const angle = Math.sin(a),
    c = Math.cos(a);
  function pad(
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    d: number,
    colour: number,
    pitch = 0,
  ) {
    b.shape(
      soft,
      x + u * c + v * angle,
      y,
      z - u * angle + v * c,
      w,
      h,
      d,
      colour,
      a,
      pitch,
    );
  }
  pad(0, 0, 0.21, 0.856, 0.288, 0.818, 0x34363a);
  pad(0, 0.073, 0.356, 0.681, 0.124, 0.665, 0x51535a);
  pad(0, -0.279, 0.562, 0.797, 0.571, 0.194, 0x45464a, -0.158);
  for (const sign of [-1, 1]) {
    pad(sign * 0.379, 0.037, 0.441, 0.106, 0.393, 0.708, 0x393a41);
    for (const d of [-0.288, 0.288])
      b.box(
        x + c * sign * 0.339 + angle * d,
        0.047,
        z - angle * sign * 0.339 + c * d,
        0.058,
        0.087,
        0.061,
        black,
        a,
      );
  }
  b.contact(x, z, 1.006, 1.027, 0.007, a);
}
function tableTennis(b: Build) {
  const [x, z] = ping;
  for (const d of [-1, 1]) {
    b.box(x, 0.741, z + d * 0.687, 1.525, 0.038, 1.364, 0x224561);
    b.box(x, 0.682, z + d * 0.692, 1.486, 0.071, 1.312, 0x283033);
    b.box(x, 0.764, z + d * 1.356, 1.516, 0.007, 0.019, ivory);
    b.box(x + d * 0.752, 0.765, z, 0.019, 0.008, 2.692, ivory);
    b.box(x + d * 0.829, 0.821, z, 0.026, 0.21, 0.027, black);
    b.box(x + d * 0.782, 0.744, z, 0.104, 0.033, 0.083, steel);
    for (const s of [-1, 1]) {
      b.box(x + d * 0.582, 0.359, z + s * 1.057, 0.054, 0.65, 0.052, steel);
      b.box(x + d * 0.582, 0.047, z + s * 1.057, 0.075, 0.091, 0.088, black);
      b.box(
        x + d * 0.582,
        0.347,
        z + s * 0.704,
        0.036,
        0.786,
        0.039,
        steel,
        0,
        -s * 0.699,
      );
      b.box(x + d * 0.582, 0.238, z + s * 0.585, 0.039, 0.036, 1.021, steel);
    }
  }
  b.box(x, 0.764, z, 0.006, 0.006, 2.682, ivory);
  b.box(x, 0.833, z, 1.653, 0.142, 0.009, 0x2f3741);
  b.box(x, 0.909, z, 1.661, 0.014, 0.016, ivory);
  b.contact(x, z, 1.927, 3.214, 0.008);
  for (const [u, v, turn, face] of [
    [0.372, 0.85, 0.763, 0x962938],
    [-0.344, -1.074, 2.361, black],
  ]) {
    const a = x + u,
      q = z + v;
    b.pole(a, 0.771, q, 0.153, 0.016, 0x9f7352);
    b.pole(a, 0.784, q, 0.15, 0.01, face);
    b.box(
      a + 0.107 * Math.sin(turn),
      0.772,
      q + 0.107 * Math.cos(turn),
      0.039,
      0.019,
      0.108,
      0xc89b73,
      turn,
    );
  }
}
const steel = 0x747678;
function pitchSpace(b: Build) {
  for (const [x, z, a] of pitchChairs) lounge(b, x, z, a);
  tableTennis(b);
  b.box(0.373, 0.244, 6.374, 0.622, 0.458, 12.181, black);
  b.box(0.37, 0.498, 6.37, 0.657, 0.069, 12.217, 0xb58455);
  for (const z of [2.147, 5.151, 8.287, 11.134])
    b.box(0.69, 0.336, z, 0.041, 0.103, 0.164, 0x777773);
}
export function engineeringConrad(world: World | Build) {
  for (const [label, draw, x, z] of [
    ["2324 / 2328", northRooms, -7.54, 7.78],
    ["2317 / 2357", hall, 13.52, 4.91],
    ["2343 / Team rooms", meeting, 7.87, 16.67],
  ] satisfies [string, (b: Build) => void, number, number][]) {
    const b = new Build(Infinity);
    draw(b);
    addRoom(world, b, conrad, "E7 " + label, x, z, 31);
  }
  const b = new Build(Infinity);
  pitchSpace(b);
  addRoom(world, b, pitch, "E7 2334", 4, 6.36, 52);
}
