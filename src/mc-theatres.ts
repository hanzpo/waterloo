import type { Player, Walls } from "./motion.ts";
import type { World } from "./world.ts";
import type { Group } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { axes, floorWalls } from "./plan.ts";
import {
  theatres,
  rowBreaks,
  aisleWidth,
  finishHeight,
} from "./mc-raked-floor.ts";
import { theatreChairs } from "./mc-theatre-seats.ts";
import { classroomHeads } from "./mc-first-classes.ts";
import { board, consoleDesk } from "./mc-teaching.ts";
import { corridorTile, officeCeiling } from "./mc-office-fronts.ts";

const ivory = 0xe8e0ce,
  trim = 0x504a44,
  alloy = 0x9e9d99,
  casing = 0x302e2d;
const nose = 0.038;
const rectangle = (
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];

// Join the straight seats to the angled outer tiers across two narrow
// flights. Each break in a seat platform lines up with every other stair.
// The extra tread stops at the edge of the angled wing.
function rake(b: Build, walls: Walls, hall: (typeof theatres)[number]) {
  const { west, east, left, right } = hall;
  const l = west + 0.309,
    r = east - 0.309;
  const a = left + aisleWidth,
    c = right - aisleWidth;
  const y = finishHeight;
  const landing = rowBreaks[0][0];
  const rubber = t.broadloom.clone();
  rubber.color.setHex(0x999087);
  const wing = (lip: number, s: number, z: number): [number, number] => [
    lip + s * 1.836,
    z + 0.896,
  ];
  function front(edge: number) {
    const q = wing(left, -1, edge),
      p = wing(right, 1, edge);
    return [
      [l, edge + 0.896],
      ...(q[0] > l + 0.01 ? [q] : []),
      [left, edge],
      [right, edge],
      ...(p[0] < r - 0.01 ? [p] : []),
      [r, edge + 0.896],
    ];
  }
  b.floor(
    [[l, -74.15], [r, -74.15], ...front(landing).reverse()],
    y(0),
    corridorTile(),
  );
  b.floor(
    [...front(-62.531), [r, -59.189], [l, -59.189]],
    y(16),
    corridorTile(),
  );
  for (const [i, [z, m]] of rowBreaks.entries()) {
    const end = rowBreaks[i + 1]?.[0] ?? -62.531;
    const j = i * 2,
      low = y(j + 2),
      mid = y(j + 1),
      high = y(j);
    // Centre platform. The front face of the riser and the projected
    // aluminium edge of the two stair treads have different finishes.
    // The bottom row shares the floor finish with the cross aisle.
    // Continue that finish through the deep lower door reveal.
    const surface = i === rowBreaks.length - 1 ? corridorTile() : rubber;
    b.floor(rectangle(a, c, z, end), low, surface);
    b.box(
      (a + c) / 2,
      (low + high) / 2,
      z - 0.017,
      c - a,
      high - low,
      0.034,
      trim,
    );
    for (const [lip, side, wall] of [
      [left, -1, l],
      [right, 1, r],
    ]) {
      const x = lip - (side * aisleWidth) / 2;
      b.floor(
        rectangle(x - aisleWidth / 2, x + aisleWidth / 2, z, m),
        mid,
        t.terrazzo,
      );
      b.floor(
        rectangle(x - aisleWidth / 2, x + aisleWidth / 2, m, end),
        low,
        t.terrazzo,
      );
      for (const [d, up, bottom] of [
        [z, high, mid],
        [m, mid, low],
      ]) {
        b.box(
          x,
          (up + bottom) / 2,
          d - 0.01,
          aisleWidth,
          up - bottom,
          0.02,
          0x575652,
        );
        b.box(x, up + 0.002, d - nose / 2, aisleWidth, 0.009, nose, 0x474849);
        b.box(
          x,
          up + 0.007,
          d - 0.007,
          aisleWidth,
          0.003,
          0.012,
          alloy,
          0,
          0,
          0,
          t.zinc,
        );
      }
      // A short reveal at both sides of the intermediate tread closes
      // the height difference between the aisle and its two neighbours.
      for (const sign of [-1, 1])
        b.box(
          x + sign * (aisleWidth / 2 - 0.004),
          (mid + low) / 2,
          (z + m) / 2,
          0.008,
          mid - low,
          m - z,
          trim,
        );
      const outer = wing(lip, side, z),
        toe = wing(lip, side, end);
      const extra = Math.abs(wall - outer[0]) > 0.009;
      b.floor(
        [
          [lip, z],
          outer,
          ...(extra
            ? [
                [wall, outer[1]],
                [wall, toe[1]],
              ]
            : []),
          toe,
          [lip, end],
        ],
        low,
        surface,
      );
      b.line(
        [lip, z - 0.012],
        [outer[0], outer[1] - 0.012],
        (low + high) / 2,
        0.024,
        high - low,
        trim,
      );
      if (extra)
        b.line(
          [outer[0], outer[1] - 0.012],
          [wall, outer[1] - 0.012],
          (low + high) / 2,
          0.024,
          high - low,
          trim,
        );
    }
  }
  // Keep the centre and both short wings out of circulation. The cross
  // aisle continues past the foot of both flights and the low vestibule.
  for (const [lo, hi] of [
    [a, c],
    [l, left],
    [right, r],
  ]) {
    const extra = lo === a ? 0 : 0.896;
    const corners = [
      [lo, landing],
      [hi, landing],
      [hi, -62.531 + (hi === r ? extra : 0)],
      [lo, -62.531 + (lo === l ? extra : 0)],
    ];
    for (let i = 0; i < 4; i++)
      walls.add(corners[i], corners[(i + 1) % 4], 0, false);
  }
  theatreChairs(b, hall);
}

