import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { axes } from "./plan.ts";

// Heights are metres above the Red South pavement. The court grid runs
// clockwise from the pool path. Ground and navigation use the same edges,
// including the jog at the loading door under the north wall.
const site = axes(-97, -206, -0.754);
const { point, angle } = site;

// One hole through the original campus lawn. It includes the occupied
// lower storey, the incised lane to the pool and the two parking courts.
// Keep the east edge just inside the Bike Centre's separate dock cut.
export const pacCut = [
  [-34.06, -40],
  [-21.55, -40],
  [-21.55, -59.82],
  [-25.331, -59.82],
  [-25.331, -70.723],
  [-16.912, -70.723],
  [-13.62, -70.723],
  [-13.62, -75.18],
  [17.98, -75.18],
  [17.98, -49.014],
  [20.624, -49.014],
  [20.624, -40.06],
  [38.01, -40.06],
  [38.01, -34.51],
  [51.24, -34.51],
  [51.24, -28.51],
  [59.54, -28.51],
  [59.54, -19.95],
  [55.3, -19.95],
  [55.3, 21.36],
  [54.104, 21.36],
  [54.104, 55.105],
  [35.555, 55.105],
  [35.555, 87.7],
  [-25.701, 87.7],
  [-34.06, 65.175],
  [-34.06, 19.04],
  [-32.2, 19.04],
  [-32.2, 8.633],
  [-35.405, 8.633],
  [-35.405, -7.524],
  [-32.2, -7.524],
  [-32.2, -18.03],
  [-34.06, -18.03],
].map((p) => point(...(p as [number])));

// These map centrelines have been replaced by fitted walks, landings
// and steps. A second flat strip would hover above the sunken paving.
export function pacPath(type: string, path: number[][], i: number) {
  const [x, z] = path[i]!,
    [a, c] = path[i - 1]!;
  if (
    (x as number) < -216 ||
    (x as number) > 0 ||
    (z as number) < -305 ||
    (z as number) > -115
  )
    return false;
  const [u, v] = site.local(
    ((x as number) + (a as number)) * 0.5,
    ((z as number) + (c as number)) * 0.5,
  );
  if (type === "service") {
    if (u > -17 && u < -13.62 && v > -77 && v < -42) return true;
    return u > -43 && u < 0 && v > -43 && v < -37;
  }
  if (type !== "footway" && type !== "steps") return false;
  if (u > 54.104 && u < 59.3 && v > 25 && v < 31.2) return true;
  if (u >= -42.5 && u <= 54.104 && v >= 25.204 && v <= 55.105) return true;
  if (u >= -32 && u <= 35.555 && v > 55.105 && v <= 85) return true;
  if (v >= -50 && v < -34 && u > -28 && u < -13.62) return true;
  return u > 17.98 && u < 24 && v >= -77.695 && v < -35.51;
}
export function pacLot(points: number[][]) {
  return points[0][0] === -140.27 && points[0][1] === -140.34;
}

// The 2018 survey sets zero at the low car park. The 2025 PAC drawing
// identifies the entrance above both south flights as 2821, on floor 2.
// Its landing is at campus +0.692, 3.527 m above the low parking stalls.
const parking = -2.835;
const outside = -parking;
interface Slope {
  u: number;
  v: number;
  y: number;
  det: number;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  h1: number;
  h2: number;
}
const panels: (
    string | number | (number[] | [string | number, number, number])[]
  )[][] = [],
  cells = new Map<number, Slope[]>();
const bin = (x: number) => Math.floor(x / 8);
const address = (u: number, v: number) => bin(u) * 64 + bin(v);

function triangle(
  a: number[] | [string | number, number, number],
  b: number[],
  c: number[],
  material: string | number | null,
) {
  const [u, v, y] = a as number[];
  const x1 = b[0] - u,
    z1 = b[1] - v,
    x2 = c[0] - u,
    z2 = c[1] - v;
  const det = x1 * z2 - x2 * z1;
  const surface = { u, v, y, det, x1, z1, x2, z2, h1: b[2] - y, h2: c[2] - y };
  for (
    let i = bin(Math.min(u, b[0], c[0]));
    i <= bin(Math.max(u, b[0], c[0]));
    i++
  ) {
    for (
      let j = bin(Math.min(v, b[1], c[1]));
      j <= bin(Math.max(v, b[1], c[1]));
      j++
    ) {
      const key = i * 64 + j;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key)!.push!(surface)!;
    }
  }
  if (material) panels.push([material, det > 0 ? [a, c, b] : [a, b, c]]);
}
function quad(
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  m: string | number | null,
) {
  triangle(a, b, c, m!);
  triangle(c, d, a, m);
}
function patch(
  l: number,
  r: number,
  t: number,
  b: number,
  m: string | number | null,
  nw: number,
  ne = nw,
  se = ne,
  sw = se,
) {
  quad([l, t, nw], [r, t, ne], [r, b, se], [l, b, sw], m);
}
const road = "road",
  turf = "grass",
  paving = "path",
  concrete = "stone";

