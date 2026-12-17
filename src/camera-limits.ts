import type { Vector3 } from "three";
import type { Player } from "./motion.ts";
import { brhCeiling } from "./brh-floor.ts";
import { chemistryLabel, inTunnel, wellAt } from "./chemistry-floor.ts";
import { cifCameraFloor, cifCeiling } from "./cif-floor.ts";
import { galleryCeiling } from "./clay-glass-floor.ts";
import { inDavis } from "./davis-floor.ts";
import { libraryCamera } from "./davis-view.ts";
import { earthHeadroom } from "./earth-floor.ts";
import { engineeringCeiling, engineeringLocation } from "./engineering.ts";
import { ev3Location } from "./environment-three-floor.ts";
import { ev1Ceiling } from "./ev1-floor.ts";
import { ev2Ceiling } from "./ev2-floor.ts";
import { amenitiesAt } from "./icon-amenity-floor.ts";
import { galleryHeight, lobbyAt } from "./icon-floor.ts";
import {
  closestFloor,
  inWell,
  levels as libraryLevels,
  libraryLocation,
} from "./library-floor.ts";
import { m3Ceiling } from "./math-three-floor.ts";
import { modernCeiling } from "./modern-floor.ts";
import { groundY } from "./ground-height.ts";
import { needlesCeiling } from "./needles-floor.ts";
import { openTextParkingCeiling } from "./open-text-parking-grade.ts";
import { optCameraFloor, optCeiling } from "./opt-floor.ts";
import { arenaHeight, courtLevel } from "./pac-court-floor.ts";
import { pacCeiling } from "./pac-entry.ts";
import { schoolCeiling } from "./park-schoolhouse.ts";
import { workshopCeiling } from "./park-workshop.ts";
import { pasCeiling } from "./pas-floor.ts";
import { shopAt } from "./plaza-floor.ts";
import { clamp } from "./scalar.ts";
import { retailRoom } from "./university-retail.ts";

type Ceiling = (x: number, z: number, y: number) => number | undefined;

// Ceilings above the camera. The player can stand under a lower one.
const lids: Ceiling[] = [pasCeiling, m3Ceiling, modernCeiling, needlesCeiling];
// Open roofs. Only one covers any point.
const roofs: Ceiling[] = [
  pacCeiling,
  cifCeiling,
  optCeiling,
  schoolCeiling,
  galleryCeiling,
  workshopCeiling,
  brhCeiling,
];

const under = (cam: Vector3, limit: number) => (cam.y = Math.min(cam.y, limit));
const over = (cam: Vector3, limit: number) => (cam.y = Math.max(cam.y, limit));

function underLid(cam: Vector3, p: Player, ceiling: Ceiling) {
  const lid = ceiling(cam.x, cam.z, p.y);
  if (lid !== undefined && lid > p.y + 1.2) under(cam, lid - 0.12);
}
const environmentLid: Ceiling = (x, z, y) =>
  ev1Ceiling(x, z, y) ?? ev2Ceiling(x, z, y);

function underRoof(cam: Vector3, p: Player) {
  for (const ceiling of roofs) {
    const roof = ceiling(cam.x, cam.z, p.y);
    if (roof === undefined) continue;
    under(cam, roof);
    return;
  }
}

function limitChemistry(cam: Vector3, p: Player, sight: number) {
  if (!chemistryLabel(p.x, p.z, p.y)) return;
  if (!inTunnel(p.x, p.z, p.y)) {
    under(cam, p.y + (wellAt(p.x, p.z) ? 2.122 : 2.441));
    return;
  }
  // A following camera on the lower end of this flight can be underneath
  // the tunnel roof before the player steps down.
  const deck = groundY(cam.x, cam.z, Math.min(-4.5, p.y));
  const rise = deck - p.y;
  // Follow the slope. A horizontal view from the top landing loses the
  // player behind the upper risers as they descend.
  const follow = sight + rise * (rise > 0 ? 0.876 : 0.385);
  cam.y = clamp(follow, deck + 0.657, deck + 2.039);
}

// Stay underneath low suspended fittings, including the low edge of the
// ramp where the camera may be a step behind the player.
function limitDavis(cam: Vector3, p: Player) {
  const onRamp = p.x < 183.116 && p.z > -84.453 && p.z < -82.056;
  under(cam, onRamp ? 7.212 : p.y + (p.z > -36 ? 2.35 : 2.856));
}

function limitLibrary(cam: Vector3, p: Player) {
  if (!libraryLocation(p.x, p.z, p.y)) return;
  const n = closestFloor(p.y);
  under(
    cam,
    inWell(p.x, p.z) >= 0
      ? p.y + 2.337
      : n === 3
        ? 8.774
        : (libraryLevels[n + 1] ?? 34.56) - 0.547,
  );
}

// Keeps the camera between the floor and the ceiling of the room that the
// player is in. "sight" is the height that the camera wants. Returns true
// if the camera is so close that it would look through the player.
export function limitCamera(
  cam: Vector3,
  p: Player,
  { plan, sight, lift }: { plan: boolean; sight: number; lift: boolean },
) {
  if (shopAt(p.x, p.z) || shopAt(cam.x, cam.z) || retailRoom(p.x, p.z, p.y))
    under(cam, p.y + 2.161);
  if (plan) under(cam, p.y + 2.387);
  if (engineeringLocation(p.x, p.z, p.y)) {
    under(cam, p.y + 2.414);
    under(cam, engineeringCeiling(cam.x, cam.z, p.y) ?? Infinity);
  }
  if (cam.x > -294 && cam.x < -185 && cam.z > -971 && cam.z < -837)
    under(cam, openTextParkingCeiling(cam.x, cam.z, p.y));
  if (p.x >= -124 && p.x <= 13 && p.z >= 283 && p.z <= 361) {
    if (ev3Location(p.x, p.z, p.y)) under(cam, p.y + 2.52);
    else underLid(cam, p, environmentLid);
  }
  for (const ceiling of lids) underLid(cam, p, ceiling);
  const stands = arenaHeight(cam.x, cam.z, p.y);
  if (
    stands !== undefined &&
    stands > courtLevel + 0.03 &&
    p.y >= courtLevel - 0.21
  )
    over(cam, stands + 1.198);
  const field = cifCameraFloor(cam, p) ?? optCameraFloor(cam.x, cam.z);
  if (field !== undefined) over(cam, field);
  if (amenitiesAt(p.x, p.z, p.y)) under(cam, p.y + 2.35);
  if (lobbyAt(cam.x, cam.z, p.y) || lobbyAt(p.x, p.z, p.y))
    under(cam, (p.y > galleryHeight - 0.72 ? galleryHeight : p.y) + 2.153);
  underRoof(cam, p);
  const clearance = earthHeadroom(p.x, p.z, p.y);
  if (clearance !== undefined) under(cam, p.y + clearance);
  limitChemistry(cam, p, sight);
  let tooClose = false;
  if (inDavis(p.x, p.z, p.y)) {
    limitDavis(cam, p);
    if (!lift) {
      libraryCamera(p, cam, sight);
      tooClose = (cam.x - p.x) ** 2 + (cam.z - p.z) ** 2 < 0.47;
    }
  }
  limitLibrary(cam, p);
  return tooClose;
}
