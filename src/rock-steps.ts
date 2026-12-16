import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { mcConcrete } from "./mc-envelope.ts";
import { textures as t } from "./build.ts";
import { cycleStair as stair, cycleWell } from "./rock-court-grade.ts";

const rail = 0x8b9090;
export function cycleReturn(b: Build, cast: MeshStandardMaterial) {
  const [[left, north], [right], [, south]] = cycleWell;
  const { steps, run, low, high, width, surface } = stair;
  const base = right - run,
    z = (north + south) / 2,
    top = high + 0.022;
  const wall = b.walls.between(low - 0.493, 1.12);
  const w = 0.132;
  // The landing has one service door. Continue the fluted finish down to
  // the lower grade, using the same UV grid as the tower above.
  const face = north + 0.054;
  const centre = 88.594,
    screen = 90.253;
  const l = centre - 0.553,
    r = centre + 0.553;
  const fluted = mcConcrete(t);
  function panel(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    y0: number,
    y1: number,
  ) {
    const surface = [
      [x1, y0, z1],
      [x2, y0, z2],
      [x2, y1, z2],
      [x1, y1, z1],
    ];
    b.face(
      surface,
      fluted,
      surface.map(([x, y, d]) => [
        128 * 2.4 + (x1 === x2 ? -d - 103 : x - 60),
        2.4 - y,
      ]),
    );
  }
  panel(left, face, l, face, low - 0.114, -1.327);
  panel(r, face, screen, face, low - 0.114, -1.327);
  panel(left, face, screen, face, -1.327, 2.663);
  panel(screen, face, screen, -79.384, high - 0.094, 2.663);
  panel(left, north - 0.31, left, face, low - 0.114, 2.663);
  const span = (
    a: number,
    c: number,
    y: number,
    h: number,
    mat: number,
    depth = 0.129,
    d = north - 0.014,
  ) => b.box((a + c) / 2, (y + h) / 2, d, c - a, h - y, depth, mat);
  span(
    left - 0.037,
    screen + 0.065,
    2.663,
    2.69,
    0x515552,
    0.183,
    face - 0.041,
  );
  b.box(
    screen - 0.058,
    2.667,
    (face - 79.385) / 2,
    0.242,
    0.043,
    79.385 + face,
    0x515552,
  );
  wall.add([screen + 0.031, -79.402], [screen + 0.031, north]);
  wall.add([left, north], [right, north]);
  // The jambs and kick plate share the actual aperture. The shut service
  // door sits within the return, 45 mm back from the face of the cladding.
  const toe = low + 0.231;
  span(l, r, -1.396, -1.327, 0x42494c);
  span(l, l + 0.052, low - 0.03, -1.396, 0x42494c);
  span(r - 0.052, r, low - 0.03, -1.396, 0x42494c);
  span(l + 0.052, r - 0.052, toe, -1.396, 0x263c43, 0.058, north - 0.02);
  span(l + 0.052, r - 0.052, low - 0.03, toe, 0x545a59, 0.058, north - 0.02);
  b.box(r - 0.179, low + 0.996, north + 0.032, 0.029, 0.25, 0.046, rail);
  b.box(centre, -1.093, north + 0.08, 0.377, 0.132, 0.177, 0x464845);
  b.box(centre, -1.164, north + 0.084, 0.34, 0.031, 0.14, 0xfff3cb);
  // Seven risers. Half a tread at each end centres the walking plane on
  // the nosings. The cast-concrete edge continues around the low landing.
  for (let i = 0; i <= steps; i++) {
    const a = i === 0 ? left : base + ((i - 0.5) * run) / steps;
    const c = i === steps ? right : base + ((i + 0.5) * run) / steps;
    const y = surface((i * run) / steps) + 0.022;
    b.box(
      (a + c) / 2,
      y - 0.108,
      z,
      c - a,
      0.216,
      width,
      0xf7f3ec,
      0,
      0,
      0,
      cast,
    );
    if (i > 0)
      b.box(a + 0.018, y + 0.001, z, 0.036, 0.003, width - 0.023, 0x817b70);
  }
  const edge = top + 0.098;
  const curb = (x1: number, v1: number, x2: number, v2: number) => {
    const block = low - 0.169;
    b.line(
      [x1, v1],
      [x2, v2],
      (edge + block) / 2,
      w,
      edge - block,
      0xd3cec1,
      cast,
    );
    wall.add([x1, v1], [x2, v2], w / 2);
  };
  curb(left - w / 2, north, left - w / 2, south + w);
  curb(left, south + w / 2, right, south + w / 2);
  curb(screen, north - w / 2, right, north - w / 2);
  function guard(x1: number, v1: number, x2: number, v2: number) {
    const length = Math.hypot(x2 - x1, v2 - v1),
      count = Math.round(length / 0.118);
    b.line([x1, v1], [x2, v2], top + 1.092, 0.039, 0.038, rail, t.zinc);
    b.line([x1, v1], [x2, v2], edge + 0.122, 0.028, 0.033, rail, t.zinc);
    for (let i = 0; i <= count; i++) {
      const x = x1 + ((x2 - x1) * i) / count,
        v = v1 + ((v2 - v1) * i) / count;
      const anchor = i === count || i % 8 === 0;
      const h = anchor ? 0.994 : 0.872,
        d = anchor ? 0.04 : 0.021;
      b.box(x, top + 1.092 - h / 2, v, d, h, d, rail, 0, 0, 0, t.zinc);
    }
  }
  guard(left - w / 2, south + w / 2, right - 0.02, south + w / 2);
  guard(left - w / 2, north + 0.025, left - w / 2, south - 0.045);
  for (const v of [north + 0.118, south - 0.118]) {
    const y = low + 0.894;
    b.tube([base, y, v], [right, y + high - low, v], 0.041, rail);
    b.tube([base - 0.276, y, v], [base, y, v], 0.041, rail);
    b.tube(
      [right, y + high - low, v],
      [right + 0.241, y + high - low, v],
      0.041,
      rail,
    );
    for (const x of [base - 0.221, right + 0.19]) {
      const foot = surface(x - base);
      b.tube([x, foot + 0.019, v], [x, foot + 0.905, v], 0.033, rail);
    }
  }
}