export function pacGrade(x: number, z: number) {
  if (x < -205 || x > 4 || z < -314 || z > -112) return;
  const [u, v] = site.local(x, z);
  const cell = cells.get(address(u, v));
  if (!cell) return;
  for (const f of cell) {
    const a = u - f.u,
      b = v - f.v;
    const s = (a * f.z2 - b * f.x2) / f.det;
    if (s < -1e-7 || s > 1.0000001) continue;
    const t = (f.x1 * b - f.z1 * a) / f.det;
    if (t >= -1e-7 && s + t <= 1.0000001)
      return parking + f.y + s * f.h1 + t * f.h2;
  }
}
const lobby = 3.527;

// The south forecourt and both upper landings are part of the Blender
// exterior. Navigation follows the tread noses and keeps the two raised
// entrances separate from the planting bed and the upper SLC corridor.
const middle = 1.702;
// The lower stair turns a right angle around the parked cars. Split
// the corner on the same diagonal as the mitred treads in the model.
patch(23.108, 44.108, 46.26, 49.782, null, middle, middle, 0);
quad(
  [44.108, 49.782, 0],
  [44.108, 46.26, middle],
  [47.63, 46.26, middle],
  [47.63, 49.782, middle],
  null,
);
patch(44.108, 47.63, 49.782, 55.105, null, 0, middle, middle, 0);
patch(23.108, 47.63, 42.198, 46.26, null, middle);
patch(23.108, 29.856, 38.458, 42.198, null, lobby, lobby, middle);
patch(23.108, 29.856, 36.51, 38.458, null, lobby);
patch(38.222, 39.817, 25.204, 32.026, null, lobby);
patch(39.817, 43.557, 25.204, 32.026, null, lobby, middle, middle, lobby);
patch(43.557, 47.63, 25.204, 42.198, null, middle);
// Existing SLC paving is on a different baseline. Ease down to that
// edge east of the return, where the upper lobby no longer overlooks it.
patch(
  47.63,
  54.104,
  25.204,
  55.105,
  null,
  middle,
  outside + 0.023,
  outside + 0.023,
  middle,
);
patch(38.222, 47.63, 21.21, 25.204, paving, middle);
patch(
  47.63,
  54.104,
  21.21,
  25.204,
  paving,
  middle,
  outside + 0.023,
  outside + 0.023,
  middle,
);
patch(54.104, 55.3, 21.21, 21.36, paving, outside + 0.023);

// The public deck above 1072 projects beyond the cardio wall. Lower
// glazing opens onto the shallow grass bank between the two buildings.
patch(49.14, 50.485, -17.39, -9.024, concrete, 2.604, 2.696, 2.674, 2.68);
patch(49.14, 52.758, -19.95, -17.39, concrete, 2.851, 2.914, 2.878, 2.604);
patch(52.758, 55.3, -19.95, -17.39, paving, 2.914, outside, outside, 2.878);
patch(52.758, 55.3, -17.39, -9.024, turf, 2.878, outside, outside, 2.697);
patch(53.459, 55.3, -9.024, 9.864, turf, 2.697, outside, outside, 2.584);
patch(49.137, 53.459, 9.864, 20.936, turf, 1.034, 2.584, 2.654, 1.068);
patch(
  53.459,
  55.3,
  9.864,
  20.936,
  turf,
  2.584,
  outside,
  outside + 0.023,
  2.654,
);
// Stepped cheek below the enclosed link. The planter at the lower
// window falls away to the north while the paving meets the ramp.
const apronY = (u: number) =>
  middle +
  (outside + 0.023 - middle) * Math.min(1, (u - 47.63) / (54.104 - 47.63));
for (const [a, b] of [
  [48.634, 49.137],
  [49.137, 53.459],
  [53.459, 54.104],
  [54.104, 55.3],
])
  patch(
    a,
    b,
    20.936,
    21.21,
    concrete,
    apronY(a),
    apronY(b),
    apronY(b),
    apronY(a),
  );

// The two flights from West are separate from the broad stair at South.
// The narrow pool stair faces back up the service cut in the other direction.
const flights = [
  [-25.701, -20.833, 38.421, 42.132, 3.527, 1.634, 11],
  [-25.701, -20.833, 46.083, 49.358, 1.634, 0.036, 10],
  [-18.937, -16.912, -48.088, -42.488, 0.752, 3.527, 17],
];
for (const [l, r, t, b, first, last] of flights)
  patch(l, r, t, b, null, first, first, last);

