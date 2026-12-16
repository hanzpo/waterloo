import type { Campus, GroundTarget, SceneMesh, Transect } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { World } from "./world.ts";
import { level } from "./graphics.ts";
import { conestogaCounters } from "./conestoga-actions.ts";
import { conestoga } from "./conestoga-floor.ts";
import { research } from "./ion-research.ts";
import { layers as researchWalls } from "./ion-research-walls.ts";
import { layers as stationWalls } from "./conestoga-station-walls.ts";
import { layers as northfieldWalls } from "./ion-northfield-walls.ts";
import { northfield } from "./ion-north-route.ts";
import { osmows } from "./osmows.ts";
import { layers as osmowsWalls } from "./osmows-walls.ts";
import { bhimas } from "./bhimas-warung.ts";
import { layers as bhimasWalls } from "./bhimas-warung-walls.ts";
import { woods } from "./alvin-woods.ts";
import { layers as woodsWalls } from "./alvin-woods-walls.ts";
import { services } from "./student-services.ts";
import { layers as servicesWalls } from "./student-services-walls.ts";
import { conrad, conradWalls } from "./conrad-hall.ts";
import { macdonald } from "./macdonald-house.ts";
import { layers as macdonaldWalls } from "./macdonald-house-walls.ts";
import { theatre } from "./theatre-auditorium.ts";
import { layers as theatreWalls } from "./theatre-auditorium-walls.ts";
import { mortys } from "./mortys-pub.ts";
import { layers as mortysWalls } from "./mortys-pub-walls.ts";
import { quad, quadCut } from "./laurier-quad.ts";
import { layers as quadWalls } from "./laurier-quad-walls.ts";
import { dining } from "./laurier-dining.ts";
import { layers as diningWalls } from "./laurier-dining-walls.ts";
import { laurierDining } from "./laurier-dining-actions.ts";
import { foodCourtChairs } from "./laurier-quad-seats.ts";
import { schlegel, schlegelCut } from "./schlegel-building.ts";
import { layers as schlegelWalls } from "./schlegel-building-walls.ts";
import { peters } from "./peters-building.ts";
import { layers as petersWalls } from "./peters-building-walls.ts";
import { king192 } from "./king-192.ts";
import { northfieldShops } from "./northfield-shops.ts";
import { layers as king192Walls } from "./king-192-walls.ts";
import { alumni } from "./alumni-field.ts";
import { layers as alumniWalls } from "./alumni-field-walls.ts";
import { bricker, brickerCut } from "./bricker-academic.ts";
import { layers as brickerWalls } from "./bricker-academic-walls.ts";
import { science } from "./laurier-science.ts";
import { layers as scienceWalls } from "./laurier-science-walls.ts";
import { king248 } from "./king-248.ts";
import { layers as king248Walls } from "./king-248-walls.ts";
import { king247 } from "./king-247.ts";
import { layers as king247Walls } from "./king-247-walls.ts";
import { kingUniversity } from "./king-university.ts";
import { layers as kingUniversityWalls } from "./king-university-walls.ts";
import { king232 } from "./king-232.ts";
import { layers as king232Walls } from "./king-232-walls.ts";
import { phils } from "./phils.ts";
import { layers as philsWalls } from "./phils-walls.ts";
import { fncc } from "./fred-nichols.ts";
import { layers as fnccWalls } from "./fred-nichols-walls.ts";
import { wll, wllGardenCut } from "./laurier-library.ts";
import { layers as wllWalls } from "./laurier-library-walls.ts";
import { ksr } from "./king-residence.ts";
import { layers as ksrWalls } from "./king-residence-walls.ts";
import { music } from "./music-building.ts";
import { layers as musicWalls } from "./music-walls.ts";
import { athletic } from "./athletic-complex.ts";
import { layers as athleticWalls } from "./athletic-walls.ts";
import { planWalls } from "./plan-walk.ts";
import { laz } from "./laurier.ts";
import { layers as lazWalls } from "./laurier-walls.ts";
import { layers as conestogaWalls } from "./conestoga-walls.ts";
import { lionsCurbCuts } from "./lions-aprons.ts";
import { westmountTrees } from "./westmount-trees.ts";
import { westmountFixtures } from "./westmount-fixtures.ts";
import { westmountPaint } from "./westmount.ts";
import { resurrectionTrees } from "./resurrection-survey.ts";
import { lakeGrade, lakeGround } from "./clv-grade.ts";
import { renisonLot } from "./ren-grounds.ts";
import { stjLot } from "./stj-site.ts";
import { cifCut, cifGround, cifSite } from "./cif-grade.ts";
import { optCut, optGround, optSite } from "./opt-site.ts";
import { brhCut, brhGround } from "./brh-site.ts";
import { collegeCut, collegeGrade, collegeGround } from "./college-grade.ts";
import { villageCut, villageGrade, villageGround } from "./village-grade.ts";
import { phillipTrees } from "./phillip-fittings.ts";
import { columbiaWest } from "./columbia-west.ts";
import { columbiaStart, columbiaWestGround } from "./columbia-west-grade.ts";
import { columbiaEnd } from "./columbia-ties.ts";
import { phillipX } from "./phillip-grade.ts";
import { cooperative, towerGround, housingEnd } from "./phillip-courts.ts";
import { wcriLots } from "./wcri-floor.ts";
import { iconLots } from "./icon-floor.ts";
import { residenceLots } from "./residence-floor.ts";
import { m3Cut } from "./math-three-plan.ts";
import { pineCrown } from "./rock-planting.ts";
import { nrbGround, nrbGrade, joinResidenceGrass } from "./nrb-grade.ts";
import { graduateGround, gradGrade } from "./grad-grade.ts";
import { artsGround, artsGrade, joinArts } from "./arts-grade.ts";
import { pasGround } from "./pas-ground.ts";
import { pasGrade } from "./pas-grade.ts";
import {
  environmentCurbs,
  environmentGrade,
  environmentCut,
} from "./environment-grade.ts";
import { modernGround } from "./modern-ground.ts";
import { modernGrade, modernCut } from "./modern-grade.ts";
import { environmentGround } from "./environment-ground.ts";
import { rockCourt } from "./rock-court.ts";
import { parkArea, parkGrade, joinSouthPark } from "./park-grade.ts";
import { kingStreet } from "./king-street.ts";
import { bridgeportPlaza } from "./bridgeport.ts";
import { grtFlags } from "./grt-flags.ts";
import { cityHallFlags } from "./city-hall-court.ts";
import { campusFlags } from "./south-gateway.ts";
import { waterlooPark } from "./waterloo-park.ts";
import { needlesGround } from "./needles-ground.ts";
import { needlesGrade, needlesCut } from "./needles-grade.ts";
import { southTrees } from "./south-trees.ts";
import { atGateway, southCut, southGrade, southGround } from "./south-grade.ts";
import { dweGrade, dweGround, joinWright } from "./dwe-grade.ts";
import { couttsGrade, couttsGround } from "./coutts-grade.ts";
import { e2Ground, e2Grade, joinEngineering } from "./e2-grade.ts";
import { physicsYard } from "./physics-court.ts";
import { pollockGrade } from "./cph-grade.ts";
import {
  physicsGround,
  physicsGrade,
  physicsFinish,
  joinPhysics,
} from "./physics-grade.ts";
import { alleyCut } from "./plaza-grade.ts";
import { universityLane } from "./plaza-approach.ts";
import { joinLanguages } from "./quad-ring-grade.ts";
import { villageBank } from "./west-ring-grade.ts";
import { northCut, northGrade, northTerrain } from "./north-grade.ts";
import { courtAtHealth, northLighting, northArc } from "./north-ring.ts";
import { terminalLot, terminalLight } from "./terminal-parking.ts";
import { trailPlanting } from "./laurel-south.ts";
import { uwpTrees, uwpCrown } from "./uwp-gardens.ts";
import { uwpLot } from "./university-place.ts";
import { avenueSigns } from "./avenue-signs.ts";
import { avenueFittings } from "./avenue-fittings.ts";
import { trailEntrance } from "./ring-trail.ts";
import { engineeringHeight } from "./engineering.ts";
import { pondLevel } from "./station-pond.ts";
import {
  eastCut,
  eastGrade,
  stationPond,
  transects as eastern,
} from "./east-grade.ts";
import { joinUniversity, universityOutside } from "./university-grade.ts";
import { serviceGrade, laneCut } from "./service-grade.ts";
import { distanceBatches } from "./detail.ts";
import { fixedBounds } from "./static-bounds.ts";
import { hillCut, westGrade } from "./porter-grade.ts";
import { pacGrade, pacGrounds, pacCut, pacLot } from "./pac-grounds.ts";
import { gatheringGrounds } from "./gathering.ts";
import { northwest } from "./porter-landscape.ts";
import { groundShade } from "./ground-shade.ts";
import {
  drape,
  drapeOutside,
  gatewayCurbCuts,
  gradeFace,
  outsideResidence,
} from "./paving.ts";
import { ringGrade } from "./ring-grade.ts";
import { ringPaving } from "./ring-paving.ts";
import { joinStreets } from "./street-joins.ts";
import { scienceGrade, scienceCut } from "./earth-grade.ts";
import { libraryGarden } from "./arts-quad.ts";
import { cuts as studentCuts } from "./student-floor.ts";
import { lowerCut } from "./mc-floor.ts";
import { lectureCuts } from "./davis-lecture-floor.ts";
import { davisCuts } from "./davis-basement-floor.ts";
import { qBasement, qAuditorium } from "./quantum-floor.ts";
import { laurel } from "./creek.ts";
import { isPond, isLake, shoreline } from "./creek-floor.ts";
import { apronCut } from "./science-court-floor.ts";
import { healthGrade, healthGrounds, hallmanCut } from "./health-grade.ts";
import { basementCut } from "./science-floor.ts";
import { tompaApproaches } from "./hagey-tompa.ts";
import { train } from "./transit.ts";
import { plazaFloor } from "./set-dressing.ts";
import * as T from "three";
import { Build, PI, texture, textures as tx, rand } from "./build.ts";
import { architecture } from "./architecture.ts";
import { streetPlan } from "./grounds-roads.ts";
export { width } from "./grounds-roads.ts";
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
function approachGrade(x: number, z: number) {
  if (x >= -106 && x <= 26 && z >= 635 && z <= 752.59) return parkGrade(x, z);
}

