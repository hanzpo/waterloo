import type { Campus, GroundTarget, Transect } from "./types.ts";
import { quadCut } from "./laurier-quad.ts";
import { schlegelCut } from "./schlegel-building.ts";
import { brickerCut } from "./bricker-academic.ts";
import { wllGardenCut } from "./laurier-library.ts";
import { lakeGround } from "./clv-grade.ts";
import { renisonLot } from "./ren-grounds.ts";
import { stjLot } from "./stj-site.ts";
import { cifCut, cifGround } from "./cif-grade.ts";
import { optCut, optGround, optSite } from "./opt-site.ts";
import { brhCut, brhGround } from "./brh-site.ts";
import { collegeCut, collegeGround } from "./college-grade.ts";
import { villageCut, villageGrade, villageGround } from "./village-grade.ts";
import { outdoorHoops, revPaint } from "./residence-court.ts";
import { courtById } from "./basketball-courts.ts";
import { columbiaWest } from "./columbia-west.ts";
import { columbiaStart, columbiaWestGround } from "./columbia-west-grade.ts";
import { columbiaEnd } from "./columbia-ties.ts";
import { phillipX } from "./phillip-grade.ts";
import { cooperative, towerGround, housingEnd } from "./phillip-courts.ts";
import { wcriLots } from "./wcri-floor.ts";
import { iconLots } from "./icon-floor.ts";
import { residenceLots } from "./residence-floor.ts";
import { m3Cut } from "./math-three-plan.ts";
import { nrbGround } from "./nrb-grade.ts";
import { graduateGround } from "./grad-grade.ts";
import { artsGround, joinArts } from "./arts-grade.ts";
import { pasGround } from "./pas-ground.ts";
import { environmentCut } from "./environment-grade.ts";
import { modernGround } from "./modern-ground.ts";
import { modernCut } from "./modern-grade.ts";
import { environmentGround } from "./environment-ground.ts";
import { rockCourt } from "./rock-court.ts";
import { joinSouthPark } from "./park-grade.ts";
import { waterlooPark } from "./waterloo-park.ts";
import { needlesGround } from "./needles-ground.ts";
import { needlesCut } from "./needles-grade.ts";
import { southCut, southGround } from "./south-grade.ts";
import { dweGround, joinWright } from "./dwe-grade.ts";
import { couttsGround } from "./coutts-grade.ts";
import { e2Ground, joinEngineering } from "./e2-grade.ts";
import { physicsYard } from "./physics-court.ts";
import { physicsGround, joinPhysics } from "./physics-grade.ts";
import { alleyCut } from "./plaza-grade.ts";
import { universityLane } from "./plaza-approach.ts";
import { joinLanguages } from "./quad-ring-grade.ts";
import { villageBank } from "./west-ring-grade.ts";
import { northCut, northTerrain } from "./north-grade.ts";
import { courtAtHealth, northArc } from "./north-ring.ts";
import { terminalLot } from "./terminal-parking.ts";
import { uwpLot } from "./university-place.ts";
import { pondLevel } from "./station-pond.ts";
import { eastCut, stationPond, transects as eastern } from "./east-grade.ts";
import { joinUniversity, universityOutside } from "./university-grade.ts";
import { laneCut } from "./service-grade.ts";
import { hillCut } from "./porter-grade.ts";
import { pacGrounds, pacCut, pacLot } from "./pac-grounds.ts";
import { gatheringGrounds } from "./gathering.ts";
import { northwest } from "./porter-landscape.ts";
import { groundShade } from "./ground-shade.ts";
import { drape, drapeOutside, gradeFace, outsideResidence } from "./paving.ts";
import { scienceCut } from "./earth-grade.ts";
import { cuts as studentCuts } from "./student-floor.ts";
import { lowerCut } from "./mc-floor.ts";
import { lectureCuts } from "./davis-lecture-floor.ts";
import { davisCuts } from "./davis-basement-floor.ts";
import { qBasement, qAuditorium } from "./quantum-floor.ts";
import { laurel } from "./creek.ts";
import { apronCut } from "./science-court-floor.ts";
import { healthGrounds, hallmanCut } from "./health-grade.ts";
import { basementCut } from "./science-floor.ts";
import { Build, textures as tx } from "./build.ts";

// The track bed, trail and bus bays bend at different rates. The
// northwest–southeast splits are shared with eastGrade and drape().
function eastBank(b: GroundTarget) {
  bankStrip(b, columbiaWestGround as Transect[], true);
  bankStrip(b, eastern as Transect[]);
  stationPond.draw(b, tx);
  bankStrip(b, towerGround, true);
  bankStrip(b, cooperative, true);
}
function bankStrip(b: GroundTarget, eastern: Transect[], residential = false) {
  for (let j = 1; j < eastern.length; j++) {
    const { z: n, points: a } = eastern[j - 1],
      { z: s, points: c } = eastern[j];
    for (let i = 1; i < a.length; i++) {
      if (!residential && s <= columbiaEnd && a[i - 1][0] >= columbiaStart)
        break;
      if (
        !residential &&
        s <= housingEnd &&
        a[i - 1][0] >= phillipX(n) - 0.00001
      )
        break;
      if (universityOutside((a[i][0] + a[i - 1][0]) / 2, (n + s) / 2)) continue;
      if (a[i][0] <= laneCut[1][0] && n >= laneCut[0][1] && s <= laneCut[3][1])
        continue;
      if (!residential && i >= 8 && i <= 10 && n >= -166.27 && s <= -109.47)
        continue;
      // The market survey subdivides the original alley cell. Keep every
      // bank panel inside its opening out of the two-level service lane.
      if (
        !residential &&
        n >= alleyCut[0][1] &&
        s <= alleyCut[2][1] &&
        a[i - 1][0] >= alleyCut[0][0] &&
        a[i][0] <= alleyCut[2][0]
      )
        continue;
      const p = (
        [
          [a[i - 1], n],
          [a[i], n],
          [c[i], s],
          [c[i - 1], s],
        ] as [number[], number][]
      ).map(([[x, y], z]) => [x, y - 0.018, z]);
      const bank =
        !residential && i > 6 && i <= 11 && s >= -161.08 && s <= -42.18;
      const finish = bank
        ? i === 9 && s! < -80
          ? tx.streambed
          : tx.humus
        : tx.grass;
      gradeFace(
        b,
        p,
        finish,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
        true,
      );
    }
  }
}