// The service road crosses the long side at a slight angle. Its edges,
// verges and two door aprons rise independently from the parking curve.
// [station, near kerb, centre elevation, walk edge elevation, facade]
const west = [
  [-73.08, -39.12, outside, outside, outside],
  [-67.67, -39.317, 3.184, 3.184, 3.276],
  [-59.82, -39.431, 3.559, 3.591, 3.726],
  [-47.388, -39.637, 3.388, 3.451, 3.561],
  [-35.51, -39.827, 3.296, 3.417, lobby],
  [-24.711, -39.987, 3.274, 3.341, 3.504],
  [-19.773, -40.053, 3.292, 3.358, 3.504],
  [-18.031, -40.081, 3.269, 3.467, 3.546],
  [-11.992, -40.149, 3.244, 3.51, 3.613],
  [-7.524, -40.215, 3.263, 3.519, 3.579],
  [2.787, -40.366, 3.307, 3.54, 3.499],
  [8.633, -40.471, 3.264, 3.486, 3.545],
  [15.983, -40.604, 3.21, 3.418, 3.603],
  [19.04, -40.651, 3.226, 3.456, lobby],
  [21.962, -40.707, 3.239, 3.408, lobby],
  [27.492, -40.798, 3.254, 3.389, lobby],
  [36.51, -40.964, 3.3, 3.45, lobby],
  [38.421, -40.996, 3.284, 3.423, lobby],
  [42.132, -41.054, 3.25, 3.371, 3.461],
  [46.083, -41.112, 3.206, 3.298, 3.195],
  [49.358, -41.16, 3.17, 3.233, 2.974],
  [52.148, -41.209, 3.125, 3.175, 2.886],
  [55.214, -41.264, 3.071, 3.112, outside],
  [65.175, -41.352, outside, outside, outside],
];
for (let i = 1; i < west.length; i++) {
  const [t, x, a, c, e] = west[i - 1],
    [b, y, d, f, g] = west[i];
  const band = (
    l: number,
    r: number,
    h: number,
    k: number,
    n: number,
    p: number,
    m: string,
  ) => quad([x + l, t, h], [x + r, t, k], [y + r, b, n], [y + l, b, p], m);
  // Hinge the lawn back into the adjoining flat campus, beyond the path.
  // The two northern tips used to extend through the southern stalls
  // of Lot M. Terminate both on its new turf seam at world z -292.798.
  const edge = (u: number, v: number) =>
    v === -73.08 ? -48.9743 : v === -67.67 ? -54.7352 : u - 22.57;
  quad(
    [edge(x, t), t, outside],
    [x - 5.388, t, a],
    [y - 5.388, b, d],
    [edge(y, b), b, outside],
    turf,
  );
  band(-5.388, -5.25, a, a, d, d, concrete);
  band(-5.25, 0, a, a, d, d, road);
  band(0, 0.117, a, c, f, d, concrete);
  if (t < -47.388) {
    quad(
      [x + 0.117, t, c],
      [-34.06, t, e],
      [-34.06, b, g],
      [y + 0.117, b, f],
      turf,
    );
    continue;
  }
  const walk = t === -24.711 || t === 21.962;
  const projecting = t >= -7.524 && b <= 8.633;
  const wall = projecting ? -35.405 : -34.06;
  quad(
    [x + 0.117, t, c],
    [wall, t, e],
    [wall, b, g],
    [y + 0.117, b, f],
    t < -35.51 ? road : walk ? paving : turf,
  );
  if (!projecting && t >= -18.031 && b <= 19.04)
    patch(-34.06, -32.194, t, b, turf, e, e - 0.014, g - 0.014, g);
}
// A crosswalk at station −22 and one at +25 terminate in the recesses.
patch(-34.06, -33.921, -24.711, -19.773, paving, 3.504);
patch(-34.06, -33.921, 21.962, 27.492, paving, lobby);

// West landing, sloping berm, double flight and the footpath along the
// parking apron. Keep the east edge of each run open to its landing.
patch(-34.06, -25.701, 36.51, 38.421, paving, lobby);
patch(-25.701, -20.833, 36.51, 38.421, paving, lobby);
patch(-25.701, -20.833, 42.132, 46.083, paving, 1.634);
patch(-25.701, -20.833, 49.358, 52.148, paving, 0.036);
patch(-20.833, -16.054, 36.51, 38.421, turf, lobby, lobby, lobby, lobby);
patch(-20.833, -16.054, 38.421, 42.132, turf, lobby, lobby, 1.634, 1.634);
patch(-20.833, -16.054, 42.132, 46.083, turf, 1.634);
patch(-20.833, -16.054, 46.083, 49.358, turf, 1.634, 1.634, 0.036, 0.036);
patch(-20.833, -16.054, 49.358, 52.148, paving, 0.036);
patch(-34.06, -25.701, 38.421, 42.132, turf, lobby, lobby, 1.634, 3.461);
patch(-34.06, -25.701, 42.132, 46.083, turf, 3.461, 1.634, 1.634, 3.195);
patch(-34.06, -25.701, 46.083, 49.358, turf, 3.195, 1.634, 0.036, 2.974);
patch(-34.06, -25.701, 49.358, 52.148, paving, 2.974, 0.036, 0.036, 2.886);
patch(-34.06, -25.701, 52.148, 55.214, turf, 2.886, 0.036, 0.036, outside);
patch(-34.06, -25.701, 55.214, 65.175, turf, outside, 0.036, 0.178, outside);
patch(-25.701, -16.054, 52.148, 55.214, turf, 0.036);
patch(-16.06, -15.995, 39.792, 49.782, concrete, 0.03);
patch(21.102, 23.108, 36.545, 39.904, null, 0.033);
patch(-15.996, 23.108, 39.811, 49.782, null, 0.034);
patch(-16.023, 44.108, 49.782, 55.105, null, 0.033);
patch(-16.054, -16.023, 49.782, 55.214, concrete, 0.033);
patch(-16.023, 35.555, 54.962, 55.214, paving, 0.031);
// A row of separate lawn beds divides the east walk from the court.
// The drive and kerb ease back to existing campus grade at Ring Road.
const courtBands: [number, number, string][] = [
  [-25.701, -19.941, turf],
  [-19.941, -17.476, paving],
  [-17.476, -3.894, turf],
  [-3.894, -1.245, paving],
  [-1.245, 9.828, turf],
  [9.828, 12.356, paving],
  [12.356, 13.395, concrete],
  [13.395, 30.282, road],
  [30.282, 35.555, road],
];
const courtRows = [
  [55.214, 0.036],
  [60.389, 0.039],
  [65.175, 0.178],
  [68.317, 0.327],
  [72.879, 0.843],
  [77.438, 1.561],
  [87.7, outside],
];
for (let i = 1; i < courtRows.length; i++) {
  const [t, y0] = courtRows[i - 1],
    [b, y1] = courtRows[i];
  for (const [l, r, m] of courtBands) {
    let finish = t >= 77.438 && m === road ? turf : m;
    if (t === 65.175 && m !== road) finish = paving;
    if (l === 30.282 && t >= 60.389) finish = turf;
    if (t >= 68.317 && l === 9.828) finish = turf;
    patch(l, r, t, b, finish, y0, y0, y1);
  }
  if (t >= 65.175) {
    const x = -34.06 + ((t - 65.175) * 8.359) / 22.525;
    const z = -34.06 + ((b - 65.175) * 8.359) / 22.525;
    triangle([x, t, outside], [-25.701, t, y0], [-25.701, b, y1], turf);
    if (b < 87.699)
      triangle([-25.701, b, y1], [z, b, outside], [x, t, outside], turf);
  }
}

