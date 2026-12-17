import type { Build } from "./build.ts";
import type { Building, Campus } from "./types.ts";
import { columbiaSite, columbiaTrees } from "./columbia-courts.ts";
import { lotFences } from "./lot-fence.ts";
import { icefield } from "./cif.ts";
import { optWalls } from "./opt-floor.ts";
import { brhWalls } from "./brh-floor.ts";
import { eastCampusTwo } from "./ec2.ts";
import { eastCampusFour } from "./ec4.ts";
import { westmountHouses, privateHouse } from "./westmount-homes.ts";
import { lakeVillage } from "./clv-centre.ts";
import { collegeHalls } from "./college-halls.ts";
import { lazaridis } from "./lazaridis.ts";
import { residenceCounters } from "./residence-counters.ts";
import { villages, villageShell } from "./villages.ts";
import { eastCampusHall } from "./ech.ts";
import { eastCampusOne } from "./ec1.ts";
import { campusCourt } from "./campus-court.ts";
import { eloraHouse } from "./elora.ts";
import { residenceTrees } from "./residence-planting.ts";
import { society } from "./society.ts";
import { societySite } from "./society-floor.ts";
import { campusServices } from "./campus-services.ts";
import { cigiWalls } from "./cigi-walls.ts";
import { gallery } from "./clay-glass-floor.ts";
import { galleryWalls } from "./clay-glass-walls.ts";
import { uptownTrees, townSquareWalls } from "./uptown-walls.ts";
import { memorialFlags } from "./marsland.ts";
import { campusFlags } from "./south-gateway.ts";
import { planWalls } from "./plan-walk.ts";
import { serviceOutlines } from "./campus-services-plan.ts";
import { wcri } from "./wcri.ts";
import { wcriSite } from "./wcri-floor.ts";
import { icon } from "./icon.ts";
import { mathematicsThree } from "./math-three.ts";
import { residence } from "./residence.ts";
import { residenceSite } from "./residence-floor.ts";
import { iconSite } from "./icon-floor.ts";
import { environmentOne } from "./ev1.ts";
import { psychology } from "./pas.ts";
import { modernLanguages } from "./modern.ts";
import { environmentTwo } from "./ev2.ts";
import { environmentThree } from "./environment-three.ts";
import { courtOutline } from "./court-floor.ts";
import { coutts } from "./coutts.ts";
import { engineeringTwo } from "./e2.ts";
import { energyResearch } from "./erc.ts";
import { newResidence } from "./nrb.ts";
import { gradHouse } from "./grad.ts";
import { artsLecture } from "./arts-lecture.ts";
import { hagey } from "./hagey.ts";
import { needlesHall } from "./needles.ts";
import { southRing } from "./south-ring.ts";
import { eastCampusFive } from "./ec5.ts";
import { pollock } from "./cph.ts";
import { douglasWright } from "./dwe.ts";
import { tatham } from "./tatham.ts";
import { southCampusHall } from "./sch.ts";
import { physics } from "./physics.ts";
import { courtShops } from "./court-shops.ts";
import { westOutline } from "./west-plaza-floor.ts";
import { westShops } from "./west-shops.ts";
import { phoOutline } from "./pho-floor.ts";
import { phoShops } from "./pho-shops.ts";
import { northShops } from "./north-shops.ts";
import { rowOutline } from "./plaza-floor.ts";
import { woodbridgeHall } from "./woodbridge.ts";
import { workshops } from "./workshops.ts";
import { eastGrade, shopDatum } from "./east-grade.ts";
import { perimeter as studentPerimeter } from "./student-floor.ts";
import { chemistry } from "./chemistry.ts";
import { scienceCourt } from "./earth.ts";
import { earthWalls } from "./earth-walls.ts";
import { quantum } from "./quantum.ts";
import { science } from "./science.ts";
import { federation } from "./federation.ts";
import { pacWalls } from "./pac.ts";
import { mathPerimeter } from "./mc-floor.ts";
import { pearlSullivan } from "./pearl-sullivan.ts";
import { engineeringWalls } from "./engineering.ts";
import { models } from "./models.ts";
import { lesterSite } from "./lester-sites.ts";
import { plazaShell } from "./retail.ts";
import { skywalk, engineeringWest } from "./crossing.ts";
import { slc } from "./landmarks.ts";
import { math } from "./math.ts";
import { health } from "./health.ts";
import { davis } from "./davis.ts";
import { textures as tx } from "./build.ts";
const steel = 0x41494c,
  white = 0xd5d4ca,
  cream = 0xb8b1a1;
