import { insideName } from "./inside.ts";
import type { Player } from "./motion.ts";
import { galleryName } from "./clay-glass-floor.ts";
import { universityLocation } from "./avenue-location.ts";
import { brhLocation } from "./brh-floor.ts";
import { gatheringName } from "./campus-seat.ts";
import { serviceLocation } from "./campus-services-plan.ts";
import { chemistryLabel } from "./chemistry-floor.ts";
import { cifLocation, inCif } from "./cif-floor.ts";
import { onCampus } from "./city-plan.ts";
import { millarLocation } from "./cmh-floor.ts";
import { conestogaName } from "./conestoga-floor.ts";
import { davisLocation, inDavis } from "./davis-floor.ts";
import { dweLocation } from "./dwe-floor.ts";
import { earthLocation } from "./earth-floor.ts";
import { ec1Location } from "./ec1-floor.ts";
import { ec2Location } from "./ec2-floor.ts";
import { echLocation } from "./ech-floor.ts";
import { engineeringLocation, engineeringOutside } from "./engineering.ts";
import { ev3Location } from "./environment-three-floor.ts";
import { ercLocation } from "./erc-floor.ts";
import { ev1Name } from "./ev1-floor.ts";
import { ev2Name } from "./ev2-floor.ts";
import { fedLocation } from "./federation-floor.ts";
import { game } from "./game.ts";
import { gradLocation } from "./grad-floor.ts";
import { southLocation } from "./h-grade.ts";
import { hageyLocation } from "./hagey-floor.ts";
import { healthLocation } from "./health-floor.ts";
import { amenitiesAt } from "./icon-amenity-floor.ts";
import { galleryHeight, lobbyAt } from "./icon-floor.ts";
import { kingName } from "./king-floor.ts";
import { laurierName } from "./laurier.ts";
import { lectureLocation } from "./lecture-floor.ts";
import { libraryLocation } from "./library-floor.ts";
import { lotBLocation } from "./lot-b.ts";
import { upperLabel } from "./math-link.ts";
import { m3Name } from "./math-three-floor.ts";
import { inMath, mathLabel, mcDoors } from "./mc-floor.ts";
import { modernName } from "./modern-floor.ts";
import { needlesName } from "./needles-floor.ts";
import { nrbLocation } from "./nrb-floor.ts";
import { optLocation } from "./opt-floor.ts";
import { pacLocation } from "./pac-entry.ts";
import { parkName } from "./park-grade.ts";
import { schoolCeiling } from "./park-schoolhouse.ts";
import { workshopCeiling } from "./park-workshop.ts";
import { pasName } from "./pas-floor.ts";
import { perimeterLocation } from "./perimeter-floor.ts";
import { physicsLocation } from "./physics-floor.ts";
import { byId, distance, places } from "./places.ts";
import { shopAt } from "./plaza-floor.ts";
import { qLocation } from "./quantum-floor.ts";
import { schLocation } from "./sch-floor.ts";
import { scienceLocation } from "./science-floor.ts";
import { studentLocation } from "./student-floor.ts";
import { tcLocation } from "./tatham-floor.ts";
import { retailRoom } from "./university-retail.ts";
import { uptownName } from "./uptown-floor.ts";
import { uwpCourtRoom } from "./uwp-court-floor.ts";
import { towerLocation } from "./uwp-floor.ts";
import { villageLocation } from "./village-floor.ts";
import { wcriLocation } from "./wcri-floor.ts";

type Spot = { x: number; y: number; z: number };
type Locate = (x: number, z: number, y: number) => string | null | undefined;

function first(list: Locate[], { x, y, z }: Spot) {
  for (const locate of list) {
    const name = locate(x, z, y);
    if (name) return name;
  }
  return undefined;
}

// These walk-in buildings share a ceiling limit. Keep the room label and
// both camera adjustments on the same set of floor plans.
const plans: Locate[] = [
  insideName,
  perimeterLocation,
  ec1Location,
  ec2Location,
  millarLocation,
  towerLocation,
  uwpCourtRoom,
  villageLocation,
  echLocation,
  ercLocation,
  nrbLocation,
  gradLocation,
  lectureLocation,
  hageyLocation,
  dweLocation,
  tcLocation,
  schLocation,
];
const environment: Locate[] = [
  m3Name,
  pasName,
  modernName,
  needlesName,
  ev3Location,
  ev1Name,
  ev2Name,
];
// The first name wins, so a room comes before the ground around it.
const rooms: Locate[] = [
  libraryLocation,
  pacLocation,
  cifLocation,
  optLocation,
  brhLocation,
  studentLocation,
  upperLabel,
  physicsLocation,
  earthLocation,
  chemistryLabel,
  mathLabel,
  qLocation,
  scienceLocation,
  davisLocation,
  healthLocation,
  fedLocation,
  engineeringLocation,
  ...environment,
  ...plans,
  serviceLocation,
  southLocation,
  conestogaName,
  laurierName,
  kingName,
  uptownName,
  parkName,
  engineeringOutside,
  lotBLocation,
  gatheringName,
  retailRoom,
  universityLocation,
];
const indoors: ((x: number, z: number, y: number) => unknown)[] = [
  lobbyAt,
  amenitiesAt,
  shopAt,
  retailRoom,
  libraryLocation,
  pacLocation,
  inCif,
  optLocation,
  galleryName,
  brhLocation,
  (x, z) => schoolCeiling(x, z) !== undefined,
  (x, z, y) => workshopCeiling(x, z, y) !== undefined,
  studentLocation,
  upperLabel,
  inMath,
  physicsLocation,
  earthLocation,
  chemistryLabel,
  ...environment,
  ...plans,
  engineeringLocation,
  inDavis,
  healthLocation,
  qLocation,
  scienceLocation,
  fedLocation,
];

export const planLocation = (p: Spot) => first(plans, p);

export function isIndoors({ x, y, z }: Spot) {
  for (const inside of indoors) if (inside(x, z, y)) return true;
  return false;
}

function lobbyName({ x, y, z }: Spot) {
  const lobby = lobbyAt(x, z, y);
  if (!lobby) return;
  const level = y >= galleryHeight - 0.1 ? " study lounge" : " lobby";
  return byId[lobby.id].name + level;
}

function liftName() {
  const lift = game.lifts.moving();
  return lift && "Elevator to " + lift.destination;
}

function nearbyName(p: Spot) {
  if (mcDoors.some((d) => distance(d, p) < 8)) return byId.MC.name;
  const near = places.reduce((a, b) =>
    distance(p, a) < distance(p, b) ? a : b,
  );
  const away = distance(near, p);
  if ((near.store || near.id === "LZ") && away > 3.52)
    return "University Shops Plaza";
  if (away < 72) return near.name;
  return onCampus(p.x, p.z) ? "University of Waterloo" : "Waterloo";
}

export const placeName = (p: Player) =>
  insideName(p.x, p.z) ||
  (amenitiesAt(p.x, p.z, p.y) && "ICON amenities") ||
  lobbyName(p) ||
  game.world.track.label(p) ||
  game.traffic.label(p) ||
  byId[shopAt(p.x, p.z)!]?.name ||
  wcriLocation(p.x, p.z) ||
  liftName() ||
  first(rooms, p) ||
  nearbyName(p);
