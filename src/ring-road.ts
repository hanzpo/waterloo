import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { atZ, ringPaving } from "./ring-paving.ts";
import { tutteJunction } from "./tutte-junction.ts";
import { terminalParking, inTerminalLot } from "./terminal-parking.ts";
import { terminalRoad } from "./terminal-road.ts";
import { laurelTrail } from "./laurel-trail.ts";
import { southTrail, southTrailReplaces } from "./laurel-south.ts";
import { avenueHardware } from "./ring-hardware.ts";

// Replace just the measured paths. An end point is safer than a bounding
// box here. Several east-west routes run through this part of the campus.
const davisWalks = new Set([
  "246.12,-108.95",
  "259.59,-76.61",
  "259.5,-113.92",
  "274.8,-119.23",
  "276.86,-108.92",
  "281.67,-83.61",
  "300.89,-15.09",
  "312.01,-17.31",
  "298.18,-16.68",
  "294.18,-30.13",
  "306.98,-31.53",
  "295.67,-28.8",
  "311.99,-31.6",
  "297.28,-31.27",
  "274.54,-171.87",
  "260.51,-174.32",
  "282.46,-187.39",
  "269.76,-175.55",
  "268.67,-183.82",
  "308.92,-173.68",
  "322.39,-81.13",
  "363.2,35.33",
  "234.13,-157.54",
  "267.43,-196",
  "251.44,-184",
  "332.24,-203.99",
  "348.73,-172.43",
  "445.96,-179.47",
  "422.23,-195.44",
  "445.24,-195.51",
  "445.8,-187.15",
  "422.83,-179.06",
  "422.57,-186.26",
]);
const trailBranches = new Set([
  "293.89,-184.28",
  "285.91,-183.84",
  "292.28,-195.44",
  "286.4,-174.82",
  "331.71,29.48",
  "296.45,-163.74",
  "284.09,-172.79",
  "438.17,-171.21",
  "437.84,-195.31",
  "430.05,-170.8",
  "430.48,-195.48",
  "590.36,-194.14",
]);
const busApproach = new Set([
  "277.96,-179.38",
  "286.15,-179.57",
  "334.74,-180.76",
  "375.06,-181.75",
  "406.48,-182.53",
  "458.89,-183.81",
  "495.45,-184.71",
  "514.76,-185.18",
  "541.21,-185.82",
  "590.55,-187.03",
  "433.77,-212.43",
]);
export function onRingRoad(type: string, p: any, i: number) {
  if (southTrailReplaces(type,p,i)) return true;
  const [x, z] = p[i - 1];
  if (x > 316 && z < -36 && inTerminalLot(type, p, i)) return true;
  if (type === "unclassified")
    return x >= 276.83 && x <= 321.92 && z >= -248.82 && z <= 34.29;
  if (type === "service")
    return (
      (x === 297.08 && z === -21.96) ||
      (p[0][0] === 230.65 && x >= 176.36) ||
      (p[0][0] === 435.33 && z < -159.46) ||
      busApproach.has(p[0].join(","))
    );
  if (type === "cycleway") {
    if ((x === 288.51 && z === -234.78) || (x === 335.26 && z === 38.04))
      return true;

    return trailBranches.has(p[0].join(","));
  }
  if (type === "path")
    return (
      (p[0][0] === 52.74 && z >= -217.02) ||
      (x === 425.5 && z === -195.45) ||
      (x === 590.86 && z === -175.56) ||
      (x === 589.88 && z === -199.42) ||
      (x === 590.86 && z === -174.64) ||
      (x === 589.7 && z === -208.49)
    );
  if (type === "platform") return x === 284.37 && z === -59.4;
  if (type !== "footway") return false;
  if (p[0][0] === 270.15 && p[0][1] === -185.04 && x > 230.49) return true;
  if ((x === 260.61 && z === -15.54) || (x === 298.5 && z === -14.63))
    return true;
  if ((x === 272.17 && z === -147.79) || (x === 269.94 && z === -172.97))
    return true;
  if ((x === 320.85 && z === 44.37) || (x === 316.9 && z === 32.2)) return true;
  if (
    (x === 331.71 && z === 29.48) ||
    (x === 326.12 && z === 30.52) ||
    (x === 320.83 && z === 31.48)
  )
    return true;
  return davisWalks.has(p[0].join(","));
}

