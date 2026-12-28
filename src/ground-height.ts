import { breithauptLevel, breithauptHouses } from "./breithaupt-grade.ts";
import { victoriaRailLevel } from "./victoria-rail-grade.ts";
import { victoriaBridgeLevel } from "./victoria-grade.ts";
import { insideFloor } from "./inside.ts";
import { westStopLevel } from "./grt-west-pads.ts";
import { boardwalkLevel } from "./boardwalk-plan.ts";
import { boardwalkPlazaLevel } from "./boardwalk-plaza-plan.ts";
import { conestogaLevel, nearConestoga } from "./conestoga-floor.ts";
import { northfieldLevel as northfieldBridgeLevel } from "./northfield-bridge.ts";
import { highwayLevel } from "./king-highway.ts";
import { weberLevel } from "./weber-bridge.ts";
import { kingFrontageLevel } from "./king-frontage-grade.ts";
import { kingUniversityLevel } from "./king-university.ts";
import { conestogaLevel as conestogaStationLevel } from "./conestoga-station.ts";
import { northfieldLevel } from "./ion-northfield.ts";
import { laurierLevel } from "./laurier.ts";
import { columbiaInterior } from "./columbia-rooms.ts";
import { cifLevel } from "./cif-floor.ts";
import { uwpCourtLevel } from "./uwp-court-floor.ts";
import { optLevel } from "./opt-floor.ts";
import { brhLevel } from "./brh-floor.ts";
import { ec2Level } from "./ec2-floor.ts";
import { ec4Level } from "./ec4-floor.ts";
import { millarLevel } from "./cmh-floor.ts";
import { towerLevel } from "./uwp-floor.ts";
import { lakeLevel } from "./clv-centre.ts";
import { lakeGrade } from "./clv-grade.ts";
import { collegeLevel } from "./college-halls.ts";
import { collegeGrade } from "./college-grade.ts";
import { villageLevel } from "./village-floor.ts";
import { villageGrade } from "./village-grade.ts";
import { echLevel } from "./ech-floor.ts";
import { ec1Level } from "./ec1-floor.ts";
import { societyLevel } from "./society-floor.ts";
import { iconLevel } from "./icon-floor.ts";
import { wcriLevel } from "./wcri-floor.ts";
import { residenceLevel } from "./residence-floor.ts";
import { ev1Level } from "./ev1-floor.ts";
import { ev2Level } from "./ev2-floor.ts";
import { ev3Level } from "./environment-three-floor.ts";
import { m3Level } from "./math-three-floor.ts";
import { eastGrade } from "./east-grade.ts";
import { pasLevel } from "./pas-floor.ts";
import { pasGrade } from "./pas-grade.ts";
import { modernLevel } from "./modern-floor.ts";
import { modernGrade } from "./modern-grade.ts";
import { couttsLevel } from "./coutts-floor.ts";
import { e2Level } from "./e2-floor.ts";
import { e3Level } from "./e3-floor.ts";
import { artsGrade } from "./arts-grade.ts";
import { ercLevel } from "./erc-floor.ts";
import { nrbLevel } from "./nrb-floor.ts";
import { nrbGrade } from "./nrb-grade.ts";
import { gradLevel } from "./grad-floor.ts";
import { gradGrade } from "./grad-grade.ts";
import { lectureLevel } from "./lecture-floor.ts";
import { hageyLevel } from "./hagey-floor.ts";
import { ec5Level } from "./ec5-floor.ts";
import { cphLevel } from "./cph-floor.ts";
import { needlesLevel } from "./needles-floor.ts";
import { needlesGrade } from "./needles-grade.ts";
import { dweLevel } from "./dwe-floor.ts";
import { dweGrade } from "./dwe-grade.ts";
import { tcLevel } from "./tatham-floor.ts";
import { schLevel } from "./sch-floor.ts";
import { kingGrade } from "./king-floor.ts";
import { parkLevel } from "./park-grade.ts";
import { uptownLevel } from "./uptown-floor.ts";
import { environmentGrade } from "./environment-grade.ts";
import { southGrade } from "./south-grade.ts";
import { physicsLevel } from "./physics-floor.ts";
import { streetHeight } from "./ion-uptown-city.ts";
import { platformHeight } from "./ion-uptown.ts";
import { parkHeight } from "./ion-park.ts";
import { retailLevel } from "./university-retail.ts";
import { serviceGrade, taxiGrade } from "./service-grade.ts";
import { westGrade } from "./porter-grade.ts";
import { quadY } from "./quad-floor.ts";
import { levelAtLibrary } from "./library-floor.ts";
import { studentLevel } from "./student-floor.ts";
import { qHeight } from "./quantum-floor.ts";
import { deckHeight } from "./creek-floor.ts";
import { courtSurface } from "./science-court-floor.ts";
import { inScienceArea, scienceY } from "./science-floor.ts";
import { inFedBounds, fedHeight } from "./federation-floor.ts";
import { healthHeight } from "./health-floor.ts";
import { northGrade } from "./north-grade.ts";
import { pacGrade } from "./pac-grounds.ts";
import { pacLevel } from "./pac-entry.ts";
import { researchLevel } from "./ion-research.ts";
import { stationHeight } from "./island.ts";
import { engineeringHeight } from "./engineering.ts";
import { earthLevel } from "./earth-floor.ts";
import { chemistryY } from "./chemistry-floor.ts";
import { gardenGrade } from "./rock-court-grade.ts";
import { davisSurface } from "./davis-floor.ts";
import { mathUpperHeight } from "./math-link.ts";
import { mathHeight } from "./mc-floor.ts";

