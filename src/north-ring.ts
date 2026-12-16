import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { bendPath, bendRoad } from "./south-bend.ts";
import { quadRoad, quadPath } from "./quad-ring.ts";
import { westRoad, westPath } from "./west-ring.ts";
import {
  permitsPath,
  permitsLot,
  permitsLight,
  permitApproach,
} from "./north-erc.ts";
import { clubStop } from "./north-club.ts";
import { textures as t } from "./build.ts";
import { northGrade } from "./north-grade.ts";
import { ringPaving } from "./ring-paving.ts";
import { northernTrim } from "./north-trim.ts";
import { visitorLots } from "./north-parking.ts";
import { gateway, gatewayPath, gatewayLight } from "./north-gateway.ts";
import { healthFrontage } from "./north-fixtures.ts";

// Match the ends of the obsolete map traces. The short street at
// Federation Hall and the loop by the University Club share a corner
// with the older courses, but have different cross sections.
const drives = new Set([
  "-147.67,-324.64",
  "-98.22,-395.79",
  "-84.95,-413.15",
  "-147.71,-306.23",
  "-127.57,-324.51",
  "-127.33,-345.12",
  "-85.72,-376.47",
  "-127.78,-306.36",
  "-212.7,-412.99",
  "-199.37,-298.87",
]);
const walks = new Set([
  "-178.77,-353.71",
  "-118.4,-395.72",
  "-145.55,-379.94",
  "-145.48,-350.18",
  "-59.03,-369.78",
  "-190.74,-382.05",
  "-31.96,-395.52",
  "-73.91,-295.59",
  "-52.06,-306.9",
  "-198.32,-379.28",
  "-207.81,-393.89",
]);
export function northPath(
  type: string,
  p: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0] as number[];
  if ((z > 345 || x === -98.42) && bendPath(type, p, i)) return true;
  if (x < 15 && quadPath(type, p, i)) return true;
  if (x < 0 && westPath(type, p, i)) return true;
  if (type === "unclassified" && x === -54.69 && z === 10.51) return i >= 32;
  if (type === "platform" && x === -195.67 && z === -327.36) return true;
  if (type === "service" && x === -214.97 && z === -308.81)
    return p[1]![0] === -208.84 || i <= 2;
  if (type === "footway" && x === -287.99 && z === -377.86) return i === 6;
  if (x > 0 && z < -240 && permitsPath(type, p, i)) return true;
  if (z < -338 && gatewayPath(type, p, i)) return true;
  if (z > -272 || x < -237 || x > 0) return false;
  if (type === "unclassified") return x === -178.77 && z === -353.71;
  if (type === "service") {
    return drives.has(x + "," + z);
  }
  if (type === "steps") return x === -189.42 && z === -382.92;
  if (type !== "footway") return false;
  if (x === -220.77 && z === -279.17) return i >= 2 && i <= 6;
  if (x === -206.41 && z === -275.77) return true;
  if (x === -212.79 && z === -298.98) return true;
  if ((x === -201.4 && z === -315.33) || (x === -194.28 && z === -326.35))
    return true;
  if (x === -181.78 && z === -358.73) return i <= 8;
  if (x === -218.61 && z === -287.74) return i >= 2;
  return walks.has(x + "," + z);
}
export function courtAtHealth(p: number[][]) {
  const [x, z] = p[0] as number[];
  return (
    permitsLot(x, z) ||
    (x === -20.79 && z === -417.51) ||
    (x === -136.84 && z === -296.49) ||
    (x === -156.33 && z === -348.74) ||
    (x === -175.56 && z === -293.18)
  );
}
export const northLighting = (x: number, z: number) =>
  gatewayLight(x, z) ||
  permitsLight(x, z) ||
  (x === -30.89 && z === -383.93) ||
  (x === -53.67 && z === -383.7);

// Read each row from the residences toward the campus. Outer curb,
// yellow centre line, inner curb and the back of the paver sidewalk.
// The two ends of the northern arc meet different road profiles.
// prettier-ignore
const sweep = [
 [-180.882,-356.526, -178.392,-353.206, -175.74,-349.67, -174.294,-347.742],
 [-177.294,-358.932, -174.936,-355.44,  -172.607,-351.865, -171.116,-349.541],
 [-173.31,-361.293,  -171.162,-357.67,  -169.043,-353.907, -167.702,-351.514],
 [-161.927,-367.377, -159.971,-363.609, -158.077,-359.701, -156.943,-357.159],
 [-156.101,-370.105, -154.427,-366.156, -152.775,-362.264, -151.698,-359.654],
 [-150.38,-372.404, -148.974,-368.408, -147.55,-364.32, -146.684,-361.675],
 [-147.104,-373.64, -145.789,-369.571, -144.414,-365.424, -143.526,-362.773],
 [-145.011,-374.328, -143.733,-370.277, -142.404,-366.071, -141.615,-363.39],
 [-140.083,-375.859, -138.992,-371.684, -137.798,-367.499, -137.08,-364.734],
 [-133.411,-377.477, -132.436,-373.273, -131.525,-369.057, -130.976,-366.221],
 [-126.42,-378.775, -125.683,-374.525, -125.007,-370.229, -124.603,-367.329],
 [-119.488,-379.493, -118.965,-375.262, -118.417,-371.055, -118.079,-368.155],
 [-111.447,-379.921, -111.139,-375.606, -110.83,-371.361, -110.674,-368.45],
 [-101.544,-379.974, -101.432,-375.647, -101.312,-371.359, -101.24,-368.413],
 [-95.736,-380.003, -95.783,-375.637, -95.832,-371.232, -95.832,-368.365],
];
const xy = (pts: any[]) => pts.map(([x, z]) => [x, z]);
const column = (i: number) => sweep.map((row) => row.slice(i, i + 2));
const outer = column(0),
  centre = column(2),
  inner = column(4),
  back = column(6);