// The first two traffic lanes continue past Davis. The western lay-by
// starts behind the corner island and ends before the E5 signal. Each row
// is z, west kerb, centre stripe, east kerb and back of the sidewalk.
// City spring 2024 aerial against UW Campus Plan section D, figure 61.
// prettier-ignore
const davis=[
 [-166.27,272.72,279.83,284.23,269.44],
 [-161.08,273.1,280.342,284.71,269.713],
 [-153.76,273.86,281.121,285.425,270.104],
 [-150.95,274.146,281.393,285.681,270.316],
 [-142.12,275.09,282.244,286.602,271.17],
 [-140.32,275.28,282.429,286.81,271.385],
 [-130.12,276.349,283.534,287.941,272.442],
 [-122.61,277.24,284.513,288.953,273.26],
 [-119.18,277.765,285.024,289.457,273.763],
 [-109.47,279.324,286.599,291.021,275.302],
 [-105.64,279.989,287.214,291.645,275.92],
 [-99.27,281.085,288.323,292.731,277.042],
 [-86.41,283.32,290.625,294.965,279.227],
 [-82.48,284.029,291.314,295.655,279.926],
 [-80.03,284.49,291.742,296.132,280.401],
 [-73.44,285.693,292.954,297.393,281.614],
 [-68.42,286.787,294.001,298.422,282.61],
 [-59.42,288.704,296.021,300.48,284.61],
 [-57.75,289.064,296.394,300.842,285.012],
 [-49.31,291.049,298.357,302.741,286.895],
 [-42.18,292.809,300.035,304.445,288.62],
 [-41.23,293.119,300.269,304.69,288.858],
];
// The edges bend independently north of the service drive. At the
// corner the sidewalk and the diagonal from Davis become one fan.
// prettier-ignore
const northReturn=[
 [295.192,-40.064],[296.75,-38.993],[297.51,-38.031],
 [297.789,-37.381],[297.96,-36.25],[297.91,-35.146],
 [297.687,-34.366,.052],[297.306,-32.683,.05],[296.081,-30.162,.05],
 [295.197,-28.395,.048],[294.635,-27.569,.048],[294.155,-26.942,.056],
 [293.719,-26.419,.084],[293.001,-25.767,.084],
];
// prettier-ignore
const southReturn=[
 [293.001,-18.277,.08],[294.228,-18.294,.068],
 [295.917,-18.229,.045],[297.229,-18.012,.045],[298.694,-17.275,.048],
 [299.804,-16.393,.048],[300.787,-15.393,.05],[301.573,-14.286,.051],
 [302.238,-12.977,.077],[302.72,-11.904,.094],
];
// First and second E3 loading crossings meet in front of the pier.
// Keep the south edge of the service apron clear, including the return.
// prettier-ignore
const south=[
 [-11.904,302.72,307.576,312.728],
 [-10.231,303.261,308.039,313.124],
 [-4.847,304.934,309.563,314.529],
 [1.09,306.8,311.239,316.135],
 [7.11,308.644,312.954,317.899],
 [13.01,310.561,314.718,319.476],
 [17.621,312.059,316.039,320.728],
 [20.33,312.968,316.91,321.569],
 [26.02,314.928,318.823,323.577],
 [28.135,315.742,319.583,324.279],
 [29.741,317.295,320.234,324.85],
 [33.14,318.014,321.502,325.953],
 [34.429,318.287,321.976,326.409],
 [39.64,320.231,323.907,328.246],
 [45.38,322.373,326.023,330.139],
 [49.689,323.981,327.618,331.612],
 [52.36,324.981,328.626,332.559],
 [59.41,327.553,331.25,335.111],
];
const point =
  (i: number) =>
  ([z, ...row]: number[]): [number, number] => [row[i - 1], z];
const west = davis.map(point(1)),
  middle = davis.map(point(2)),
  east = davis.map(point(3)),
  walk = davis.map(point(4));
const inner = south.map(point(1)),
  outer = south.map(point(3));
