import { driveStart, driveWest, museumLaneGrade } from "./museum-lane-grade.ts";
// NRCan DTM, metres relative to the central entrance at DC. The road
// falls below the doors and rises again at the northeast corner of E3.
// Each section follows the change of bearing under 2835. Stations
// at the curb drops and both foundations give sharp breaks in grade.
export const taxiLevel = -0.466;
const stations = [
  // x, centre of drive, asphalt, upper edge of north bank, toes of south wall
  [183.098, -21.115, -1.868, -0.808, -1.868],
  [190.34, -21.23, -1.663, -0.574, -1.587],
  [193.751, -21.301, -1.529, -0.436, -1.368],
  [195.24, -21.324, -1.461, -0.364, -1.374],
  [196.605, -21.348, -1.477, -0.35, -1.362],
  [197.27, -21.361, -1.506, -0.342, -1.398],
  [198.163, -21.377, -1.498, -0.33, -1.356],
  [198.603, -21.393, -1.504, -0.32, -1.382],
  [198.758, -21.395, -1.5, -0.32, -1.382],
  [201.47, -21.44, -1.472, -0.251, -1.342],
  [204.72, -21.499, -1.456, -0.311, -1.244],
  [210.522, -21.59, -1.435, -0.406, -1.377],
  [210.683, -21.596, -1.432, -0.41, -1.38],
  [211.174, -21.604, -1.433, -0.42, -1.34],
  [211.911, -21.617, -1.431, -0.428, -1.333],
  [212.992, -21.639, -1.434, -0.447, -1.348],
  [215.245, -21.68, -1.487, -0.511, -1.384],
  [216.418, -21.701, -1.507, -0.523, -1.114],
  [220.248, -21.762, -1.563, -0.39, -1.081],
  [224.409, -21.849, -1.628, -0.552, -1.103],
  [230.117, -21.958, -1.664, -0.711, -1.176],
  [233.595, -22.001, -1.632, -0.69, -1.146],
  [236.823, -22.078, -1.56, -0.701, -1.032],
  [237.931, -22.104, -1.537, -0.706, -1.031],
  [239.038, -22.122, -1.514, -0.712, -1.001],
  [243.935, -22.183, -1.456, -0.769, -0.805],
  [247.417, -22.257, -1.368, -0.538, -0.767],
  [249.389, -22.31, -1.314, -0.436, -0.761],
  [252.186, -22.351, -1.246, -0.458, -0.907],
  [255.663, -22.404, -1.166, -0.658, -0.812],
  [257.513, -22.432, -1.101, -0.718, -0.746],
  [259.392, -22.468, -1.051, -0.774, -0.729],
  [261.819, -22.472, -0.973, -0.75, -0.694],
  [265.011, -22.427, -0.859, -0.651, -0.647],
  [266.62, -22.408, -0.806, -0.63, -0.609],
  [269.673, -22.36, -0.708, -0.52, -0.617],
  [275.639, -22.27, -0.48, -0.318, -0.361],
  [283.2, -22.163, -0.272, -0.134, -0.198],
  [288.11, -22.092, -0.129, -0.036, -0.078],
  [293.001, -22.022, 0, 0, 0],
];
const north = -35.766,
  south = -10.231,
  west = stations[0][0],
  east = stations.at(-1)![0];
export const laneCut = [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];
// The west end opens onto the low forecourt of the Earth Sciences
// Museum. Both adjoining surveys share the same edge samples.
export const laneRim = (x: number) =>
  x >= driveWest
    ? (museumLaneGrade(x, driveStart) ?? 0)
    : -1.868 + (0.7 * (x - west)) / (driveWest - west);
export const laneWest = (z: number) =>
  -1.868 * Math.max(0, Math.min(1, (z - north) / (-27.739 - north)));

// South curb tangent and the two returns into the EIT loading lane.
const returns = new Map([
  [195.24, -17.527],
  [196.605, -17.263],
  [197.27, -16.862],
  [198.163, -15.863],
  [198.603, -14.465],
  [198.758, -14.438],
  [210.522, -14.429],
  [210.683, -14.473],
  [211.174, -16.144],
  [211.911, -17.161],
  [212.992, -17.822],
]);
export const sections = stations.map(([x, z, y, bank, ret]) => {
  const loading = x >= 257.513 && x <= 265.011;
  const drop = x >= 215.245 && x <= 249.389;
  const berm = x > west && x < east;
  const sidewalk = y + (berm ? 0.095 : 0);
  const row = [
    [north, 0],
    [-32.192, bank],
    [z - 6.624, berm ? y + 0.188 : 0],
    [z - 6.353, sidewalk],
    [z - 3.863, sidewalk],
    [z - 3.745, y],
    [z, y],
    [z + 3.745, y],
    [z + 3.871, sidewalk],
    [z + 5.938, sidewalk],
    [z + 6.019, drop || loading ? sidewalk : ret * 0.44 + sidewalk * 0.56],
    [z + 6.252, loading ? sidewalk + 0.016 : ret],
    [z + 8.428, loading ? ret - 0.046 : ret * 0.596],
    [south, loading ? taxiLevel - 0.023 : laneRim(x)],
  ].map(([v, height]) => [v, x === west ? laneWest(v) : height]);
  const lip = returns.get(x);
  if (lip !== undefined) {
    const road = x >= 198.758 && x <= 210.522;
    const y0 = y + (lip - z - 3.745) * 0.027;
    const y1 = y0 + (road ? 0 : 0.102);
    row[8] = [lip, y0];
    row[9] = [lip + 0.135, y1];
    for (let j = 1; j < 4; j++) {
      row[9 + j] = [
        lip + 0.135 + ((south - lip - 0.135) * j) / 4,
        y1 + ((laneRim(x) - y1) * j) / 4,
      ];
    }
  } else if (x < 215.245 && x !== west) {
    row[12][1] = (ret + laneRim(x)) * 0.5;
  }
  // The top of the bank levels off before the metal sill at 1811.
  if (x >= 216.418 && x <= 249.389) {
    const entry = x >= 236.823 && x <= 239.038;
    row[12] = [entry ? -13.538 : -12.377, 0];
  }
  return { x, row };
});
export function serviceGrade(x: number, z: number) {
  if (x < west || x > east || z < north || z > south) return;
  let i = 0;
  while (x > sections[i + 1].x) i++;
  const { x: l, row: a } = sections[i],
    { x: r, row: b } = sections[i + 1];
  const u = (x - l) / (r - l);
  let j = 0;
  while (j < a.length - 2 && z > a[j + 1][0] + u * (b[j + 1][0] - a[j + 1][0]))
    j++;
  // The visible surface has a NW–SE diagonal. Use barycentric height
  // on the same triangle, including when section depths differ.
  const diag = a[j][0] + (b[j + 1][0] - a[j][0]) * u;
  const ramp = z > diag ? a : b;
  const slope = (ramp[j + 1][1] - ramp[j][1]) / (ramp[j + 1][0] - ramp[j][0]);
  return a[j][1] * (1 - u) + b[j + 1][1] * u + (z - diag) * slope;
}

export function taxiGrade(x: number, z: number) {
  if (z > south) {
    // Flare of the taxi forecourt and adjoining lawn. The lower
    // workshop ramp takes over at the glass doors.
    if (x < 252.186 || x > 266.62 || z > 3.481 || (z >= -9.867 && x >= 257.914))
      return;
    return (
      (taxiLevel - 0.023) *
      Math.min(
        1,
        Math.max(0, (x - 255.663) / 1.85),
        (266.62 - x) / 1.609,
        (3.481 - z) / 13.348,
      )
    );
  }
  return undefined;
}
