import type { Fan } from "./engineering-theatres-floor.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { Build, textures as t } from "./build.ts";
import {
  third,
  fans,
  edges,
  stepArc,
  arc,
  fanPoint,
  width,
  depth,
  tread,
  carpet,
  landing,
  risers,
} from "./engineering-theatres-floor.ts";
import {
  addRoom,
  chair,
  worktop,
  leg,
  ceiling,
  ceilingTile,
  strip,
  diffuser,
  lectern,
  wallClock,
  projector,
  display,
} from "./engineering-furniture.ts";

const stone = 0xb4ada1,
  nosing = 0x585550,
  steel = 0x979792,
  coal = 0x302f32;
const fascia = new T.MeshStandardMaterial({
  color: 0x55504c,
  roughness: 0.887,
  side: T.DoubleSide,
});
const landingTrim = new T.MeshStandardMaterial({
  color: 0x997351,
  roughness: 0.523,
  side: T.DoubleSide,
});
const pi = Math.PI;

function stair(b: Build) {
  // Five nosings run between the splayed returns. A rectangular pier
  // interrupts the flight near the centre of the 3343 door.
  const top = [
    [11.822, 14.001],
    [11.822, 13.499],
    [14.15, 11.082],
    [18.764, 11.082],
    [21.106, 13.499],
    [21.106, 14.001],
  ];
  b.floor(top, landing, t.broadloom);
  for (const [l, r] of [
    [11.863, 14.812],
    [15.526, 21.054],
  ]) {
    const x = (l + r) / 2;
    for (const [i, z] of risers.entries()) {
      const end = risers[i + 1] ?? z + 0.006;
      const y = carpet + tread * (i + 1);
      if (i < 4) b.box(x, y - 0.08, (z + end) / 2, r - l, 0.16, z - end, stone);
      else b.box(x, y - 0.084, z - 0.054, r - l, 0.154, 0.108, stone);
      b.box(x, y - 0.026, z + 0.007, r - l - 0.019, 0.063, 0.03, nosing);
      b.box(
        x,
        y - 0.01,
        z - 0.021,
        r - l - 0.046,
        0.026,
        0.034,
        0xb2aba5,
        0,
        0,
        0,
        t.zinc,
      );
    }
    for (const a of [l + 0.156, r - 0.156]) {
      for (const [z, y] of [
        [15.174, 0.15],
        [14.087, 0.753],
      ]) {
        b.pole(a, y + 0.444, z, 0.041, 0.868, steel);
        b.pole(a, y + 0.039, z, 0.092, 0.062, steel);
      }
      const outline = [
        [15.48, 1.04],
        [15.175, 1.04],
        [14.087, 1.633],
        [13.756, 1.633],
      ];
      for (let i = 1; i < outline.length; i++) {
        const [z, y] = outline[i - 1],
          [v, h] = outline[i];
        b.tube([a, y, z], [a, h, v], 0.049, steel);
      }
      for (const [z, y, d] of [
        [15.48, 1.04, -0.119],
        [13.756, 1.633, 0.1],
      ]) {
        b.tube([a, y, z], [a, y - 0.126, z], 0.048, steel);
        b.tube([a, y - 0.126, z], [a, y - 0.126, z + d], 0.048, steel);
      }
    }
  }
  // The short solid bulkhead between the two rails ties into the
  // square pier at the bottom of the steps.
  b.box(15.167, 0.416, 14.359, 0.708, 0.786, 1.041, 0x94928b);
  b.box(15.167, 0.825, 14.363, 0.734, 0.041, 1.072, 0xb1ada3);
  b.box(15.167, 0.843, 14.933, 0.691, 0.031, 0.061, nosing);
  for (const [x, z, angle, id] of [
    [-0.129, 1.971, -pi / 2, "3327"],
    [30.071, -0.13, pi, "3303"],
  ] satisfies [number, number, number, string][]) {
    b.sign(x, 1.563, z, 0.291, 0.149, angle, id);
  }
  ceiling(b, 11.721, 11.011, 21.201, 15.473, 3.675);
  strip(b, 16.457, 3.507, 12.961, 5.017);
  for (const [x1, x2] of [
    [0.21, 11.653],
    [21.241, 32.68],
  ]) {
    b.box((x1 + x2) / 2, 3.154, 15.609, x2 - x1, 0.047, 0.052, 0xa69d93);
  }
}
function tiers(b: Build, fan: (typeof fans)[number]) {
  const left = fan.side === 1;
  const cut = edges.map((r) => stepArc(fan, r));
  const frontCorner = [left ? 0 : width, 0];
  b.floor([frontCorner, ...cut[0]], carpet, t.broadloom);
  const rear = left
    ? [
        [16.459, 0],
        [16.459, 11.082],
        [14.15, 11.082],
        [11.822, 13.499],
        [11.822, depth],
        [0, depth],
      ]
    : [
        [16.459, 0],
        [16.459, 11.082],
        [18.764, 11.082],
        [21.106, 13.499],
        [21.106, depth],
        [width, depth],
      ];
  for (const [j, arc] of cut.entries()) {
    const y = carpet + tread * (j + 1);
    const limit = cut[j + 1] ?? rear;
    b.floor([...arc, ...limit.toReversed()], y, t.broadloom);
    for (let i = 1; i < arc.length; i++) {
      b.wall(arc[i - 1], arc[i], y - tread, tread - 0.032, fascia);
      const x = (arc[i - 1][0] + arc[i][0]) / 2;
      const z = (arc[i - 1][1] + arc[i][1]) / 2;
      const diagonal = Math.abs((left ? x : width - x) - z);
      b.wall(
        arc[i - 1],
        arc[i],
        y - 0.032,
        0.032,
        Math.min(left ? x : width - x, z) < 1.23 || diagonal < 1.265
          ? landingTrim
          : fascia,
      );
    }
  }
}

