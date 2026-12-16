import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { flight } from "./levels.ts";
import { surveySurface } from "./survey-surface.ts";

// South corner of MC, north link of C2 and the walk down to ESC. The cut
// turns inside MC's projecting plinth. The lecture lobby and the rock
// specimens on the west rim keep their own surveyed floor levels.
export const gardenRim = [
  [65.546, -25.529],
  [65.546, -58.775],
  [80.368, -58.775],
  [80.368, -74.141],
  [85.621, -74.141],
];
export const gardenCuts = [
  [[85.621, -81.795], [98.041, -81.795], [98.041, -74.141], gardenRim[4]],
  [gardenRim[3], [98.041, -74.141], [98.041, -58.775], gardenRim[2]],
  [gardenRim[1], [98.041, -58.775], [98.041, -25.529], gardenRim[0]],
];

export const breakPool = {
  x: 88.47,
  z: -49.52,
  halfX: 1.728,
  halfZ: 1.628,
  waterY: -2.574,
  deck: -2.489,
};

// NRCan returns across the brick court are within a few cm of –2.49.
// The fall to the drain south of the benches and the loading lane is
// distinct. Transition back to the two existing high paths through the
// beds under the trees and along the MC approach, outside the level pad.
const pad = -2.511;
// prettier-ignore
const knots = [
  65.546, 69.43, 73.05, 75.45, 77.92, 79.99, 80.368, 82.83, 83.478, 84.219, 85.621, 86.914, 89.817, 92.511, 93.97, 95.715, 98.041,
];
// Extra stations at the limits of the pavers interpolate along the same
// straight edges as the coarser Chemistry and Earth Sciences sections.
function seam(z: number, x85: number, x89: number, x93: number, x98: number) {
  const mix = (l: number, r: number, u: number, m: number, v: number) =>
    l + (r - l) * ((m - u) / (v - u));
  return [
    z,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    mix(0, x85, 83.478, 84.219, 85.621),
    x85,
    mix(x85, x89, 85.621, 86.914, 89.817),
    x89,
    mix(x89, x93, 89.817, 92.511, 93.97),
    x93,
    mix(x93, x98, 93.97, 95.715, 98.041),
    x98,
  ];
}
const edge = (z: number, n: number, a: number, s: number, b: number) =>
  a + (b - a) * ((z - n) / (s - n));