export function campusLawn(b: Build, shore: number[][]) {
  const lawn = outsideResidence(b);
  lawn.floor(
    [
      [-1400, -1400],
      [1400, -1400],
      [1400, 1400],
      [-1400, 1400],
      [-1400, -400],
      [-1000, -400],
      [-1000, -1000],
      [-1400, -1000],
    ],
    -0.018,
    tx.grass,
    [
      ...studentCuts,
      pacCut,
      needlesCut,
      lowerCut,
      ...davisCuts,
      ...lectureCuts,
      joinArts(
        joinWright(
          joinUniversity(
            joinPhysics(
              joinEngineering(scienceCut(eastCut))! as number[][],
            )! as number[][],
          ),
          joinSouthPark(southCut! as number[][]),
        ),
        joinLanguages(environmentCut, modernCut)! as number[][],
        hillCut,
      ),
      m3Cut,
      basementCut,
      hallmanCut,
      collegeCut,
      cifCut,
      optCut,
      brhCut,
      villageBank.cut,
      villageCut,
      northCut,
      apronCut,
      shore,
      qBasement,
      qAuditorium,
      wllGardenCut,
      brickerCut,
      schlegelCut,
      quadCut,
    ],
  );
  return lawn;
}

export function collegeLand(b: Build, lawn: Build, data: Campus) {
  collegeGround(lawn, tx.grass);
  villageGround(b, tx, revPaint());
  outdoorHoops(b, courtById.get("rev")!, villageGrade);
  cifGround(lawn, tx.grass, data);
  lakeGround(lawn, tx.grass);
  optGround(lawn, tx.grass, data);
  brhGround(lawn, tx.grass, data);
  eastBank(lawn);
  southGround(lawn, tx);
  nrbGround(b, tx, data);
  artsGround(b, tx, data);
  dweGround(b, tx);
  waterlooPark(b, tx, data);
}

export function campusLand(b: Build, data: Campus, shore: number[][]) {
  pasGround(b, data);
  modernGround(b, data);
  needlesGround(b, data);
  environmentGround(b, data);
  e2Ground(b, tx, data);
  physicsGround(b, tx);
  physicsYard(b, data);
  couttsGround(b, tx, data);
  graduateGround(b, tx, data);
  universityLane(b, data);
  rockCourt(b, data);
  for (const p of data.water) {
    b.floor(p, p[0][0] === 324.64 ? pondLevel : 0.002, tx.water);
    for (let i = 1; i < p.length; i++)
      b.walls.below(1).add(p[i - 1], p[i]).water = true;
  }
  laurel(b, data, shore);
  northwest(b);
  pacGrounds(b, tx, data);
  gatheringGrounds(b, data, groundShade);
  healthGrounds(b, tx);
  northTerrain(b, tx);
  northArc(b, data);
  columbiaWest(b);
}

// Parking lots by the first point of the map outline. The surveyed ground
// has its own pavement for these.
const rebuilt = new Set([
  -530.38, -576.91, -546.62, -594.96, -118.01, -18.09, 359.29, 339.45, 149.02,
  623.39, 623.41, 22.32,
]);
const atVillage = new Set([-273.34, -401.66, -385.46]);
const replaced = [
  renisonLot,
  stjLot,
  wcriLots,
  iconLots,
  residenceLots,
  uwpLot,
  terminalLot,
  pacLot,
  courtAtHealth,
];

export function lots(lawn: GroundTarget, data: Campus) {
  for (const p of data.lots) {
    const [x, z] = p[0];
    if (atVillage.has(x)) {
      drapeOutside(lawn, p, 0.006, tx.road, villageCut);
      continue;
    }
    if (rebuilt.has(x) || (x === 521.81 && z === -484.65)) continue;
    if (optSite(x, z) || replaced.some((rule) => rule(p))) continue;
    if (x === -47.58 && z === 30.63)
      drapeOutside(lawn, p, 0.006, tx.road, apronCut);
    else if (x === 468.35 && z === 154.99)
      drape(lawn, plazaCourt(p), 0.006, tx.road);
    else drape(lawn, p, 0.006, tx.road);
  }
}

// Only the northern service court still uses the mapped footprint.
const plazaCourt = (p: number[][]) => [
  ...p.slice(12, 26),
  [590.25, 54],
  [590.25, 66.6],
  [573.49, 66.62],
  [573.17, 73.02],
  [565.08, 71.8],
  [564.66, 77.2],
  [482.43, 75.34],
  [477.15, 73.16],
];
