// MC 03. The porch wraps the two public rooms on the Rock Garden side.
// The smaller rectangle beside it on the plan is OPEN BELOW, over 2084.
import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { deckChair } from "./arts-quad.ts";
import { porchDoors, mcGrid } from "./math-link.ts";

const bronze = 0x393534;
const sill = 0x735641;
const ceiling = 3.309;
function lite(
  b: Build,
  x: number,
  z: number,
  length: number,
  angle: number,
  divisions: number[],
  rail: boolean,
) {
  const co = Math.cos(angle),
    si = Math.sin(angle);
  const post = (
    u: number,
    y: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) => b.box(x + co * u, y, z - si * u, w, h, d, c, angle);
  post(0, 0.046, length, 0.091, 0.108, bronze);
  post(0, ceiling - 0.046, length, 0.091, 0.108, bronze);
  for (const stop of divisions)
    post(stop, ceiling / 2, 0.056, ceiling - 0.18, 0.098, bronze);
  pane(
    b,
    x,
    ceiling / 2,
    z,
    length,
    ceiling - 0.18,
    t.insideGlass,
    0xc3d0cd,
    angle,
  );
  if (rail) {
    post(0, 0.848, length, 0.264, 0.16, sill);
    post(0, 0.988, length, 0.029, 0.171, 0x614638);
  }
  b.walls.add(
    [x - (co * length) / 2, z + (si * length) / 2],
    [x + (co * length) / 2, z - (si * length) / 2],
    0.065,
  );
}
function plankedTable(b: Build, x: number, z: number) {
  const top = 0x776e62;
  b.pole(x, 0.425, z, 0.718, 0.059, top);
  b.pole(x, 0.213, z, 0.089, 0.376, 0x514b44);
  b.pole(x, 0.038, z, 0.431, 0.052, 0x343430);
  for (const [offset, width] of [
    [-0.237, 0.49],
    [-0.079, 0.683],
    [0.079, 0.683],
    [0.237, 0.49],
  ])
    b.box(x + offset, 0.455, z, 0.005, 0.004, width, 0x443e38);
  b.walls.add([x, z], [x, z], 0.34, false);
  b.contact(x, z, 1.263, 1.225, 0.045);
}
export function mcPorch(b: Build) {
  // Full-height lights facing the bridge lobby, the well and the porch.
  lite(
    b,
    33.831,
    14.166,
    15.624,
    0,
    [
      -7.783, -6.542, -5.178, -3.294, -1.86, -0.086, 1.683, 3.213, 4.762, 6.214,
      7.781,
    ],
    true,
  );
  // The upper vestibule has a separate floor. No ceiling or floor across
  // the void, even at its narrow end in front of the pier.
  lite(b, 30.985, 16.126, 3.882, PI / 2, [-1.912, 0, 1.91], false);
  lite(b, 35.943, 16.126, 3.882, -PI / 2, [-1.91, -0.274, 1.912], false);
  lite(b, 33.464, 18.07, 4.958, 0, [-2.44, -0.786, 0.844, 2.44], false);
  // The walkable paving is a single L-shaped surface up to the cast
  // concrete guard outside the south doors. It stops at the west well.
  b.floor(
    [
      [41.67, -21.26],
      [44.394, -21.26],
      [44.394, 18.071],
      [35.944, 18.071],
      [35.944, 14.171],
      [41.67, 14.171],
    ],
    0.009,
    t.pavers,
  );
  b.box(43.068, 3.34, -1.605, 2.825, 0.113, 39.36, 0xb6ab98);
  b.box(41.66, 1.653, -21.923, 0.183, 3.305, 5.296, 0xcdc7bc);
  b.walls.add([41.672, -24.62], [41.672, -19.275], 0.094);
  const limit = 44.265;
  b.walls.add([41.59, -21.093], [limit, -21.093]);
  b.walls.add([limit, -21.093], [limit, 17.981]);
  b.walls.add([limit, 17.981], [35.947, 17.981]);
  // South glazing and concrete piers are explicit, separately returnable
  // bays in MC.blend. Both moving pairs need to pass through the screen.
  let last = -19.275;
  for (const d of porchDoors) {
    const [, z] = mcGrid.local(d.x, d.z);
    b.walls.add([41.67, last], [41.67, z - d.width / 2], 0.064);
    last = z + d.width / 2;
    // Keep an unobstructed landing on the inside of the double doors.
    b.box(41.228, 0.012, z, 0.797, 0.014, 1.976, 0x434441);
  }
  b.walls.add([41.67, last], [41.67, 14.17], 0.064);
  for (const x of [78.975, 72.968, 66.351, 60.369, 54.374, 48.392]) {
    const v = 60.38 - x;
    b.walls.rect(42.544, v, 1.557, 0.616);
  }
  // Low chairs and slatted café table from the Faculty tour at 2m21s.
  // This grouping leaves an aisle between it and the two south doors.
  deckChair(b, 38.182, 14.888, 0.51, 0x3e718e);
  deckChair(b, 40.406, 14.996, -0.858, 0x9a4a60);
  deckChair(b, 40.537, 17.303, -2.298, 0x8fa24e);
  deckChair(b, 38.309, 17.141, 2.409, 0x8aa155);
  plankedTable(b, 39.353, 16.154);
  // Control joints on the inside of the low precast guard.
  for (const v of [
    -18.26, -15.27, -12.28, -9.29, -6.3, -3.31, -0.32, 2.67, 5.66, 8.65, 11.64,
    14.63,
  ]) {
    b.box(44.263, 0.502, v, 0.01, 0.988, 0.009, 0x837b6d);
  }
}