const simple = (p: number[][]) => p.map(([x, z]) => [x, z]);
const eastCorner = [
  [305.628, -38.062],
  [305.957, -36.925],
  [306.362, -35.946, 0.047],
  [306.776, -34.225, 0.047],
  [307.543, -31.49, 0.047],
  [307.96, -29.86],
  [309.21, -25.134],
  [310.66, -19.828],
  [311.062, -18.813, 0.047],
  [311.901, -15.76, 0.047],
  [312.17, -14.238],
];

export function ringRoad(b: Build) {
  const p = ringPaving(b);
  const { slab, band, curb, stripe, line, yellow } = p;
  tutteJunction(b, p, west[0], east[0], walk[0]);
  laurelTrail(p);
  southTrail(b,p);
  terminalRoad(p);
  terminalParking(b, p);
  band(west, middle);
  band(middle, east);
  band(walk, west, t.court, 0.036);
  curb(
    [
      ...west.slice(0, 9),
      [278.961, -111.732],
      [279.11, -110.643, 0.052],
      [...west[9], 0.052],
      [279.519, -108.379, 0.052],
      [279.713, -107.242],
      ...west.slice(10),
      ...northReturn,
    ],
    -1,
  );
  curb(
    [
      ...east,
      ...eastCorner,
      ...outer.slice(0, 10),
      [324.85, 29.741, 0.05],
      [325.611, 32.171, 0.05],
      ...outer.slice(11),
      [335.698, 61.237],
    ],
    1,
    0.79,
  );
  curb(
    [
      ...southReturn,
      ...inner.slice(1, 9),
      [315.742, 28.135, 0.082],
      [317.295, 29.741, 0.048],
    ],
    -1,
  );
  curb(
    [
      [323.981, 49.689, 0.048],
      [324.473, 51.026],
      ...inner.slice(16),
      [329.121, 63.691],
    ],
    -1,
  );
  slab([
    west.at(-1),
    east.at(-1),
    ...simple(eastCorner),
    outer[0],
    ...simple(southReturn).reverse(),
    ...simple(northReturn).reverse(),
  ]);
  band(inner, outer);
  slab([inner.at(-1), outer.at(-1), [335.7, 61.238], [329.14, 63.682]]);
  // Flush road joint at the service lane. Its centre paint stops at the
  // west bar, outside the area reserved for pedestrians.
  line([293.001, -22.022], [294.67, -22.006], 0.099, yellow);
  stripe([
    [279.442, -169.53],
    ...middle,
    [301.541, -36.484],
    [301.887, -34.422],
  ]);
  const mid = south.map(point(2));
  stripe([[306.935, -14.247], ...mid.slice(0, 8), [317.728, 22.812]]);
  stripe([[323.186, 37.981], ...mid.slice(13), [332.42, 62.46]]);
  // Give-way teeth ahead of the paired E3 crossings.
  for (const [x, z, angle] of [
    [316.05, 24.06, 0.319],
    [325.154, 37.823, 3.476],
  ]) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const at = (u: number, v: number): [number, number] => [x + u * c + v * s, z - u * s + v * c];
    for (const u of [-0.996, -0.33, 0.337, 1.011])
      slab(
        [at(u - 0.243, 0.25), at(u + 0.243, 0.25), at(u, -0.362)],
        p.white,
        0.037,
      );
  }
  davisWalk(p);
  bayPaint(p);
  avenueHardware(b, p, east, eastCorner, outer);
  return p;
}

