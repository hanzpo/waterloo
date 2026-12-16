// William Tutte Colloquium Room. The soffit returns behind the inner
// wall, clear of the 06 ring round the double-height opening.
import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { MeshStandardMaterial } from "three";
import { Build, PI, canvas, textures as t } from "./build.ts";
import { floorWalls, rect as rectangle } from "./plan.ts";
import { roomSeats } from "./mc-classrooms.ts";
import { tutte as r } from "./mc-seminars.ts";
import { looseTable, registerClass } from "./mc-teaching.ts";
import { tutteChair } from "./mc-tutte-chair.ts";
const charcoal = 0x444340,
  fawn = 0xb1aea6,
  nickel = 0xb8b6ae,
  black = 0x29282a;

function teachingWall(b: Build) {
  // Nine full-height sliding boards under one continuous light.
  b.box(0, 1.467, 0.035, 12.243, 2.934, 0.07, charcoal);
  b.box(0, 1.471, 0.097, 11.71, 2.548, 0.069, 0x716f6c, 0, 0, 0, t.zinc);
  const slate = canvas(1024, 256, (g, w, h) => {
    const field = g.createLinearGradient(0, 0, 0, h);
    field.addColorStop(0, "#8e8b95");
    field.addColorStop(0.12, "#413e48");
    field.addColorStop(0.568, "#27262c");
    field.addColorStop(1, "#343238");
    g.fillStyle = field;
    g.fillRect(0, 0, w, h);
    // Soft wipe marks remain visible beside the moving trays.
    for (const [x, y, a] of [
      [61, 95, 0.16],
      [113, 74, 0.061],
      [183, 167, 0.08],
      [291, 82, 0.142],
      [365, 137, 0.12],
      [576, 88, 0.134],
      [752, 133, 0.147],
      [921, 101, 0.19],
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(((x % 7) - 3) * 0.21);
      g.scale(1, 0.419);
      const chalk = g.createRadialGradient(0, 0, 0, 0, 0, 82);
      chalk.addColorStop(0, "rgba(128,124,118," + a * 0.585 + ")");
      chalk.addColorStop(1, "rgba(181,175,165,0)");
      g.fillStyle = chalk;
      g.fillRect(-89, -89, 178, 178);
      g.restore();
    }
    for (let i = 0; i <= 9; i++) {
      const line = g.createLinearGradient(
        (i * w) / 9 - 6,
        0,
        (i * w) / 9 + 6,
        0,
      );
      line.addColorStop(0, "#d6d3c400");
      line.addColorStop(0.51, "#c8bfb952");
      line.addColorStop(1, "#d6d3c400");
      g.fillStyle = line;
      g.fillRect((i * w) / 9 - 6, 0, 12, h);
    }
  });
  const chalk = new MeshStandardMaterial({ map: slate, roughness: 0.581 });
  b.face(
    [
      [-5.826, 0.229, 0.142],
      [5.826, 0.229, 0.142],
      [5.826, 2.716, 0.142],
      [-5.826, 2.716, 0.142],
    ],
    chalk,
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  );
  for (let i = 1; i < 9; i++) {
    const x = -5.826 + 1.29467 * i;
    b.box(x, 1.472, 0.147, 0.018, 2.494, 0.015, 0x555354, 0, 0, 0, t.zinc);
  }
  for (const x of [-4.532, 0.642, 4.526]) {
    b.box(x, 1.301, 0.217, 0.339, 0.046, 0.162, 0x9d9992);
    b.box(x, 1.249, 0.165, 0.252, 0.094, 0.046, 0x363436);
    b.box(x + 0.013, 1.339, 0.229, 0.139, 0.029, 0.031, 0xedebe5);
  }
  b.box(0, 2.815, 0.185, 11.743, 0.053, 0.125, 0xffffff, 0, 0, 0, t.lit);
  b.box(0, 2.882, 0.198, 12.061, 0.061, 0.364, 0x262427);
  b.box(0, 2.769, 0.285, 3.613, 0.082, 0.083, 0x312f32);
  for (const side of [-1, 1]) {
    b.box(
      side * 5.967,
      2.657,
      0.242,
      0.217,
      0.196,
      0.292,
      0xe5e4df,
      side * -0.21,
    );
    b.box(
      side * 5.966,
      2.644,
      0.394,
      0.184,
      0.142,
      0.015,
      0xc8c3c0,
      side * -0.21,
    );
  }
  // Equipment table, to the lecturer's left.
  looseTable(b, 4.628, 1.492, 1.686, 0x898a89);
  b.walls.rect(4.628, 1.492, 1.686, 0.599, false);
  b.box(4.902, 0.897, 1.444, 0.356, 0.301, 0.215, 0x25282a);
  b.box(4.902, 0.892, 1.556, 0.313, 0.236, 0.031, 0x454449);
  b.box(5.785, 1.173, 0.126, 0.181, 0.151, 0.113, black);
}

function acousticPanels(b: Build) {
  // Alternating relief columns under the pairs of spots, with short
  // crossbars interrupting the ridges at different heights. The small
  // grooves are carried by the height map shared by all three panels.
  const profile = canvas(256, 256, (g, w, h) => {
    g.fillStyle = "#555555";
    g.fillRect(0, 0, w, h);
    const top = [6, 37, 24, 13, 35, 9, 31, 44, 12, 21, 41, 14, 35, 6, 24, 13];
    for (const [i, y] of top.entries()) {
      const rib = g.createLinearGradient(i * 16, 0, i * 16 + 12, 0);
      rib.addColorStop(0, "#7d7d7d");
      rib.addColorStop(0.3, "#ececec");
      rib.addColorStop(1, "#929292");
      g.fillStyle = rib;
      for (const a of [0, 128]) {
        g.fillRect(i * 16, a, 12, y);
        g.fillRect(i * 16, a + y + 21, 12, 54);
        g.fillRect(i * 16, a + y + 93, 12, 126 - y - 93);
      }
    }
  });
  const relief = new MeshStandardMaterial({
    color: 0x949a9e,
    bumpMap: profile,
    bumpScale: 0.228,
    roughness: 0.816,
  });
  for (const v of r.benches) {
    b.box(-6.067, 1.777, v, 0.105, 1.995, 2.046, 0x81888b);
    const n = v - 0.997,
      s = v + 0.997;
    b.face(
      [
        [-6.011, 0.801, s],
        [-6.011, 0.801, n],
        [-6.011, 2.759, n],
        [-6.011, 2.759, s],
      ],
      relief,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
    // Staggered pearl anodised fins in front of the relief sheet.
    const ribs = [
      [-0.897, 0.074],
      [-0.746, 0.029],
      [-0.579, 0.061],
      [-0.422, 0.101],
      [-0.217, 0.046],
      [-0.063, 0.094],
      [0.09, 0.057],
      [0.283, 0.081],
      [0.476, 0.035],
      [0.594, 0.083],
      [0.779, 0.06],
      [0.919, 0.036],
    ];
    for (const [p, d] of ribs)
      for (const h of [1.293, 2.264]) {
        b.box(-6.008 + d / 2, h, v + p, d, 0.951, 0.062, 0x9ca2a7);
      }
    b.box(-5.984, 1.771, v, 0.052, 0.027, 2.005, nickel);
    for (const [i, y] of [
      [-0.915, 1.271],
      [-0.604, 1.596],
      [-0.333, 1.222],
      [-0.216, 1.438],
      [0.084, 0.995],
      [0.388, 1.364],
      [0.695, 1.307],
      [0.874, 1.543],
    ])
      for (const h of [y, y + 0.966])
        b.box(-5.981, h, v + i, 0.088, 0.044, 0.091, 0xaaaaad);
    b.box(-5.701, 0.405, v, 0.614, 0.124, 2.231, 0x555556);
    b.box(-5.701, 0.333, v, 0.573, 0.083, 2.207, 0x403f41);
    for (const edge of [-0.966, 0.966])
      b.box(-5.684, 0.153, v + edge, 0.465, 0.306, 0.066, steelBlue);
    b.walls.rect(-5.694, v, 0.619, 2.23, false);
    for (const d of [-0.501, 0.503]) {
      b.pole(-5.774, 2.898, v + d, 0.084, 0.027, black);
      b.pole(-5.774, 2.882, v + d, 0.052, 0.014, 0xffffff, 0, 0, 0, t.lit);
    }
  }
}
const steelBlue = 0x5c6166;
function ceilingGrid(b: Build) {
  const cream = 0xbdb6a8,
    rail = 0x5d5b56;
  // The back projects below the open 06 well. Use a lip beyond the
  // doors and bring the lower ceiling out to the two rear tables.
  for (const side of [-1, 1]) {
    b.box(side * 6.116, 1.453, 5.68, 0.012, 2.906, 11.353, charcoal);
    b.box(side * 6.063, 0.064, 5.68, 0.112, 0.128, 11.353, 0x3d3c37);
    b.box(side * 5.798, 2.991, 5.68, 0.649, 0.173, 11.353, black);
    b.box(side * 5.796, 3.857, 5.413, 0.639, 1.709, 10.827, fawn);
    for (const v of [2.309, 5.549, 8.807])
      b.box(side * 5.465, 3.937, v, 0.034, 0.116, 1.381, steelBlue);
  }
  b.box(0, 3.852, 0.481, 11.001, 1.791, 0.943, cream);
  b.box(0, 3.852, 10.904, 11.001, 1.791, 0.903, cream);
  b.box(0, 2.929, 10.892, 12.244, 0.089, 0.923, charcoal);
  for (const x of [
    -4.757, -3.392, -2.039, -0.682, 0.682, 2.039, 3.392, 4.757,
  ]) {
    b.box(x, 3.926, 0.959, 1.016, 0.117, 0.027, 0x605f5b);
    b.box(x, 3.866, 0.976, 1.018, 0.019, 0.038, 0xdfdcd3);
  }
  // Square pendant lanterns nested in a grey steel egg-crate.
  b.box(0, 5.233, 5.711, 11.054, 0.115, 9.553, 0xe9e8df);
  for (let i = 0; i < 6; i++)
    b.box(-5.437 + i * 2.1748, 4.841, 5.702, 0.148, 0.695, 9.586, rail);
  for (let j = 0; j < 5; j++)
    b.box(0, 4.841, 0.971 + j * 2.357, 10.992, 0.687, 0.139, rail);
  for (const x of [-4.347, -2.174, 0, 2.174, 4.347]) {
    for (const v of [2.147, 4.505, 6.863, 9.221]) {
      b.box(x, 4.792, v, 0.851, 0.812, 0.851, 0xffffff, 0, 0, 0, t.lit);
      b.box(x, 4.379, v, 0.895, 0.042, 0.895, steelBlue);
      b.box(x, 4.356, v, 0.836, 0.014, 0.836, 0xffffff, 0, 0, 0, t.lit);
      for (const u of [-0.421, 0.421])
        for (const s of [-0.421, 0.421])
          b.box(x + u, 4.792, v + s, 0.024, 0.813, 0.024, steelBlue);
    }
  }
  for (const side of [-1, 1]) {
    b.box(
      0.025 + side * 0.067,
      3.937,
      5.663,
      0.019,
      0.992,
      0.022,
      0x292829,
      0,
      0,
      side * 0.073,
    );
    b.box(0.044, 3.343, 5.679 + side * 0.223, 0.487, 0.116, 0.062, 0x363335);
    for (const x of [-0.129, -0.072, -0.015, 0.042, 0.099, 0.156]) {
      b.box(x, 3.343, 5.679 + side * 0.263, 0.031, 0.103, 0.018, 0x716f69);
    }
  }
  b.box(0.031, 4.024, 5.682, 0.074, 1.086, 0.091, steelBlue);
  b.box(0.031, 3.514, 5.682, 0.529, 0.077, 0.389, black);
  b.box(0.031, 3.356, 5.676, 0.556, 0.235, 0.491, 0xc6c5ba);
  b.box(0.031, 3.352, 5.429, 0.416, 0.142, 0.018, 0x3c3b36);
  b.pole(0.159, 3.353, 5.396, 0.062, 0.088, 0x171e29, 0, PI / 2);
}

export function tutteRoom(world: World) {
  const b = new Build(Infinity);
  b.walls = floorWalls(
    world.walls.between(r.y! - 0.27, r.y! + 1.736),
    r.frame,
  ) as Walls;
  const wool = t.broadloom.clone();
  wool.color.setHex(0x776857);
  b.floor(rectangle(-6.123, 6.123, 0, 11.347), 0, wool);
  ceilingGrid(b);
  teachingWall(b);
  acousticPanels(b);
  for (const v of [-1.051, 1.051]) {
    looseTable(b, v, 10.807, 1.829, 0xb1afa7);
    b.walls.rect(v, 10.807, 1.823, 0.602, false);
  }
  for (const [v, n] of r.rows)
    for (const side of [-1, 1]) {
      const width = 0.789 * (n - 1) + 0.579;
      const x = side * (0.964 + (0.789 * (n - 1)) / 2);
      b.walls.rect(x, v, width, 0.541, false);
      b.contact(x, v, width + 1.044, 1.123, 0.013);
    }
  for (const s of roomSeats(r)) if (!s.bench) tutteChair(b, s.u!, s.v!);
  registerClass(world, r, b.finish());
}