// North entrance court. Station −47.388 is the sharp change between
// the truck apron, parking stalls and the footway to the Health buildings.
patch(-34.06, -19.673, -47.388, -35.51, road, 3.561, 3.527, lobby, lobby);
patch(-25.504, -19.694, -35.51, -34.469, road, lobby);
patch(-19.673, -16.912, -42.488, -39.116, concrete, lobby);
patch(-19.673, -18.937, -48.088, -42.488, concrete, 0.752, 0.752, lobby);
patch(-19.673, -16.912, -49.154, -48.088, paving, 0.752);
// Pool service lane drops beneath the adjacent landing. A small intermediate
// landing aligns with the cut through the retaining wall at −49 m.
for (const [t, b, first, last] of [
  [-75.18, -70.723, 3.386, 2.945],
  [-70.723, -64.991, 2.945, 2.324],
  [-64.991, -58.108, 2.324, 1.516],
  [-58.108, -49.154, 1.516, 0.752],
  [-49.154, -48.088, 0.752, 0.752],
  [-48.088, -44.11, 0.752, 0.445],
  [-44.11, -39.148, 0.445, 0.41],
])
  patch(-16.912, -13.624, t, b, paving, first, first, last, last);
// Retaining wall at the head of the lane stands between two different
// grades. Two ranges of grass bend around the steps.
patch(-25.331, -19.673, -59.82, -49.154, turf, 3.622, 2.74, 3.211, 3.57);
patch(-25.331, -19.673, -49.154, -47.388, turf, 3.57, 3.211, lobby, 3.561);
patch(-19.673, -16.912, -58.108, -49.154, turf, 2.15, 1.516, 0.752, 0.752);
const bend = 1.516 + ((2.324 - 1.516) * (59.82 - 58.108)) / (64.991 - 58.108);
patch(-19.673, -16.912, -59.82, -58.108, turf, 2.74, bend, 1.516, 2.15);
const poolBank = [
  [-16.912, -75.18, 3.386],
  [-16.912, -70.723, 2.945],
  [-16.912, -64.991, 2.324],
  [-16.912, -59.82, bend],
  [-19.673, -59.82, 2.74],
  [-25.331, -59.82, 3.622],
];
for (let i = 1; i < poolBank.length; i++)
  triangle([-25.331, -73.24, 3.474], poolBank[i - 1], poolBank[i], turf);
// Longitudinal aisle and the two paths at the rear of the Institute.
for (const [t, b, a, c] of [
  [-73.24, -59.82, 3.474, 3.622],
  [-59.82, -47.388, 3.622, 3.561],
])
  patch(-27.745, -25.331, t, b, paving, a, a, c, c);
