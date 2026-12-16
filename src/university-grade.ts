import type { iconStations } from "./icon-grade.ts";
import { albertEast, albertSouth, columbiaNorth } from "./columbia-ties.ts";

// Survey ties across University Avenue West. x runs east towards Lester.
// Heights are relative to Davis, as in east-grade. The first four surveys
// catch the high north retail aprons and the fall at the plaza driveway.
// From the middle of the road the land falls south into Wilmot Court.
export const universityEdge = [975, 355];
export function surveyLimit(z: number) {
  return z < albertSouth ? albertEast : universityEdge[0];
}
const west = 445;
const tie = [832, 227.54];

// The shoulder beyond the last surveyed streets blends back to the city
// tiles. The zero edge on the west keeps the Laurel Trail on its old grade.
// prettier-ignore
const x = [
  455.777,472.996,480,485,498.786,518,535,555,565,575,585,595.34,
  602,608,613,615.15,618.047,625,635,650,670,690,698.37,
  712,729,750,775,795,808,819,832,850,877,900,940,975,
];

// NRCan ground returns. Keep the turn into Phillip on a slight crown,
// the raised terrace of 150 University and two separate court levels.
// prettier-ignore
const sections = [
  [130.11,2.085,2.75,3.42,3.36,3.44,3.72,4.14,4.45,5.14,5.83,5.84,6.05, 5.96,5.92,5.87,5.98,6.03,6.64,6.64,6.64,6.64,6.31,6.14, 5.89,6.09,6.04,5.57,5.72,5.21,5.08,5.21,4.48,4.18,3.47,1.64,0],
  [147.624,1.89,2.602,2.81,2.82,2.91,3.54,4.1,4.49,4.93,6.05,6.27,6.18, 5.96,5.92,5.865,6.024,6.07,6.64,6.64,6.64,6.64,6.67,6.54, 6.17,5.98,5.83,5.53,5.34,4.67,4.56,4.65,4.45,4.33,3.9,1.91,0],
  [154.092,1.89,2.521,2.66,2.67,2.76,3.52,4.15,4.47,4.94,6.03,6.27,6.16, 5.93,5.89,5.835,5.954,6,6.51,6.64,6.64,6.64,6.71,6.68, 6.54,6.39,5.59,5.55,5.5,4.56,4.4,4.38,4.26,4.41,3.91,1.93,0],
  [160.38,1.893,2.336,2.52,2.89,3.38,3.84,4.29,4.49,5.12,5.81,5.73,5.8, 5.83,5.86,5.805,5.894,5.94,6.25,6.54,6.72,6.76,6.67,6.66, 6.56,6.36,5.61,5.45,5.29,4.47,4.23,4.31,4.14,4.31,3.93,1.98,0],
  [167.4,1.58,2.23,2.37,2.39,3.06,3.52,4.02,4.56,4.83,5.09,5.32,5.52, 5.65,5.79,5.86,5.9,5.94,6.04,6.18,6.33,6.43,6.41,6.34, 6.24,6.03,5.66,5.2,4.81,4.33,4.08,4.05,3.9,3.93,3.92,1.98,0],
  [173.496,1.37,2,2.19,2.22,2.7,3.22,3.75,4.35,4.67,4.93,5.19,5.45, 5.62,5.78,5.84,5.87,5.92,6.04,6.18,6.31,6.41,6.39,6.33, 6.21,6.02,5.67,5.1,4.61,4.3,4.06,3.87,3.73,3.78,3.87,1.97,0],
  [178.73,1.39,1.99,2.04,2.13,2.47,3.1,3.68,4.33,4.62,4.87,5.13,5.4, 5.55,5.71,5.8,5.83,5.88,5.99,6.12,6.24,6.34,6.32,6.26, 6.15,5.97,5.63,5.06,4.58,4.3,4.03,3.81,3.64,3.7,3.81,1.93,0],
  [184.76,1.55,1.89,1.8,1.92,2.3,2.98,3.57,4.19,4.44,4.72,5.02,5.25, 5.38,5.54,5.64,5.67,5.72,5.83,5.99,6.05,6.17,6.18,6.1, 6.02,5.79,5.45,4.88,4.42,4.15,3.9,3.63,3.53,3.55,3.7,1.85,0],
  [188.71,1.49,1.68,1.64,1.79,2.21,2.9,3.43,4.24,4.54,4.88,5.17,5.37, 5.44,5.45,5.54,5.59,5.62,5.86,6.01,6.17,6.32,6.38,6.32, 6.08,5.88,5.55,5.1,4.63,4.29,3.86,3.71,3.89,3.79,3.92,1.91,0],
  [194.31,1.18,1.3,1.49,1.65,2.11,2.71,3.52,4.22,4.36,4.29,4.5,4.99, 5.22,5.39,5.44,5.47,5.46,5.46,5.51,5.56,6.34,6.4,6.37, 5.99,5.99,5.67,5.15,4.7,4.52,3.94,3.74,3.98,3.84,3.98,1.96,0],
  [205.66,.64,1.07,1.28,1.41,2.08,2.9,3.34,3.78,4.04,3.96,4.2,4.91, 4.9,5.06,4.91,4.98,5.01,5.55,5.56,5.88,5.37,5.94,6.22, 6.01,5.96,5.43,4.96,4.67,4.23,3.86,3.52,3.79,3.83,3.69,1.94,0],
  [211.843,.62,.88,1.19,1.53,2.38,3.12,3.57,3.79,3.84,3.75,4.49,4.75, 4.39,4.45,4.66,4.85,4.86,5.45,5.48,5.66,5.2,5.91,6.05, 5.89,5.97,5.38,4.73,4.66,4.16,3.82,3.35,3.71,3.57,3.03,1.86,0],
  [227.54,.2,.91,1.32,1.68,2.68,2.38,3.03,3.54,3.5,3.14,3.57,4.26, 4.4,4.41,4.44,4.38,4.37,4.82,4.43,4.13,5,5.82,5.51, 5.35,5.39,4.68,4.62,4.63,3.69,3.87,3.12,3.04,3.12,3.27,1.67,0],
  [247,0,.75,1.14,1.23,2.18,1.44,.84,1.11,2.58,3.05,2.58,3.96, 3.81,4.01,3.5,3.19,3.21,3.3,3.09,3.2,3.14,4.97,5.52, 5.44,5.86,5.64,5.41,4.63,4.67,3.3,2.76,2.95,3.14,1.14,1.49,0],
  [267,0,.32,.65,.61,1.15,1.36,.9,.79,1.7,2.3,1.78,2.4, 3.13,3.04,3.07,3,2.98,2.56,3.21,2.76,2.61,4.36,5.21, 5.34,5.44,5.52,5.39,4.59,4.27,2.42,2.53,2.6,3.17,1.04,1.23,0],
  [286,0,.05,.16,.16,.14,.31,.52,.98,1.11,1.49,1.17,1.24, 1.95,2.51,2.5,2.59,3.03,3.05,3.11,2.88,2.55,3.47,5.07, 5.12,5.19,5.13,5.31,3.57,3.67,2.87,2.22,2.11,1.89,1.06,1.1,0],
  [305,0,0,0,0,.11,.25,.36,1.22,1.22,.58,.74,.41, .8,1.05,.4,.3,.12,.04,.01,.18,1.18,2.71,4.69, 5.03,5.12,5.03,4.79,2.55,3.43,3.49,2,1.64,2.78,.34,.61,0],
  [315.43,0,0,0,0,0,0,.27,.3,.26,.14,.29,.18, .21,0,0,0,0,0,0,0,.96,2.92,4.04, 4.46,4.74,4.6,4.07,3.08,3.4,3.43,1.92,1.48,2.72,.28,.3,0],
  [327,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0,.64,2.27,3.49, 3.64,3.57,3.68,3.28,2.49,3.37,3.46,2.06,1.26,2.79,.39,.19,0],
  [355,...x.map(() => 0)],
];

