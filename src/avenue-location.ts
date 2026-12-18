import { crossingLabel } from "./columbia-crossing-rooms.ts";
import { courtArrivals } from "./uwp-court-floor.ts";
import { phillipAt } from "./phillip-profile.ts";
import { lesterAxis, lesterNorth } from "./lester-grade.ts";

// House numbers along a street: each name ends at its limit. The last one
// has no limit.
type Row = [limit: number, name: string];
function along(v: number, rows: Row[]) {
  for (const [limit, name] of rows) if (v < limit) return name;
  return undefined;
}
const street = (name: string, rows: [number, string][]): Row[] =>
  rows.map(([limit, number]) => [limit, number + " " + name]);

const westOfLester = street("Lester Street", [
  [-388, "343"],
  [-371, "341"],
  [-343, "333"],
  [-327, "325B"],
  [Infinity, "325A"],
]);
const eastOfLester = street("Lester Street", [
  [-379, "342"],
  [-364, "338"],
  [-348, "334"],
  [-333, "330"],
  [-317, "326"],
  [-300, "322"],
  [Infinity, "318"],
]);
const westMiddle = street("Lester Street", [
  [-251, "321"],
  [-195, "295B"],
  [-141, "295A"],
  [-123, "277"],
  [-106, "275"],
  [-93, "273"],
  [-62, "271"],
  [-47, "267"],
  [-30, "265"],
  [1, "261"],
  [16, "259"],
  [33, "257"],
  [62.5, "253"],
  [114, "251"],
  [134, "245"],
]);
const eastSouth = street("Lester Street", [
  [-40, "268"],
  [-27, "264"],
  [-13, "262"],
  [1, "260"],
]);
const eastEnd = street("Lester Street", [
  [42, "256–258"],
  [77, "250"],
  [127, "246"],
]);

const northHub = [870, 886, 902, 920, 936, 952];
const hubCrossings = [122, 120, 118, 116, 114, 112, 110];

function batavia(x: number, z: number) {
  if (x > 853 && x <= 1002 && z >= -435 && z < -393) {
    if (x > 970) return z < -413 ? "349 Albert Street" : "343 Albert Street";
    if (x > 947) return crossingLabel(113);
    if (x > 918) return z < -413 ? "344 Batavia Place" : "340 Batavia Place";
    if (x > 902) return "Batavia Place";
    if (x > 884) return crossingLabel(119);
    if (z < -405) return crossingLabel(x > 869 ? 121 : 123);
  }
  if (x > 847 && x <= 1001 && z >= -493 && z <= -456)
    return crossingLabel(hubCrossings[northHub.filter((u) => x > u).length]);
  if (x > 1001 && x < 1024 && z >= -559 && z < -460) return "Albert Street";
  if (x >= 785 && x <= 1001 && z >= -546 && z <= (x > 843 ? -493 : -460))
    return "The Hub";
  return undefined;
}

function columbiaRoad(x: number) {
  if (Math.abs(x - 592) < 16) return "Columbia Street West & Phillip Street";
  if (Math.abs(x - 798) < 12) return "Columbia Street West & Lester Street";
  return "Columbia Street West";
}
function southOfColumbia(x: number, z: number) {
  if (z < -408) {
    if (x >= 749 && x < 766) return "139 Columbia Street West";
    if (x >= 766 && x < 787) return "133 Columbia Street West";
  }
  if (x >= 788 && x < 808) return "Lester Street";
  if (x >= 808 && x < 853) return "350 Lester Street";
  if (z > -402.8 && x > 751 && x < 788) return "343 Lester Street";
  if (x >= 604 && x <= 645.5) return "Petro-Canada";
  if (x > 645.5 && x < 678) return "Mr. Mechanic";
  return undefined;
}
function northOfColumbia(x: number, z: number) {
  if (x < 505) return "160 Columbia Street West";
  if (x < 581) return "156 Columbia Street West";
  if (x >= 604 && x <= 659) return z > -501 ? "Shell" : "368 Phillip Street";
  if (x >= 659 && x <= 730) return "140 Columbia Street West";
  if (z <= -522) return;
  if (x > 730 && x < 761) return "134B Columbia Street West";
  if (x >= 761 && x < 785) return "134A Columbia Street West";
  return undefined;
}
function columbia(x: number, z: number) {
  if (z < -259 && z >= -435 && x >= (z > -281 ? 703 : 715) && x < 749)
    return "143 Columbia Street West";
  if (z >= lesterNorth || z < -561 || x < 454 || x > 861) return;
  if (z > -460 && z < -435.22) return columbiaRoad(x);
  if (x > 581 && x < 604) return "Phillip Street";
  return z <= -460 ? northOfColumbia(x, z) : southOfColumbia(x, z);
}

