import type { fullLight } from "./door-panels.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { stairHoles } from "./grad-paths.ts";
import { bendBanks } from "./south-bend-grade.ts";
import { outline as theatreFloors } from "./hagey-plan.ts";
import { mlBank } from "./quad-ring-grade.ts";
import { villageBank } from "./west-ring-grade.ts";
import { outline as wrightFloors } from "./dwe-plan.ts";
import { outline as tathamFloors } from "./tatham-plan.ts";
import { surveySurface } from "./survey-surface.ts";
import { hageyBank } from "./hagey-bank.ts";
import { besideH, hGrade, hGround, stopCut } from "./h-grade.ts";
import { xStations, sections, overpassRows } from "./south-stations.ts";

// Keep the Hagey side separate, so the flat triangles north of the
// service drive cannot cover the neighbouring Arts and Environment work.
const joint = xStations.indexOf(77.64);
const southBank = surveySurface(
  xStations.slice(joint),
  sections.map(([z, ...row]) => [z, ...row.slice(joint)]),
);
// Extend just this reach past x396. The median under the University
// bridge used to return to zero, losing two metres of traffic clearance.
const shoulder = surveySurface(
  [396, 408, 417, 424],
  overpassRows.map(([z, a, b]) => [z, southBank.height(396, z)!, a, b, 0]),
);
const lotH = surveySurface(
  xStations.slice(0, joint + 1),
  sections.filter(([z]) => z >= 400.36).map((row) => row.slice(0, joint + 2)),
);
export const westRingX = xStations[0];
// Shared edge at Lot A. Match the bank triangles on both sides of
// this line, including the measured breakpoints behind the creek.
const parkRow = sections.find(([z]) => z === 635)!;
export const southParkStations = xStations.map((x, i) => [x, parkRow[i + 1]]);
const westRingStations = sections
  .filter(([z]) => z >= 446.34)
  .map(([z, h]) => [z, h]);
const [pasWest, pasSouth, pasDrive] = bendBanks(westRingX, westRingStations);
export const southBanks = [
  southBank,
  lotH,
  pasWest,
  pasSouth,
  pasDrive,
  villageBank,
  mlBank,
  shoulder,
];
// Continue round the outside of PAS to the Environment edge in joinArts.
export const southCut = [
  ...southBank.cut.slice(0, 2),
  ...shoulder.cut.slice(1),
  southBank.cut[2],
  pasSouth.cut[3],
  pasSouth.cut[0],
  pasWest.cut[3],
  pasWest.cut[0],
  lotH.cut[0],
  lotH.cut[1],
];
const westStairs = hageyBank(lotH, true);
const eastStairs = hageyBank(southBank, false);
// The ends of the retaining wall are also survey break points. At the
// stairs the lawn and walk are over two metres apart at the same x,z.
// Sample the apron from its outer lip instead of stretching turf over it.
const wallX = 181.791,
  wallZ = 341.485;
const wallRun = Math.hypot(10.065, 12.645);
const dx = -10.065 / wallRun,
  dz = 12.645 / wallRun;
const depth = 5.25;
function onApron(k: number, d: number): [number, number] {
  return [wallX + dx * k + dz * d, wallZ + dz * k - dx * d];
}
const apron = [
  onApron(0, 0),
  onApron(wallRun, 0),
  onApron(wallRun, depth),
  onApron(0, depth),
];
function lowerCourt(x: number, z: number) {
  const k = (x - wallX) * dx + (z - wallZ) * dz;
  const d = (x - wallX) * dz - (z - wallZ) * dx;
  if (k < 0 || k > wallRun || d < 0 || d > depth) return;
  const toe = -2.926 - 0.002 * k;
  const low =
    toe + ((southBank.height(...onApron(k, depth))! - toe) * d) / depth;
  const fraction = Math.min(1, k / 0.16, (wallRun - k) / 1.67);
  return fraction * low + (1 - fraction) * southBank.height(x, z)!;
}
export function southGrade(x: number, z: number) {
  if (x <= -67.5 && z >= 189 && z <= 241) return mlBank.height(x, z);
  if (z < -178 && x < -198) return villageBank.height(x, z);
  if (z < sections[0][0]) return;
  if (x > 396) return shoulder.height(x, z);
  if (x >= 171.72 && x <= 185.91 && z >= 341.48 && z <= 357.41) {
    const walk = lowerCourt(x, z);
    if (walk !== undefined) return walk;
  }
  if (z > 409 && z < 521 && x < 104) {
    const y = (x < 77.64 ? westStairs : eastStairs).height(x, z);
    if (y !== undefined) return y;
  }
  return (
    (z >= 349 && z <= 580 && x >= 0 && x <= 225 ? hGrade(x, z) : undefined) ??
    southBank.height(x, z) ??
    lotH.height(x, z) ??
    pasWest.height(x, z) ??
    pasSouth.height(x, z) ??
    pasDrive.height(x, z)
  );
}

