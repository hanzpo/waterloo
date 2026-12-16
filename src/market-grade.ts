import {
  alleyGrade,
  engineeringDatum as lab,
  plazaDatum as west,
} from "./plaza-grade.ts";

// East back of the patio and the heel of the service road leading to
// Phillip. Heights are relative to the Davis ground floor, in metres.
export const marketEast = 590.25;
// prettier-ignore
export const mollyStations = [
  [1.09,4.87],[15,4.95],[22.5,4.96],[29,4.99],[35,5.17],
  [42,5.23],[50,5.38],[56,5.41],[60,5.28],[68.837,5.223],
];
export function marketEdge(z: number) {
  if (z <= mollyStations[0][0]) return mollyStations[0][1];
  for (let i = 1; i < mollyStations.length; i++) {
    const [b, h] = mollyStations[i];
    if (z > b) continue;
    const [a, y] = mollyStations[i - 1];
    return y + ((h - y) * (z - a)) / (b - a);
  }
  return mollyStations.at(-1)![1];
}

// x = 595 on the service side of the small corner building. The final
// four elevations meet the existing survey on University Avenue.
// prettier-ignore
export const popeyesEdge = [
  [110.31,5.575],[119.37,5.527],[130.11,6.043],
  [147.624,6.183],[154.092,6.164],[160.38,5.798],
];

// The alley surface fills its own opening from 26.02 to 39.64. Stop the
// ground triangles on the same points at both margins and match x = 560
// along the lane. The rise between the cross gables continues into the lot.
const lane = (x: number, z: number): [number, number | undefined] => [
  x,
  alleyGrade(x, z),
];
const top = [504.66, 511.91, 519.407, 528.331, 538.532, 545.155, 552.5, 560];
const base = [
  480.937, 488.22, 497.15, 511.91, 519.407, 528.331, 538.532, 545.155, 552.5,
  560,
];
const drive = [
  419.78, 469.04, 481.65, 486.5, 491.414, 520.975, 528.047, 535.48, 542.55,
  545.16, 560.072, 568.097, 573.88, 584.921,
];
// prettier-ignore
const survey=new Map([
 [1.09, [[503.88,lab],[507.5,2.26],[512.25,2.2],[520,2.24],[530,2.32],[538,2.36],[545,2.45],[552,2.55],[560,2.8],[567,3.21],[573,3.58],[581,4.43],[586.4,4.75]]],
 [17.621,[[503.88,lab],[507.5,2.33],[512.25,2.23],[520,2.46],[530,2.65],[538,2.71],[545,2.77],[552,2.82],[560,3.15],[567,3.72],[573,4.02],[581,4.65],[586.4,4.85]]],
 [26.02,[[480.937,lab],[497.15,lab],...top.map(x=>lane(x,26.02)),[566.2,4.42],[572.68,4.73],[575.14,4.81],[585,4.98]]],
 [33.14,[[480.937,3.554],lane(497.15,33.14),...top.map(x=>lane(x,33.14)),[566.2,4.53],[572.68,4.82],[575.14,4.93],[585,5.05]]],
 [39.64,[...base.map(x=>lane(x,39.64)),[566.2,4.78],[572.68,5.11],[575.14,5.18],[585,5.19]]],
 [45.38,[west,west,west,3.933,4.061,4.04,4.195,4.268,4.823,4.827,4.858,5.01,5.26,5.226]],
 [52.36,[west,west,west,4.084,4.349,4.353,4.362,4.371,5.141,5.128,5.16,5.193,5.17,5.297]],
 [64.76,[west,west,west,4.084,4.186,4.181,4.168,4.207,4.817,4.858,4.901,4.957,5.057,5.171]],
]);
export function marketSurvey(row: { z: number; points: number[][] }) {
  const { z, points } = row;
  const section = survey.get(z);
  if (section) {
    // Retain the bank west of Williams and the street profiles east of
    // the patio. Sections are ordered from west to east.
    const start = 25 - section.length;
    for (const [i, p] of section.entries())
      points[start + i] = (Array.isArray(p) ? p : [drive[i], p]) as any;
  }
  // Keep the lot against Williams flat right through the west service bays.
  if (z === 45.38) points[12] = [480.937, west];
  if (section || z === 68.837) points[25] = [marketEast, marketEdge(z)];
  return row;
}