function fedApproach(b: Build, p: any) {
  const { slab, band, curb, stripe } = p;
  const walk = (
    points: [number[], number[], number[], number[], number[], number[]?],
  ) => slab(points, t.court, 0.034);
  const run = (points: number[][]) => slab(points, t.path, 0.032);
  function approach(a: number[][], c: number[][], m = t.road, h = 0.014) {
    for (let i = 1; i <= 2; i++) {
      const q = [a[i - 1], c[i - 1], c[i], a[i]];
      b.face(
        q.map(([x, z]) => [x, (northGrade(x, z) ?? 0) + h, z]),
        m,
        q,
      );
    }
    band(a.slice(2), c.slice(2), m, h);
  }
  approach(outer, centre);
  approach(centre, inner);
  approach(inner, back, t.court, 0.034);
  stripe(centre, 0.098);
  // Flush stone noses across both unmarked pedestrian links.
  const dropped = (p: number[], i: number) =>
    i === 0 || i === 6 || i === 7 ? [...p, 0.047] : p;
  curb(inner.map(dropped), -1);
  // Corner of the forecourt at the two Fed exits. Leave the entrances
  // into the older access drive dropped, with their own jaw radii.
  const west = [
    [-173.31, -361.293],
    [-172.547, -361.99, 0.072],
    [-172.053, -362.924, 0.05],
    [-171.937, -364.065, 0.05],
    [-172.118, -365.294, 0.052],
    [-172.672, -366.561, 0.078],
  ];
  const east = [
    [-165.844, -370.393, 0.064],
    [-165.108, -369.369, 0.053],
    [-164.33, -368.669, 0.051],
    [-163.604, -368.113, 0.053],
    [-162.814, -367.739, 0.074],
    outer[3],
  ];
  // Federation's existing ramp ends on this exact diagonal. Drop the
  // curb over the whole concrete pad, including the service crossing.
  const nw = [-180.83527, -387.0763, 0.044],
    nw2 = [-177.55819, -382.05029, 0.044];
  const ne = [-172.464, -378.913, 0.043],
    ne2 = [-170.825, -376.629, 0.042];
  const border = [
    [-194.249, -401.597],
    [-186.564, -390.794],
    [-184.776, -388.38],
    [-182.39, -387.47, 0.064],
    nw,
    nw2,
    [-178.072, -380.892, 0.046],
    [-177.438, -377.935, 0.055],
    west.at(-1),
  ];
  const hedge = [
    [-187.374, -405.791],
    [-180.246, -395.061],
    [-178.547, -392.92],
    [-177.039, -390.99],
    [-175.925, -388.844],
    [-173.564, -383.997],
    ne,
    ne2,
    east[0],
  ];
  slab([...west.slice(0, -1), ...east.slice(1)]);
  slab([west.at(-2), west.at(-1), east[0], east[1]]);
  band(border, hedge);
  curb(
    [
      [...outer[0], 0.047],
      [...outer[1], 0.069],
      ...west,
      ...border.slice(0, -1).reverse(),
    ],
    1,
  );
  curb([...hedge.slice(0, -1), ...east, ...outer.map(dropped).slice(4)], 1);
  const foot = [-179.22951, -360.39991];
  walk([[-182.291, -358.404], outer[0], outer[1], [-177.155, -359.922], foot]);
  // The other Fed exit joins the crosswalk to R, north of the side
  // drive. It is separate from the striped north lot entrance.
  const lotPath = [
    ne,
    [-153.564, -380.116],
    [-148.142, -380.459],
    [-143.301, -380.825],
    [-135.81, -381.374],
    [-124.037, -391.97],
  ];
  const lotBack = [
    ne2,
    [-153.269, -377.648],
    [-147.982, -377.958],
    [-143.204, -378.433],
    [-134.81, -378.885],
    [-123.49, -388.961],
  ];
  band(lotPath, lotBack, t.path, 0.032);
  run([lotBack[2], lotBack[3], outer[7], outer[6]]);
  // The only footpath off the south walk leads to the west end of M.
  walk([
    back[4],
    back[5],
    [-144.702, -353.431],
    [-141.963, -349.668],
    [-145.431, -349.668],
    [-147.603, -353.038],
  ]);
  // The asphalt ends on the service yard north of the Fed vestibule.
  const sw = [-201.39, -412.707],
    se = [-195.033, -416.59];
  slab([
    border[0],
    hedge[0],
    se,
    [-196.38, -418.347],
    [-198.315, -419.787],
    [-200.127, -420.186],
    [-202.736, -419.801],
    [-210.103, -416.703],
    [-207.564, -411.817],
    [-201.935, -414.102],
    sw,
  ]);
  curb([border[0], sw, [-201.935, -414.102], [-207.564, -411.817]], 1);
  curb(
    [
      [-210.103, -416.703],
      [-202.736, -419.801],
      [-200.127, -420.186],
      [-198.315, -419.787],
      [-196.38, -418.347],
      se,
      hedge[0],
    ],
    1,
  );
}

