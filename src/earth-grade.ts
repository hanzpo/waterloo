import { gardenRim } from "./rock-court-grade.ts";
import { driveWest, driveStart, museumLaneGrade } from "./museum-lane-grade.ts";
// The science court falls below the Rock Garden, first to C2, then to
// the loading doors behind ESC. The service lane has its own survey.
import { laneCut, laneRim, laneWest } from "./service-grade.ts";
import {
  chemistryCut,
  chemistryRows,
  chemistryX,
  chemistryGrade,
} from "./chemistry-grade.ts";

// prettier-ignore
export const earthX = [
  74.288, 79.986, 83.478, 85.621, 89.817, 93.97, 98.041, 103.442,
  113.332, 119.781, 133.112, 142.014, 147.988, 151.852, 155.948, 160.605,
  163.93, 165.281, 167.83, 170.154, 174.397, 178.438, 183.098, 193.751,
  197.516, 202.086, 207.159, 215.245,
];
const a = -2.62, // cross passage at Biology 1
  b = -2.793, // below the laboratory slabs
  c = -3.249, // depression below the fossil pit
  d = -1.911, // sill of the lower lobby
  f = -2.915;
const rim = laneCut[3][1];
const north = chemistryRows.at(-1)![0];
// prettier-ignore
export const earthRows = [
  [north, 0, 0, 0, ...chemistryRows.at(-1)!.slice(1), 0, 0, 0, 0, 0],
  // West court and garage / ESC / service road / frontages / eastern lane
  [-20.679,
    0, -.52, -.927, -1.497, -2.603, -2.653, b, b, b, b,
    -2.894, -2.798, -2.549, -2.429, -2.238, -2.051, -1.982, -1.922,
    d, d, -1.881, -1.879, laneWest(-20.679), 0, 0, 0, 0, 0],
  [-15.724,
    0, -1.052, -1.471, -1.964, -2.649, -2.597, -2.591, b, b, b,
    -2.926, -2.624, -2.573, -2.424, -2.246, -2.179, -2.113, -1.971,
    d, d, d, -1.898, laneWest(-15.724), 0, 0, 0, 0, 0],
  [-12.603,
    0, -1.277, -1.689, -2.138, -2.617, -2.596, -2.589, b, b, b,
    -2.905, -2.541, -2.517, -2.474, -2.313, -2.192, -2.149, -2.088,
    d, d, d, -1.899, laneWest(-12.603), 0, 0, 0, 0, 0],
  [rim,
    0, -1.457, -1.841, -2.237, -2.613, -2.594, -2.589, b, b, b,
    -2.937, -2.539, -2.544, -2.547, -2.42, -2.389, -2.235, -2.137,
    -2.011, -2.012, -2.027, -1.898, ...earthX.slice(-6).map(laneRim)],
  [-4.932,
    0, -1.756, -2.133, -2.346, -2.591, -2.653, b, b, b, b,
    -2.812, -2.596, b, b, b, b, b, b, b, b, b, b, -1.76, -1.351,
    -1.258, -1.181, -.889, 0],
  [4.201,
    0, -1.978, -2.27, -2.436, -2.617, -2.679, b, b, b, b,
    -2.831, -2.512, b, c, c, c, c, c, b, b, b, b, -1.987, -1.299,
    -1.11, -1.046, -.925, 0],
  [8.788,
    0, -2.127, -2.323, -2.476, -2.565, -2.587, b, b, b, b,
    f, a, b, c, c, c, c, c, b, b, b, b, -1.925, -1.275,
    -.98, -1.021, -.94, 0],
  [13.917,
    0, -2.258, -2.436, -2.53, -2.584, -2.609, b, b, b, b,
    f, a, b, c, c, c, c, c, b, b, b, b, -1.883, -1.099,
    -.91, -.962, -.824, 0],
  [22.171,
    0, -2.412, -2.564, -2.583, -2.615, a, b, b, b, b,
    f, b, b, b, b, b, b, b, b, b, b, b, -1.679, -1.026,
    -.855, -.788, -.625, 0],
  [32.538,
    0, -2.527, -2.602, -2.612, a, a, b, b, b, b,
    f, f, f, f, f, f, b, b, b, b, b, b, -1.54, -.955,
    -.722, -.705, -.223, 0],
  [42.942,
    0, -2.546, -2.606, -2.615, a, a, b, b, b, b,
    f, f, f, f, f, f, b, b, b, b, b, b, -1.328, -.761,
    -.663, -.62, -.197, 0],
  [45.308,
    0, -2.479, -2.539, -2.554, -2.561, -2.555, b, b, b, b,
    -.341, -.329, -.452, -.521, -.377, -.51, -.51, -.51, -.51, -.51, -.51, -.51, -.41, -.302,
    -.554, -.586, -.166, 0],
  [51.824,
    0, -2.16, -2.262, -2.292, -2.211, -2.139, -2.134, -2.153, -1.731, -1.475,
    .383, .457, .222, -.155, -.371, -.49, -.49, -.49, -.49, -.49, -.49, -.49, -.41, -.238,
    -.515, -.553, -.137, 0],
  [56.818,
    0, -1.756, -1.829, -1.805, -1.75, -1.587, -1.828, -1.425, -1.227, -1.012,
    .402, .669, .789, .812, -.397, -.47, -.47, -.47, -.47, -.47, -.47, -.47, -.38, -.185,
    -.494, -.521, -.083, 0],
  [61.056,
    0, -1.021, -1.095, -1.021, -.943, -.895, -.881, -.663, -.522, -.332,
    .26, .434, .529, .412, -.38, -.49, -.49, -.49, -.49, -.49, -.49, -.49, -.38, -.119,
    -.369, -.397, -.061, 0],
  [71.117, ...earthX.slice(0,13).map(() => 0), -.31,-.39,-.5,-.5,-.5,-.5,-.5,-.5,-.49,-.31,0,0,0,0,0],
];
// The east end of the north Physics apron meets the original flat
// pavement here. Keep every existing survey knot on both sides.
const end = 191.35;
const joint = earthX.findIndex((x) => x > end);
const part = (end - earthX[joint - 1]) / (earthX[joint] - earthX[joint - 1]);
for (const row of earthRows) {
  const y = row[joint] + (row[joint + 1] - row[joint]) * part;
  row.splice(joint + 1, 0, row === earthRows.at(-1) ? 0 : y);
}
earthX.splice(joint, 0, end);
// Keep the legacy survey knots consistent at both edges. The interior
// of this strip now follows the curved curb lines and loading aprons.
for (const row of earthRows) {
  if (row[0] < driveStart) continue;
  if (row[0] === 61.056) row[joint + 1] = -0.382;
  for (let i = earthX.indexOf(driveWest); i < earthX.length; i++)
    row[i + 1] = museumLaneGrade(earthX[i], row[0])!;
}
const west = earthX[0],
  east = earthX.at(-1)!,
  south = earthRows.at(-1)![0];