const storey = 3.85;

// A plain brick block for a mapped building with no model of its own.
function shell(b: Build, p: number[][], levels: number, base: number) {
  const h = levels * storey;
  b.walls.between(-Infinity, base + h + 0.17).poly(p);
  b.floor(p, base + h, tx.stone);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      c = p[i],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz);
    if (w < 0.06) continue;
    const angle = -Math.atan2(dz, dx),
      mx = (a[0] + c[0]) / 2,
      mz = (a[1] + c[1]) / 2;
    // Carry the sill and coping past the corner so their ends sit
    // inside the perpendicular trim instead of on the masonry face.
    const trim = (y: number, depth: number, height: number, colour: number) =>
      b.box(mx, y, mz, w + 0.024, height, depth, colour, angle);
    b.wall(a, c, base, h, tx.brick);
    if (w >= 2.6) {
      for (let j = 0; j < levels; j++) {
        const y = base + 2.12 + storey * j;
        b.box(
          mx,
          y,
          mz,
          w - 0.8,
          1.96,
          0.17,
          0x819ba9,
          angle,
          0,
          0,
          tx.windows,
        );
        trim(y - 1, 0.31, 0.12, cream);
      }
      const bays = Math.ceil(w / 5),
        post = h - 0.1;
      for (let k = 1; k < bays; k++)
        b.box(
          a[0] + (dx * k) / bays,
          base + post / 2,
          a[1] + (dz * k) / bays,
          0.2,
          post,
          0.24,
          steel,
          angle,
        );
    }
    trim(base + h, 0.36, 0.34, steel);
  }
}

type Construct = (b: Build, data: Campus, outline: number[][]) => void;

const halls: Record<string, Construct> = {
  OPT: (b) => optWalls(b.walls),
  CIF: icefield,
  EC1: eastCampusOne,
  EC2: eastCampusTwo,
  EC4: eastCampusFour,
  EC5: eastCampusFive,
  ECH: eastCampusHall,
  PHY: physics,
  E2: engineeringTwo,
  E3: engineeringThree,
  E5(b, data) {
    engineeringWest(b, data);
    engineeringWalls(b.walls);
  },
  E6: woodbridgeHall,
  GH: gradHouse,
  AL: artsLecture,
  HH: hagey,
  CPH: pollock,
  DWE: douglasWright,
  RCH: coutts,
  C2(b, data) {
    chemistry(b, data);
    earthWalls(b.walls);
    scienceCourt(b);
  },
  STC: science,
  FED: federation,
  PAS: psychology,
  ERC: energyResearch,
  M3: mathematicsThree,
  ML: modernLanguages,
  NH: needlesHall,
  EV1: environmentOne,
  EV2: environmentTwo,
  EV3: environmentThree,
  BMH: health,
  TC: tatham,
  SCH(b) {
    southCampusHall(b);
    southRing(b);
  },
  PSE: pearlSullivan,
  QNC: quantum,
  MC(b, _, outline) {
    mathPerimeter(b.walls.between(-1.36, 3.927), outline);
    math(b);
  },
  SLC(b) {
    studentPerimeter(b.walls);
    slc(b);
  },
  PAC: (b) => pacWalls(b.walls),
  DC: davis,
};

// The lower labs have their own wall runs. The overpass outline
// on the footprint is clear at street level.
function engineeringThree(b: Build, _: Campus, p: number[][]) {
  const layer = b.walls.between(-1.96, 2.163);
  workshops(b);
  const taxi = p.findIndex(([x, z]) => x === 260.62 && z === -10.1);
  const west = p.findIndex(([x, z]) => x === 257.71 && z === 18.19);
  layer.poly([...p.slice(west, taxi), [257.914, -9.867]]);
  layer.poly([[263.392, -9.867], ...p.slice(taxi + 1, taxi + 4)]);
}

const plaza = new Map<number[][], Construct>([
  [courtOutline, courtShops],
  [westOutline, westShops],
  [phoOutline, phoShops],
  [rowOutline, northShops],
]);

