import type { MeshStandardMaterial } from "three";
import type { CityTile, GroundSheet } from "./types.ts";
import type { Group } from "three";
import type { Detail, Edge } from "./types.ts";
import { universityCarterFronts } from "./university-carter-fronts.ts";
import { universityReginaFronts } from "./university-regina-fronts.ts";
import { kingUniversityFixtures } from "./king-university-fixtures.ts";
import { universitySunviewFronts } from "./university-sunview-fronts.ts";
import { universityHazelFronts } from "./university-hazel-fronts.ts";
import { universityWeberFronts } from "./university-weber-fronts.ts";
import { universityKeatsFronts } from "./university-keats-fronts.ts";
import { kingDupontWest } from "./king-dupont-west.ts";
import { kingBridgeFronts } from "./king-bridge-fronts.ts";
import { kingAllenFronts } from "./king-allen-fronts.ts";
import { kingNoecker } from "./king-noecker.ts";
import { kingDupontEast } from "./king-dupont-east.ts";
import { kingYoung } from "./king-young.ts";
import { kingCentralFronts } from "./king-central-fronts.ts";
import { kingHickoryFronts } from "./king-hickory-fronts.ts";
import { kingBricker } from "./king-bricker.ts";
import { kingWilliamFronts } from "./king-william-fronts.ts";
import { marslandCampus } from "./marsland-campus.ts";
import { tibbitsCampus } from "./tibbits-campus.ts";
import { rtStationGarden } from "./rt-station-garden.ts";
import { tobyJenkins } from "./toby-jenkins.ts";
import { openTextParking } from "./open-text-parking.ts";
import { hagey300 } from "./hagey-300.ts";
import { accelerator } from "./accelerator.ts";
import { rtCommunity } from "./rt-community.ts";
import { cora } from "./cora.ts";
import { wesGraham } from "./wes-graham.ts";
import { barrelYards } from "./barrel-yards.ts";
import { boardwalkCinema } from "./boardwalk-cinema.ts";
import { boardwalkMedical } from "./boardwalk-medical.ts";
import { westsideMarket } from "./westside-market.ts";
import { deltaHotel } from "./delta-hotel.ts";
import { openText } from "./open-text.ts";
import { evolv1 } from "./evolv1.ts";
import { factorySquare } from "./factory-square.ts";
import { farmersMarketGrounds } from "./farmers-market-grounds.ts";
import { stJacobsMarket } from "./st-jacobs-market.ts";
import { frederickStation } from "./frederick-station.ts";
import { frederickCorners } from "./frederick-corners.ts";
import { centralStop } from "./grt-central.ts";
import { kciSchool } from "./kci-school.ts";
import { kingNorthShops } from "./king-north-shops.ts";
import { kingStudent } from "./king-student.ts";
import { kingUptown } from "./king-uptown.ts";
import { kingSouth } from "./king-south.ts";
import { lutherVillage } from "./luther-village.ts";
import { memorialComplex } from "./memorial-complex.ts";
import { midtownHospital } from "./midtown-hospital.ts";
import { laurelHeights } from "./laurel-heights.ts";
import { columbiaHall } from "./columbia-hall.ts";
import { harperLibrary } from "./harper-library.ts";
import { laurelShopping } from "./laurel-shopping.ts";
import { visitorStation } from "./visitor-station.ts";
import { westmountPlace } from "./westmount-place.ts";
import { kingWeber } from "./king-weber.ts";

const sections = [
  barrelYards,
  boardwalkCinema,
  boardwalkMedical,
  westsideMarket,
  deltaHotel,
  factorySquare,
  evolv1,
  openTextParking,
  openText,
  accelerator,
  hagey300,
  tobyJenkins,
  cora,
  rtCommunity,
  rtStationGarden,
  wesGraham,
  kciSchool,
  kingNoecker,
  kingStudent,
  kingHickoryFronts,
  kingBricker,
  kingCentralFronts,
  kingYoung,
  kingDupontEast,
  kingDupontWest,
  kingSouth,
  universityWeberFronts,
  universityCarterFronts,
  kingAllenFronts,
  kingWilliamFronts,
  kingWeber,
  kingUptown,
  kingNorthShops,
  kingBridgeFronts,
  laurelHeights,
  harperLibrary,
  columbiaHall,
  laurelShopping,
  lutherVillage,
  memorialComplex,
  midtownHospital,
  tibbitsCampus,
  marslandCampus,
  kingUniversityFixtures,
  universityKeatsFronts,
  universitySunviewFronts,
  universityHazelFronts,
  universityReginaFronts,
  stJacobsMarket,
  farmersMarketGrounds,
  visitorStation,
  westmountPlace,
];

// A section replaces only the rendered blocks. Keep the original outlines
// for the chart, street compiler and tree clearance.
export function kingFrontage(key: string, data: CityTile, group: Group, edges: Edge[], details: Detail[], road: any, path: any) {
  frederickCorners(key, road);
  if (key === "6_8") centralStop(group, edges, details, road);
  if (key === "7_10") frederickStation(group, edges);
  for (const build of sections) data = build(key, data, group, edges, details, road, path);
  return data;
}