type Height = number | undefined;

// Each of these answers for one part of the map, or not at all. The first
// answer wins, so an upper floor comes before the ground below it, and a
// building before the land around it.
const outskirts = (x: number, z: number, height: number): Height =>
  (x > 2400 && x < 4060 && z > 3240 && z < 3325
    ? breithauptHouses(x, z)
    : undefined) ??
  (x > 2296 && x < 2332 && z > 3234 && z < 3271
    ? breithauptLevel(x, z)
    : undefined) ??
  (x >= 8400 && x <= 9490 && z > 3540 && z < 3740
    ? victoriaRailLevel(x, z, height)
    : undefined) ??
  (x >= 9060 && x <= 9350 ? victoriaBridgeLevel(x, z, height) : undefined) ??
  (z < -2479 ? northfieldBridgeLevel(x, z, height) : undefined) ??
  (z > 6517 && z < 7859 ? westStopLevel(x, z) : undefined) ??
  (x < -2900 && z > 2770
    ? (boardwalkPlazaLevel(x, z) ?? boardwalkLevel(x, z))
    : undefined) ??
  (x > 2000 && z < -1500 ? highwayLevel(x, z, height) : undefined) ??
  (z < -2530 ? northfieldLevel(x, z) : undefined) ??
  (nearConestoga(x, z) ? conestogaLevel(x, z) : undefined) ??
  (x >= 2380 && x <= 2487 && z >= -2290 && z <= -2108
    ? conestogaStationLevel(x, z)
    : undefined) ??
  (z >= -1143 && z <= -1053 && x >= 416 && x <= 471
    ? researchLevel(x, z)
    : undefined) ??
  (z < -1915 && x >= 1070 && x <= 1410 ? weberLevel(x, z, height) : undefined);

const northWest = (x: number, z: number, height: number): Height =>
  (x <= -1000 && z <= -400
    ? (lakeLevel(x, z) ?? lakeGrade(x, z))
    : undefined) ??
  (x <= -264 && z <= -142
    ? (villageLevel(x, z, height) ?? villageGrade(x, z))
    : undefined) ??
  (z <= -472 && x >= 32 ? optLevel(x, z, height) : undefined) ??
  (z <= -474 && x <= -6
    ? (cifLevel(x, z) ?? brhLevel(x, z, height))
    : undefined);

// ML passage 002 passes beneath the west approach to Arts Lecture Hall.
const buildings = (x: number, z: number, height: number): Height =>
  pasLevel(x, z, height) ??
  pasGrade(x, z, height) ??
  ec5Level(x, z, height) ??
  cphLevel(x, z, height) ??
  dweLevel(x, z, height) ??
  m3Level(x, z, height) ??
  modernLevel(x, z, height) ??
  lectureLevel(x, z, height) ??
  hageyLevel(x, z, height) ??
  tcLevel(x, z, height) ??
  schLevel(x, z, height) ??
  ec2Level(x, z, height) ??
  ec4Level(x, z, height) ??
  millarLevel(x, z) ??
  towerLevel(x, z) ??
  uwpCourtLevel(x, z) ??
  echLevel(x, z, height) ??
  ercLevel(x, z, height) ??
  ec1Level(x, z, height) ??
  nrbLevel(x, z, height) ??
  nrbGrade(x, z) ??
  gradLevel(x, z, height) ??
  gradGrade(x, z) ??
  artsGrade(x, z) ??
  southGrade(x, z) ??
  e3Level(x, z, height) ??
  physicsLevel(x, z, height) ??
  e2Level(x, z, height) ??
  dweGrade(x, z) ??
  couttsLevel(x, z, height) ??
  earthLevel(x, z, height);

