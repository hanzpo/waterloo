// Parts of the mapped ways that a surveyed or modelled surface replaces.
import { cifPath } from "./cif-grade.ts";
import { columbiaWalks } from "./columbia-west.ts";
import { isCreekSpan } from "./creek-floor.ts";
import { ercWalk } from "./erc-walk.ts";
import { gatheringPath } from "./gathering.ts";
import { healthPath } from "./health-grade.ts";
import { iconWalks } from "./icon-floor.ts";
import { parkReplaces } from "./ion-park.ts";
import { sitePath } from "./m4-site.ts";
import { northPath } from "./north-ring.ts";
import { optPath } from "./opt-site.ts";
import { pacPath } from "./pac-grounds.ts";
import { parkArea } from "./park-grade.ts";
import { phillipReplaces } from "./phillip-profile.ts";
import { renisonPath } from "./ren-grounds.ts";
import { residenceWalks } from "./residence-floor.ts";
import { onRingRoad } from "./ring-road.ts";
import { westPath } from "./seagram-west.ts";
import { servicePath } from "./campus-services-plan.ts";
import { societyWalks } from "./society-floor.ts";
import { stjPath } from "./stj-site.ts";
import { union } from "./student-floor.ts";
import { unitedWalk } from "./united-grounds.ts";
import { uwpPath } from "./university-place.ts";
import { wcriWalks } from "./wcri-floor.ts";

const whole = [
  stjPath,
  ercWalk,
  servicePath,
  // The southern walks, turning loop and both parking courts along
  // The Lions Gate are part of the graded Resurrection model.
  unitedWalk,
  uwpPath,
  optPath,
  wcriWalks,
  iconWalks,
  societyWalks,
  residenceWalks,
];

const partial = [
  onRingRoad,
  pacPath,
  parkReplaces,
  westPath,
  columbiaWalks,
  phillipReplaces,
  cifPath,
  healthPath,
  northPath,
  sitePath,
];

// A way is known by the x of its first point, and by z where two share an x.
// `from` and `to` limit the rule to some segments of the way.
type Start = { x: number; z?: number; from?: number; to?: number };

const campusCourt: Start[] = [
  { x: 691.84 },
  { x: 632.57 },
  { x: 673.3 },
  { x: 691.79 },
  { x: 626.09 },
  { x: 695.64 },
  { x: 664.81 },
  { x: 688.03 },
  { x: 618.27 },
  { x: 608.27, z: 88.48 },
];

const starts: Record<string, Start[]> = {
  service: [
    { x: -543.4 },
    { x: -535.78 },
    { x: -524.11 },
    { x: -601.86 },
    // The three forecourts are part of the townhouse survey, including
    // the trellises and garage thresholds. Keep their street connections.
    { x: -636.14 },
    { x: -648.05 },
    { x: -526.89 },
    // The lower plaza has a single parking apron, with raised walks and
    // short connections at the hatched ends of the diagonal stalls.
    { x: 437.08 },
    { x: 468.27 },
    { x: 471.28 },
    { x: 482.75 },
    { x: 531.94 },
    { x: 488.63 },
    { x: 490.64, from: 6 },
    // The gravel lane and footpaths follow the slope behind the museum.
    { x: -411.51 },
    // The two service roads share a turning apron.
    { x: 129.3 },
    { x: 130.16, to: 3 },
    // Surveyed EIT loading drive, from the Davis junction to the Physics apron.
    { x: 243.86, from: 10 },
    { x: 202.38, z: 22.87 },
    ...campusCourt,
  ],
  footway: [
    { x: -599.23 },
    { x: -556.66 },
    { x: -552.69 },
    { x: 479.92 },
    { x: 452.56 },
    { x: 488.98 },
    // Replace the walks behind 158 University, including both south stairs.
    { x: 601.39, from: 2 },
    { x: 592.99 },
    { x: -375.95 },
    { x: 197.87 },
    { x: 198.16 },
    { x: 171.54, z: -16.75 },
    // E5 forecourt. The north branch has a curved mouth at the cycle
    // pad. The south branch splits around the bank, below and above.
    { x: 362.52, z: -32.34 },
    { x: 348.76, z: -32.13, to: 1 },
    ...campusCourt,
  ],
  steps: [
    { x: 475.68 },
    { x: 585.21 },
    { x: 578.75 },
    { x: 350.88, z: -32.17 },
  ],
  secondary: [
    { x: -347.74 },
    { x: -448.39 },
    { x: -457.44 },
    { x: -591.95 },
    { x: -361.92 },
  ],
};