const seam = chemistryX.at(-1)!;
// One continuous hole prevents a strip of zero-height turf between
// sections. The small step in plan keeps the DC service-lane cut intact.
export function scienceCut(eastCut: number[][]) {
  const joint = eastCut.indexOf(laneCut[0]);
  return [
    ...chemistryCut.slice(0, -2),
    laneCut[0],
    ...eastCut.slice(joint + 1),
    ...eastCut.slice(0, eastCut.indexOf(laneCut[3])),
    [east, rim],
    [east, south],
    [west, south],
    [west, north],
    ...gardenRim,
  ];
}
export const scienceRows = [...chemistryRows.slice(0, -1), ...earthRows];
export function earthGrade(x: number, z: number) {
  if (x < west || x > east || z < north || z > south || (x > seam && z < rim))
    return;
  if (x >= driveWest) return museumLaneGrade(x, z);
  let i = 0,
    j = 0;
  while (earthX[i + 1] < x) i++;
  while (earthRows[j + 1][0] < z) j++;
  const left = earthRows[j],
    right = earthRows[j + 1];
  const s = (x - earthX[i]) / (earthX[i + 1] - earthX[i]);
  const t = (z - left[0]) / (right[0] - left[0]);
  return (
    left[i + 1] * (1 - Math.max(s, t)) +
    right[i + 2] * Math.min(s, t) +
    (s > t ? left[i + 2] * (s - t) : right[i + 1] * (t - s))
  );
}
export function scienceGrade(x: number, z: number) {
  return z < north ? chemistryGrade(x, z) : earthGrade(x, z);
}
