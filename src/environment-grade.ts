import type { Matrix4, MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";

import type { ringPaving } from "./ring-paving.ts";
import { flight } from "./levels.ts";
import { surveySurface } from "./survey-surface.ts";

// The west face has the low entrance to each building. The two approaches
// from Arts meet EV1 on 02. Keep the loading court below the ramp to PAS.
export const environmentCut = [
  [-143, 241],
  [-67.5, 241],
  [-67.5, 263],
  [-32, 263],
  [-32, 277],
  [20, 277],
  [20, 350],
  [-26, 350],
  [-26, 364.65],
  [-81, 364.65],
  [-81, 384.3],
  [-109, 384.3],
  [-109, 389],
  [-165, 389],
  [-165, 364.65],
  [-182, 364.65],
  [-182, 281],
  [-165, 281],
  [-165, 263],
  [-143, 263],
];
export const environmentPavingCuts = [
  [241, 263, -67.5],
  [263, 277, -32],
  [277, 281, 20],
  [281, 350, 20],
  [350, 364.65, -26],
  [364.65, 384.3, -81],
  [384.3, 389, -109],
].map(([a, b, r]) => {
  const l = a === 241 ? -143 : a === 281 || a === 350 ? -182 : -165;
  return [
    [l, a],
    [r, a],
    [r, b],
    [l, b],
  ];
});
function inside(x: number, z: number) {
  if (
    z < 241 ||
    z > 389 ||
    x < -182 ||
    (x < -165 && (z < 281 || z > 364.65)) ||
    x > 20 ||
    (z < 263 && x < -143)
  )
    return false;
  return (
    (z <= 350 && z >= 277) ||
    (z < 277
      ? x <= (z >= 263 ? -32 : -67.5)
      : x <= (z <= 364.65 ? -26 : z <= 384.3 ? -81 : -109))
  );
}

export const lower = -2.769;
const g = lower;
// NRCan ground returns, with the outer banks tied into the current lawns.
// Each row begins with z, heights then run west to east in campus metres.
// The two end slopes on Ring Road meet the 7 m strip at zero elevation.
// prettier-ignore
const westX = [-182,-165,-154,-143,-137,-130,-124,-120.656,-113.257,-109,-105.917,-97.25,-89,-81,-78,-75.4,-71.5,-67.5];
// prettier-ignore
const westRows = [
 [241,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [251,0,0,0,0,-.89,-1.38,-1.36,-1.31,-1.27,-1.27,-1.26,-1.25,-1.21,-1.12,-.94,-.77,-.44,0],
 [263,0,0,0,0,-1.87,-3.08,-2.97,-2.93,-2.9,-2.9,-2.86,-2.84,-2.79,-2.63,-2.37,-1.84,-.94,0],
 [269,0,0,-.75,-1.17,-2.06,-3.36,-3.39,-3.37,-3.34,-3.33,-3.28,-3.22,-3.14,-3.05,-2.95,-2.87,-2.46,-1.86],
 [277,0,0,-1.79,-2.38,-3.02,-3.47,-3.37,-3.34,-3.32,-3.24,-3.18,-3.14,-3.1,-3.02,-2.99,-2.97,-2.92,-2.79],
 [281,0,0,-2.16,-2.94,-3.29,-3.42,-3.36,-3.34,-3.28,-3.13,-3.06,-2.99,-2.97,-2.95,-2.94,-2.95,-2.94,-2.92],
 [283.22,0,-0.792,-2.37,-3.13,-3.34,-3.44,-3.34,-3.29,-3.18,-2.96,-2.87,g,-2.82,-2.82,-2.83,-2.86,-2.87,-2.94],
 [289,0,-2.871,-2.88,-3.52,-3.55,-3.29,-3.18,-3.17,-3.09,-2.81,g,g,g,g,g,g,g,-2.94],
 [295,0,-4.102,-4.102,-3.83,-3.51,-3.16,-3.14,-3.11,-2.96,-2.83,g,g,g,g,g,g,g,-2.91],
 [301,0,-4.102,-4.102,-4.17,-3.39,-3.09,-3.08,-3.07,-2.91,g,g,g,g,g,g,g,g,-2.87],
 [305,0,-4.102,-4.102,-4.08,-3.27,-3.11,-3.07,-3.04,-2.91,g,g,g,g,g,g,g,g,-2.86],
 [309,0,-4.096,-3.891,-3.94,-3.22,-3.04,-3.03,-2.98,-2.92,g,g,g,g,g,g,g,g,-2.85],
 [315,0,-4.18,-3.893,-3.67,-3.11,-2.99,-2.98,-2.93,-2.81,g,g,g,g,g,g,g,g,-2.87],
 [318.02,0,-4.216,-3.811,-3.56,-3.08,-2.98,-2.95,-2.9,-2.79,g,g,g,g,g,g,g,g,-2.88],
 [322.232,0,-4.236,-3.791,-3.35,-2.96,-2.96,-2.87,-2.83,g,g,g,g,g,g,g,g,g,g],
 [327,0,-4.172,-3.753,-3.2,-2.93,-2.93,-2.82,g,g,g,g,g,g,g,g,g,g,g],
 [330,0,-4.14,-3.682,-3.07,-2.9,-2.9,-2.815,g,g,g,g,g,g,g,g,g,g,g],
 [333.604,0,-4.105,-3.543,-2.99,-2.88,-2.9,-2.805,g,g,g,g,g,g,g,g,g,g,g],
 [340,0,-3.834,-3.345,-2.9,-2.81,-2.83,-2.79,g,g,g,g,g,g,g,g,g,g,g],
 [346,0,-3.295,-3.024,-2.83,-2.77,-2.8,-2.84,-2.81,g,g,g,g,g,g,g,g,g,g],
 [352.582,0,-2.735,-3.01,-2.77,-2.75,-2.78,-2.84,-2.89,-2.83,g,g,g,g,g,g,g,-1.24,-1.01],
 [356.7,0,-1.985,-2.96,-2.72,-2.74,-2.76,-2.91,-2.86,-2.79,-2.73,-2.72,-2.69,-2.74,-2.74,g,g,-1.18,-1.08],
 [360.36,0,-1.106,-2.89,-2.72,-2.69,-2.73,-2.81,-2.72,-2.69,-2.65,-2.63,-2.47,-2.13,-1.71,-1.49,-1.31,-1.15,-1.09],
 [364.65,0,0,-2.72,-2.68,-2.67,-2.63,-2.71,-2.73,-2.64,-2.56,-2.43,-2.24,-1.71,0,0,0,0,0],
 [370,0,0,-2.13,-2.03,-2.03,-2.01,-1.97,-1.9,-1.75,-1.61,-1.53,-1.26,-.73,0,0,0,0,0],
 [377,0,0,-1.29,-1.21,-1.21,-1.17,-1.06,-.87,-.63,-.5,-.44,-.34,-.21,0,0,0,0,0],
 [384.3,0,0,-.51,-.44,-.44,-.41,-.33,-.24,-.08,0,0,0,0,0,0,0,0,0],
 [389,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];
const west = surveySurface(westX, westRows);

// Dorney garden, entrance to the machine shop and east face of EV1.
// The two light wells drop below the footpaths to expose the lower lights.
const n = -0.445,
  s = -0.563;
// prettier-ignore
const eastX=[-67.5,-64,-60.96,-59.355,-55,-49,-43,-37,-32,-26,-24.412,-16.826,-12,-3,3.5,8.662,10.839,14,20];
// prettier-ignore
const eastRows=[
 [263,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [269,-1.59,-1.46,-1.4,-1.32,-1.19,-1.04,-.68,0,0,0,0,0,0,0,0,0,0,0],
 [277,-2.68,-2.59,-2.55,-2.36,-2.04,-1.85,-1.39,0,0,0,0,0,0,0,0,0,0,0],
 [281,-2.83,-2.72,-2.64,-2.49,-2.11,-1.96,-1.78,-1.34,-1.36,-1.425,-1.39,-1.3,-.9,.03,.12,.2,.21,0],
 [283.22,-2.85,-2.74,-2.68,-2.51,-2.17,-1.9,-1.62,-1.46,-1.36,-1.29,-1.425,-1.29,-.81,-.15,.06,.15,.21,0],
 [289,-2.86,-2.76,-2.68,-2.5,-2.19,-1.84,-1.55,-1.32,-1.06,-.98,-.72,-.59,-.28,-.08,.04,.09,.17,0],
 [295,-2.72,-2.61,-2.55,-2.4,-2.17,-1.93,-1.69,-1.53,-.83,-.68,-.51,-.41,-.22,-.02,.17,.29,.37,0],
 [299.712,-2.72,-2.71,-2.73,-2.73,-2.53,-2.42,-2.34,-2.16,-1.74,n,n,-.33,-.17,-.08,.09,.25,.41,0],
 [303,-2.76,-2.78,-2.79,-2.79,-2.82,-2.79,-2.71,-2.56,-1.98,-1.82,-1.34,-1.26,-1.27,-.31,-.052,-.32,.12,0],
 [305.976,-2.763,-2.78,-2.8,-2.78,-2.77,-2.76,-2.74,-2.71,-2.5,-2.41,-1.91,-1.86,-1.84,-.338,-.088,-.276,-.22,0],
 [309,-2.79,-2.78,-2.8,g,g,g,g,g,g,g,g,g,g,g,-1.85,-1.44,-.36,0],
 [315,-2.86,-2.792,-2.81,g,g,g,g,g,g,g,g,g,g,g,-1.85,-1.41,-.48,0],
 [318.02,-2.86,-2.792,-2.81,g,g,g,g,g,g,g,g,g,g,g,-1.81,-1.4,-.43,0],
 [322.232,g,g,g,g,g,g,g,g,g,g,g,g,g,g,-1.78,-1.33,-.37,0],
 [327,g,g,g,g,g,g,g,g,g,g,g,g,g,g,-1.7,-1.3,-.29,0],
 [330,g,g,g,g,g,g,g,g,g,g,g,g,g,g,-1.67,-1.28,-.26,0],
 [334.234,g,g,-1.83,-1.77,-1.68,-1.62,-1.65,-1.65,-1.72,-1.7,-1.62,-1.63,-1.65,-1.63,-1.64,-1.24,-.19,0],
 [337,-1.42,-.17,-.33,-.58,-.7,-.88,-.82,-.79,-.89,-.98,-.89,-.83,-.88,-1.01,-1.25,-.91,-.21,0],
 [341.746,1.246,1.246,.986,.617,.042,-.413,-.51,-.5,-.57,s,s,-.62,-.56,-.54,-.49,-.42,-.19,0],
 [345,1.246,1.246,.986,.617,.042,-.413,-.51,-.51,-.54,s,s,-.59,-.54,-.51,-.48,-.46,-.12,0],
 [346.64,-1.01,.87,.76,.53,.13,-.39,-.47,-.41,-.44,-.53,-.53,-.47,-.46,-.42,-.4,-.39,0,0],
 [350,-1.21,.27,.24,.2,-.04,-.34,-.35,-.14,0,0,0,0,0,0,0,0,0,0],
 [352.582,-1.12,-.12,-.14,-.14,-.23,-.37,-.11,-.03,0,0,0,0,0,0,0,0,0,0],
 [356.7,-1.09,-.4,-.32,-.29,-.19,-.23,-.04,0,0,0,0,0,0,0,0,0,0,0],
 [360.36,-1.04,-.88,-.79,-.63,-.4,-.14,-.03,0,0,0,0,0,0,0,0,0,0,0],
 [364.65,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];
// The ML–EV1 roof is at -0.194. The old span between the light well
// and the quad cut across its western edge and exposed it on both lawns.
// Keep cover along that wall without raising the sunken windows at x=-3.
const wall = 1.52;
const column = eastX.indexOf(3.5);
const east = surveySurface(
  [...eastX.slice(0, column), wall, ...eastX.slice(column)],
  eastRows.map(([z, ...h]) => {
    const row = [west.height(-67.5, z), ...h];
    const left = row[column - 1]!,
      right = row[column]!;
    const f = (wall - eastX[column - 1]) / (eastX[column] - eastX[column - 1]);
    const cover = z >= 281 && z <= 305.976 ? -0.13 : -Infinity;
    row.splice(
      column,
      1,
      Math.max(cover, left + f * (right - left)),
      Math.max(cover, right),
    );
    return [z, ...row];
  }),
);
export const site = {
  height(x: number, z: number) {
    return (x <= -67.5 ? west : east).height(x, z);
  },
  draw(
    b: Build | { face: any },
    p: number[][],
    m: MeshStandardMaterial,
    holes: number[][][] = [],
    lift = 0,
  ) {
    if (p.some(([x]) => x < -67.5)) west.draw(b, p, m, holes, lift);
    if (p.some(([x]) => x > -67.5)) east.draw(b, p, m, holes, lift);
  },
};

// Ring Road, from the paired crossings to the PAS service drive.
// Each station is [z, yellow centre, west curb, east curb]. At 2516
// the eastmost 2.45 m is a bus bay. Public stop point is on the curb.
// prettier-ignore
export const environmentRing = [
 [241,-104.608,-108.313,-100.903],
 [252,-108.41,-112.39,-104.27],
 [262,-111.88,-116.52,-107.13],
 [268,-113.99,-119.24,-108.29],
 [272,-115.41,-120.65,-109.12],
 [277,-117.17,-122.35,-110.25],
 [282,-118.92,-123.84,-112.66],
 [285,-119.94,-124.66,-114.85],
 [295,-123.51,-128.22,-118.95],
 [304,-126.76,-131.44,-121.32],
 [309.73,-128.74,-133.4,-122.23],
 [315.38,-130.72,-135.29,-123.86],
 [322,-132.85,-137.47,-126.14],
 [327,-134.31,-138.82,-127.78],
 [330,-135.19,-139.68,-128.74],
 [333.344,-136.09,-140.42,-129.664],
 [339,-137.45,-141.67,-131.07],
 [345.24,-138.82,-143.04,-132.45],
 [348,-139.39,-143.61,-134.19],
 [350.49,-139.86,-144.02,-135.31],
 [354,-140.41,-144.64,-136.27],
 [360,-141.12,-145.28,-136.98],
 [364,-141.52,-145.61,-137.42],
 [369,-141.86,-145.88,-137.72],
 [374,-142.02,-146.01,-137.94],
 [379,-142.02,-145.93,-137.91],
 [384,-141.91,-145.58,-138.18],
 [389,-141.955,-145.455,-138.455],
];

export function ringAt(z: number, k: number) {
  let i = 1;
  while (i < environmentRing.length - 1 && environmentRing[i][0] < z) i++;
  const a = environmentRing[i - 1],
    b = environmentRing[i];
  return a[k] + ((b[k] - a[k]) * (z - a[0])) / (b[0] - a[0]);
}
const clamp = (t: number) => Math.max(0, Math.min(1, t));
// Curb reveal falls away at the zebra crossings, sloped driveway and
// the two grade ties. The road crown only runs between the crossings.
function curbRise(z: number) {
  const crossing = Math.max(266 - z, z - 285, 0),
    drive = Math.max(366 - z, z - 385, 0);
  return (
    0.119 *
    clamp(Math.min((z - 241) / 16, (389 - z) / 9, crossing / 2, drive / 2))
  );
}
export function asphalt(x: number, z: number) {
  const ratio = clamp(Math.abs(x - ringAt(z, 1)) / 4.23);
  return site.height(x, z)! - curbRise(z) * (0.72 + 0.28 * ratio);
}
// Trim the painted line and edging of the original strip at the
// same z stations used to clip the surveyed paving.
function ringTrim(a: number[], b: number[]): [number[], number[]] | undefined {
  if (
    Math.max(a[0], b[0]) < -182 ||
    Math.min(a[0], b[0]) > -96 ||
    Math.max(a[1], b[1]) <= 241 ||
    Math.min(a[1], b[1]) >= 389
  )
    return [a, b];
  const cut = (z: number): [number, number] => [
    a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]),
    z,
  ];
  if (a[1] < 241) return [a, cut(241)];
  if (b[1] < 241) return [cut(241), b];
  if (a[1] > 389) return [a, cut(389)];
  if (b[1] > 389) return [cut(389), b];
}

export const pasRamp = { l: -68.433, r: -62.24, n: 334.366, s: 365.29 };
export function deckY(z: number) {
  return 1.246 + 1.154 * clamp((z - 345.051) / 16.149);
}
// From the ML forecourt and the two returns towards HH. These
// terminate on the current survey edge clear of both buildings.
export const spurStairs = [
  flight([-18.232, 0, 277], [-18.232, -1.411, 281], 3.32, 9),
  flight([-20.762, -0.53, 346.64], [-20.762, 0, 350], 2.889, 4),
  flight([9.95, -0.395, 346.23], [14, 0, 346.23], 2.324, 3),
];
export function environmentGrade(
  x: number,
  z: number,
  y: number | Matrix4 = 0,
) {
  if (x < -182 || x > 20 || z < 241 || (z > 365.29 && x > -81) || z > 389)
    return;
  const { l, r, n, s } = pasRamp;
  if (
    x >= l &&
    x <= r &&
    z >= n &&
    z <= s &&
    (z <= 352.582 || (y as number) > 0.58)
  )
    return deckY(z);
  if (!inside(x, z)) return;
  if (x > -24 && (z <= 281 || z >= 344))
    for (const f of spurStairs) {
      const h = f.tread(x, z);
      if (h !== undefined) return h;
    }
  if (x < -100 && x >= ringAt(z, 2) && x <= ringAt(z, 3)) return asphalt(x, z);
  return site.height(x, z);
}

// Sweep each continuous remainder once so the unaltered street mitres
// stay joined on either side of the new kerbs.
export function environmentCurbs(
  edge: any[],
  finish: ReturnType<typeof ringPaving>,
) {
  let run: number[][] = [];
  function flush() {
    if (run.length > 1) finish.curb(run, 1);
    run = [];
  }
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1],
      b = edge[i],
      piece = ringTrim(a, b);
    if (!piece) {
      flush();
      continue;
    }
    if (piece[0] !== a) flush();
    if (!run.length) run.push(piece[0]);
    run.push(piece[1]);
    if (piece[1] !== b) flush();
  }
  flush();
}