function davisWalk({ slab, band }: ReturnType<typeof ringPaving>) {
  const pave = (p: number[][] | (number[] | undefined)[]) => slab(p, t.court, 0.036);
  // Under the barrel vault the bicycle racks and the entrance apron
  // share a continuous field of pavers. The opening faces the curb.
  pave([
    [237.13, -116.227],
    [241.043, -116.643],
    [260.24, -120.63],
    [268.756, -121.087],
    ...walk.slice(8, 11),
    [261.037, -105.895],
    [260.619, -102.777],
    [257.562, -102.911],
    [253.903, -102.04],
    [237.13, -103.226],
  ]);
  // Two slanting concrete paths across the lawn, with no turf strip at
  // either diagonal joint. Trim the centre walk to the service lane cut.
  slab(
    [
      [257.562, -102.911],
      [260.619, -102.777],
      [261.45, -99.06],
      [261.542, -80.593],
      [261.862, -76.895],
      [261.966, -35.766],
      [257.771, -35.766],
      [257.57, -99.272],
    ],
    t.path,
    0.031,
  );
  slab(
    [
      [260.619, -102.777],
      [261.45, -99.06],
      [280.142, -81.329],
      walk[13],
      walk[12],
    ],
    t.path,
    0.031,
  );
  slab(
    [
      [261.542, -80.593],
      [261.862, -76.895],
      [287.348, -38.641],
      [290.022, -40.909],
    ],
    t.path,
    0.031,
  );
  // The north edge of the drive is also the southern boundary of this
  // apron. Avoid draping a path across the vertical cut.
  pave([
    [287.348, -38.641],
    [289.792, -35.766],
    [293.001, -35.766],
    ...simple(northReturn).reverse(),
    west.at(-1),
    walk.at(-1),
    walk.at(-2),
    atZ(walk, -42.968),
    [286.823, -40.74],
  ]);
  pave([...simple(southReturn), [298.621, -11.904], [293.001, -14.541]]);
  // At the southwest corner the walkway wraps the projecting brick
  // lecture wing. The next landing belongs to the loading-drive model.
  band(
    [
      [298.621, -11.904],
      [298.974, -10.231],
      [300.536, -4.847],
      [302.324, 1.09],
      [304.26, 7.11],
      [306.107, 13.01],
      [307.693, 17.621],
      [308.411, 20.162],
    ],
    inner.slice(0, 8),
    t.court,
    0.036,
  );
  slab(
    [[311.52, 20.33], ...inner.slice(7, 11), [315.211, 30.241]],
    t.path,
    0.037,
  );
  slab(
    [
      [321.381, 63.759],
      [328.778, 62.812],
      [335.746, 83.949],
      [333.414, 84.811],
    ],
    t.path,
    0.036,
  );
}

// Wheelchair spaces have a diagonal access aisle on the north side.
// The other stalls have short T markings. The full-width hatches are
// confined to the 3.7 metre bus lane, including the tapered tail.
function bayPaint({ line, stripe, decal, yellow }: ReturnType<typeof ringPaving>) {
  const bay = (z: number, d = 0): [number, number] => [atZ(west, z)[0] + d, z];
  function cross(z: number, from: number, to: number, w = 0.107) {
    line(bay(z, from), bay(z - to * 0.192, to), w, yellow, 0.028);
  }
  for (const z of [
    -158.794, -152.458, -146.075, -139.762, -133.357, -127.016, -119.307,
    -111.172,
  ]) {
    cross(z, 0.249, 3.344);
    line(bay(z - 1.348, 3.344), bay(z + 0.434, 3.344), 0.098, yellow, 0.023);
  }
  for (const z of [-126.837, -126.054, -125.271, -120.059, -119.278, -118.497])
    line(bay(z, 0.29), bay(z - 1.986, 1.691), 0.098, yellow, 0.032);
  for (const z of [-123.509, -115.23]) {
    const [x] = bay(z, 1.759);
    decal(x, z, 0.156, 1.97, 1.923, 2);
  }
  stripe(
    [bay(-166.27, 3.373), bay(-165.16, 3.529), bay(-160.201, 3.351)],
    0.107,
  );
  for (const z of [-166.062, -164.889]) cross(z, 0.341, 3.319);
  stripe(
    [
      bay(-111.87, 3.539),
      ...west.slice(9).map(([x, z]) => [x + 3.644, z]),
      [297.368, -39.294],
    ],
    0.112,
  );
  for (const z of [
    -110.131, -109.037, -107.632, -106.127, -104.642, -103.155, -101.674,
    -100.176, -98.681, -97.205, -95.737, -94.261, -92.828, -91.352, -89.859,
    -88.377, -86.914, -85.428, -83.943, -82.449, -80.964, -79.469, -75.276,
    -70.094, -68.531, -67.017, -65.475, -63.916, -62.356, -60.833, -59.307,
    -57.761, -56.24, -54.736, -53.208, -51.697, -50.185, -48.723, -47.247,
    -45.711, -44.23, -42.768, -41.249,
  ])
    cross(z, 0.289, 3.599);
  decal(286.692, -77.075, 0.198, 2.824, 3.287, 0);
  decal(287.787, -72.787, 0.202, 2.95, 3.442, 1);
}
