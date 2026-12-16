import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { alongRail } from "./laurel-south.ts";
import { lesterRoad } from "./lester-road.ts";
import { marketCourt } from "./market-court.ts";
import { lesterStreet } from "./lester-street.ts";
import { universityResidences } from "./university-residences.ts";
import { universityPlace } from "./university-place.ts";
import { avenueWalks } from "./university-walks.ts";
import { avenueMarkings } from "./university-markings.ts";
import {
  avenueJoint as joint,
  universityCarriageway,
} from "./university-east.ts";
import { ringGrade } from "./ring-grade.ts";
import { textures as t } from "./build.ts";
import { railPoint as at, railYaw } from "./university-rail.ts";

// North gutter and south gutter of the divided approach. Each has its
// own radius. The old westbound alignment met the tracks on the median.
// prettier-ignore
const north=[
 [-74.455,68.438],[-58.09,63.704],[-42.555,59.001],[-27.74,54.676],
 [-26.801,54.348,.048],[-18.269,51.941,.05],[-17.797,51.852],[-13.376,50.613],[-8.259,49.139],[-6.429,48.664,.044],
 [7.317,45.328,.045],[9.311,44.925],[14.641,43.812],[22.826,42.333],
 joint.north
];
// prettier-ignore
const south=[
 [-67.859,92.325],[-51.381,87.168],[-32.012,80.544],[-20.89,76.476],
 [-20.379,76.283,.051],[-12.225,73.574,.046],[-11.746,73.415],
 [-8.172,72.433],[-6.352,71.862,.047],[7.222,68.386,.044],
 [10.698,67.492],[18.449,65.846],[23.386,64.974],joint.south
];
// End caps at the signals, separate from the pedestrian refuge. No curb
// crosses the forks from the zebra to the cycle stencils.
// prettier-ignore
const islandA=[
 [-71.082,78.908],[-52.666,73.964],[-37.886,69.452],[-24.852,65.316],
 [-24.16,65.148,.051],[-15.813,62.642,.061],[-15.203,62.46],[-10.44,61.125],
 [-7.582,60.349],[-6.398,60.202],[-5.929,60.386],[-5.55,60.875],[-5.506,61.298],
 [-5.689,61.696],[-5.984,61.949],[-7.236,62.519],[-10.08,63.426],[-14.636,64.842],
 [-15.16,65.011,.053],[-23.504,67.476,.052],[-24.221,67.712],[-36.886,71.739],
 [-51.982,76.452],[-71.223,81.852]
];
// prettier-ignore
const islandB=[
 [5.305,57.116],[5.362,56.694],[5.635,56.302],[6.135,56.088],[9.328,55.274],
 [15.517,53.947],[21.911,52.873],[26.211,52.331],[27.527,52.45],
 [28.049,52.624],[28.312,52.967],[28.391,53.329],[28.241,53.786],
 [27.802,54.084],[26.841,54.343],[23.865,54.719],[17.255,55.74],[10.54,57.165],
 [6.692,58.114],[6.055,58.144],[5.626,57.891],[5.364,57.457],[5.305,57.116]
];