quad(
  [-34.06, -73.08, outside],
  [-27.745, -73.24, 3.474],
  [-27.745, -67.67, 3.535],
  [-34.06, -67.67, 3.276],
  turf,
);
patch(-34.06, -27.745, -67.67, -59.82, turf, 3.276, 3.535, 3.622, 3.726);
patch(-34.06, -27.745, -59.82, -47.388, turf, 3.726, 3.622, 3.561, 3.561);
// North walk bends around the pool without cutting through Hallman.
quad(
  [-27.745, -75.68, 3.321],
  [-16.912, -77.695, 3.443],
  [-16.912, -75.18, 3.386],
  [-25.331, -73.24, 3.474],
  paving,
);
triangle(
  [-27.745, -75.68, 3.321],
  [-27.745, -73.24, 3.474],
  [-25.331, -73.24, 3.474],
  paving,
);
quad(
  [-34.06, -73.08, outside],
  [-33.62, -76.379, outside],
  [-27.745, -75.68, 3.321],
  [-27.745, -73.24, 3.474],
  paving,
);
quad(
  [-33.62, -76.379, outside],
  [-16.912, -82.94, outside],
  [-16.912, -77.695, 3.443],
  [-27.745, -75.68, 3.321],
  turf,
);
patch(-16.912, 17.98, -77.695, -75.18, paving, 3.443, 3.228, 3.186, 3.386);
patch(-16.912, 11.811, -82.94, -77.695, turf, outside, outside, 3.265, 3.443);

// Outdoor box office. The extension changed the last leg of the
// approach. The old path continued south into the original red bank.
patch(17.98, 22.23, -77.695, -75.18, paving, 3.228, 3.122, 3.108, 3.186);
patch(17.98, 22.23, -75.18, -56.26, paving, 3.186, 3.108, 3.192, 3.218);
// The climbing wall runs out by almost a metre along the west facade.
// Meet its two actual control points before turning onto the entrance strip.
quad(
  [22.23, -75.18, 3.108],
  [29.92, -75.18, 3.163],
  [29.92, -69.869, 3.162],
  [22.23, -69.869, 3.132],
  turf,
);
quad(
  [22.23, -69.869, 3.132],
  [29.92, -69.869, 3.162],
  [29.562, -56.26, 3.193],
  [22.23, -56.26, 3.192],
  turf,
);
patch(22.23, 29.92, -77.695, -75.18, paving, 3.122, 3.167, 3.163, 3.108);
quad(
  [17.98, -56.26, 3.218],
  [22.23, -56.26, 3.192],
  [27.714, -52.243, lobby],
  [17.98, -52.243, 3.321],
  paving,
);
quad(
  [22.23, -56.26, 3.192],
  [29.562, -56.26, 3.193],
  [29.457, -52.243, lobby],
  [27.714, -52.243, lobby],
  turf,
);
// A door at the end of stair 2834 opens onto a level pad beside
// the box office. The paving continues around its outside return.
patch(17.98, 27.714, -52.243, -49.014, paving, 3.321, lobby, lobby, lobby);
patch(20.624, 27.714, -49.014, -38.605, paving, lobby);
patch(23.682, 27.714, -38.605, -35.418, paving, lobby);
quad(
  [27.714, -44.214, lobby],
  [29.246, -44.214, lobby],
  [29.015, -35.418, lobby],
  [27.714, -35.418, lobby],
  paving,
);
// Facing the climbing windows, the broad pool crossing fans out into
// three walks. The higher branch runs north to BMH. The concrete strip
// heading east meets the asphalt loop just before the first bollard.
const corner = [17.98, -82.94, 3.077],
  green = [17.98, -86.75, 2.988],
  split = [25.838, -86.75, 3.006],
  shoulder = [16.838, -91.294, outside + 0.037],
  landing = [18.995, -92.627, outside + 0.037];
quad(
  [11.811, -82.94, outside],
  corner,
  [17.98, -77.695, 3.228],
  [11.811, -77.695, 3.265],
  turf,
);
triangle([11.811, -82.94, outside], corner, green, turf);
triangle([11.811, -82.94, outside], green, shoulder, turf);
quad(shoulder, landing, split, green, paving);
quad(landing, [25.72, -93.4, outside], [29.7, -91.95, outside], split, turf);
quad(
  [29.7, -91.95, outside],
  [48.791, -91.95, outside],
  [48.791, -86.75, outside + 0.039],
  split,
  turf,
);
const bridge = [22.23, -82.94, 3.019],
  inside = [27.211, -82.94, 3.011],
  apronCorner = [30.89, -82.94, 3.013],
  bottom = [48.791, -82.94, outside + 0.039];
quad(green, split, bridge, corner, paving);
triangle(split, inside, bridge, paving);
triangle(split, apronCorner, inside, paving);
quad(split, [48.791, -86.75, outside + 0.039], bottom, apronCorner, paving);
quad(corner, bridge, [22.23, -77.695, 3.122], [17.98, -77.695, 3.228], paving);
triangle(bridge, inside, [22.23, -77.695, 3.122], paving);
triangle(inside, [29.92, -77.695, 3.167], [22.23, -77.695, 3.122], paving);
const nib = [35.683, -73.143, outside + 0.059],
  lawn = [37.81, -74.819, outside + 0.059],
  fold = [33.539, -73.145, outside + 0.057];