function streets(b: Build, paths: Campus["paths"]) {
  const finish = ringPaving(
    b,
    (x, z) =>
      ringGrade(x, z) ??
      approachGrade(x, z) ??
      collegeGrade(x, z) ??
      northGrade(x, z) ??
      scienceGrade(x, z) ??
      westGrade(x, z) ??
      0,
  );
  joinStreets(streetPlan(paths), {
    curbCuts: [...gatewayCurbCuts, ...lionsCurbCuts],
    surface(p: number[][], asphalt: boolean, cut?: number[][]) {
      drape(b, p, asphalt ? 0.012 : 0.023, asphalt ? tx.road : tx.path, cut);
    },
    curb: (edge: number[][]) => environmentCurbs(edge, finish),
    paint: (edge: number[][]) =>
      finish.stripe(edge, 0.09, finish.yellow, 0.021),
  });
  westmountPaint(finish);
}

function bench(b: Build, x: number, z: number) {
  const y =
    collegeGrade(x, z) ??
    southGrade(x, z) ??
    physicsGrade(x, z) ??
    dweGrade(x, z) ??
    e2Grade(x, z) ??
    couttsGrade(x, z) ??
    pacGrade(x, z) ??
    healthGrade(x, z) ??
    westGrade(x, z) ??
    scienceGrade(x, z) ??
    serviceGrade(x, z) ??
    eastGrade(x, z) ??
    0;
  // Keep the seats level. On the sloped verges fit the feet and their
  // contact shadows to the same surface as the pathways.
  const bank = [
    collegeGrade,
    physicsGrade,
    westGrade,
    pollockGrade,
    pacGrade,
  ].find((sample) => sample(x, z) !== undefined);
  if (bank && (bank !== pacGrade || (x < -130 && z > -175)))
    groundShade(
      b,
      x,
      z,
      3.2,
      1.34,
      0.041,
      bank === physicsGrade ? physicsFinish : drape,
    );
  else b.contact(x, z, 3.2, 1.34, y + 0.041);
  for (let i = 0; i < 6; i++)
    b.box(x, y + 0.48, z - 0.24 + 0.094 * i, 1.9, 0.065, 0.078, 0x925333);
  for (let i = 0; i < 4; i++)
    b.box(
      x,
      y + 0.65 + i * 0.09,
      z - 0.26 - i * 0.012,
      1.9,
      0.074,
      0.042,
      0x935337,
    );
  for (const s of [-0.74, 0.74]) {
    const foot = Math.min(
      y,
      bank?.(x + s, z - 0.22) ?? y,
      bank?.(x + s, z + 0.22) ?? y,
    );
    const height = y + 0.46 - foot;
    b.box(x + s, foot + height / 2, z, 0.085, height, 0.44, 0x303233);
    b.box(x + s, y + 0.67, z - 0.27, 0.07, 0.6, 0.055, 0x303233, 0, -0.12);
  }
  b.walls.below(y + 0.97).rect(x, z, 1.9, 0.58, false);
}

