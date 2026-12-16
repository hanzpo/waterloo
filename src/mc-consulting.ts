import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { Build, PI, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { consulting } from "./mc-four-floor.ts";
import { registerClass, deskChair } from "./mc-teaching.ts";
import { labSeats } from "./mc-lab-floor.ts";
import { blockWall } from "./mc-lab-gallery.ts";
import { pane } from "./door-joinery.ts";

const graphite = 0x3c4651,
  rail = 0x9a9a99;
function studyScreen(b: Build, l: number, r: number, v: number) {
  const n = Math.round((r - l) / 1.244),
    unit = (r - l) / n;
  b.walls.add([l, v], [r, v], 0.045);
  for (let i = 0; i <= n; i++) {
    b.box(l + i * unit, 1.097, v, 0.042, 2.194, 0.068, rail);
    if (i === n) break;
    const u = l + (i + 0.5) * unit,
      w = unit - 0.041;
    b.box(u, 0.661, v, w, 1.239, 0.062, 0x979895);
    b.box(u, 1.544, v, w, 0.488, 0.037, 0xd1dae2);
    pane(b, u, 1.981, v, w, 0.339, t.insideGlass, 0xc5d5de);
    for (const y of [0.036, 1.292, 1.796, 2.172])
      b.box(u, y, v, w, 0.035, 0.064, rail);
  }
}
function cork(b: Build) {
  b.box(-2.419, 1.653, 0.047, 1.448, 1.016, 0.083, 0xc4c1b6);
  b.box(-2.419, 1.653, 0.093, 1.388, 0.956, 0.011, 0x9d8369);
  // Pinned handouts and a timetable are drawn once on the board.
  b.panel(-2.419, 1.654, 0.104, 1.368, 0.934, 0, (g, w, h) => {
    g.fillStyle = "#876b50";
    g.fillRect(0, 0, w, h);
    for (const [x, y, a, c, title] of [
      [66, 76, -0.061, "#f5f5e7", "CS 135"],
      [182, 105, 0.093, "#91c7d5", "HELP HOURS"],
      [331, 81, -0.034, "#ffc747", "CS 241"],
      [422, 163, 0.141, "#ecd6d1", "CS 246"],
      [114, 229, 0.072, "#f3b88f", "CS 136"],
      [253, 212, -0.17, "#f7ede7", "CONSULTING"],
      [387, 267, -0.109, "#a29bc8", "CS 240"],
    ] as [number, number, number, string, string][]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = c;
      g.fillRect(-62, -67, 124, 134);
      g.fillStyle = "#152a34";
      g.font = "bold 15px sans-serif";
      g.fillText(title, -52, -39);
      for (let i = 0; i < 7; i++)
        g.fillRect(-48, -19 + 9 * i, i === 6 ? 61 : 95, 1.6);
      g.fillStyle = "#b83227";
      g.fillRect(-1, -64, 5, 5);
      g.restore();
    }
  });
}
export function csCentre(world: World | Build) {
  const b = new Build(Infinity),
    r = consulting;
  b.walls = floorWalls(
    world.walls.between(r.y - 0.271, r.y + 1.76),
    r.frame,
  ) as Walls;
  b.floor(
    [
      [-4.53, 0.007],
      [3.57, 0.007],
      [3.57, 8.366],
      [-3.417, 8.366],
      [-3.417, 5.873],
      [-4.53, 5.873],
    ],
    0.009,
    t.broadloom,
  );
  const finish = blockWall().clone();
  finish.color.setHex(0x586369);
  b.wall([-4.547, 0.018], [3.575, 0.018], 0.021, 3.083, finish);
  b.wall([-4.49, 5.773], [-4.49, 0.018], 0.021, 3.083, finish);
  b.wall([3.575, 8.348], [-3.409, 8.348], 0.021, 3.083, finish);
  b.box(-0.46, 0.063, 0.026, 8.15, 0.126, 0.047, 0x454642);
  b.box(0.781, 1.538, 0.052, 4.325, 1.25, 0.085, 0xb8b7b3);
  b.box(0.781, 1.537, 0.1, 4.246, 1.175, 0.014, 0xf2f1ed);
  b.box(0.781, 0.933, 0.118, 4.323, 0.046, 0.108, 0x9b9a96);
  cork(b);
  studyScreen(b, -2.437, 2.468, 4.046);
  for (const v of [2.289, 5.848]) {
    b.walls.rect(-0.155, v, 3.96, 2.299, false);
    b.box(-0.155, 0.739, v, 3.96, 0.056, 1.437, 0xdfc9a5);
    b.box(-0.155, 0.663, v, 3.783, 0.142, 1.344, 0x504f4b);
    for (const u of [-1.984, 1.674])
      for (const side of [-1, 1])
        b.box(u, 0.334, v + side * 0.549, 0.043, 0.667, 0.052, 0x393635);
    b.box(0.18, 0.785, v, 0.227, 0.043, 0.115, 0x474846);
    b.contact(-0.155, v, 5.04, 3.947, 0.013);
  }
  for (const s of labSeats(r)) {
    if (s.side! > 0) deskChair(b, s.u!, s.v!, true);
    else {
      b.box(s.u!, 0.448, s.v!, 0.421, 0.053, 0.421, graphite);
      b.box(s.u!, 0.678, s.v! - 0.206, 0.416, 0.424, 0.041, 0x898985, 0, 0.114);
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          b.box(
            s.u! + i * 0.177,
            0.23,
            s.v! + j * 0.165,
            0.027,
            0.461,
            0.031,
            0x393b3e,
          );
    }
  }
  const bench = 3.108;
  b.box(bench, 0.237, 3.279, 0.729, 0.434, 5.839, 0xae916c);
  b.box(bench, 0.468, 3.279, 0.745, 0.102, 5.857, 0x466673);
  b.walls.rect(bench, 3.279, 0.745, 5.857, false);
  for (const v of [1.353, 4.043, 6.733]) {
    for (const u of [-2.295, 0, 2.295]) {
      b.box(u, 3.073, v, 0.624, 0.063, 1.244, rail);
      b.box(u, 3.031, v, 0.562, 0.029, 1.169, 0xffffff, 0, 0, 0, t.lit);
    }
    b.box(-1.222, 3.064, v + 0.211, 0.565, 0.067, 0.569, 0x6b6965, PI / 2);
  }
  registerClass(world, r, b.finish());
}
