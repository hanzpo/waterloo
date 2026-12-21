import { villageDoors } from "./village-floor.js";
import { echDoors } from "./ech-floor.js";
import { arcadeDoors } from "./university-arcade-floor.js";
import { campusCourtDoors } from "./campus-court-floor.js";
import { lesterLobbies } from "./lester-lobbies.js";
import { eloraDoors } from "./elora-floor.js";
import { societyDoors } from "./society-floor.js";
import { iconDoors } from "./icon-floor.js";
import { residenceDoors } from "./residence-floor.js";
import { ev1Doors } from "./ev1-floor.js";
import { ev2Doors } from "./ev2-floor.js";
import { ev3Doors } from "./environment-three-floor.js";
import { m3Doors } from "./math-three-plan.js";
import { cornerDoors as cornerShopDoors } from "./corner-floor.js";
import { marketDoors } from "./market-floor.js";
import { courtDoors } from "./court-floor.js";
import { couttsDoors } from "./coutts-floor.js";
import { pasDoors } from "./pas-floor.js";
import { modernDoors } from "./modern-floor.js";
import { e2Doors } from "./e2-floor.js";
import { e3Doors } from "./e3-floor.js";
import { ercDoors } from "./erc-floor.js";
import { nrbDoors } from "./nrb-floor.js";
import { gradDoors } from "./grad-floor.js";
import { lectureDoors } from "./lecture-floor.js";
import { hageyDoors } from "./hagey-floor.js";
import { cphDoors } from "./cph-floor.js";
import { needlesDoors } from "./needles-floor.js";
import { dweDoors } from "./dwe-floor.js";
import { tcDoors } from "./tatham-floor.js";
import { schDoors } from "./sch-floor.js";
import { physicsDoors } from "./physics-plan.js";
import { westDoors, atmDoor } from "./west-plaza-floor.js";
import { phoDoors } from "./pho-floor.js";
import { shopDoors } from "./plaza-floor.js";
import { e6Doors } from "./woodbridge-floor.js";
import { workshopDoors } from "./workshop-floor.js";
import { skyDoors } from "./skywalk-floor.js";
import { e5Doors } from "./design-floor.js";
import { e7Doors } from "./engineering-floor.js";
import { earthDoors } from "./earth-floor.js";
import { chemistryDoors } from "./chemistry-floor.js";
import { gates } from "./library-floor.js";
import { qDoors } from "./quantum-floor.js";
import { scienceDoors } from "./science-floor.js";
import { fedDoors } from "./federation-floor.js";
import { healthDoors } from "./health-floor.js";
import { dcDoors } from "./davis-floor.js";
import { linkDoors } from "./math-link.js";
import { mcDoors, baseDoors } from "./mc-floor.js";
import { poolDoors } from "./pac-pool-floor.js";
import { westDoors as squashDoors } from "./pac-west-floor.js";
import {fitnessDoors} from "./fitness-floor.js";
import {eastDoors} from "./pac-east-floor.js";
import { cornerDoors } from "./pac-corners-floor.js";
import { arenaGates } from "./pac-court-floor.js";
import { studentDoors } from "./student-floor.js";
export const openings = [
  ...societyDoors,
  ...iconDoors,
  ...eloraDoors,
  ...campusCourtDoors,
  ...arcadeDoors,
  ...residenceDoors,
  ...shopDoors,
  ...courtDoors,
  ...marketDoors,
  ...cornerShopDoors,
  ...lesterLobbies.map(({door})=>door),
  ...couttsDoors,
  ...e2Doors,
  ...e3Doors,
  ...schDoors,
  ...tcDoors,
  ...gradDoors,
  ...villageDoors,
  ...echDoors,
  ...ercDoors,
  ...nrbDoors,
  ...lectureDoors,
  ...hageyDoors,
  ...dweDoors,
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
].map((d) => ({
  ...d,
  nx: Math.sin(d.angle),
  nz: Math.cos(d.angle),
}));

// Test the swept side of each doorway, even during a diagonal turn.
export function keepOutside(rider) {
  for (const d of openings) {
    if (d.library || d.internal) continue;
    const dx = rider.x - d.x,
      dz = rider.z - d.z;
    const depth = dx * d.nx + dz * d.nz;
    if (
      depth < -0.13 ||
      depth >= 0.59 ||
      Math.abs(dx * d.nz - dz * d.nx) >= d.width * 0.5 + 0.22
    )
      continue;
    rider.x += d.nx * (0.59 - depth);
    rider.z += d.nz * (0.59 - depth);
  }
}