export function outdoors(
  data: Campus,
  { city = false }: { city?: boolean } = {},
): World {
  const b = new Build(75);
  b.faceSize = 246;
  const shore = shoreline(data.water.find(isLake)!, data.water.find(isPond)!);
  data.water = data.water.filter((p) => !isPond(p) && !isLake(p));
  b.actions = [];
  b.layout = [];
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
  collegeGround(lawn, tx.grass);
  villageGround(b, tx);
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
  kingStreet(b.walls, data);
  bridgeportPlaza(b.walls, b.actions);
  campusFlags(
    b,
    "Waterloo City Centre",
    cityHallFlags,
    texture("art/CivicFlags"),
  );
  conestogaCounters(b.actions);
  planWalls(b.walls, conestogaWalls, conestoga.point);
  planWalls(b.walls, stationWalls);
  planWalls(b.walls, researchWalls, research.point);
  planWalls(b.walls, northfieldWalls, northfield.point);
  planWalls(
    b.walls,
    lazWalls as [number, number, number, number, number[][]][],
    laz.point,
  );
  planWalls(b.walls, athleticWalls, athletic.point);
  planWalls(b.walls, conradWalls, conrad.point);
  planWalls(b.walls, musicWalls, music.point);
  planWalls(b.walls, ksrWalls, ksr.point);
  planWalls(b.walls, wllWalls, wll.point);
  planWalls(b.walls, fnccWalls, fncc.point);
  planWalls(b.walls, osmowsWalls, osmows.point);
  planWalls(b.walls, bhimasWalls, bhimas.point);
  planWalls(b.walls, woodsWalls, woods.point);
  planWalls(b.walls, servicesWalls, services.point);
  planWalls(b.walls, macdonaldWalls, macdonald.point);
  planWalls(b.walls, theatreWalls, theatre.point);
  planWalls(b.walls, mortysWalls, mortys.point);
  planWalls(b.walls, quadWalls, quad.point);
  planWalls(b.walls, diningWalls, dining.point);
  laurierDining(b.actions);
  northfieldShops(b.walls, b.actions);
  foodCourtChairs(b.walls);
  planWalls(b.walls, schlegelWalls, schlegel.point);
  planWalls(b.walls, petersWalls, peters.point);
  planWalls(b.walls, king192Walls, king192.point);
  planWalls(b.walls, alumniWalls, alumni.point);
  planWalls(b.walls, brickerWalls, bricker.point);
  planWalls(b.walls, scienceWalls, science.point);
  planWalls(b.walls, king248Walls, king248.point);
  planWalls(b.walls, king247Walls, king247.point);
  planWalls(b.walls, king232Walls, king232.point);
  planWalls(b.walls, philsWalls, phils.point);
  planWalls(b.walls, kingUniversityWalls, kingUniversity.point);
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
  for (const p of data.lots) {
    if (p[0][0] === -530.38 || p[0][0] === -576.91) continue;
    if ([-273.34, -401.66, -385.46].includes(p[0][0])) {
      drapeOutside(lawn, p, 0.006, tx.road, villageCut);
      continue;
    }
    if (p[0][0] === -546.62 || p[0][0] === -594.96) continue;
    if (p[0][0] === 521.81 && p[0][1] === -484.65) continue;
    if (renisonLot(p)) continue;
    if (optSite(...(p[0] as [number, number]))) continue;
    if (p[0][0] === -118.01 || p[0][0] === -18.09) continue;
    if (p[0][0] === 359.29 || p[0][0] === 339.45 || p[0][0] === 149.02)
      continue;
    if (stjLot(p)) continue;
    if (wcriLots(p) || iconLots(p) || residenceLots(p)) continue;
    if (p[0][0] === -47.58 && p[0][1] === 30.63) {
      drapeOutside(lawn, p, 0.006, tx.road, apronCut);
      continue;
    }
    // Only the northern service court still uses the mapped footprint.
    if (p[0][0] === 468.35 && p[0][1] === 154.99) {
      drape(
        lawn,
        [
          ...p.slice(12, 26),
          [590.25, 54],
          [590.25, 66.6],
          [573.49, 66.62],
          [573.17, 73.02],
          [565.08, 71.8],
          [564.66, 77.2],
          [482.43, 75.34],
          [477.15, 73.16],
        ],
        0.006,
        tx.road,
      );
      continue;
    }
    if (p[0][0] === 623.39 || p[0][0] === 623.41) continue;
    if (
      !uwpLot(p) &&
      p[0][0] !== 22.32 &&
      !terminalLot(p) &&
      !pacLot(p) &&
      !courtAtHealth(p)
    )
      drape(lawn, p, 0.006, tx.road);
  }
  streets(lawn, city ? tompaApproaches(data.paths) : data.paths);
  drape(
    b,
    [
      [383.67, 39.64],
      [480.041, 39.64],
      [479.09, 97.248],
      [479.21, 146.25],
      [476.36, 146.25],
      [469.8, 152.39],
      [465.41, 153.76],
      [464.74, 154.23],
      [464.74, 158.78],
      [455.77, 158.78],
      [455.77, 156.967],
      [443.342, 156.967],
      [397.53, 80.89],
      [383.85, 81.23],
    ],
    0.028,
    tx.road,
  );
  plazaFloor(b);
  for (let x of [244, 254, 266]) {
    b.box(x, 0.039, -110.7, 0.47, 0.01, 0.47, 0x505455);
    for (let i = 0; i < 8; i++)
      b.box(x - 0.185 + 0.051 * i, 0.045, -110.7, 0.024, 0.005, 0.41, 0x1e2828);
  }
  libraryGarden(data);
  trailPlanting(data);
  phillipTrees(data);
  uwpTrees(data);
  avenueSigns(b);
  for (const [x, z] of data.benches) {
    // The three indoor M3 benches are fitted at the atrium datum.
    if (x > 82 && x < 118 && z > -222 && z < -209) continue;
    if (parkArea(x, z)) continue;
    if (atGateway(x, z) || nrbGrade(x, z) !== undefined) continue;
    // The Rock Garden seats follow the diagonal paths and pergola.
    if (x > 46 && x < 82 && z > -50 && z < 0) continue;
    if (x === 134.76 && z === 63.89) continue; // Physics Walk alcove at EIT
    bench(b, x, z);
  }
  const hydro = westmountFixtures(b, data.lights);
  for (const lamp of data.lights) {
    if (hydro.has(lamp)) continue;
    const [x, z] = lamp;
    if (cifSite(x, z) || optSite(x, z)) continue;
    // East-side lamps are on the surveyed utility line along Phillip.
    if (z >= -389 && z <= 148 && Math.abs(x - 613 - 0.033 * z) < 1.21) continue;
    if (x === 598.98 && z === -423.8) continue;
    if (
      nrbGrade(x, z) !== undefined ||
      atGateway(x, z) ||
      terminalLight(x, z) ||
      northLighting(x, z)
    )
      continue;
    // Ring Road's crook lamps sit behind the galvanized panels.
    if (
      (x === 295.01 && z === -104.05) ||
      (x === 300.97 && z === -79.76) ||
      (x === 289.75 && z === -146.74) ||
      (x === 287.75 && z === -164.91) ||
      (x === 291.65 && z === -127.56) ||
      (x === 322.85 && z === 10.05) ||
      (x === 314.86 && z === -15.23)
    )
      continue;
    if (x === 334.15 && z === 47.06) continue; // Hooked arm at the E3 loading crossing
    if (
      (x === 509.47 && z === 139.62) ||
      (x === 430.5 && z === 80.45) ||
      (x === 457.45 && z === 95.45) ||
      (x === 454.53 && z === 138.13)
    )
      continue;
    const grade =
      approachGrade(x, z) ??
      collegeGrade(x, z) ??
      gradGrade(x, z) ??
      artsGrade(x, z) ??
      southGrade(x, z) ??
      physicsGrade(x, z) ??
      dweGrade(x, z) ??
      e2Grade(x, z) ??
      pacGrade(x, z) ??
      healthGrade(x, z) ??
      scienceGrade(x, z) ??
      eastGrade(x, z) ??
      0;
    b.pole(x, grade + 2.52, z, 0.12, 5, 0x303535);
    b.pole(x, grade + 5.1, z, 0.53, 0.23, 0xfdf5d4);
    b.pole(x, grade + 5.24, z, 0.71, 0.085, 0x273033);
    b.walls.below(grade + 5.28).add([x, z], [x, z], 0.085);
  }
  for (let i = 0; i < 9; i++) {
    const x = 243 + i * 1.31;
    for (const s of [-1, 1])
      b.pole(x, 0.43, -113.5 + s * 0.39, 0.053, 0.86, 0x757e7d);
    b.box(x, 0.84, -113.5, 0.055, 0.059, 0.81, 0x757e7d);
  }
  for (let x = 244; x < 255; x += 1.5) b.contact(x, -113.41, 2.9, 2.66);
  for (let x = 244; x < 249; x += 1.5) b.contact(x, -102.86, 2.2, 2.7);
  for (let x = 254; x < 257; x++) b.contact(x, -99, 2.8, 2.44);
  for (const tree of [
    // Keep the trees along the west and south edges of the work yard.
    [97.31, -123.94],
    [100.92, -117.99],
    [105.41, -111.68],
    [95.62, -109.72],
    [226.24, -166.72],
    [218.39, -166.75],
    [209.15, -166.63],
    [201.26, -166.67],
    [111.78, -115.49],
    [48.382, -45.931, 0, 0.706, 0.73],
    // The two Ring Road trees sit in the verge beyond the SLC windows.
    [-100.172, -88.281],
    [-87.925, -75.931],
    // Beside the patio steps, on the narrow verge between rail and path.
    [-25.51, -90.04],
    [-121.44, -164.7],
    [-129.07, -169.33],
  ]) {
    const [x, z] = tree;
    data.trees.push(tree);
    if (x === -25.51 && z === -90.04) b.contact(x, z, 1.53, 4.22, 0.006);
    else if (scienceGrade(x, z) !== undefined || eastGrade(x, z) !== undefined)
      groundShade(b, x, z, 5.8, 5.35);
    else b.contact(x, z, 5.8, 5.35);
  }
  data.trees.push(...(resurrectionTrees as number[][]), ...westmountTrees);
  southTrees(data);
  trailEntrance(b, data);
  architecture(b, data);
  const track = train(b, data, city);
  joinResidenceGrass(b, tx.grass);
  if (city)
    data.trees = data.trees.filter(([x, z]) => x !== 28.78 || z !== -697.68);
  const flags = city ? grtFlags(b) : null;
  const group = b.finish();
  // Static geometry is batched in campus coordinates. Keep distant silhouettes
  // while omitting small trim, furniture and sign text as they recede into fog.
  const cells = group.children.filter((o) => (o as SceneMesh).isMesh);
  group.updateMatrixWorld(true);
  for (const mesh of cells) fixedBounds(mesh);
  // This runs over thousands of cells, so keep their bounds packed.
  const bounds = new Float32Array(cells.length * 6),
    ranges = [new Float32Array(cells.length), new Float32Array(cells.length)];
  cells.forEach((mesh, i) => {
    let box: { min: T.Vector3; max: T.Vector3 }, near: number, far: number;
    if ((mesh as T.InstancedMesh).isInstancedMesh) {
      if (!(mesh as T.InstancedMesh).boundingBox)
        (mesh as T.InstancedMesh).computeBoundingBox();
      box = (mesh as T.InstancedMesh).boundingBox!;
      const post = (mesh as T.Mesh).geometry.type === "CylinderGeometry";
      near = post ? 96 : 121;
      far = post ? 96 : 173;
    } else if ((mesh as T.Mesh).geometry.type === "PlaneGeometry") {
      box = { min: mesh.position, max: mesh.position };
      near = far = 95;
    } else {
      box = (mesh as T.Mesh).geometry.boundingBox!;
      near = 245;
      far = 340;
    }
    if (level === "low") near *= 0.65;
    box.min.toArray(bounds, i * 6);
    box.max.toArray(bounds, i * 6 + 3);
    ranges[0][i] = far * far;
    ranges[1][i] = near * near;
  });
  function visibility(
    { x, y, z }: { x: number; y: number; z: number },
    mobile: boolean,
  ) {
    flags?.(x, z, mobile);
    const range = ranges[+!!mobile];
    for (let i = 0, j = 0; i < cells.length; i++, j += 6) {
      const dx = Math.max(bounds[j] - x, 0, x - bounds[j + 3]),
        dy = Math.max(bounds[j + 1] - y, 0, y - bounds[j + 4]),
        dz = Math.max(bounds[j + 2] - z, 0, z - bounds[j + 5]);
      cells[i].visible = dx * dx + dy * dy + dz * dz < range[i];
    }
  }
  return {
    group,
    walls: b.walls,
    icon: b.icon,
    track,
    avenueSignals: avenueFittings,
    visibility,
    actions: b.actions,
    layout: b.layout,
  } as Partial<World> as World;
}
export function forest(
  world: World,
  data: Campus,
  models: [...GLTF[], FontFaceSet],
) {
  const groups = new Map<string, T.Matrix4[]>();
  const trees = data.trees;
  for (const [x, z, species, size, angle, soil, spread] of trees) {
    if (x === 9.95 && z === -148.89) continue;
    const k =
      Math.floor(x / 70) +
      "," +
      Math.floor(z / 70) +
      "," +
      (species ?? Math.floor(rand() * 3));
    if (!groups.has(k)) groups.set(k, []);
    const m = new T.Matrix4()
      .makeRotationY(angle ?? rand() * PI * 2)
      .scale(new T.Vector3().setScalar(size ?? 0.59 + rand() * 0.42))
      .setPosition(
        x,
        x > 345 && x < 367 && z > -28 && z < 17
          ? engineeringHeight(x, z)
          : (soil ??
              lakeGrade(x, z) ??
              villageGrade(x, z) ??
              collegeGrade(x, z) ??
              parkGrade(x, z) ??
              gradGrade(x, z) ??
              artsGrade(x, z) ??
              environmentGrade(x, z) ??
              southGrade(x, z) ??
              pasGrade(x, z) ??
              modernGrade(x, z) ??
              needlesGrade(x, z) ??
              physicsGrade(x, z) ??
              dweGrade(x, z) ??
              e2Grade(x, z) ??
              couttsGrade(x, z) ??
              pacGrade(x, z) ??
              northGrade(x, z) ??
              healthGrade(x, z) ??
              westGrade(x, z) ??
              scienceGrade(x, z) ??
              serviceGrade(x, z) ??
              eastGrade(x, z) ??
              0),
        z,
      );
    if (spread) m.scale(new T.Vector3(spread, 1, spread));
    groups.get(k)!.push(m);
    const base = m.elements[13];
    world.walls
      .between(base - 0.42, base + 4.092)
      .add([x, z], [x, z], species === 3 ? 0.562 : 0.18);
  }
  for (const batch of treeBatches(groups, models)) {
    world.group.add(batch);
    distanceBatches(world, batch, "tree");
  }
}