// "u" is the distance east of the middle of the street.
function lesterWest(x: number, z: number) {
  if (z < -310) return x < 785 ? along(z, westOfLester) : undefined;
  if (z <= 1 ? x > 756 : x > 759) return along(z, westMiddle);
  return undefined;
}
function lesterEast(x: number, z: number) {
  if (z < -277) return x < 842 ? along(z, eastOfLester) : undefined;
  if (z < -197.28) {
    if (x < 847) return "308 Lester Street";
    return x < 869 && z > -221 ? "114 Hickory Street West" : undefined;
  }
  if (z < -177.99 || x >= 860) return;
  if (z < -72) return "280 Lester Street";
  if (z >= 1) return along(z, eastEnd);
  if (x < 855) return along(z, eastSouth);
  return undefined;
}
function lester(x: number, z: number) {
  if (z < lesterNorth || z >= 164.1 || x <= 751 || x >= 917) return;
  const u = x - lesterAxis(z);
  if (Math.abs(z + 187.64) < 9.64 && u > -9.91)
    return u < 12.75
      ? "Lester Street & Hickory Street West"
      : "Hickory Street West";
  if (u <= -18.47) return lesterWest(x, z);
  return u >= 18.52 ? lesterEast(x, z) : "Lester Street";
}

function phillip(x: number, z: number) {
  if (z < -397.53 || z >= 161 || x <= 582 || x >= 618) return;
  const [trail, , , gutter] = phillipAt(z);
  if (x >= trail && x <= gutter + 1.03) return "Phillip Street";
  return undefined;
}

const universityCentre = (x: number) =>
  175.6 +
  (x < 512 ? 0.41 * (512 - x) + 8.64 : 0.00177 * Math.max(0, 582 - x) ** 2);
function universityRoad(x: number) {
  if (Math.abs(x - 611) < 13) return "University Avenue West & Phillip Street";
  if (Math.abs(x - 817) < 12) return "University Avenue West & Lester Street";
  return "University Avenue West";
}
function villages(x: number, z: number) {
  if (x > 778 && z < 276) {
    const axis = 817.32 + 0.217 * (z - 177);
    if (Math.abs(x - axis) < 7) return "Lester Street";
    if (x < axis && z < 265) return "Linden Village";
    if (x > axis && x < 885 && z > 218) return "Walnut Village";
    if (x > axis && z < 212) return "University Avenue West";
  }
  if (x < 704 && z < 247) return "139 University Avenue West";
  if (x < 773 && z >= 241 && z < 294) return "Avenue Apartments";
  if (x > 742 && x < 778 && z < 235) return "131 University Avenue West";
  return undefined;
}
function universityPlace(x: number, z: number) {
  // The four entrance codes also identify the ramps outside the lobbies.
  if (z > 208) {
    const entrance = courtArrivals.find(
      (place) => (place.x - x) ** 2 + (place.z - z) ** 2 < 10 ** 2,
    );
    if (entrance) return entrance.name;
  }
  const aisle = 576 + 0.19 * (z - 213);
  if (z > 315 || z < 201 || x < 484 + 0.46 * (z - 217)) return "UW Place";
  if (Math.abs(aisle - x) < 5) return "UW Place";
  return x < aisle ? "Wilmot Court" : "Wellesley Court";
}
// Keep the retail label on the plaza side of the road. The long bend
// past Wilmot puts the sidewalk much farther south at the west end.
function university(x: number, z: number) {
  if (x < 465 || x > 913 || z < 161 || z > 325) return;
  const centre = universityCentre(x);
  if (Math.abs(z - centre) < 11.9) return universityRoad(x);
  if (z < centre) return;
  return x > 676 ? villages(x, z) : universityPlace(x, z);
}

// The address or street at a point around Columbia Street and University
// Avenue.
export const universityLocation = (x: number, z: number) =>
  batavia(x, z) ??
  columbia(x, z) ??
  lester(x, z) ??
  phillip(x, z) ??
  university(x, z);