quad(inside, apronCorner, lawn, nib, paving);
quad(
  nib,
  lawn,
  [45.83, -65.677, outside + 0.017],
  [44.124, -63.91, outside + 0.017],
  paving,
);
quad(apronCorner, bottom, [48.791, -75.369, outside + 0.014], lawn, turf);
triangle(
  lawn,
  [48.791, -75.369, outside + 0.014],
  [45.83, -65.677, outside + 0.017],
  turf,
);
triangle(inside, nib, [29.92, -77.695, 3.167], turf);
triangle([29.92, -77.695, 3.167], nib, [29.92, -75.18, 3.163], turf);
triangle([29.92, -75.18, 3.163], nib, fold, turf);
triangle([29.92, -75.18, 3.163], fold, [29.92, -69.869, 3.162], turf);

// The lawn outside the service drive and along the north walk runs past
// the regular campus height grid. Follow these same triangular banks where
// the Ring Road shoulder, walking paths and shadows reach the slope.
export const pacVerges = panels
  .filter(
    ([m, tri]) =>
      (m === turf &&
        (tri as number[][]).some(
          ([u, v]: number[]) => u < -44 || v <= -73.08,
        )) ||
      ((m === road || m === concrete) &&
        (tri as number[][]).some(
          ([u, v]: number[]) => u < -38 && v <= -73.08,
        )) ||
      ((m === turf || m === paving) &&
        (tri as number[][]).every(([, v]) => v >= 52.148)),
  )
  .map(([, tri]) =>
    (tri as number[][]).map(([u, v, y]: number[]): [number, number, number] => [
      ...point(u, v),
      y + parking,
    ]),
  );

function p3(u: number, v: number, y: number): [number, number, number] {
  const [x, z] = point(u, v);
  return [x, y, z];
}
const satin = 0xaaa8a1;
function rail(b: Build, u: number, t: number, h: number, c: number, k: number) {
  for (const height of [0.615, 0.909])
    b.tube(p3(u, t, h + height), p3(u, c, k + height), 0.044, satin);
  for (const f of [0.03, 0.5, 0.97]) {
    const [x, z] = point(u, t + (c - t) * f);
    b.pole(x, h + (k - h) * f + 0.452, z, 0.041, 1.041, satin);
  }
  b.walls
    .below(Math.max(h, k) + 0.93)
    .add(point(u, t), point(u, c), 0.061, false);
}
function stair(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  [left, right, north, south, y0, y1, count]: number[],
) {
  const run = (south - north) / count;
  const rise = (y1 - y0) / count;
  for (let i = 0; i < count; i++) {
    const t = north + run * i,
      btm = t + run;
    const h = y0 + rise * (rise > 0 ? i + 1 : i);
    const end = rise > 0 ? t : btm;
    b.floor(
      [point(left, t), point(right, t), point(right, btm), point(left, btm)],
      h,
      tx.stone,
    );
    const lo = point(left, end),
      hi = point(right, end);
    b.wall(
      rise > 0 ? hi : lo,
      rise > 0 ? lo : hi,
      h - Math.abs(rise),
      Math.abs(rise),
      tx.stone,
    );
    const [x, z] = point((left + right) / 2, end + (rise > 0 ? 0.016 : -0.016));
    b.box(x, h + 0.004, z, right - left - 0.022, 0.012, 0.047, 0xc0b5a2, angle);
  }
  for (const u of [left + 0.091, right - 0.091])
    rail(b, u, north, y0, south, y1);
}
function retainingWall(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  u: number,
  t: number,
  northHigh: number,
  s: number,
  southHigh: number,
  base: number,
) {
  const corners = [
    [t, northHigh],
    [s, southHigh],
    [s, base],
    [t, base],
  ];
  for (const sign of [-1, 1]) {
    const x = u + 0.099 * sign;
    b.face(
      corners.map(([v, y]) => p3(x, v, y)),
      tx.stone,
      corners,
      sign === 1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
    );
  }
  const run = s - t;
  const dh = southHigh - northHigh;
  const [x, z] = point(u, (s + t) / 2);
  b.box(
    x,
    (northHigh + southHigh) / 2,
    z,
    0.264,
    0.087,
    Math.hypot(run, dh),
    0xada391,
    angle,
    -Math.atan2(dh, run),
  );
  for (const [v, top] of corners.slice(0, 2)) {
    const [x, z] = point(u, v);
    b.box(x, (top + base) / 2, z, 0.201, top - base, 0.042, 0xa8a39b, angle);
  }
  b.walls
    .below(Math.max(northHigh, southHigh) + 1)
    .add(point(u, t), point(u, s), 0.098);
}