function banks(b: Build, fan: Fan) {
  for (const { a, b: end, radius, y, seats, openTable } of fan.banks) {
    const n = Math.max(4, Math.ceil((end - a) / 4));
    worktop(
      b,
      arc(fan, radius, a, end, n),
      arc(fan, radius + 0.451, a, end, n),
      y,
      openTable,
    );
    const sections = openTable ? 3 : Math.ceil(seats.length / 2);
    const inset = 6.831 / radius;
    for (let i = 0; i <= sections; i++) {
      const bearing = a + inset + ((end - a - 2 * inset) * i) / sections;
      const [x, z] = fanPoint(fan, radius + 0.232, bearing);
      const yaw = Math.atan2(fan.x - x, fan.z - z);
      leg(b, x, y, z, yaw);
    }
    for (const { px, pz, yaw } of seats) chair(b, px, y, pz, yaw);
  }
}

const litRows = [1.837, 4.876, 7.923, 10.966, 14.016];
function soffit(b: Build, fan: (typeof fans)[number]) {
  const left = fan.side === 1;
  const tx = (x: number) => (left ? x : width - x);
  const zLimit = 11.056;
  // A narrow reveal follows the diagonal wall at the back of the fan.
  // Stop at the stair ceiling and avoid coincident acoustic tile surfaces.
  ceiling(b, tx(0), 0, tx(16.432), zLimit, 3.622);
  ceiling(b, tx(0), zLimit, tx(11.823), depth, 3.622);
  b.floor(
    [
      [tx(11.823), zLimit],
      [tx(14.22), zLimit],
      [tx(11.823), 13.59],
    ],
    3.622,
    ceilingTile(),
  );
  for (const [n, z] of litRows.entries()) {
    const a = n === 0 ? 2.924 : 0.552;
    const r = n === 4 ? 11.161 : 15.944;
    strip(b, tx((a + r) / 2), 3.542, z, r - a);
  }
  for (const [x, z] of [
    [4.967, 3.35],
    [9.855, 3.35],
    [14.101, 6.4],
    [2.545, 9.446],
    [7.407, 9.446],
    [10.454, 12.493],
  ])
    diffuser(b, tx(x), 3.622, z);
  for (const [x, z] of [
    [2.57, 6.39],
    [6.22, 12.49],
    [10.47, 6.39],
    [13.504, 3.35],
  ]) {
    b.pole(tx(x), 3.607, z, 0.247, 0.037, 0x9f9d98);
    b.pole(tx(x), 3.583, z, 0.209, 0.013, 0xcac6c0);
  }
}
function teachingWall(b: Build, fan: (typeof fans)[number]) {
  const left = fan.side === 1;
  const tx = (x: number) => (left ? x : width - x);
  const slope = left ? 0.768 : -0.768;
  // The projection screen, writing panels and rail sit on the diagonal
  // between the two service rooms, clear of both front entrances.
  const nx = Math.sin(slope),
    nz = Math.cos(slope);
  const x = tx(1.901),
    centre = 1.913;
  function mount(
    h: number,
    w: number,
    H: number,
    d: number,
    offset: number,
    c: number,
    finish?: T.MeshStandardMaterial,
  ) {
    b.box(
      x + nx * offset,
      h,
      centre + nz * offset,
      w,
      H,
      d,
      c,
      slope,
      0,
      0,
      finish,
    );
  }
  mount(1.716, 4.64, 2.402, 0.083, 0.153, steel);
  mount(1.71, 4.532, 2.281, 0.068, 0.229, 0xdeddd7, t.painted);
  mount(0.604, 4.574, 0.051, 0.156, 0.262, steel);
  mount(3.168, 3.944, 0.143, 0.169, 0.264, 0x97948c);
  mount(2.005, 3.728, 2.154, 0.024, 0.343, coal);
  mount(2.008, 3.627, 2.053, 0.011, 0.365, 0xf0efea);
  mount(0.918, 3.797, 0.027, 0.049, 0.351, 0x393836);
  for (const sign of [-1, 1]) {
    const vx = x + nx * 0.331 + sign * 2.169 * nz;
    const vz = centre + nz * 0.331 - sign * 2.169 * nx;
    b.box(vx, 2.794, vz, 0.173, 0.393, 0.163, coal, slope);
  }
  // Alternating positions on the return preserve the sightline from
  // the two aisle-end seats at the back and the instructor's console.
  display(b, tx(0.164), 2.159, 4.991, left ? pi / 2 : -pi / 2, 1.51);
  display(b, tx(12.835), 2.554, 0.163, 0, 1.526);
  wallClock(b, tx(16.307), 2.724, 8.521, left ? -pi / 2 : pi / 2);
  projector(b, tx(7.447), 3.617, 7.684, slope + pi);
  lectern(b, tx(4.17), carpet, 1.831, slope);
  b.box(tx(16.243), 2.536, 8.991, 0.201, 0.079, 0.166, 0x938e88);
  b.pole(tx(16.181), 2.619, 8.992, 0.131, 0.118, coal);
  b.pole(tx(16.131), 2.637, 8.988, 0.058, 0.099, 0x131719, pi / 2, pi / 2);
  b.pole(tx(4.495), 3.491, 2.128, 0.042, 0.25, 0xb2b0ae);
  b.box(tx(4.495), 3.324, 2.128, 0.132, 0.074, 0.18, 0x8f908f);
  // Cellular return wall and high-level concrete pilasters.
  for (const [a, r] of [
    [0.68, 3.861],
    [3.884, 6.738],
    [6.761, 10.689],
  ]) {
    b.box(tx(16.333), 2.094, (a + r) / 2, 0.032, 2.537, r - a, 0xc0bdb6);
  }
  b.box(tx(16.313), 1.055, 5.678, 0.032, 0.138, 9.978, 0x8b847b);
  for (const v of [2.948, 5.877, 9.069]) {
    b.box(tx(16.285), 1.051, v, 0.027, 0.1, 0.179, 0xd4d1ca);
    for (const dz of [-0.038, 0.038])
      b.box(tx(16.262), 1.051, v + dz, 0.021, 0.049, 0.014, 0x524c49);
  }
  for (const [x1, x2] of [
    [0.117, 5.896],
    [6.832, 11.508],
  ]) {
    b.box(tx((x1 + x2) / 2), 2.177, 15.357, x2 - x1, 2.36, 0.036, 0xc5c2bd);
    b.box(tx((x1 + x2) / 2), 0.871, 15.362, x2 - x1, 0.152, 0.043, 0x65605c);
  }
}
export function engineeringTheatres(world: World | Build) {
  const stairHall = new Build(Infinity);
  stair(stairHall);
  addRoom(world, stairHall, third, "E7 3343 / 3353 landing", 16.46, 13.27, 51);
  for (const fan of fans) {
    const b = new Build(Infinity);
    tiers(b, fan);
    soffit(b, fan);
    teachingWall(b, fan);
    banks(b, fan);
    addRoom(
      world,
      b,
      third,
      "E7 " + fan.id,
      fan.side === 1 ? 8.1 : 24.78,
      7.944,
    );
  }
}