// prettier-ignore
const transects = [
  seam(-81.795, 0, 0, -2.462, -2.786),
  [-79.614, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -.617, -2.384, -2.473, -2.52, -2.691, edge(-79.614,-81.795,-2.786,-74.141,-2.742)],
  [-74.141, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1.137, -2.42, -2.441, -2.56, -2.677, -2.742],
  [-73.714, 0, 0, 0, 0, 0, 0, 0, -.84, -1.32, -1.94, -2.379, -2.441, -2.441, -2.441, -2.567, -2.693, edge(-73.714,-74.141,-2.742,-69.444,-2.706)],
  [-71.244, 0, 0, 0, 0, 0, 0, 0, -.84, -1.32, -1.911, -2.384, -2.441, -2.441, -2.441, -2.588, -2.703, edge(-71.244,-74.141,-2.742,-69.444,-2.706)],
  [-69.444, 0, 0, 0, 0, 0, 0, 0, -.84, -1.32, -1.908, -2.372, -2.409, -2.423, -2.478, -2.609, -2.721, -2.706],
  [-66.188, 0, 0, 0, 0, 0, 0, 0, -.74, -1.21, -1.8, -2.251, -2.361, -2.419, -2.527, -2.678, -2.736, edge(-66.188,-69.444,-2.706,-62.263,-2.68)],
  [-62.263, 0, 0, 0, 0, 0, 0, 0, -.78, -1.29, -1.94, -2.33, -2.36, -2.437, -2.622, -2.717, -2.796, -2.68],
  [-59.105, 0, 0, 0, 0, 0, 0, 0, -.84, -1.32, -1.829, -2.388, -2.4, -2.47, -2.622, -2.72, -2.818, -2.681],
  [-58.775, 0, 0, 0, 0, 0, 0, 0, -.87, -1.42, -1.976, -2.395, -2.404, -2.483, -2.641, -2.737, -2.822, -2.678],
  [-58.415, 0, -.5, -1.036, -1.39, -1.754, -2.041, -2.091, -2.351, -2.388, -2.401, -2.412, -2.419, -2.492, -2.643, -2.741, -2.826, edge(-58.415,-58.775,-2.678,-55.761,-2.675)],
  [-55.761, 0, -.5, -1.06, -1.407, -1.775, -2.068, -2.121, -2.392, -2.42, -2.442, -2.458, -2.469, -2.521, -2.633, -2.741, -2.864, -2.675],
  [-53.667, 0, -.493, -1.06, -1.407, -1.775, -2.068, -2.121, -2.433, -2.481, pad, pad, pad, pad, pad, -2.694, -2.848, edge(-53.667,-55.761,-2.675,-52.007,-2.679)],
  [-52.007, 0, -.464, -1.026, -1.379, -1.77, -2.058, -2.117, -2.443, -2.484, pad, pad, pad, pad, pad, -2.685, -2.811, -2.679],
  [-48.482, 0, 0, 0, 0, -.584, -1.577, -1.795, -2.465, -2.507, pad, pad, pad, pad, pad, -2.645, -2.739, -2.675],
  [-45.333, 0, 0, 0, 0, 0, -.866, -1.08, -2.379, -2.524, pad, pad, pad, pad, pad, -2.597, -2.705, edge(-45.333,-48.482,-2.675,-43.116,-2.695)],
  [-43.116, 0, 0, 0, 0, 0, -.535, -.759, -1.937, -2.151, -2.455, -2.611, -2.626, -2.633, -2.652, -2.677, -2.74, -2.695],
  [-38.212, 0, 0, 0, 0, 0, -.098, -.204, -1.013, -1.278, -1.664, -2.29, -2.679, -2.863, -2.824, -2.753, -2.698, -2.696],
  [-35.766, 0, 0, 0, 0, 0, -.039, -.08, -.97, -1.143, -1.372, -1.927, -2.339, -2.837, -2.77, -2.727, -2.699, -2.688],
  [-33.477, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1.135, -2.258, -2.799, -2.729, -2.706, -2.687, -2.684],
  [-30.18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1.263, -2.213, -2.758, -2.721, -2.682, -2.693, edge(-30.18,-33.477,-2.684,-27.739,-2.693)],
  [-27.739, 0, 0, 0, 0, 0, 0, 0, 0, 0, -.266, -1.475, -2.018, -2.724, -2.689, -2.666, -2.693, -2.693],
  seam(-25.529, -1.55, -2.716, -2.653, -2.712),
];

export const courtSurface = surveySurface(knots, transects);
// The return behind the Maths and Computer ribs is a sunken door.
// The walk goes down from the cycle lane, then turns on the low landing.
export const cycleStair = flight(
  [89.546, -3.542, -72.534],
  [91.772, -2.441, -72.534],
  1.88,
  7,
);
export const cycleWell = [
  [87.717, -73.474],
  [91.772, -73.474],
  [91.772, -71.594],
  [87.717, -71.594],
];
export function gardenGrade(x: number, z: number) {
  if (x < 85.621 && z < -74.141) return;
  if (x >= 87.717 && x <= 91.772 && z >= -73.474 && z <= -71.594)
    return cycleStair.surface(x - 89.546);
  if (x < 80.368 && z < -58.775) return;
  return courtSurface.height(x, z);
}

// A short paving edge closes the few centimetres between adjacent
// finishes, even when the neighbour is mulch or bare turf.
export function gardenEdges(b: Build, material: MeshStandardMaterial) {
  const boundary = [
    ...gardenRim,
    [85.621, -81.795],
    [98.041, -81.795],
    [98.041, -25.529],
  ];
  for (const [i, a] of boundary.entries()) {
    const c = boundary[(i + 1) % boundary.length];
    const vertical = a[0] === c[0];
    const points = vertical
      ? transects.map((row) => [a[0], row[0]])
      : knots.map((x) => [x, a[1]]);
    const axis = vertical ? 1 : 0;
    const lo = Math.min(a[axis], c[axis]),
      hi = Math.max(a[axis], c[axis]);
    const side = points.filter((p) => p[axis] >= lo && p[axis] <= hi);
    for (let j = 1; j < side.length; j++) {
      const [x, z] = side[j - 1],
        [u, v] = side[j];
      const left = courtSurface.height(x, z)!,
        right = courtSurface.height(u, v)!;
      const length = Math.hypot(u - x, v - z);
      b.face(
        [
          [x, left - 0.04, z],
          [u, right - 0.04, v],
          [u, right + 0.022, v],
          [x, left + 0.022, z],
        ],
        material,
        [
          [0, 0],
          [length, 0],
          [length, 0.062],
          [0, 0.062],
        ],
      );
    }
  }
}