// The four returns at the entrances to M and R have unequal radii.
// A short concrete pad carries the stop sign on the east side of M.
function lotJunction(p: any) {
  const { slab, curb, stripe, line } = p;
  const nw = [
    outer.at(-1),
    [-94.545, -380.041],
    [-93.064, -380.35],
    [-91.671, -381.059],
    [-90.779, -382.152],
    [-90.243, -383.424],
    [-90.142, -384.781],
    [-90.137, -386.458],
  ];
  const ne = [
    [-81.671, -386.399],
    [-81.677, -384.512],
    [-81.495, -383.142],
    [-80.851, -381.906],
    [-79.915, -380.859],
    [-78.594, -380.214],
    [-77.216, -379.912],
  ];
  const sw = [
    inner.at(-1),
    [-94.012, -370.959, 0.083],
    [-92.282, -370.19, 0.059],
    [-91.096, -369.126, 0.05],
    [-90.125, -367.604, 0.05],
    [-89.789, -366.154, 0.09],
    [-89.669, -364.801],
    [-89.681, -354.037],
  ];
  const se = [
    [-81.473, -354.019],
    [-81.454, -364.765],
    [-81.271, -366.46, 0.101],
    [-80.652, -368.186, 0.054],
    [-79.434, -369.592, 0.05],
    [-78.055, -370.578, 0.067],
    [-76.279, -371.13],
  ];
  slab([
    ...nw,
    ...ne,
    [-76.738, -375.475],
    ...se.slice().reverse(),
    ...sw.slice().reverse(),
    centre.at(-1),
  ]);
  for (const edge of [nw, ne]) curb(edge, 1);
  for (const edge of [sw, se]) curb(edge, -1);
  const west = back.at(-1),
    east = [-76.28, -368.348];
  slab([west, ...xy(sw.slice(0, 4)), [-92.044, -368.342]], t.court, 0.034);
  slab(
    [east, ...xy(se.slice(3)).reverse(), [-79.611, -368.345]],
    t.court,
    0.034,
  );
  slab(
    [
      [-81.454, -364.765],
      [-81.271, -366.46],
      [-80.652, -368.186],
      [-79.611, -368.345],
      [-80.206, -364.831],
    ],
    t.path,
    0.043,
  );
  line([-89.651, -385.25], [-85.757, -385.26], 0.286);
  line([-81.355, -365.969], [-85.694, -365.969], 0.278);
  stripe(
    [
      [-85.699, -365.827],
      [-85.699, -358.674],
    ],
    0.088,
  );
  return {
    nw: nw.at(-1),
    ne: ne[0],
    sw: sw.at(-1),
    se: se[0],
    left: ne.at(-1),
    right: se.at(-1),
    east,
  };
}
function towardHealth(p: any, j: ReturnType<typeof lotJunction>) {
  const { slab, band, curb, stripe } = p;
  const l = [
      j.left,
      [-60.4, -379.899],
      [-53.714, -379.794],
      [-30.846, -379.552],
      [-21.053, -379.436],
    ],
    c = [
      [-76.738, -375.475],
      [-60.4, -375.352],
      [-53.714, -375.308],
      [-30.846, -375.054],
      [-21.053, -374.926],
    ],
    r = [
      j.right,
      [-60.4, -371.043],
      [-53.714, -370.987],
      [-30.846, -370.887],
      [-21.053, -370.775],
    ];
  band(l, c);
  band(c, r);
  stripe(c, 0.098);
  curb(l, 1);
  curb(r, -1);
  // The surveyed forecourt for the Columbia doors starts at -370.01.
  // Keep its separate rise intact, with a narrow level strip at the road.
  slab(
    [...r, [-21.053, -370.01], [-60.4, -370.01], [-60.4, -368.24], j.east],
    t.court,
    0.034,
  );
  return { l, c, r };
}
export function northArc(b: Build, data: Campus) {
  const p = northernTrim(b, ringPaving(b, northGrade));
  fedApproach(b, p);
  clubStop(b, p);
  const j = lotJunction(p);
  gateway(b, data, p, towardHealth(p, j));
  visitorLots(b, northernTrim(b, p, true), j);
  (healthFrontage as any)(b, data, p);
  permitApproach(b, p, data);
  westRoad(b);
  quadRoad(b);
  bendRoad(b);
}