// A timber bench with a small green litter basket stands on a nib of
// pavement off the path. It faces the service bays, clear of the paint.
function northBench(b: Build, data: Campus) {
  const u = -29.34,
    v = -47.947;
  const base = pacGrade(...point(u, v))! - parking;
  const part = (
    du: number,
    dv: number,
    h: number,
    w: number,
    d: number,
    y: number,
    c: number,
  ) => {
    const [x, z] = point(u + du, v + dv);
    b.box(x, base + h, z, w, y, d, c, angle);
  };
  part(0, 0, 0.013, 2.808, 1.132, 0.053, 0xb2a797);
  for (let i = 0; i < 5; i++)
    part(0, -0.102 + 0.113 * i, 0.462, 1.952, 0.102, 0.069, 0x925333);
  for (let i = 0; i < 3; i++)
    part(
      0,
      -0.155 - 0.027 * i,
      0.591 + 0.121 * i,
      1.959,
      0.077,
      0.106,
      0x935337,
    );
  for (const x of [-0.758, 0.758]) {
    part(x, 0.107, 0.233, 0.076, 0.49, 0.425, 0x3e4043);
    part(x, -0.221, 0.586, 0.063, 0.066, 0.613, 0x303233);
    part(x, 0.109, 0.063, 0.249, 0.534, 0.057, 0x535453);
  }
  part(-1.071, -0.12, 0.451, 0.07, 0.069, 0.883, 0x414448);
  part(-1.161, 0.011, 0.506, 0.283, 0.271, 0.365, 0x2f654a);
  part(-1.161, 0.011, 0.694, 0.31, 0.289, 0.036, 0x24282c);
  b.walls
    .below(4.45)
    .add(
      point(u - 1.131, v + 0.068),
      point(u + 0.899, v + 0.068),
      0.276,
      false,
    );
  const old = data.benches.findIndex(([x, z]) => x === -87.89 && z === -258.56);
  if (old >= 0) data.benches.splice(old, 1);
  // Crown centres from the returns above six metres in the 2018 survey.
  // Street-level views show broadleaf trees on both sides of this walk.
  data.trees.push(
    [...point(-31.68, -51.12), 0, 0.926, 0.873],
    [...point(-23.07, -59.27), 0, 0.837, 1.317],
    [...point(-34.68, -60.58), 0, 0.883, 2.182],
    [...point(-30.16, -69.57), 0, 0.991, -0.952],
  );
}