// The court wraps around the projecting base of MC. Keep its upper levels
// independent from the cycle stands under the overhang.
const underMath = (x: number, z: number, height: number) =>
  x >= 65.546 &&
  x < 85.621 &&
  z < -25.529 &&
  height < 1.14 &&
  (z > -58.54 || (z > -74.141 && x > 84.298));
const lowCourt = (x: number, z: number, height: number): Height =>
  height < 1.95 ? courtSurface(x, z) : undefined;

// EV3 spans the EV2 roof. Resolve upper floors and the EV1 transfer stair
// before sampling the public paths beneath them.
const ringRoad = (x: number, z: number, height: number): Height =>
  (underMath(x, z, height) ? gardenGrade(x, z) : undefined) ??
  chemistryY(x, z, height) ??
  quadY(x, z) ??
  levelAtLibrary(x, z, height) ??
  modernGrade(x, z) ??
  needlesLevel(x, z, height) ??
  (height < 4 ? needlesGrade(x, z) : undefined) ??
  collegeLevel(x, z, height) ??
  collegeGrade(x, z) ??
  westGrade(x, z) ??
  deckHeight(x, z) ??
  pacLevel(x, z, height) ??
  studentLevel(x, z, height) ??
  pacGrade(x, z) ??
  mathUpperHeight(x, z, height) ??
  ev3Level(x, z, height) ??
  ev1Level(x, z, height) ??
  ev2Level(x, z, height) ??
  environmentGrade(x, z, height) ??
  qHeight(x, z, height) ??
  lowCourt(x, z, height);

// Areas that answer for every point in them.
function wholeArea(x: number, z: number, height: number): Height {
  if (inScienceArea(x, z)) return scienceY(x, z, height);
  const north = northGrade(x, z);
  if (north !== undefined) return north;
  if (inFedBounds(x, z)) return fedHeight(x, z);
  if (x >= -76.4 && x < 75 && z >= -370.01 && z <= -246.33)
    return healthHeight(x, z, height);
  if (x >= 28 && x < 87 && z < -56.78 && z > -147)
    return mathHeight(x, z, height);
  return undefined;
}

// The raised cycleway crosses the Athletic Complex and King Street
// Residence forecourts. Keep the rider on the higher of the two slabs.
function laurier(x: number, z: number, height: number): Height {
  const junction = kingUniversityLevel(x, z),
    campus = laurierLevel(x, z, height);
  return junction === undefined || campus === undefined
    ? (campus ?? junction)
    : Math.max(junction, campus);
}

const inPlaza = (x: number, z: number) =>
  (x > 746 && x < 854 && z >= 187 && z < 256) ||
  (x > 776 && x < 866 && z > -437 && z < 135);
const eastSide = (x: number, z: number, height: number): Height =>
  davisSurface(x, z, height) ??
  serviceGrade(x, z) ??
  taxiGrade(x, z) ??
  (x > 305 && x < 329 && z < -79 && z > -161
    ? stationHeight(x, z)
    : undefined) ??
  (x > 530 && z > 480 ? parkHeight(x, z) : undefined) ??
  (x > 826 && z > 1283
    ? (platformHeight(x, z) ?? streetHeight(x, z))
    : undefined) ??
  kingFrontageLevel(x, z, height) ??
  laurier(x, z, height) ??
  kingGrade(x, z, height) ??
  uptownLevel(x, z, height) ??
  parkLevel(x, z) ??
  (inPlaza(x, z) ? retailLevel(x, z, height) : undefined) ??
  (z < -397 && x > 465 && x < 1003
    ? columbiaInterior(x, z, true)
    : undefined) ??
  (x >= 600
    ? (residenceLevel(x, z) ??
      societyLevel(x, z) ??
      iconLevel(x, z, height) ??
      wcriLevel(x, z))
    : undefined) ??
  (x > 249.343 ? engineeringHeight(x, z, height) : eastGrade(x, z));

// The height of the floor or ground under a point. "height" picks the
// storey: it is where the feet are now.
export function groundY(x: number, z: number, height = 0) {
  return (
    insideFloor(x, z, height) ??
    outskirts(x, z, height) ??
    northWest(x, z, height) ??
    buildings(x, z, height) ??
    ringRoad(x, z, height) ??
    wholeArea(x, z, height) ??
    eastSide(x, z, height) ??
    0
  );
}
