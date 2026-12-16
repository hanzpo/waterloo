import type { World } from "./world.ts";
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
import { clinic, studio, breakout, rounds } from "./engineering-ideas-floor.ts";
import { studyTables, swivel } from "./engineering-study.ts";

const pi = Math.PI,
  charcoal = 0x313439,
  ivory = 0xdedbd3,
  nickel = 0xa4a3a3;
function sourceStation(b: Build, x: number, z: number) {
  // Four front-load sorters. Slim separate bezels surround the openings.
  b.box(x, 0.436, z, 3.027, 0.85, 0.726, charcoal);
  b.box(x, 0.892, z, 3.062, 0.078, 0.751, nickel);
  for (const [i, colour] of [
    0x215e99, 0x46745a, 0x4971a4, 0x55565b,
  ].entries()) {
    const p = x + (i - 1.5) * 0.749;
    b.box(p, 0.473, z - 0.373, 0.733, 0.731, 0.027, 0x999995);
    b.box(p, 0.679, z - 0.397, 0.655, 0.27, 0.029, colour);
    b.box(p, 0.69, z - 0.416, 0.468, 0.107, 0.018, 0x1a1b1c);
    b.box(p, 0.409, z - 0.396, 0.212, 0.071, 0.023, ivory);
  }
}
function ideasClinic(b: Build) {
  b.floor(
    [
      [0, 0.938],
      [1.92, 0.938],
      [1.92, -0.04],
      [12.768, -0.04],
      [12.768, 14.56],
      [10.231, 14.56],
      [10.231, 15.571],
      [0, 15.571],
    ],
    0.009,
    t.quartz,
  );
  ceiling(b, 0, -0.04, 12.768, 15.571, 3.579);
  for (const z of [1.527, 3.962, 6.4, 8.838, 11.278, 13.716]) {
    strip(b, 6.403, 3.503, z, 11.937);
  }
  for (const x of [1.527, 5.177, 8.837, 11.273])
    for (const z of [2.746, 7.618, 12.493]) diffuser(b, x, 3.579, z);
  studyTables(b, [studio]);
  // The tray and top track continue across the joined panels. Two
  // ceiling projectors frame a central document station at the podium.
  b.box(0.063, 1.682, 7.843, 0.102, 1.948, 12.932, nickel);
  for (const z of [2.996, 6.225, 9.455, 12.685])
    b.box(0.132, 1.683, z, 0.032, 1.861, 3.214, 0xe4e5df, 0, 0, 0, t.painted);
  b.box(0.181, 0.741, 7.836, 0.187, 0.053, 12.901, nickel);
  for (const z of [3.881, 11.712]) {
    b.box(0.218, 3.108, z, 0.273, 0.145, 3.763, 0xa4a49f);
    b.box(0.252, 2.001, z, 0.028, 2.071, 3.648, charcoal);
    b.box(0.273, 2.009, z, 0.017, 1.98, 3.521, 0xf0ede7);
    b.box(0.245, 0.943, z, 0.056, 0.049, 3.679, 0x282729);
    projector(b, 6.372, 3.579, z, -pi / 2);
  }
  wallClock(b, 0.172, 2.861, 7.826, pi / 2);
  // The 60 by 30 inch tables leave a double-length podium pocket
  // on the middle row of the studio setup drawing.
  lectern(b, 1.335, 0.009, 7.85, pi / 2);
  for (const z of [6.946, 8.754]) {
    b.box(1.318, 0.423, z, 0.578, 0.783, 0.469, 0x666665);
    b.box(1.335, 0.93, z, 0.764, 0.062, 0.543, 0xb28656);
    b.box(1.65, 0.485, z, 0.029, 0.631, 0.391, 0x555457);
    b.box(1.675, 0.675, z, 0.025, 0.034, 0.22, nickel);
  }
  // The two storage bays meet the concrete pier just past the
  // recessed single entry. Opposite, the high sill frames Media B.
  b.box(2.689, 0.467, 0.326, 1.034, 0.91, 0.569, 0x8a8b87);
  b.box(2.691, 0.929, 0.332, 1.062, 0.054, 0.606, 0xb9b8b1);
  for (const x of [2.445, 2.943]) {
    b.box(x, 0.49, 0.623, 0.484, 0.8, 0.028, 0xccc9bf);
    b.box(x, 0.791, 0.649, 0.187, 0.025, 0.041, nickel);
  }
  b.box(12.65, 0.987, 8.49, 0.189, 0.063, 6.214, 0x434348);
  wallPhone(b, 12.637, 1.341, 13.177);
  sourceStation(b, 7.79, 15.083);
  b.sign(7.796, 1.736, 15.538, 1.341, 0.162, pi, "IDEAs CLINIC   2409");
}
function wallPhone(b: Build, x: number, y: number, z: number) {
  b.box(x, y, z, 0.114, 0.259, 0.149, charcoal);
  b.box(x - 0.065, y, z - 0.048, 0.059, 0.228, 0.039, 0x191819);
  for (const h of [-0.099, 0.099])
    b.box(x - 0.083, y + h, z - 0.048, 0.079, 0.051, 0.056, 0x262527);
  b.box(x - 0.062, y + 0.062, z + 0.026, 0.019, 0.044, 0.066, 0x9da7a5);
  for (const h of [-0.075, -0.047, -0.019, 0.009])
    b.box(x - 0.066, y + h, z + 0.026, 0.017, 0.012, 0.058, 0x999995);
}
function studyBays(b: Build) {
  for (const { l, r, x, group, ends, other } of breakout) {
    b.floor(
      [
        [l, 17.752],
        [r, 17.752],
        [r, 22.659],
        [l, 22.659],
      ],
      0.009,
      t.broadloom,
    );
    ceiling(b, l, 17.752, r, 22.659, 3.119);
    strip(b, x, 3.042, 20.272, 4.449, pi / 2);
    diffuser(b, x - 0.757, 3.119, 18.571);
    studyTables(b, [group]);
    for (const c of ends) swivel(b, c.x, 0.009, c.z, c.yaw);
    // The wider two rooms have an end chair at each short edge.
    // Keep the writing tray away from the two doors to the Event Space.
    const z = 20.307;
    const leftDisplay = other === null || other > 7;
    const u = leftDisplay ? r - 0.146 : l + 0.146;
    display(
      b,
      leftDisplay ? l + 0.155 : r - 0.155,
      1.706,
      z,
      leftDisplay ? pi / 2 : -pi / 2,
      1.327,
    );
    const side = leftDisplay ? -1 : 1;
    b.box(u, 1.681, z, 0.061, 1.26, 2.176, nickel);
    b.box(
      u + side * 0.037,
      1.682,
      z,
      0.022,
      1.186,
      2.103,
      0xdadad6,
      0,
      0,
      0,
      t.painted,
    );
    b.box(u + side * 0.067, 1.097, z, 0.096, 0.055, 2.151, nickel);
    for (const dx of [-0.253, 0, 0.253])
      b.box(
        u + side * 0.083,
        1.135,
        z + dx,
        0.018,
        0.019,
        0.141,
        dx === 0 ? 0x235486 : charcoal,
      );
  }
}
export function engineeringIdeas(world: World | Build) {
  const lab = new Build(Infinity);
  ideasClinic(lab);
  addRoom(world, lab, clinic, "E7 2409", 6.421, 7.796, 28);
  const meetings = new Build(Infinity);
  studyBays(meetings);
  addRoom(world, meetings, clinic, "E7 2454–2466", 0.024, 20.317, 28);
  const banquet = new Build(Infinity);
  // Keep the table and chair silhouettes in the shell for views from
  // the high bridges. Only the shadows and small fittings are nearby.
  for (const [x, z] of rounds) {
    banquet.contact(x, z, 2.779, 2.779, 0.006);
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4;
      const p = x - 0.615 * Math.cos(a) - 0.195 * Math.sin(a),
        q = z + 0.615 * Math.sin(a) - 0.195 * Math.cos(a);
      banquet.box(p, 0.759, q, 0.156, 0.008, 0.024, 0xb5b2b1, a, 0, 0, t.zinc);
    }
  }
  addRoom(world, banquet, clinic, "E7 2472", 2.119, 29.421, 31);
}
