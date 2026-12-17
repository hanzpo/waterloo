// 2076 on the north side, 2073 through the middle. MC 02 shows independent
// swings, alcove returns and two cases embedded in the 2076 wall face.
import type { Build } from "./build.ts";
import { second, secondTeachingDoors } from "./mc-classrooms.ts";
import { classroomHeads } from "./mc-first-classes.ts";
import { textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";

// Trim out both teaching islands. The change of finish is just under each
// threshold, including the four different recesses along the 2073 face.
export const secondClassFinishes = [
  [
    [41.536, -141.818],
    [79.446, -141.818],
    [79.446, -129.328],
    [41.536, -129.328],
  ],
  [
    [48.063, -103.707],
    [54.573, -103.707],
    [54.573, -104.183],
    [58.186, -104.183],
    [58.186, -103.767],
    [60.778, -103.767],
    [60.778, -104.183],
    [64.426, -104.183],
    [64.426, -103.767],
    [67.006, -103.767],
    [67.006, -104.183],
    [72.696, -104.183],
    [72.696, -103.707],
    [79.51, -103.707],
    [79.51, -92.857],
    [48.063, -92.857],
  ],
];

export function secondClasses(b: Build) {
  const m = b.raised(second),
    walls = b.walls,
    h = 5.931 - second;
  const paint = 0xe7e2d5,
    concrete = 0xd7d2c6,
    base = 0x4c4947;
  const polished = t.terrazzo.clone();
  polished.color.setRGB(1.834, 2.853, 3.641);
  polished.roughness = 0.461;
  polished.userData.scale = 1.219;
  for (const surface of secondClassFinishes) m.floor(surface, 0, polished);
  function mass(l: number, r: number, n: number, s: number, colour = paint) {
    const x = (l + r) / 2,
      z = (n + s) / 2,
      w = r - l,
      d = s - n;
    m.box(x, h / 2, z, w, h, d, colour);
    m.box(x, 0.061, z, w + 0.014, 0.122, d + 0.016, base);
    walls.rect(x, z, w, d);
  }
  // The six perimeter bays have a deeper pier at each end of a recessed
  // panel. Keep the narrow gaps up against the exterior wall, not across it.
  mass(41.46, 79.54, -141.91, -141.713);
  for (const [l, r] of [
    [41.613, 42.636],
    [47.253, 48.872],
    [53.472, 55.107],
    [59.708, 61.326],
    [65.944, 67.562],
    [72.163, 73.798],
    [78.398, 79.336],
  ])
    mass(l, r, -141.713, -140.993, concrete);
  mass(41.46, 41.613, -141.713, -129.41);
  mass(54.204, 54.375, -140.993, -129.41);
  mass(66.676, 66.83, -140.993, -129.41);
  mass(79.336, 79.54, -141.713, -129.41);
  for (const [l, r] of [
    [41.46, 46.35],
    [47.406, 52.569],
    [53.642, 54.937],
    [56.01, 65.041],
    [66.097, 67.409],
    [68.465, 77.495],
    [78.552, 79.54],
  ])
    mass(l, r, -129.41, -129.246);
  // Reveal depths are set by the front edge of the 2076A through F bays.
  for (const [l, r] of [
    [41.46, 42.21],
    [44.799, 46.077],
    [47.679, 48.446],
    [52.143, 52.313],
    [53.898, 54.682],
    [56.283, 56.436],
    [60.134, 62.025],
    [64.615, 64.768],
    [66.37, 67.136],
    [68.738, 70.374],
    [72.401, 73.372],
    [77.069, 77.223],
    [78.824, 79.54],
  ])
    mass(l, r, -129.246, -128.64, concrete);
  // 2076A and E. Pinboard, slim metal case and two overlapping panes.
  function display(l: number, r: number) {
    const x = (l + r) / 2,
      w = r - l;
    walls.add([l, -128.747], [r, -128.747], 0.073);
    m.box(x, 1.541, -128.829, w, 1.209, 0.054, 0x917458);
    for (const y of [0.966, 2.099])
      m.box(x, y, -128.754, w, 0.072, 0.154, 0x8b8880);
    for (const u of [l + 0.026, x, r - 0.026])
      m.box(u, 1.532, -128.732, 0.048, 1.101, 0.124, 0x868481);
    for (const [i, u] of [0.193, 0.326, 0.475, 0.741, 0.866].entries()) {
      const y = [1.523, 1.78, 1.591, 1.718, 1.425][i];
      m.box(
        l + w * u,
        y,
        -128.794,
        0.213,
        0.292,
        0.007,
        i === 3 ? 0xccad6d : 0xecdfc7,
      );
      m.box(l + w * u, y + 0.081, -128.789, 0.169, 0.026, 0.005, 0x493645);
      for (const v of [0.027, 0, -0.027])
        m.box(l + w * u, y + v, -128.789, 0.138, 0.009, 0.003, 0x877461);
    }
    for (const side of [-1, 1])
      pane(
        m,
        x + (side * w) / 4,
        1.532,
        -128.709 + side * 0.011,
        w / 2 - 0.053,
        1.064,
        t.insideGlass,
        0xa6adab,
      );
  }
  display(42.21, 44.799);
  display(70.374, 72.401);

  // 2017, 2054. On the 2073 side the two central doors are set into
  // smaller recesses. Between them the partition returns to the column
  // line. A second, unequal rhythm of piers breaks up the board wall.
  mass(47.986, 48.139, -103.774, -92.925);
  mass(63.439, 63.575, -104.117, -92.925);
  mass(79.438, 79.54, -104.31, -92.925);
  mass(47.986, 79.54, -92.925, -92.791);
  for (const [l, r] of [
    [48.139, 48.395],
    [53.966, 54.664],
    [60.185, 60.849],
    [66.421, 67.085],
    [72.656, 73.32],
    [78.876, 79.438],
  ])
    mass(l, r, -93.371, -92.925, concrete);
  mass(47.986, 48.548, -103.774, -103.64);
  mass(49.621, 54.664, -104.31, -103.64);
  mass(54.664, 58.106, -104.25, -104.117);
  mass(58.106, 58.277, -104.25, -103.834);
  mass(58.106, 59.009, -103.834, -103.7);
  mass(60.083, 60.849, -103.834, -103.7);
  mass(60.185, 60.849, -104.25, -103.834, concrete);
  mass(60.849, 64.495, -104.25, -104.117);
  mass(64.342, 64.495, -104.117, -103.834);
  mass(63.575, 64.615, -103.834, -103.7);
  mass(65.671, 67.085, -103.834, -103.7);
  mass(66.421, 67.085, -104.25, -103.834, concrete);
  mass(67.085, 72.606, -104.25, -104.117);
  mass(72.606, 74.991, -104.31, -103.64);
  mass(76.064, 78.075, -103.774, -103.64);
  mass(78.075, 79.438, -104.31, -103.536);
  // The projecting wall has a return on its 2073 face behind the case.
  mass(76.166, 76.32, -104.31, -103.774);
  mass(77.768, 78.075, -104.31, -103.774);
  mass(76.32, 77.768, -104.305, -104.163);
  classroomHeads(m, secondTeachingDoors, h, paint);
}