// The bank follows the curved western aisle and the eastern tie follows
// Phillip to the back of its sidewalk. Past the corner the grid straightens.
const driveway = new Map([
  [130.11, [442.09, 467.214]],
  [147.624, [449.858, 471.16]],
  [154.092, [452.315, 472.475]],
]);
const universityStations = sections.map(([z, ...h]) => ({
  z,
  points: x.map((u, i) => {
    // The loading side of 160 is about 1.5 m below the lot at 158.
    // Place the break in the planted bank between their two aprons.
    if (z < 160.38 && u === 555) return [563.93, z === 154.092 ? 4.366 : 4.321];
    if (z < 160.38 && u === 565) return [567.226, z === 130.11 ? 5.883 : 5.799];
    if (u >= 602 && u <= 618.047 && z < 160.38) {
      const curb = 615 + 0.019 * z;
      return [curb - [16.1, 10, 5, 2.9, 0][i - 12], h[i]];
    }
    // Follow the toe of Beck Hall's east plinth. The old diagonal cut
    // under two corners of the ground-floor lounge.
    if (z === 355 && u === 670) return [684, 0];
    return [driveway.get(z)?.[i] ?? u, h[i]];
  }),
}));

// Preserve the southwest corner used by Engineering. The two new edges
// meet the flat city tiles only past the last buildings on each side.
export function joinUniversity(cut: number[][]) {
  return cut.flatMap(([u, v]) =>
    u === tie[0] && v === columbiaNorth
      ? [
          [albertEast, v],
          [albertEast, albertSouth],
          [universityEdge[0], albertSouth],
        ]
      : u === tie[0] && v === tie[1]
        ? [universityEdge, [west, universityEdge[1]], [west, v]]
        : [[u, v]],
  );
}

