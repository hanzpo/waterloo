import { universityReginaLot } from "./university-regina-fronts-site.ts";
import { universitySunviewLevel } from "./university-sunview-fronts-grade.ts";
import { kingDupontWestLevel } from "./king-dupont-west-grade.ts";
import { kingBridgeLot } from "./king-bridge-fronts-lots.ts";
import { kingAllenLevel, kingAllenLot } from "./king-allen-fronts-grade.ts";
import { kingYoungLevel } from "./king-young-grade.ts";
import { kingCentralLevel } from "./king-central-fronts-grade.ts";
import {
  kingHickoryLevel,
  kingHickoryLot,
} from "./king-hickory-fronts-grade.ts";
import { marslandCampusLot } from "./marsland-campus-city.ts";
import { tibbitsLevel } from "./tibbits-campus-grade.ts";
import { tibbitsLot } from "./tibbits-city.ts";
import { rtStationLevel } from "./rt-station-site.ts";
import { tobyJenkinsLot } from "./toby-jenkins-city.ts";
import { openTextParkingLevel } from "./open-text-parking-grade.ts";
import { hagey300Lot } from "./hagey-300-city.ts";
import { rtCommunityLot } from "./rt-community-city.ts";
import { coraLot } from "./cora-city.ts";
import { wesGrahamLot } from "./wes-graham-city.ts";
import { columbiaHallLot } from "./columbia-hall-city.ts";
import { harperSkateLevel } from "./harper-skate-grade.ts";
import { harperLot } from "./harper-site.ts";
import { evolv1Level } from "./evolv1-walks.ts";
import { farmersMarketLevel } from "./farmers-market-seats.ts";
import { frederickLevel } from "./frederick-floor.ts";
import { centralLevel } from "./grt-central-floor.ts";
import { kciLevel, kciLot } from "./kci-grade.ts";
import { kingNorthPavement } from "./king-north-lots.ts";
import { kingStudentLevel } from "./king-student-grade.ts";
import { kingUptownLevel } from "./king-uptown-grade.ts";
import { kingWeberLevel, weberPavement } from "./king-weber-grade.ts";
import { laurelHeightsLot } from "./laurel-heights-parking.ts";
import { laurelShoppingLot } from "./laurel-shopping-city.ts";
import { midtownHospitalLot } from "./midtown-hospital-city.ts";

export function kingFrontageLevel(x: number, z: number, height: number) {
  if (z > 143 && z < 164 && x > 2232 && x < 2292) return tibbitsLevel(x, z);
  if (z > -963 && z < -855 && x > -284 && x < -194)
    return openTextParkingLevel(x, z, height);
  if (z < -4286) return farmersMarketLevel(x, z);
  if (z > 4100) return frederickLevel(x, z);
  if (z > -1100 && z < -1075 && x > 374 && x < 405) return rtStationLevel(x, z);
  if (z > -1096 && z < -1010 && x > 230 && x < 359) return evolv1Level(x, z);
  return (
    kingAllenLevel(x, z) ??
    harperSkateLevel(x, z) ??
    centralLevel(x, z) ??
    kciLevel(x, z) ??
    kingHickoryLevel(x, z) ??
    kingStudentLevel(x, z, height) ??
    kingCentralLevel(x, z) ??
    kingWeberLevel(x, z) ??
    kingYoungLevel(x, z) ??
    kingDupontWestLevel(x, z) ??
    universitySunviewLevel(x, z) ??
    kingUptownLevel(x, z, height)
  );
}

export function kingFrontageLot(x: number, z: number) {
  if (kingBridgeLot(x, z) || universityReginaLot(x, z)) return true;
  if (kingAllenLot(x, z) || kciLot(x, z) || wesGrahamLot(x, z) || coraLot(x, z))
    return true;
  if (rtCommunityLot(x, z) || hagey300Lot(x, z) || tobyJenkinsLot(x, z))
    return true;
  if (harperLot(x, z) || columbiaHallLot(x, z)) return true;
  if (laurelHeightsLot(x, z) || laurelShoppingLot(x, z)) return true;
  if (midtownHospitalLot(x, z) || tibbitsLot(x, z) || marslandCampusLot(x, z))
    return true;
  if (z > 4100) return frederickLevel(x, z) !== undefined;
  if (x > -7 && x < 2 && z > 1199 && z < 1205) return true;
  return (
    centralLevel(x, z) !== undefined ||
    weberPavement(x, z) ||
    kingHickoryLot(x, z) ||
    kingNorthPavement(x, z)
  );
}
