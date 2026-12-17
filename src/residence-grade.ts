import { phillipGrade, phillipX } from "./phillip-grade.ts";
import { wcriStations } from "./wcri-grade.ts";

// Phillip Square. North ties into the WCRI driveway. Two flights rise from
// Phillip to the play court. The earlier scan sees through the unfinished
// south deck, so the public surface continues from the existing north edge.
const east = [
  652, 655, 658, 661, 665, 670, 676, 682, 686, 690, 697, 704, 711, 718, 725,
  732, 736, 740, 744, 748, 752, 762, 787, 832,
];
// z, western terrace, Blair east walk, court, Fergus / Hespeler entrances,
// parking aisle, edge of lot, embankment, Lester. Values in Davis datum.
// prettier-ignore
const surveys = [
  [-38.062, 8.22,8.07,8.31,8.34,8.34,8.55,9.58,11.81,11.80],
  [-35.766, 8.36,8.10,8.23,8.26,8.30,8.34,9.31,11.80,11.80],
  [-30.338, 8.55,8.29,8.29,8.31,8.22,8.30,9.16,11.43,11.82],
  [-27.781, 8.57,8.36,8.32,8.41,8.24,8.29,9.12,11.10,11.77],
  [-21.02,  8.57,8.48,8.33,8.43,8.24,8.30,9.02,10.88,11.68],
  [-13.61,  8.61,8.44,8.31,8.45,8.24,8.30,8.93,10.45,11.14],
  [-10.231, 8.61,8.42,8.32,8.45,8.24,8.30,8.90,10.32,11.03],
  [-4.25,   8.61,8.49,8.43,8.46,8.22,8.30,8.61,10.28,10.76],
  [1.09,    8.61,8.51,8.43,8.46,8.22,8.29,8.62,10.62,11.03],
  [6.61,    8.58,8.48,8.43,8.41,8.24,8.29,8.57,10.14,10.91],
  [12.43,   8.59,8.46,8.43,8.34,8.25,8.28,8.51,9.72,10.63],
  [17.621,  8.61,8.45,8.43,8.32,8.22,8.28,8.43,9.63,10.44],
  [26.02,   8.61,8.45,8.43,8.30,8.16,8.20,8.30,9.53,10.39],
  [33.14,   8.61,8.46,8.43,8.26,8.11,8.15,8.23,8.99,9.86],
  [39.64,   8.61,8.45,8.38,8.25,8.07,8.12,8.19,8.43,9.81],
  [45.38,   8.58,8.39,8.34,8.19,8.03,8.09,8.17,8.14,9.53],
  [52.36,   8.53,8.34,8.31,8.12,7.97,8.04,8.08,8.01,9.18],
  [60.52,   8.48,8.28,8.25,8.04,7.88,7.92,7.96,7.84,7.77],
  [64.76,   8.46,8.27,8.21,7.98,7.84,7.87,7.89,7.77,7.61],
  [68.837,  8.39,8.25,8.20,7.90,7.81,7.80,7.72,7.64,7.59],
  [73.84,   8.36,8.21,8.16,7.85,7.80,7.77,7.60,7.55,7.66],
  [76.25,   8.28,8.20,8.15,7.81,7.79,7.65,7.57,7.52,7.63],
];
function court([z, w, b, c, h, p, k, r, t, l]: number[]) {
  const levels = [
    w,
    (w + b) / 2,
    b,
    b,
    c,
    c,
    c,
    c,
    c,
    (c + h) / 2,
    h,
    h,
    h,
    h,
    h,
    (h + p) / 2,
    p,
    p,
    (p + k) / 2,
    k,
    r,
    t,
    l,
    0,
  ];
  return { z, points: east.map((x, i) => [x, levels[i]]) };
}
const divide = surveys.findIndex(([z]) => z === 17.621);
export const residenceCourtStations = surveys.slice(divide).map(court);
// Shop sills stay level from Myung GA to Ken. The first few metres
// outside the piers slope to Phillip. Steps join the flat upper terrace.
const west = [
  [4.74, 4.94, 5.27, 7.89, 8.13],
  [4.82, 5.01, 5.39, 8.25, 8.33],
  [5.05, 5.07, 5.14, 8.61, 8.6],
  [5.075, 5.08, 5.14, 8.65, 8.62],
  [5.075, 5.08, 5.14, 8.65, 8.62],
  [5.08, 5.085, 5.14, 8.65, 8.62],
  [5.08, 5.085, 5.14, 8.65, 8.62],
  [5.085, 5.09, 5.14, 8.65, 8.62],
  [5.09, 5.09, 5.14, 8.65, 8.62],
  [5.09, 5.09, 7.47, 8.65, 8.62],
  [5.094, 5.094, 7.472, 7.472, 8.66],
  [5.094, 5.094, 7.472, 7.472, 8.66],
];
export const residenceStations = [
  wcriStations.at(-1),
  ...surveys.slice(0, divide + 1).map((s, i) => {
    const { z, points } = court(s);
    const [a, b, c, d, e] = west[i];
    return {
      z,
      points: [
        [phillipX(z), phillipGrade(z)],
        [622.614 + 0.028 * z, a],
        [628.84, b],
        [633.27, c],
        [647.48, d],
        [650.02, e],
        ...points,
      ],
    };
  }),
];
// At the north entrance the stair rises to the rear landing, immediately
// beside the separate vehicle chute. Its risers run across the main bank.
for (const [z, x1, x2, y1, y2] of [
  [-38.062, 640.917, 645.2, 5.05, 8.02],
  [-35.766, 641.73, 645.19, 5.06, 8.31],
  [-34.748, 637.2, 645.1, 5.096, 8.51],
  [-32.375, 637.2, 645.1, 5.096, 8.51],
]) {
  const i = residenceStations.findIndex((row) => row!.z >= z);
  if (residenceStations[i]!.z !== z) {
    const { z: a, points: n } = residenceStations[i - 1]!,
      { z: b, points: s } = residenceStations[i]!;
    const t = (z - a) / (b - a);
    residenceStations.splice(i, 0, {
      z,
      points: n.map(([x, y], k): [number, number] => [
        x + (s[k][0] - x) * t,
        y + (s[k][1] - y) * t,
      ]),
    });
  }
  const { points } = residenceStations[i]!;
  points[3] = [x1, y1];
  points[4] = [x2, y2];
}
// Keep the raised bank behind the shop back walls. At the south end it
// rises again under the stepped planters, just beyond the projecting bay.
for (const row of residenceStations) {
  if (row!.z >= -30.338 && row!.z <= 6.61) {
    row!.points[3] = [634.666, 5.074];
    // The ramp in the garage reaches deck height behind the service doors.
    row!.points[4][0] = 644.76;
  }
}
export function residenceGrade(x: number, z: number) {
  const upper = z > 17.621;
  if (z < -42.18 || z > 76.25 || x < (upper ? 652 : phillipX(z)) || x > 832)
    return;
  const rows = upper ? residenceCourtStations : residenceStations;
  let j = 1;
  while (z > rows[j]!.z) j++;
  const { z: a, points: n } = rows[j - 1]!,
    { z: b, points: s } = rows[j]!;
  const t = (z - a) / (b - a);
  const at = (i: number) => n[i][0] * (1 - t) + s[i][0] * t;
  let i = 1;
  while (i < n.length - 1 && x > at(i)) i++;
  const [l, lf] = n[i - 1],
    [r, rf] = n[i],
    [u, uf] = s[i - 1],
    [v, vf] = s[i];
  const diag = l * (1 - t) + v * t;
  return (
    lf * (1 - t) +
    vf * t +
    (x - diag) * (x < diag ? (vf - uf) / (v - u) : (rf - lf) / (r - l))
  );
}