// Footprints that another part of the scene builds.
const builtCodes = new Set([
  ...Object.keys(serviceOutlines),
  ...["DC-S", "REN", "UTD", "B1", "B2", "LIB", "EIT", "ESC", "HS", "AHS"],
  "LHI",
]);
const builtNames = new Set([
  "Resurrection College",
  "OpenText Building 2",
  "Bright Starts Co-operative Early Learning Centre",
  "Feridun Hamdullahpur Field House",
  "Conrad Grebel University College",
  "Elora House",
  "Claudette Millar Hall",
  "Eby Hall",
  "UW Place Grand Commons",
  "Wilmot Court",
  "Wellesley Court",
]);
const builtStarts = [
  [-230.36],
  [-404.5], // The matching board shed
  // The two construction footprints include the former bridge envelope.
  [399.47],
  [458.44],
  // Old bus stops and the small service cabinet on Laurel Trail are
  // tagged as buildings. Their open sides matter on foot.
  [283.45, -66.94],
  [-201.4, -310.88],
  [320.69, -45.46],
  [153.63, 371.29],
];

function builtElsewhere(code: string, name: string, p: number[][]) {
  const [x, z] = p[0];
  return (
    builtCodes.has(code) ||
    builtNames.has(name) ||
    name.startsWith("United College") ||
    name.startsWith("St. Jerome's ") ||
    builtStarts.some(([u, v = z]) => u === x && v === z) ||
    villageShell(code, name, p[0]) ||
    columbiaSite(p[0]) ||
    wcriSite(name, p) ||
    iconSite(name, p) ||
    societySite(name, p) ||
    residenceSite(name, p) ||
    (!code &&
      (privateHouse(p) ||
        lesterSite(p) ||
        // The surveyed shop walls and doors are registered by marketCourt.
        // A second perimeter here seals both the arcade and the covered walk.
        plazaShell(name, p) ||
        (x >= 630 && x <= 728 && z >= 97.5 && z <= 156)))
  );
}

function building(b: Build, data: Campus, [code, name, levels, , p]: Building) {
  const construct = plaza.get(p) ?? halls[code];
  if (construct) construct(b, data, p);
  else if (name === "Brubacher House") brhWalls(b.walls);
  else if (name === "Univ of Waterloo Interlocking")
    b.walls.below(4.98).poly(p);
  else if (models[code]) b.walls.poly(p);
  else
    shell(b, p, Math.min(+levels || 2, 19), eastGrade(p[0][0], p[0][1]) ?? 0);
}

// The one link between buildings that no model owns.
function footbridge(b: Build, path: number[][]) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      c = path[i];
    b.line(a, c, 7.6, 3.7, 4.2, 0xb4d1dc, tx.windows);
    for (const h of [5.5, 9.7]) b.line(a, c, h, 4, 0.28, white);
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      n = Math.ceil(Math.hypot(dx, dz) / 2);
    for (let j = 0; j < n; j++)
      b.box(
        a[0] + (dx * j) / n,
        7.6,
        a[1] + (dz * j) / n,
        0.1,
        4.2,
        3.96,
        white,
        -Math.atan2(dz, dx),
      );
  }
}

export function architecture(b: Build, data: Campus) {
  westmountHouses(b, data);
  lakeVillage(b, data);
  collegeHalls(b, data);
  campusServices(b);
  planWalls(
    b.walls,
    townSquareWalls as [number, number, number, number, number[][]][],
  );
  planWalls(b.walls, galleryWalls, gallery.point);
  data.trees.push(...uptownTrees);
  cigiWalls(b.walls, data);
  campusFlags(b, "Waterloo Memorial Park", memorialFlags);
  wcri(b, data);
  icon(b, data);
  society(b);
  lotFences(b);
  residence(b);
  newResidence(b);
  eloraHouse(b);
  campusCourt(b);
  villages(b, data);
  lazaridis(b);
  residenceCounters(b);
  data.trees.push(...residenceTrees, ...columbiaTrees);
  data.trees.push(
    [705.618, -437.987, 0, 0.266, 2.375],
    [701.124, -437.895, 0, 0.253, 1.142],
    [696.352, -437.79, 0, 0.289, 4.948],
  );
  for (const item of data.buildings) {
    const [code, name, , , outline] = item;
    if (outline.length && !builtElsewhere(code, name, outline))
      building(b, data, item);
  }
  b.floor(
    [
      [304.54, 35.13],
      [308.51, 35.13],
      [310.6, 30.9],
      [318.14, 30.43],
      [322.46, 44.84],
      [304.54, 44.84],
    ],
    0.031 + shopDatum,
    tx.path,
  );
  skywalk(b);
  for (const path of data.bridges) if (path[0][0] === 288) footbridge(b, path);
}