// The lower pair turns out into 2085. The return on that side is more
// than two wall thicknesses deep, keeping the leaves out of the stair.
function enclosure(b: Build, walls: Walls, h: (typeof theatres)[number]) {
  function wall(
    l: number,
    r: number,
    n: number,
    s: number,
    bottom = 0.011,
    paint = ivory,
  ) {
    const x = (l + r) / 2,
      z = (n + s) / 2;
    b.box(x, (5.937 + bottom) / 2, z, r - l, 5.937 - bottom, s - n, paint);
    b.box(x, bottom + 0.049, z, r - l + 0.012, 0.097, s - n + 0.012, trim);
    walls.rect(x, z, r - l, s - n);
  }
  const [one, two, entry] = h.portals;
  const l = h.west,
    r = h.east;
  for (const [x, u] of [
    [l, one.x - one.width / 2],
    [one.x + one.width / 2, two.x - two.width / 2],
    [two.x + two.width / 2, r],
  ])
    wall(x, u, -74.15, -73.846, 2.455);
  classroomHeads(b.raised(2.56), [one, two], 3.377, ivory);

  const link = h.link;
  const outside = link === 1 ? l : r;
  wall(
    Math.min(outside, outside + link * 0.309),
    Math.max(outside, outside + link * 0.309),
    -73.846,
    -58.896,
  );
  const edge = link === 1 ? r : l;
  const pier = (w: number, n: number, s: number) =>
    wall(
      Math.min(edge, edge - link * w),
      Math.max(edge, edge - link * w),
      n,
      s,
    );
  pier(0.309, -73.846, -62.227);
  pier(0.878, -62.227, -61.859);
  pier(0.878, -60.258, -59.89);
  pier(0.309, -59.89, -58.896);
  wall(l + 0.309, r - 0.309, -59.189, -58.896);
  b.floor(
    rectangle(
      Math.min(edge, edge - 0.309 * link),
      Math.max(edge, edge - 0.309 * link),
      -61.859,
      -60.258,
    ),
    0.035,
    corridorTile(),
  );
  b.box(edge - 0.439 * link, 4.119, entry.z, 0.878, 3.636, entry.width, ivory);
  for (const s of [-1, 1]) {
    const x = (s === 1 ? edge : edge - 0.878 * link) + s * link * 0.035;
    const a = entry.angle + (s === 1 ? 0 : PI);
    b.box(x, 2.447, entry.z, 0.076, 0.218, 0.578, casing);
    b.sign(
      x + s * link * 0.041,
      2.447,
      entry.z,
      0.555,
      0.199,
      a,
      s === 1 ? "MC  " + h.number : "EXIT",
      s === 1 ? "#313330" : "#93282a",
    );
  }

  // 2065A and 2066A are separate booth enclosures. On each drawing
  // the small service door lies on the west return of the upper lobby.
  const [west, east] = h.booth,
    x = (west + east) / 2;
  wall(west, east, -73.846, -69.717, 2.439, 0xcfc9bb);
  b.box(x, 4.213, -69.695, 3.46, 0.937, 0.06, 0x433f3b);
  for (const side of [-1, 1]) {
    b.box(
      x + side * 0.842,
      4.221,
      -69.655,
      1.649,
      0.842,
      0.028,
      0x202126,
      0,
      0,
      0,
      t.painted,
    );
    b.box(x + side * 0.842, 3.823, -69.629, 1.648, 0.042, 0.037, 0x777167);
  }
  b.box(x, 3.71, -69.611, 3.56, 0.071, 0.249, 0x796c5e);
  b.box(west - 0.014, 3.622, -73.246, 0.061, 2.131, 1.011, 0x969692);
  b.box(west - 0.057, 3.599, -73.246, 0.039, 2.078, 0.938, 0x484542);
  b.box(west - 0.101, 3.547, -72.879, 0.075, 0.149, 0.061, alloy);
  b.sign(
    west - 0.08,
    4.201,
    -73.246,
    0.261,
    0.103,
    -PI / 2,
    h.number + "A",
    "#2d2e2f",
  );
  // Low cheeks around the accessible top bays, separate on each side.
  for (const [a, c] of [
    [l + 0.309, h.left - 0.572],
    [h.right + 0.578, r - 0.309],
  ]) {
    b.box((a + c) / 2, 3.053, -69.897, c - a, 0.997, 0.16, ivory);
    b.box((a + c) / 2, 3.58, -69.897, c - a + 0.046, 0.058, 0.201, 0x91674d);
    walls.add([a, -69.897], [c, -69.897], 0.08, false);
  }
}