export function universityOutside(x: number, z: number) {
  return x < west && z > tie[1];
}

// Keep the two rails, ditch and east bank at their original stations.
// Intermediate sections pass through the same points along the rails.
export function extendUniversity(rows: (typeof iconStations)[number][]) {
  const start = rows.findIndex(({ z }: { z: number }) => z === sections[0][0]);
  const northRows = rows.slice(0, start);
  const bank = rows.slice(start).map(({ z, points }) => ({
    z,
    points: points.slice(0, 11),
  }));
  // At the west approach the previous bank continued uphill into a
  // westbound lane. Lower its toe, preserving the grade at both gates.
  const ends = new Map([
    [173.496, [[448.29, 1.11]]],
    [178.73, [[447.81, 1.22]]],
    [
      205.66,
      [
        [442.11, 0.18],
        [448.62, 0.43],
      ],
    ],
    [
      211.843,
      [
        [444.12, 0.12],
        [449.91, 0.36],
      ],
    ],
    [
      227.54,
      [
        [449, 0],
        [451, 0],
        [453, 0],
      ],
    ],
  ]);
  for (const { z, points } of bank) {
    const end = ends.get(z);
    if (end) points.splice(points.length - end.length, end.length, ...end);
  }
  const split = (z: number) => {
    const j = bank.findIndex((a) => a.z >= z);
    if (j < 0) return bank.at(-1)!.points;
    if (bank[j].z === z) return bank[j].points;
    const a = bank[j - 1],
      b = bank[j];
    const t = (z - a.z) / (b.z - a.z);
    return a.points.map(([u, v]: number[], i: number): [number, number] => [
      u + t * (b.points[i][0] - u),
      v + t * (b.points[i][1] - v),
    ]);
  };
  // Keep the same column count on both sides of the join. Lester's
  // survey supplies heights for the new eastern columns.
  for (const { points } of northRows) {
    const n = 11 + x.length - points.length;
    for (let i = 1; i <= n; i++)
      points.push([tie[0] + (i * (universityEdge[0] - tie[0])) / n, 0]);
  }
  return northRows.concat(
    universityStations.map(({ z, points }) => ({
      z,
      points: split(z).concat(points),
    })),
  );
}