// Inside this rectangle the entrances, ramps, lanes and kerbs have their
// own outlines. Keep the old map lines up to the edges beyond the junctions.
export const gatewayCuts = [
  [107.36, 256.08, 260.47, 437.34],
  [77.64, 242, 107.36, 400.36],
  [107.36, 242, 126.815, 256.08],
  [260.47, 256.08, 265.887, 299.048],
  [260.47, 358.995, 285.053, 437.34],
  [285.053, 358.995, 300.11, 390.25],
].map(([x, z, u, v]) => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
]);

// South of Hagey the outside edge follows University Avenue. A straight
// east/west cut would slice through both carriageways and the H lot bays.
export const avenueCut = [
  ([x]: number[]) => x - westRingX,
  ([x]: number[]) => 260.47 - x,
  ([, z]: number[]) => z - 400.36,
  ([, z]: number[]) => 592 - z,
  ([x, z]: number[]) => 656 - 0.925 * x - z,
];
export function atGateway(x: number, z: number) {
  if (z < 242 || z > 592 || x < westRingX || x > 300.11) return false;
  return (
    (x <= 260.47 && z >= 400.36 && z + 0.925 * x <= 656) ||
    gatewayCuts.some(
      ([[l, n], , [r, s]]) => x >= l && x <= r && z >= n && z <= s,
    )
  );
}

// DWE crosses the north edge twice. The short recess between its two
// wings leaves a separate paved court at the 1401 entrance.
function wrightCut(
  bank: ReturnType<typeof surveySurface>,
  ring: number[][],
  b: ReturnType<typeof fullLight>,
  t: Record<string, MeshStandardMaterial>,
) {
  const north = bank.cut[0][1];
  const floor = wrightFloors[0][1];
  for (let i = 1; i < floor.length; i++) {
    if (floor[i][1] <= north! || floor[i - 1][1] > north!) continue;
    const edge = [[floor[i][0], north]];
    while (floor[i][1] > north!) edge.push(floor[i++]);
    edge.push([floor[i][0], north]);
    if (edge[0][0]! > edge.at(-1)![0]!)
      bank.draw(b, edge! as number[][], t.path);
    else ring.splice(1, 0, ...edge!);
  }
}

export function southGround(b: Build, t: Record<string, MeshStandardMaterial>) {
  // Leave turf above the TC basement's buried rooms. The stair openings
  // are all within the outline of the ground floor.
  const tatham = tathamFloors[1][1].slice(0, -1);
  // Do not lay the hillside through the lower storey or through the
  // raised flats behind the milky north lights. The Arts tunnel has
  // its own ceiling under the turf on the west.
  const hall = [
    [151.406, 280.756],
    [153.536, 280.756],
    [153.536, 278.622],
    [158.108, 278.622],
    [158.108, 280.756],
    [160.548, 280.756],
    [160.548, 278.622],
    [165.118, 278.622],
    [165.118, 280.756],
    [167.557, 280.756],
    [167.557, 278.622],
    [172.129, 278.622],
    [172.129, 280.756],
    [174.567, 280.756],
    [174.567, 278.622],
    [179.445, 278.622],
    [179.445, 292.576],
    [195.611, 292.576],
    [195.611, 301.801],
    [214.465, 301.801],
    [214.465, 327.651],
    [195.726, 327.651],
    [195.726, 329.604],
    [188.58, 329.604],
    [188.58, 327.623],
    [186.472, 327.623],
    [186.472, 329.627],
    [181.578, 329.627],
    [181.578, 336.801],
    [165.489, 336.801],
    [165.489, 322.518],
    [153.537, 322.518],
    // The glazed stair rises through the lawn into SCH 124.
    [153.537, 323.431],
    [148.438, 323.431],
    [148.438, 320.666],
    [151.104, 320.666],
    [151.104, 308.633],
    [153.537, 308.633],
    [153.537, 306.677],
    [158.412, 306.677],
    [158.412, 294.49],
    [153.54, 294.49],
    [153.54, 292.37],
    [151.406, 292.37],
  ];
  for (const bank of southBanks) {
    const outline =
      bank !== southBank && bank !== lotH
        ? bank.cut
        : besideH(bank.cut! as number[][], bank === lotH);
    if (bank === southBank) {
      wrightCut(bank, outline! as number[][], b, t);
      // Northern edge joins the Graduate House terrain at the old farm walk.
      outline.splice(
        1,
        0,
        [128.4, 242],
        [128.4, 264.11],
        [176, 264.11],
        [176, 242],
      );
    }
    if (bank === lotH) {
      const floor = theatreFloors[0][1];
      const west = floor.findIndex(([x, z]) => x === -21.34 && z === 419.305);
      const east = floor.findIndex(([x, z]) => x === 53.244 && z === 385.671);
      outline.splice(
        0,
        1,
        [-9.37, 419.305],
        ...floor.slice(west + 1, east),
        [53.244, 400.36],
      );
    }
    const holes =
      bank === southBank
        ? [
            hall,
            apron,
            stopCut,
            tatham,
            ...stairHoles.map(([ring]) => ring),
            ...eastStairs.cuts,
          ]
        : bank === lotH
          ? westStairs.cuts
          : [];
    bank.draw(b, outline! as number[][], t.grass, holes, -0.018);
  }
  hGround(b, t.grass);
}
