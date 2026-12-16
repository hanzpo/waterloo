import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import type { Flight } from "./levels.ts";
import { axes } from "./plan.ts";
import { textures as t, PI } from "./build.ts";
import {
  entryStair,
  east,
  eastReturn,
  access,
  ground,
} from "./library-floor.ts";
import { rectangle as rect } from "./student-market.ts";
const alloy = 0xa7a7a0,
  grit = 0xa49d90;
function guard(
  b: Build,
  a: number[],
  d: number[],
  y: number,
  h = y,
  pickets = true,
  side = true,
) {
  const w = Math.hypot(a[0] - d[0], a[1] - d[1]);
  const n = Math.ceil(w / 1.54);
  const at = (u: number, v: number): [number, number, number] => [
    a[0] + u * (d[0] - a[0]),
    y + (h - y) * u + v,
    a[1] + u * (d[1] - a[1]),
  ];
  for (let j = 0; j <= n; j++) {
    b.pole(...at(j / n, 0.524), 0.06, 1.077, alloy);
    b.pole(...at(j / n, 0.035), 0.128, 0.081, 0x515455);
  }
  b.tube(at(0, 1.042), at(1, 1.042), 0.063, alloy);
  b.tube(at(0, 0.689), at(1, 0.689), 0.046, alloy);
  if (pickets) {
    b.tube(at(0, 0.102), at(1, 0.102), 0.049, alloy);
    for (let j = 0; j < n * 10; j++)
      b.box(...at(j / (n * 10), 0.386), 0.029, 0.566, 0.029, alloy);
  }
  if (side) b.walls.add(a, d, 0.059, false);
}
function approach(b: Build, r: Flight, section: boolean) {
  const { width, steps, run, angle, surface, at, landing, start } = r;
  const rise = (r.high - r.low) / steps;
  const advance = (run - landing) / steps;
  if (r !== access[0] && r !== access[1]) {
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) * advance + (i >= steps / 2 ? landing : 0);
      const [x, z] = at(u, 0),
        [X, Z] = at(u - advance * 0.5 + 0.029, 0);
      b.box(
        x,
        surface(u) - 0.073,
        z,
        advance,
        rise + 0.146,
        width,
        grit,
        angle,
      );
      b.box(
        X,
        surface(u) + rise / 2 + 0.002,
        Z,
        0.061,
        0.008,
        width - 0.01,
        0xc5c2b9,
        angle,
      );
    }
    if (landing) {
      const [x, z] = at(start + landing / 2, 0);
      b.box(x, surface(start) - 0.146, z, landing, 0.292, width, grit, angle);
    }
  } else {
    const points = [
      at(0, -width / 2),
      at(0, width / 2),
      at(run, width / 2),
      at(run, -width / 2),
    ];
    b.face(
      points.map(([x, z], i) => [x, surface(i < 2 ? 0 : run), z]),
      t.path,
      points,
    );
  }
  const cuts = landing ? [0, start, start + landing, run] : [0, run];
  for (let j = 1; j < cuts.length; j++) {
    const u = cuts[j - 1],
      v = cuts[j],
      y = surface(u),
      h = surface(v);
    const [x, z] = at((u + v) / 2, 0);
    const slope = Math.atan2(h - y, v - u);
    const d = Math.hypot(v - u, h - y);
    b.box(
      x,
      (h + y) / 2 - (section ? 0.122 : 0.19),
      z,
      d,
      0.209,
      width - 0.034,
      grit,
      angle,
      0,
      slope,
    );
    const bars = [-width / 2, width / 2];
    if (r === entryStair) bars.push(-2.896, 2.896);
    if (r === east) bars.push(0);
    for (const side of bars) {
      const a = at(u, side),
        c = at(v, side);
      guard(b, a, c, y + 0.035, h + 0.035, section);
    }
  }
}
function slats(
  b: Build,
  x: number,
  z: number,
  rot: number,
  w: number,
  y = ground,
) {
  const { point } = axes(x, z, rot);
  for (let j = -3; j <= 3; j++) {
    const [a, c] = point(0, j * 0.079);
    b.box(a, y + 0.445, c, w, 0.082, 0.072, 0xab5733, rot);
  }
  for (const u of [-w * 0.339, w * 0.339]) {
    const [a, c] = point(u, 0);
    b.box(a, y + 0.2, c, 0.318, 0.407, 0.535, 0xaba59c, rot);
  }
  b.contact(x, z, w + 1.3, 1.65, y + 0.019, rot);
  b.walls.add(point(0.183 - w / 2, 0), point(w / 2 - 0.183, 0), 0.297, false);
}
export function peristyle(b: Build) {
  const w = b.walls;
  // Offsets below the rail keep a camera on the outer edge out of the plinth.
  for (const p of [
    [
      [36.183, 163.619],
      [88.134, 163.619],
    ],
    [
      [36.183, 163.619],
      [36.183, 215.581],
    ],
    [
      [36.183, 215.581],
      [57.967, 215.581],
    ],
    [
      [68.445, 215.581],
      [88.119, 215.581],
    ],
    [
      [88.119, 215.581],
      [88.119, 193.174],
    ],
    [
      [88.119, 184.474],
      [88.119, 163.619],
    ],
  ])
    w.add(...(p as [number[], number[]]), 0.059, false);
  for (const f of [entryStair, east, eastReturn]) approach(b, f, false);
  for (const f of access) approach(b, f, true);
  function slab(a: number, n: number, c: number, s: number, h = ground) {
    b.floor(rect(a, n, c, s), h, t.path);
    b.box(
      (a + c) * 0.5,
      h - 0.138,
      (n + s) * 0.5,
      c - a,
      0.258,
      s - n,
      0xabaa9e,
    );
  }
  slab(66.353, 215.72, 68.445, 217.937);
  slab(75.489, 215.787, 77.551, 217.937, 0.592);
  slab(88.26, 184.474, 90.634, 193.174);
  guard(b, [66.353, 217.937], [68.445, 217.937], ground);
  guard(b, [75.489, 215.787], [77.551, 215.787], 0.592);
  guard(b, [77.551, 215.787], [77.551, 217.937], 0.592);
  guard(b, [88.26, 193.174], [90.634, 193.174], ground);
  // The stone plinth carries the continuous public walk round all four sides.
  for (const [x, z, r, d] of [
    [42.99, 211.311, 0, 3.15],
    [52.412, 211.319, 0, 6.283],
    [71.872, 211.307, 0, 6.28],
    [81.262, 211.313, 0, 3.104],
    [40.379, 199.47, PI / 2, 6.55],
    [40.373, 179.747, PI / 2, 6.505],
    [83.921, 199.474, PI / 2, 6.52],
    [83.932, 179.739, PI / 2, 6.54],
    [52.133, 167.857, 0, 6.672],
    [71.86, 167.864, 0, 6.452],
  ])
    slats(b, x, z, r, d);
  for (const [x, z] of [
    [55.772, 220.815],
    [69.754, 221.812],
    [80.666, 222.461],
  ])
    slats(b, x, z, 0, 2.427, 0.013);
  for (const x of [46.218, 56.228, 67.731, 78.166]) {
    for (const z of [211.257, 167.906])
      b.contact(x, z, 1.924, 1.867, ground + 0.022);
  }
  // The blade sits beside the walk. The glass stays clear over both door pairs.
  b.box(56.64, 1.417, 221.544, 0.842, 2.861, 0.246, 0x1d2024, -0.214);
  b.panel(56.608, 1.457, 221.68, 0.84, 2.714, -0.214, (g, W, H) => {
    g.fillStyle = "#181a1b";
    g.fillRect(0, 0, W, H);
    g.font = "bold 71px Arial";
    g.fillStyle = "#f8f8ee";
    g.fillText("UNIVERSITY OF", 33, 123, W - 67);
    g.font = "bold 82px Arial";
    g.fillText("WATERLOO", 33, 214, W - 67);
    for (const [i, col] of [
      "#fff48b",
      "#f6da38",
      "#ffcc02",
      "#ecb204",
    ].entries()) {
      g.fillStyle = col;
      g.fillRect(128 * i, 259, 128, 36);
    }
    g.font = "bold 209px Arial";
    g.fillStyle = "#f2ca13";
    g.fillText("DP", 27, 592);
    g.fillStyle = "#fff";
    g.font = "57px Arial";
    g.fillText("Dana", 33, 718);
    g.fillText("Porter", 33, 785);
    g.fillText("Library", 33, 852);
  });
  w.add([56.181, 221.641], [57.086, 221.418], 0.118);
}