function canopy(b: Build, h: (typeof theatres)[number]) {
  const l = h.west + 0.309,
    r = h.east - 0.309,
    x = (r + l) / 2;
  b.floor(rectangle(l, r, -73.846, -69.71), 5.648, officeCeiling(), [], true);
  b.floor(rectangle(l, r, -62.999, -59.189), 5.815, officeCeiling(), [], true);
  for (const [z, y, d] of [
    [-68.62, 5.42, 2.191],
    [-66.411, 5.221, 2.227],
    [-64.145, 5.017, 2.306],
  ]) {
    // Dropped auditorium soffits follow the raking floor. Continuous
    // underside planks keep the grain at a fixed scale across each bay.
    b.floor(rectangle(l, r, z - d / 2, z + d / 2), y, t.wood, [], true);
    b.box(x, y + 0.277, z - d / 2 + 0.016, r - l, 0.554, 0.035, 0x70533d);
    b.box(x, y + 0.398, z + d / 2 - 0.02, r - l, 0.795, 0.04, 0x805c40);
    for (const dx of [-5.37, -2.698, 0, 2.698, 5.37]) {
      b.pole(x + dx, y - 0.012, z, 0.217, 0.026, casing);
      b.pole(x + dx, y - 0.027, z, 0.18, 0.014, 0xffffff, 0, 0, 0, t.lit);
    }
  }
  for (const dx of [-5.037, 4.96]) {
    b.box(x + dx, 5.615, -72.091, 0.598, 0.071, 1.214, alloy);
    b.box(
      x + dx,
      5.571,
      -72.091,
      0.547,
      0.024,
      1.147,
      0xffffff,
      0,
      0,
      0,
      t.lit,
    );
  }
  for (const dx of [-4.71, -1.57, 1.57, 4.71]) {
    b.box(x + dx, 5.749, -60.485, 2.758, 0.129, 0.162, alloy);
    b.box(
      x + dx,
      5.668,
      -60.485,
      2.684,
      0.036,
      0.131,
      0xffffff,
      0,
      0,
      0,
      t.lit,
    );
  }
  // Suspended projector with a black lens and isolated left/right speakers.
  b.box(x, 4.834, -64.038, 0.064, 0.373, 0.067, casing);
  b.box(x, 4.599, -64.038, 0.627, 0.203, 0.482, 0x99928a);
  b.pole(x - 0.103, 4.578, -63.781, 0.142, 0.059, casing, 0, PI / 2);
  for (const dx of [-4.528, 4.528]) {
    b.box(x + dx, 4.878, -63.184, 0.193, 0.286, 0.198, 0x272727);
    b.box(x + dx, 4.612, -63.202, 0.36, 0.484, 0.398, 0x242428, 0, 0.159);
  }
}

