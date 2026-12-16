import { surveySurface } from "./survey-surface.ts";
import { first, second } from "./modern-theatre-floor.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
const x = [
  -67.5, -64, -55, -50, -37, -32, -21, -17, -14, -7, -3, 1.86, 5, 8, 11.99,
];
const k = first;
// The west edge joins Ring Road. Leave the terrace at EV1 level with
// the south end of this cut. The paved lobby ramp climbs from the Quad.
// prettier-ignore
const rows = [
 [202,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [210,-2.4,-2.2,-2.3,-2.5,-2.8,-2.9,-2.59,-2.6,-2.7,-2.55,-1.94,0,0,0,0],
 [216.01,-2.35,-2.3,-2.42,-2.54,-2.76,-2.78,-2.64,-2.71,k,k,k,0,0,0,0],
 [217,-2.3,-2.4,-2.5,-2.5,-2.8,-2.9,-2.6,-2.6,k,k,k,-.43,-.51,.22,0],
 [226,-2.3,-2.2,-2.0,-1.9,-2.73,-2.78,k,k,k,k,k,-.76,-.39,.127,0],
 [233,-2.1,-2.1,-2.0,-2.1,-2.7,-2.7,k,k,k,k,k,-.51,-.16,.265,0],
 [239,-2.1,-2.0,-2.0,-2.3,k,k,k,k,k,k,k,-.33,.182,.172,0],
 [241,0,-1.93,-2.1,-2.21,k,k,k,k,k,k,k,-.27,.137,.133,0],
 [247,0,-2.1,-2.11,-2.15,k,k,k,k,k,k,k,-.27,.036,.137,0],
 [251,0,-1.93,-2.1,-2.25,k,k,k,k,k,k,k,-.27,.211,.119,0],
 [259,0,-.55,-1.63,-1.82,-2.5,-2.486,k,k,k,k,k,-.623,-.384,.326,0],
 [263,0,0,0,0,0,0,k,k,k,k,k,-.641,-.516,.233,0],
 [269,0,0,0,0,0,0,k,k,k,k,k,-.315,-.384,.237,0],
 [272,0,0,0,0,0,0,-.88,k,k,k,k,-.168,-.178,.162,0],
 [275.12,0,0,0,0,0,0,-.46,k,k,k,k,0,.064,.061,0],
 [276.432,0,0,0,0,0,0,-.06,k,k,k,k,0,.011,.012,0],
 [277,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];
// Carry the approach across the full width of the ramp toe. The walk
// (+14 mm) reaches 0.171 at z=227.524. Taper back to the Quad at x=11.99.
const rampEdge = 10.201;
const yard = surveySurface(
  [...x.slice(0, -1), rampEdge, x.at(-1)!],
  rows.map((row) => {
    const flat = row[0] === 226 || row[0] === 233;
    const ratio = (x.at(-1)! - rampEdge) / (x.at(-1)! - x.at(-2)!);
    return [...row.slice(0, -1), row.at(-2)! * (flat ? 1 : ratio), row.at(-1)!];
  }),
);
export const modernCut = [
  [-67.5, 202],
  [1.86, 202],
  [1.86, 216.01],
  [11.99, 216.01],
  [11.99, 276.99],
  [-31.99, 276.99],
  [-31.99, 262.99],
  [-67.49, 262.99],
  [-67.49, 240.99],
  [-67.5, 240.99],
];
export const modernPaving = [
  [
    [-67.5, 202],
    [1.86, 202],
    [1.86, 216.01],
    [-67.5, 216.01],
  ],
  [
    [-67.5, 216.01],
    [11.99, 216.01],
    [11.99, 262.99],
    [-67.5, 262.99],
  ],
  [
    [-31.99, 262.99],
    [11.99, 262.99],
    [11.99, 276.99],
    [-31.99, 276.99],
  ],
];
export const modernSteps = [
  flight([7.762, 0.158, 244.784], [5.856, second, 244.784], 5.944, 5),
  flight([-18.232, k, 268.813], [-18.232, 0, 276.986], 2.778, 17, 1.348),
];
export const porch = [
  [2.512, 240.584],
  [5.856, 240.584],
  [5.856, 249.096],
  [2.512, 249.096],
];
export const topRamp = [
  [5.856, 240.584],
  [8.421, 240.584],
  [8.421, 241.812],
  [5.856, 241.812],
];
export const riseRamp = [
  [8.421, 227.524],
  [rampEdge, 227.524],
  [rampEdge, 241.812],
  [8.421, 241.812],
];
export const drawYard = yard.draw;
export function modernGrade(x: number, z: number) {
  if (
    x < -67.502 ||
    z < 202 ||
    x > 11.99 ||
    z > 277 ||
    !onPlan(x, z, modernCut)
  )
    return;
  for (const f of modernSteps) {
    const v = f.tread(x, z);
    if (v !== undefined) return v;
  }
  if (onPlan(x, z, porch) || onPlan(x, z, topRamp)) return second;
  if (onPlan(x, z, riseRamp)) return rampY(z);
  return yard.height(x, z);
}
export function rampY(z: number) {
  return second + (Math.max(240.584 - z, 0) * (0.171 - second)) / 13.06;
}