export function pacGrounds(
  b: Build,
  tx: Record<string, MeshStandardMaterial>,
  data: Campus,
) {
  b = b.raised(parking);
  northBench(b, data);
  for (const [material, points] of panels) {
    b.face(
      (points as (number[] | [string | number, number, number])[]).map(
        (q: number[] | [string | number, number, number]) =>
          p3(...(q as [number, number, number])),
      ),
      tx[material as string],
      points as number[][],
      [0, 1, 2],
    );
  }
  for (const flight of flights) stair(b, tx, flight);
  for (let j = 0; j <= 7; j++) {
    const v = 55.913 + 2.91 * j;
    for (const [u, w] of [
      [15.822, 4.71],
      [27.774, 4.845],
    ]) {
      const [x, z] = point(u, v);
      b.box(
        x,
        pacGrade(x, z)! - parking + 0.013,
        z,
        w,
        0.008,
        0.077,
        0xe0ded1,
        angle,
      );
    }
  }
  const forecourt = b.walls.between(-0.39, 3.961);
  // No collider across the upper SLC link, which clears this slab.
  const edge = (...p: number[][]) =>
    forecourt.poly(p.map(([u, v]) => point(u, v)));
  edge([23.053, 36.51], [23.053, 49.824]);
  edge([35.562, 55.105], [54.104, 55.105]);
  // The west cheek of the Bike Centre service dock meets the low
  // parking apron here. Keep its elevated edge out of the parking aisle.
  edge([35.555, 55.105], [35.555, 87.7]);
  edge([38.222, 25.204], [43.557, 25.204]);
  edge(
    [29.856, 36.51],
    [29.856, 42.198],
    [43.557, 42.198],
    [43.557, 32.026],
    [38.222, 32.026],
  );
  for (const u of [23.226, 23.735, 26.482, 29.246, 29.733])
    forecourt.add(point(u, 38.247), point(u, 42.409), 0.042, false);
  for (const v of [25.336, 28.615, 31.894])
    forecourt.add(point(39.606, v), point(43.768, v), 0.042, false);
  edge(
    [44.721, 39.301],
    [45.418, 39.301],
    [45.418, 39.973],
    [44.721, 39.973],
    [44.721, 39.301],
  );
  for (const v of [50.189, 51.786, 53.383, 54.811])
    forecourt.add(point(43.706, v), point(43.706, v), 0.043, false);
  for (const u of [26.174, 31.774, 40.667])
    forecourt.add(point(u, 54.241), point(u, 54.241), 0.315);
  for (const u of [24.684, 28.735, 32.756, 36.77, 40.778])
    forecourt.add(point(u, 51.116), point(u, 51.116), 0.043, false);
  const wall = (...args: number[]) =>
    retainingWall(
      b,
      tx,
      ...(args as [number, number, number, number, number, number]),
    );
  const planter = [
    [49.137, 1.068],
    [53.459, 2.654],
    [54.104, 2.726],
    [55.3, outside + 0.023],
  ];
  for (let i = 1; i < planter.length; i++) {
    const [u, h] = planter[i - 1],
      [v, k] = planter[i];
    const a = apronY(u),
      c = apronY(v);
    const corners = [
      [u, h - 0.025],
      [u, a],
      [v, c],
      [v, k - 0.025],
    ];
    b.face(
      corners.map(([x, y]) => p3(x, 20.936, y)),
      tx.stone,
      corners,
    );
    if (i === 1) {
      const [x, z] = point((u + v) / 2, 20.949);
      b.box(
        x,
        (a + c) / 2 + 0.059,
        z,
        Math.hypot(c - a, v - u),
        0.12,
        0.171,
        0xa9a89d,
        angle,
        0,
        Math.atan2(c - a, v - u),
      );
      forecourt.add(point(u, 20.936), point(v, 20.936), 0.074);
    }
  }
  // The stair is open to the low lane at its foot only. The top landing
  // behind the mechanical return is at the level of the parking apron.
  wall(-19.674, -59.82, 2.783, -49.154, 4.176, 0.153);
  wall(-19.674, -49.154, 4.176, -42.488, 4.204, 0.153);
  b.walls
    .below(4.55)
    .add(point(-26.494, -36.128), point(-25.924, -36.128), 0.26, false);
  wall(-16.908, -48.088, 0.842, -42.488, 3.677, 0.121);
  wall(-16.908, -42.488, 3.677, -39.148, 3.68, 0.121);

  const fence = point(-15.251, -39.218);
  b.wall(
    point(-13.627, -39.265),
    point(-16.912, -39.265),
    0.061,
    3.44,
    tx.stone,
  );
  b.box(fence[0], 3.475, fence[1], 3.329, 0.249, 0.196, 0xaeaa9f, angle);
  for (const h of [3.705, 4.582])
    b.line(
      point(-16.861, -39.248),
      point(-13.725, -39.248),
      h,
      0.044,
      0.044,
      satin,
    );
  for (let j = 0; j < 20; j++) {
    const [x, z] = point(-16.876 + j * 0.165, -39.248);
    b.pole(x, 4.064, z, 0.029, 1.019, satin);
  }
  b.walls
    .below(4.58)
    .add(point(-16.876, -39.248), point(-13.719, -39.248), 0.056);
  // West landing. Retaining wall runs between flights with independent
  // guard rails, and continues a short distance into the turf.
  wall(-25.712, 38.421, 3.702, 42.132, 2.145, 1.53);
  wall(-25.712, 42.132, 2.145, 46.083, 2.119, 1.49);
  wall(-25.712, 46.083, 2.119, 49.382, 0.437, 0.017);
  wall(-20.82, 38.421, 3.663, 42.132, 1.784, 0.042);
  wall(-20.82, 42.132, 1.784, 46.083, 1.752, 0.021);
  wall(-20.82, 46.083, 1.752, 49.38, 0.141, 0.027);
  wall(-16.038, 36.545, 3.698, 38.421, 3.698, 0.035);
  wall(-16.038, 38.421, 3.698, 42.132, 1.706, 0.035);
  wall(-16.038, 42.132, 1.706, 46.083, 1.704, 0.035);
  wall(-16.038, 46.083, 1.704, 49.343, 0.097, 0.035);
  // Brass lettering at the corner returns. The pre-expansion colour
  // codes remain visible on crash panels at West and South.
  for (const [u, v, heading, text] of [
    [-22.6, -36.332, Math.PI, "PAC  North"],
    [-23.27, 37.998, 0, "PAC  West"],
    [26.482, 38.349, 0, "PAC  South"],
  ] as [number, number, number, string][]) {
    const [x, z] = point(u, v);
    b.sign(
      x,
      5.759,
      z,
      1.584,
      0.183,
      angle + heading,
      text,
      "#2c2927",
      "#f2c956",
    );
  }
  // Box office and projecting mechanical wall. The other PAC entrances
  // are on the building perimeter. These two project beyond its line.
  for (const [a, c] of [
    [
      [29.314, -52.243],
      [27.711, -52.243],
    ],
    [
      [27.711, -52.243],
      [27.711, -44.213],
    ],
    [
      [27.711, -44.213],
      [29.22, -44.213],
    ],
    [
      [-19.701, -39.142],
      [-13.597, -39.142],
    ],
    [
      [-19.701, -39.142],
      [-19.701, -35.526],
    ],
  ])
    b.walls
      .below(16.8)
      .add(point(...(a as [number])), point(...(c as [number])), 0.073);
  const [doorX, doorZ] = point(26.985, -48.239);
  b.sign(
    doorX,
    6.264,
    doorZ,
    2.415,
    0.182,
    angle - Math.PI / 2,
    "PAC   /   Box Office",
    "#242327",
    "#f1d266",
  );
  // Diagonal parking divisions on the North apron. Offset the paint from
  // the surveyed finish, including the fall toward the service lane.
  for (let j = 0; j < 5; j++) {
    const u = -34.793 + j * 2.611;
    const a = point(u - 1.364, -47.001),
      c = point(u + 3.468, -41.628);
    const low = pacGrade(...a)! - parking,
      high = pacGrade(...c)! - parking;
    const x = (a[0] + c[0]) / 2,
      z = (a[1] + c[1]) / 2;
    const run = Math.hypot(a[0] - c[0], a[1] - c[1]);
    b.box(
      x,
      (low + high) / 2 + 0.014,
      z,
      run,
      0.008,
      0.078,
      0xddd3a2,
      -Math.atan2(c[1] - a[1], c[0] - a[0]),
      0,
      Math.atan2(high - low, run),
    );
  }
}