// Areas with their own paving: x from, x to, z from, z to. A segment is
// replaced when its middle is inside.
type Area = [number, number, number, number];

const everyType: Area[] = [
  // These paths have individual landings around C2. Skip the map
  // centrelines here so the stairs and retaining walls stay uncovered.
  [90.777, 181, -100, -47],
  [12, 57.89, 216, 271],
  [26.2, 94, 162.5, 222.36],
  [22, 36.15, 173, 181.45],
];
const stairs: Area[] = [
  // The walk from the inside corner of the turning apron continues up the
  // modelled stair to the green roof.
  [139, 143, -20.67, 39.01],
  // The court from Physics Walk continues through the EIT underpass.
  // The old links run through the ramp parapet and double the paving.
  [131, 147, 55, 74],
  [-54, -16.1, 46, 64.6],
  [295, 348.97, -32.96, -30.36],
];
const areas: Record<string, Area[]> = {
  service: [
    [171.64, 297.09, -22.6, -20.87],
    [90.777, 181, -100, -40],
    [169.2, 174, -41, -28],
    [16, 28, 119.45, 217],
    [-63, -13.6, 49, 76],
  ],
  footway: [
    ...stairs,
    // The E3 service drive has two zebra crossings with level cutouts.
    [316, 327, 29, 33],
    [27, 126, 222.36, 253],
    [54, 126, 253, 257.95],
    [92, 119, 192, 223],
    [-53, -16, 64, 74.91],
  ],
  steps: stairs,
};

const within = (list: Area[] | undefined, x: number, z: number) =>
  !!list?.some(([l, r, n, s]) => x > l && x < r && z > n && z < s);

// The service drive drops a full storey to the Bike Centre door. Use
// the retaining walls and sloped sidewalk in student-market here.
function atBikeCentre(x: number, z: number) {
  if (x >= -63 || x <= -141 || z >= -49 || z <= -143) return false;
  const [u, v] = union.local(x, z);
  return (
    (u > -51.8 && u < -19.8 && v > -0.9 && v < 38.48) ||
    (u > 10.54 && u < 15.54 && v > 24.98 && v < 30.17)
  );
}

export const replacesWay = (type: string, p: number[][]) =>
  whole.some((rule) => rule(type, p));

// Segment i runs from p[i - 1] to p[i], with its middle at x, z.
export function replacesSegment(
  type: string,
  p: number[][],
  i: number,
  x: number,
  z: number,
) {
  const [sx, sz] = p[0];
  if (
    starts[type]?.some(
      (s) =>
        s.x === sx &&
        (s.z === undefined || s.z === sz) &&
        i >= (s.from ?? 1) &&
        i <= (s.to ?? Infinity),
    )
  )
    return true;
  if (within(everyType, x, z) || within(areas[type], x, z)) return true;
  if (renisonPath(p, i) || atBikeCentre(x, z)) return true;
  if (partial.some((rule) => rule(type, p, i))) return true;
  // D-lot has its own crowned drive, two sidewalks and a recessed
  // parking entrance. A road strip at zero height would cover its steps.
  if (
    (type === "path" || type === "footway" || type === "service") &&
    parkArea(x, z)
  )
    return true;
  if ((type === "cycleway" || type === "footway") && p[i][0] < -75)
    if (isCreekSpan(p[i - 1], p[i])) return true;
  // Campus Court has one continuous parking court and covered walks.
  if (type === "service" || type === "footway")
    if (sx === 691.96 && p[i][1] < 161) return true;
  if (type === "footway") {
    if (gatheringPath(p, i)) return true;
    if (sx === 348.76 && sz === -32.13 && p[1][0] === 357.46) return true;
  }
  // This old drive spur continued across the retaining wall into the
  // Bike Centre dock. The parking court now ends at its west parapet.
  return type === "service" && p[i - 1][0] === -129.03 && p[i][0] === -113.86;
}
