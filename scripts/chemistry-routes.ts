import { chemistryLevels as levels, wells } from "../src/chemistry-floor.ts";
import { chemistryGrade } from "../src/chemistry-grade.ts";
const [B, F, S, T] = levels;
function climb(w: (typeof wells)[number], from: number, to: number) {
  const { left, start, turn, right, a, b, back, s } = w;
  const x = (left + start) * 0.5,
    u = (turn + right) * 0.5,
    z = back + 1.428 * s;
  const path = [[x, z, levels[from]]];
  for (let n = from; n < to; n++) {
    path.push(
      [x, a, levels[n]],
      [u, a, (levels[n] + levels[n + 1]) * 0.5],
      [u, b, (levels[n] + levels[n + 1]) * 0.5],
      [x, b, levels[n + 1]],
    );
  }
  path.push([x, z, levels[to]]);
  return path;
}
const underground = [
  [80.846, -84.657, -1.274],
  [82.601, -84.657, -1.274],
  [92.467, -84.657, B],
  [103.436, -86.732, B],
  [111.569, -86.732, B],
  [111.569, -83.542, B],
];
const dc = [
  [155.876, -83.253, T],
  [170.011, -83.253, 4.88],
  [200.059, -83.253, 4.23],
  [200.059, -113.143, 4.23],
  [196.974, -113.143, 4.23],
  [196.974, -122.494, 0.046],
];
export const chemistryRoutes = [
  [
    "C2 MC 1103 to DC 2832 through the north stair",
    [...underground, ...climb(wells[0], 0, 3), ...dc],
  ],
  [
    "C2 basement to south elevator and WATLab",
    [
      ...underground,
      [126.04, -83.542, B],
      [126.04, -56.669, B],
      [147.605, -56.669, B],
      [147.605, -69.93, B],
      [143.929, -69.93, B],
      [143.929, -81.039, B],
      [126.04, -81.039, B],
      [126.04, -83.542, B],
    ],
  ],
  [
    "C2 from Food Services Walk to the south doors",
    [
      [144.617, -94.227, -2.592],
      [144.617, -83.522, F],
      [104.926, -83.522, F],
      [104.926, -56.631, F],
      [109.649, -56.631, F],
      [109.649, -46.026, -2.592],
    ],
  ],
  [
    "C2 from eastern steps through to Food Services Walk",
    [
      [169.342, -57.311, chemistryGrade(169.342, -57.311)],
      [163.735, -57.311, -2.592],
      [162.066, -55.911, -2.592],
      [154.964, -55.911, F],
      [146.912, -56.698, F],
      [146.912, -83.513, F],
      [144.618, -83.513, F],
      [144.618, -90.983, -2.592],
    ],
  ],
  [
    "C2 east stair up to third and across 3013",
    [
      [109.649, -46.026, -2.592],
      [109.649, -56.593, F],
      ...climb(wells[1], 1, 3),
      [146.858, -56.779, T],
      [146.858, -70.124, T],
      [104.945, -70.124, T],
      [104.945, -83.321, T],
      [146.392, -83.321, T],
      ...dc,
    ],
  ],
  [
    "C2 across both public levels to the ESC connection",
    [
      ...underground,
      ...climb(wells[0], 0, 2),
      [104.981, -83.548, S],
      [104.981, -56.585, S],
      [108.609, -56.585, S],
      [108.609, -39.498, S],
      [108.609, -56.589, S],
      ...climb(wells[1], 2, 3),
      [108.612, -56.586, T],
      [108.612, -39.499, T],
    ],
  ],
  [
    "C2 under the two levels of the ESC bridge",
    [
      [99.613, -44.761, chemistryGrade(99.613, -44.761)],
      [120.112, -44.761, -2.592],
    ],
  ],
  [
    "C2 east of MC above the basement tunnel",
    [
      [98.141, -90.705, chemistryGrade(98.141, -90.705)],
      [98.141, -79.327, chemistryGrade(98.141, -79.327)],
    ],
  ],
  [
    "C2 sunken north walk",
    [
      [137.172, -93.791, -2.592],
      [151.67, -93.791, -2.592],
      [155.979, -93.791, -1.154],
      [167.397, -93.791, chemistryGrade(167.397, -93.791)],
    ],
  ],
];
