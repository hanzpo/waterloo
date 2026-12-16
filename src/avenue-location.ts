import { crossingLabel } from "./columbia-crossing-rooms.ts";
import { courtArrivals } from "./uwp-court-floor.ts";
import { phillipAt } from "./phillip-profile.ts";
import { lesterAxis, lesterNorth } from "./lester-grade.ts";
// Keep the retail label on the plaza side of the road. The long bend
// past Wilmot puts the sidewalk much farther south at the west end.
export function universityLocation(x: number, z: number) {
  if (x > 853 && x <= 1002 && z >= -435 && z < -393) {
    if (x > 970) return z < -413 ? "349 Albert Street" : "343 Albert Street";
    if (x > 947) return crossingLabel(113);
    if (x > 918) return z < -413 ? "344 Batavia Place" : "340 Batavia Place";
    if (x > 902) return "Batavia Place";
    if (x > 884) return crossingLabel(119);
    if (z < -405) return crossingLabel(x > 869 ? 121 : 123);
  }
  if (x > 847 && x <= 1001 && z >= -493 && z <= -456) {
    if (x > 952) return crossingLabel(110);
    if (x > 936) return crossingLabel(112);
    if (x > 920) return crossingLabel(114);
    if (x > 902) return crossingLabel(116);
    if (x > 886) return crossingLabel(118);
    return crossingLabel(x > 870 ? 120 : 122);
  }
  if (x > 1001 && x < 1024 && z >= -559 && z < -460) return "Albert Street";
  if (x >= 785 && x <= 1001 && z >= -546 && z <= (x > 843 ? -493 : -460))
    return "The Hub";
  if (z < -259 && z >= -435 && x >= (z > -281 ? 703 : 715) && x < 749)
    return "143 Columbia Street West";
  if (z < lesterNorth && z >= -561 && x >= 454 && x <= 861) {
    if (z > -460 && z < -435.22) {
      if (Math.abs(x - 592) < 16)
        return "Columbia Street West & Phillip Street";
      if (Math.abs(x - 798) < 12) return "Columbia Street West & Lester Street";
      return "Columbia Street West";
    }
    if (x > 581 && x < 604) return "Phillip Street";
    if (z >= -435.22) {
      if (x >= 749 && x < 766 && z < -408) return "139 Columbia Street West";
      if (x >= 766 && x < 787 && z < -408) return "133 Columbia Street West";
      if (x >= 788 && x < 808) return "Lester Street";
      if (x >= 808 && x < 853) return "350 Lester Street";
      if (z > -402.8 && x > 751 && x < 788) return "343 Lester Street";
      if (x >= 604 && x <= 645.5) return "Petro-Canada";
      if (x > 645.5 && x < 678) return "Mr. Mechanic";
    }
    if (z <= -460) {
      if (x >= 604 && x <= 659)
        return z > -501 ? "Shell" : "368 Phillip Street";
      if (x > 730 && x < 761 && z > -522) return "134B Columbia Street West";
      if (x >= 761 && x < 785 && z > -522) return "134A Columbia Street West";
      if (x >= 659 && x <= 730) return "140 Columbia Street West";
      if (x >= 505 && x < 581) return "156 Columbia Street West";
      if (x < 505) return "160 Columbia Street West";
    }
  }
  if (z >= lesterNorth && z < 164.1 && x > 751 && x < 917) {
    const u = x - lesterAxis(z);
    if (Math.abs(z + 187.64) < 9.64 && u > -9.91)
      return u < 12.75
        ? "Lester Street & Hickory Street West"
        : "Hickory Street West";
    if (z < -310 && x > 751 && x < 785 && u <= -18.47) {
      if (z < -388) return "343 Lester Street";
      if (z < -371) return "341 Lester Street";
      if (z < -343) return "333 Lester Street";
      return z < -327 ? "325B Lester Street" : "325A Lester Street";
    }
    if (u >= 18.52 && x < 842 && z < -277) {
      if (z < -379) return "342 Lester Street";
      if (z < -364) return "338 Lester Street";
      if (z < -348) return "334 Lester Street";
      if (z < -333) return "330 Lester Street";
      if (z < -317) return "326 Lester Street";
      return z < -300 ? "322 Lester Street" : "318 Lester Street";
    }
    if (u <= -18.47 && x > 756 && z >= -310 && z < -141) {
      if (z < -251) return "321 Lester Street";
      return z < -195 ? "295B Lester Street" : "295A Lester Street";
    }
    if (u >= 18.52 && x < 860 && z >= -177.99 && z < -72)
      return "280 Lester Street";
    if (u >= 18.52 && z >= -277 && z < -197.28) {
      if (x < 847) return "308 Lester Street";
      if (x < 869 && z > -221) return "114 Hickory Street West";
    }
    if (z >= -141 && z <= 1) {
      if (x > 756 && u <= -18.47) {
        if (z < -123) return "277 Lester Street";
        if (z < -106) return "275 Lester Street";
        if (z < -93) return "273 Lester Street";
        if (z < -62) return "271 Lester Street";
        if (z < -47) return "267 Lester Street";
        return z < -30 ? "265 Lester Street" : "261 Lester Street";
      }
      if (z >= -72 && u >= 18.52 && x < 855) {
        if (z < -40) return "268 Lester Street";
        if (z < -27) return "264 Lester Street";
        return z < -13 ? "262 Lester Street" : "260 Lester Street";
      }
    }
    if (z > 1 && z < 134 && x > 759 && u <= -18.47) {
      if (z < 16) return "259 Lester Street";
      if (z < 33) return "257 Lester Street";
      if (z < 62.5) return "253 Lester Street";
      return z < 114 ? "251 Lester Street" : "245 Lester Street";
    }
    if (z > 1 && z < 127 && u >= 18.52 && x < 860) {
      if (z < 42) return "256–258 Lester Street";
      return z < 77 ? "250 Lester Street" : "246 Lester Street";
    }
    if (u > -18.47 && u < 18.52) return "Lester Street";
  }
  if (z >= -397.53 && z < 161 && x > 582 && x < 618) {
    const [trail, , , gutter] = phillipAt(z);
    if (x >= trail && x <= gutter + 1.03) return "Phillip Street";
  }
  if (x < 465 || x > 913 || z < 161 || z > 325) return;
  const centre =
    x < 512
      ? 175.6 + (0.41 * (512 - x) + 8.64)
      : 175.6 + 0.00177 * Math.max(0, 582 - x) ** 2;
  if (Math.abs(z - centre) < 11.9) {
    if (Math.abs(x - 611) < 13)
      return "University Avenue West & Phillip Street";
    if (Math.abs(x - 817) < 12) return "University Avenue West & Lester Street";
    return "University Avenue West";
  }
  if (z < centre) return;
  if (x > 676) {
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
    return;
  }
  // The four entrance codes also identify the ramps outside the lobbies.
  if (z > 208) {
    const entrance = courtArrivals.find(
      (place) => (place.x - x) ** 2 + (place.z - z) ** 2 < 10 ** 2,
    );
    if (entrance) return entrance.name;
  }
  if (z > 315) return "UW Place";
  if (x < 484 + 0.46 * (z - 217)) return "UW Place";
  const aisle = 576 + 0.19 * (z - 213);
  if (Math.abs(aisle - x) < 5 || z < 201) return "UW Place";
  return x < aisle ? "Wilmot Court" : "Wellesley Court";
}