function platform(world: World, h: (typeof theatres)[number], group: Group) {
  const frame = axes(h.centre, -59.193, PI);
  const b = new Build(Infinity);
  b.walls = floorWalls(world.walls.between(-0.32, 2.26), frame) as any;
  const granite = t.terrazzo.clone();
  granite.color.setRGB(1.882, 2.589, 3.345);
  b.box(0, 0.046, 1.017, 9.927, 0.024, 2.023, 0xc5b9a2);
  b.floor(rectangle(-4.921, 4.921, 0.049, 1.988), 0.059, granite);
  // Three blackboards across the teaching recess. A separate receiver,
  // demonstration table and console leave access to both edges.
  const wall = b.raised(0.372);
  board(wall, -3.059, 3.05);
  board(wall, 0, 3.052, h.number === "2065" ? "basis" : "calculus");
  board(wall, 3.059, 3.05);
  b.box(0, 1.784, 0.027, 9.638, 2.836, 0.043, 0xd4cbb9);
  b.box(0, 4.543, 0.246, 4.766, 0.189, 0.194, 0x514f4a);
  const screen = h.number === "2066" ? 1.623 : 0.136;
  b.box(0, 4.429 - screen / 2, 0.253, 4.627, screen, 0.023, casing);
  b.box(0, 4.429 - screen / 2, 0.269, 4.534, screen - 0.063, 0.013, 0xeae6d9);
  b.box(0, 4.419 - screen, 0.259, 4.655, 0.049, 0.055, casing);
  const s = h.link;
  consoleDesk(b.raised(0.058), s * 2.834, 1.376);
  b.box(-0.537, 0.813, 1.607, 1.852, 0.045, 0.723, 0xad7b51, 0, 0, 0, t.wood);
  b.box(-0.537, 0.431, 1.868, 1.774, 0.723, 0.065, 0x8a5b3e);
  b.walls.rect(-0.537, 1.607, 1.852, 0.723, false);
  for (const dx of [-1.362, 0.288])
    b.box(dx, 0.426, 1.592, 0.062, 0.734, 0.648, casing);
  for (const dx of [-5.741, 5.741]) {
    b.box(dx, 2.865, 0.139, 0.498, 0.799, 0.271, casing);
    b.box(dx, 2.859, 0.291, 0.416, 0.685, 0.045, 0x1e1d1f, 0, 0.081);
  }
  const g = b.finish();
  g.position.set(h.centre, 0, -59.193);
  g.rotation.y = PI;
  group.add(g);
}

export function installTheatres(world: World) {
  const halls = theatres.map((h) => {
    const b = new Build(Infinity);
    const walls = world.walls.between(-0.274, 4.988);
    enclosure(b, walls, h);
    rake(b, walls, h);
    canopy(b, h);
    const g = b.finish();
    g.name = "MC " + h.number;
    platform(world, h, g);
    world.group.add(g);
    return { g, x: h.centre };
  });
  return (p: Player) => {
    for (const { g, x } of halls)
      g.visible = p.y < 5.124 && (p.x - x) ** 2 + (p.z + 66.52) ** 2 < 24 ** 2;
  };
}