export function universityRoad(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  q: ReturnType<typeof alongRail>,
) {
  const { slab, curb, paint, dashed } = q;
  universityCarriageway(p);
  universityPlace(b, p);
  universityResidences(b, p);
  lesterStreet(b, p);
  lesterRoad(b, p);
  marketCourt(b, p);
  avenueWalks(p);
  avenueMarkings(p);
  // The first survey point on either side is under the pedestrian bridge.
  slab(
    [...north, ...south.slice().reverse(), islandA.at(-1)!, islandA[0]],
    t.road,
    0.015,
  );
  for (const [edge, side, cut] of [
    [north, 1, 10],
    [south, -1, 9],
  ] as [number[][], number, number][]) {
    curb(edge.slice(0, cut), side as number);
    curb(edge.slice(cut), side as number);
  }
  // Looking east the two right-hand returns turn back towards the west.
  // Let the deck cover the couple of centimetres under each median nose.
  for (const median of [islandA, islandB]) {
    slab(
      median.slice(0, median === islandA ? median.length : -1),
      t.stone,
      0.049,
    );
    curb(median, -1);
  }
  slab(
    [
      [-71.053, 79.239],
      [-52.67, 74.249],
      [-38.069, 69.823],
      [-25.058, 65.743],
      [-24.472, 67.385],
      [-36.876, 71.294],
      [-51.998, 76.108],
      [-71.076, 81.485],
    ],
    t.humus,
    0.056,
  );
  // Walking and cycling approaches are offset from one another at the
  // trail crossing. A small concrete triangle sits inside the turn.
  slab(
    [
      [-40.415, 55.867],
      [-28.701, 52.165],
      [-25.491, 50.903],
      [-23.145, 49.703],
      [-21.374, 49.106],
      [-18.354, 46.103],
      [-16.13, 44.21],
      [-14.648, 42.248],
      [-13.639, 40.812],
      [-8.904, 43.351],
      [-8.195, 45.351],
      [-6.37, 45.576],
      [-6.437, 48.806],
      [-13.846, 50.895],
      [-19.317, 52.281],
      [-27.74, 54.758],
      [-39.864, 57.883],
    ],
    t.path,
    0.039,
  );
  slab(
    [
      [-25.092, 50.771],
      [-23.178, 49.864],
      [-21.71, 49.161],
      [-18.001, 45.502],
      [-15.758, 43.898],
      [-12.85, 47.962],
      [-17.328, 49.042],
      [-24.139, 51.337],
    ],
    t.pebbled,
    0.045,
  );
  slab(
    [
      [-27.222, 53.521],
      [-17.816, 50.873],
      [-17.509, 51.996],
      [-26.893, 54.493],
    ],
    t.stone,
    0.054,
  );
  // The walk from the shops follows the bend to the plaza entrance.
  slab(
    [
      [6.768, 42.286],
      [12.783, 40.821],
      [20.863, 39.537],
      [30.631, 38.711],
      joint.walkN,
      joint.edgeN,
      [27.413, 41.637],
      [16.915, 43.124],
      [7.022, 45.394],
    ],
    t.path,
    0.038,
  );
  slab(
    [
      // Ends on the oblique NRB sidewalk joint at local z = -13.75.
      [-42.67191, 85.11283],
      [-31.894, 81.295],
      [-21.213, 76.777],
      [-17.862, 75.415],
      [-12.007, 73.702],
      [-10.477, 73.173],
      [-6.12, 71.62],
      [-6.089, 74.332],
      [-11.753, 76.178],
      [-13.076, 77.142],
      [-12.206, 83.431],
      [-15.233, 83.738],
      [-16.712, 78.582],
      [-20.611, 79.834],
      [-31.026, 83.803],
      [-41.91561, 87.30405],
    ],
    t.path,
    0.041,
  );
  slab(
    [
      [6.838, 68.203],
      [18.396, 65.787],
      [23.52, 65.018],
      joint.edgeS,
      joint.walkS,
      [27.405, 68.089],
      [17.769, 68.723],
      [8.493, 70.606],
      [6.839, 70.91],
    ],
    t.path,
    0.042,
  );
  // Westbound and eastbound lane breaks stop at the crossing panels.
  dashed(
    [
      [-71.113, 74.188],
      [-52.125, 68.696],
      [-38.554, 64.491],
      [-28.957, 61.562],
    ],
    3.992,
    7.127,
  );
  dashed(
    [
      [-16.231, 57.91],
      [-6.893, 55.453],
    ],
    2.997,
    5.046,
  );
  dashed(
    [
      [7.264, 51.743],
      [14.66, 50.175],
      [27.44, 48.198],
      [38.398, 47.119],
    ],
    3.672,
    6.833,
  );
  dashed(
    [
      [-69.447, 85.371],
      [-49.7, 79.337],
      [-29.111, 72.696],
      [-22.448, 70.502],
    ],
    3.62,
    6.517,
  );
  dashed(
    [
      [-11.057, 66.922],
      [-6.643, 65.662],
    ],
    2.928,
    6.173,
  );
  dashed(
    [
      [7.112, 61.702],
      [14.512, 60.261],
      [30.863, 57.541],
      [41.893, 56.701],
    ],
    3.761,
    6.968,
  );
  // Flexible white delineators beside the lane below the bridge.
  // Place the boots on the stripe, following the same changing grade.
  for (let i = 0; i < 6; i++) {
    const f = (i + 0.3) / 6;
    const [x, z] = at(-73.857 + 24.288 * f, 70.32 - 6.938 * f);
    const y = ringGrade(x, z)!;
    b.pole(x, y + 0.074, z, 0.145, 0.095, 0x343334);
    b.pole(x, y + 0.458, z, 0.078, 0.719, 0xf2efeb);
    b.pole(x, y + 0.638, z, 0.085, 0.104, 0xa7adb0);
  }
  // White cycle lane and flex post edge. The two loops on the west side
  // pinch in by the trail, then ease back out across the slip lanes.
  for (const pts of [
    [
      [-200.493, 111.545],
      [-73.857, 70.32],
      [-49.569, 63.382],
      [-36.254, 59.174],
      [-27.719, 56.723],
    ],
    [
      [-17.651, 53.995],
      [-14.498, 53.112],
      [-9.115, 51.691],
      [-7.405, 51.213],
    ],
    [
      [7.487, 47.871],
      [15.917, 46.077],
      [23.343, 45.046],
      [31.642, 44.31],
      [40.407, 44.293],
    ],
    [
      [-179.864, 126.164],
      [-68.49, 90.368],
      [-50.021, 83.808],
      [-31.773, 77.841],
      [-21.526, 74.315],
    ],
    [
      [-11.461, 71.052],
      [-7.007, 69.868],
    ],
    [
      [7.416, 66.147],
      [12.059, 65.02],
      [18.219, 63.986],
      [26.774, 62.779],
      [38.387, 61.675],
    ],
  ])
    paint(pts, 0.142);
  paint(
    [
      [-70.706, 78.719],
      [-52.598, 73.576],
      [-37.102, 68.697],
      [-25.127, 64.916],
    ],
    0.097,
    p.yellow,
  );
  paint(
    [
      [-70.402, 82.232],
      [-51.996, 76.811],
      [-36.865, 72.056],
      [-24.181, 68.046],
    ],
    0.11,
    p.yellow,
  );
  paint(
    [
      [6.317, 58.639],
      [15.389, 56.473],
      [28.577, 54.656],
      [28.243, 54.371],
    ],
    0.109,
    p.yellow,
  );
  paint(
    [
      [7.108, 55.498],
      [15.097, 53.659],
      [27.989, 51.791],
      [28.031, 51.986],
    ],
    0.103,
    p.yellow,
  );
  // Stepped red detectable strips and two white ladders. The paired
  // dashes are the crossride, immediately to the east of the ladders.
  const X = (u: number, v: number): [number, number] => [
    -26.002 + 0.95731 * u + 0.28906 * v,
    54.168 - 0.28906 * u + 0.95731 * v,
  ];
  function crossbar(
    u: number,
    v: number,
    w: number,
    d: number,
    m = p.white,
    y = 0.035,
  ) {
    slab([X(u, v), X(u + w, v), X(u + w, v + d), X(u, v + d)], m, y);
  }
  for (const d of [0.417, 13.51]) {
    for (const k of [0, 4.721]) crossbar(k, d, 0.14, 10.041);
    for (let k = 0; k < 11; k++)
      crossbar(0.044, d + 0.174 + 0.918 * k, 4.736, 0.534);
    for (const k of [5.426, 7.921])
      for (let j = 0; j < 13; j++)
        crossbar(k, d + 0.026 + j * 0.783, 0.36, 0.444);
  }
  const pad = t.painted.clone();
  pad.color.set(0x92533f);
  pad.roughness = 0.942;
  for (const v of [-0.42, 10.893, 12.678, 23.783])
    crossbar(-0.071, v, 7.928, 0.591, pad, 0.065);
  crossbar(-1.243, 13.412, 0.411, 10.228);
  crossbar(-1.967, 13.412, 0.119, 10.228);
  crossbar(-2.388, 22.13, 3.673, 0.128);
  paint(
    [
      [12.941, 46.412],
      [14.773, 54.052],
    ],
    0.391,
  );
  paint(
    [
      [13.608, 46.214],
      [15.414, 53.947],
    ],
    0.135,
  );
  paint(
    [
      [12.019, 46.638],
      [14.507, 46.025],
    ],
    0.131,
  );
  // Low centre separator with a concrete nose on both sides of the rails.
  for (const [r, s] of [
    [-7.761, 61.522],
    [7.096, 57.009],
  ]) {
    const [x, z] = at(r, s);
    b.box(x, 0.105, z, 1.001, 0.164, 0.889, 0xc1b7ac, railYaw + 0.245);
  }
}