// One instanced group per cell and species, keyed "x,z,species".
export function treeBatches(
  groups: Map<string, T.Matrix4[]>,
  models: (GLTF | FontFaceSet)[],
) {
  const batches: T.Group[] = [];
  for (const [k, list] of groups) {
    const model = (models[+k.split(",")[2]] as GLTF).scene;
    model.updateMatrixWorld(true);
    const batch = new T.Group();
    batch.name = "Trees";
    model.traverse((o: SceneMesh) => {
      if (!o.isMesh || o.material.name.includes("autumn")) return;
      if (o.material.name === "Salix bark") o.material = tx.bark;
      if (o.material.name === "Salix leaves") o.material = tx.catkins;
      // Thin only foliage obstructing the camera. Keep distant trees and their shadows intact.
      if (
        o.material.isMeshStandardMaterial &&
        /leaves|needles|twig/.test(o.material.name)
      ) {
        o.material.onBeforeCompile = (
          shader: T.WebGLProgramParametersWithUniforms,
        ) => {
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <alphatest_fragment>",
              `
            #include <alphatest_fragment>
            float foreground=1.0-smoothstep(5.45,7.4,vViewPosition.z);
            float middle=1.0-smoothstep(1.0,2.6,length(vViewPosition.xy));
            float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if (threshold < foreground*middle) discard;
          `,
            )
            .replace(
              "#include <opaque_fragment>",
              `#if NUM_DIR_LIGHTS > 0
            float backlit=pow(clamp(dot(normalize(-vViewPosition),directionalLights[0].direction),0.,1.),4.);
            outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(.05+.3*backlit);
            #endif
            #include <opaque_fragment>`,
            );
        };
      }
      const mesh = new T.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((m: T.Matrix4, i: number) =>
        mesh.setMatrixAt(
          i,
          m.clone().multiply(uwpCrown(m, o) ?? pineCrown(m, o)),
        ),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.tree = true;
      batch.add(mesh);
    });
    batches.push(batch);
  }
  return batches;
}
