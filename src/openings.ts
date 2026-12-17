import type { Door } from "./types.ts";
import { conestogaDoors } from "./conestoga-floor.ts";
import { osmowsDoors } from "./osmows.ts";
import { bhimasDoors } from "./bhimas-warung.ts";
import { woodsDoors } from "./alvin-woods.ts";
import { servicesDoors } from "./student-services.ts";
import { macdonaldDoors } from "./macdonald-house.ts";
import { theatreDoors } from "./theatre-auditorium.ts";
import { mortysDoors } from "./mortys-pub.ts";
import { depotDoors } from "./northfield-floor.ts";
import { northland } from "./northland-floor.ts";
import { diningDoors } from "./laurier-dining.ts";
import { schlegelDoors } from "./schlegel-building.ts";
import { petersDoors } from "./peters-building.ts";
import { king192Doors } from "./king-192.ts";
import { brickerDoors } from "./bricker-academic.ts";
import { wscDoors } from "./laurier-science.ts";
import { king248Doors } from "./king-248.ts";
import { king247Doors } from "./king-247.ts";
import { king232Doors } from "./king-232.ts";
import { philsDoor } from "./phils.ts";
import { fnccDoors } from "./fred-nichols.ts";
import { bridgeportDoors } from "./bridgeport-floor.ts";
import { wllDoors } from "./laurier-library.ts";
import { ksrDoors } from "./king-residence.ts";
import { musicDoors } from "./music-building.ts";
import { athleticDoors } from "./athletic-complex.ts";
import { lazDoors } from "./laurier.ts";
import { columbiaEntries } from "./columbia-rooms.ts";
import {
  bookDoor,
  churchDoors,
  coffeeDoor,
  parkadeDoor,
  pizzaDoors,
  seedDoor,
} from "./king-floor.ts";
import { cifDoors } from "./cif-floor.ts";
import { uwpCourtDoors } from "./uwp-court-floor.ts";
import { optDoors } from "./opt-floor.ts";
import { museumDoors } from "./brh-floor.ts";
import { schoolDoorway } from "./park-schoolhouse.ts";
import { potteryDoors } from "./park-workshop.ts";
import { ec2Doors } from "./ec2-floor.ts";
import { ec4Doors } from "./ec4-frame.ts";
import { millarDoors } from "./cmh-floor.ts";
import { towerDoors } from "./uwp-floor.ts";
import { cigiDoors } from "./cigi-floor.ts";
import { galleryDoors as clayGlassDoors } from "./clay-glass-floor.ts";
import { uptownDoors } from "./uptown-plan.ts";
import { lakeDoors } from "./clv-centre.ts";
import { collegeDoors } from "./college-halls.ts";
import { villageDoors } from "./village-floor.ts";
import { echDoors } from "./ech-floor.ts";
import { ec1Doors } from "./ec1-floor.ts";
import { arcadeDoors } from "./university-arcade-floor.ts";
import { campusCourtDoors } from "./campus-court-floor.ts";
import { lesterLobbies } from "./lester-lobbies.ts";
import { eloraDoors } from "./elora-floor.ts";
import { wcriDoors } from "./wcri-floor.ts";
import { societyDoors } from "./society-floor.ts";
import { perimeterDoors } from "./perimeter-floor.ts";
import { iconDoors } from "./icon-floor.ts";
import { residenceDoors } from "./residence-floor.ts";
import { ev1Doors } from "./ev1-floor.ts";
import { ev2Doors } from "./ev2-floor.ts";
import { ev3Doors } from "./environment-three-floor.ts";
import { m3Doors } from "./math-three-plan.ts";
import { cornerDoors as cornerShopDoors } from "./corner-floor.ts";
import { marketDoors } from "./market-floor.ts";
import { courtDoors } from "./court-floor.ts";
import { couttsDoors } from "./coutts-floor.ts";
import { pasDoors } from "./pas-floor.ts";
import { modernDoors } from "./modern-floor.ts";
import { e2Doors } from "./e2-floor.ts";
import { e3Doors } from "./e3-floor.ts";
import { ercDoors } from "./erc-floor.ts";
import { nrbDoors } from "./nrb-floor.ts";
import { gradDoors } from "./grad-floor.ts";
import { lectureDoors } from "./lecture-floor.ts";
import { hageyDoors } from "./hagey-floor.ts";
import { ec5Doors } from "./ec5-frame.ts";
import { cphDoors } from "./cph-floor.ts";
import { needlesDoors } from "./needles-floor.ts";
import { dweDoors } from "./dwe-floor.ts";
import { tcDoors } from "./tatham-floor.ts";
import { schDoors } from "./sch-floor.ts";
import { physicsDoors } from "./physics-plan.ts";
import { westDoors, atmDoor } from "./west-plaza-floor.ts";
import { phoDoors } from "./pho-floor.ts";
import { shopDoors } from "./plaza-floor.ts";
import { e6Doors } from "./woodbridge-floor.ts";
import { workshopDoors } from "./workshop-floor.ts";
import { skyDoors } from "./skywalk-floor.ts";
import { e5Doors } from "./design-floor.ts";
import { e7Doors } from "./engineering-floor.ts";
import { earthDoors } from "./earth-floor.ts";
import { chemistryDoors } from "./chemistry-floor.ts";
import { gates } from "./library-floor.ts";
import { qDoors } from "./quantum-floor.ts";
import { scienceDoors } from "./science-floor.ts";
import { fedDoors } from "./federation-floor.ts";
import { healthDoors } from "./health-floor.ts";
import { dcDoors } from "./davis-floor.ts";
import { linkDoors } from "./math-link.ts";
import { mcDoors, baseDoors } from "./mc-floor.ts";
import { poolDoors } from "./pac-pool-floor.ts";
import { westDoors as squashDoors } from "./pac-west-floor.ts";
import { fitnessDoors } from "./fitness-floor.ts";
import { eastDoors } from "./pac-east-floor.ts";
import { cornerDoors } from "./pac-corners-floor.ts";
import { arenaGates } from "./pac-court-floor.ts";
import { studentDoors } from "./student-floor.ts";
const placed = [
  ...societyDoors,
  ...wcriDoors,
  ...iconDoors,
  ...eloraDoors,
  ...campusCourtDoors,
  parkadeDoor,
  seedDoor,
  ...pizzaDoors,
  ...bridgeportDoors,
  bookDoor,
  coffeeDoor,
  ...churchDoors,
  ...conestogaDoors,
  ...lazDoors,
  ...athleticDoors,
  ...musicDoors,
  ...ksrDoors,
  ...wllDoors,
  ...fnccDoors,
  ...osmowsDoors,
  ...bhimasDoors,
  ...woodsDoors,
  ...servicesDoors,
  ...macdonaldDoors,
  ...theatreDoors,
  ...mortysDoors,
  ...diningDoors,
  ...schlegelDoors,
  ...petersDoors,
  ...king192Doors,
  ...brickerDoors,
  ...wscDoors,
  ...king248Doors,
  ...king247Doors,
  ...king232Doors,
  philsDoor,
  ...arcadeDoors,
  ...residenceDoors,
  ...shopDoors,
  ...columbiaEntries.map(({ door }) => door),
  ...courtDoors,
  ...marketDoors,
  ...cornerShopDoors,
  ...lesterLobbies.map(({ door }) => door),
  ...couttsDoors,
  ...e2Doors,
  ...e3Doors,
  ...schDoors,
  ...tcDoors,
  ...gradDoors,
  ...ec2Doors,
  ...ec4Doors,
  ...millarDoors,
  ...towerDoors,
  ...depotDoors,
  ...northland.map((q) => q.door),
  ...uwpCourtDoors,
  ...villageDoors,
  ...echDoors,
  ...ercDoors,
  ...ec1Doors,
  ...lakeDoors,
  ...collegeDoors,
  ...nrbDoors,
  ...lectureDoors,
  ...hageyDoors,
  ...dweDoors,
  ...ec5Doors,
  ...cphDoors,
  ...physicsDoors,
  ...westDoors,
  atmDoor,
  ...phoDoors,
  ...e7Doors,
  ...e6Doors,
  ...e5Doors,
  ...skyDoors,
  ...workshopDoors,
  ...chemistryDoors,
  ...earthDoors,
  ...gates,
  ...studentDoors,
  ...poolDoors,
  ...squashDoors,
  ...eastDoors,
  ...fitnessDoors,
  ...arenaGates,
  ...cornerDoors,
  ...mcDoors,
  ...linkDoors,
  ...baseDoors,
  ...dcDoors,
  ...pasDoors,
  ...m3Doors,
  ...modernDoors,
  ...needlesDoors,
  ...ev1Doors,
  ...ev2Doors,
  ...ev3Doors,
  ...healthDoors,
  ...fedDoors,
  ...scienceDoors,
  ...qDoors,
  ...uptownDoors,
  ...cifDoors,
  ...optDoors,
  ...museumDoors,
  schoolDoorway,
  ...cigiDoors,
  ...perimeterDoors,
  ...clayGlassDoors,
  ...potteryDoors,
] as Omit<Door, "nx" | "nz">[];
export const openings: Door[] = placed.map((d) => ({
  ...d,
  nx: Math.sin(d.angle),
  nz: Math.cos(d.angle),
}));
