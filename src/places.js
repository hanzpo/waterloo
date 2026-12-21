import { crowDoor, williamShops, cafeLevel } from "./caroline-corner.js";
import { square, willis } from "./ion-uptown.js";
import { ec4Frame, ec4Levels } from "./ec4-frame.js";
import { millar, millarDoors, millarFloor } from "./cmh-floor.js";
import { cgr } from "./college-halls.js";
import { serviceNames } from "./campus-services-plan.js";
import { echPoint, echFrame } from "./ech-frame.js";
import { ec1Point, ec1Frame } from "./ec1-frame.js";
import { nrbFrame } from "./nrb-frame.js";
import { cornerFront } from "./corner-floor.js";
import { marketFront } from "./market-floor.js";
import { courtRegisters } from "./court-floor.js";
import { couttsDoors, couttsPoint, couttsFloors } from "./coutts-floor.js";
import { strip } from "./west-plaza-floor.js";
import { shopFront } from "./plaza-floor.js";
import { e6Doors, e6Point, e6Levels } from "./woodbridge-floor.js";
import { towerY } from "./skywalk-floor.js";
import { station, rotation, levels } from "./engineering-floor.js";
import { ground as libraryDeck } from "./library-floor.js";
import { union, mainLevel, flex, studentDoors } from "./student-floor.js";
import { courtPoint, pacFrame } from "./pac.js";
import { fed, fedDoors } from "./federation-floor.js";
import { parkPoint, parkSin, parkCos } from "./ion-park.js";
import { outlets, storefronts } from "./directory.js";
import { hallmanCourt, hFrame } from "./hallman-floor.js";
import { matthewsOpenings } from "./matthews-floor.js";
import { columbia } from "./health-levels.js";
import { biologyDoors } from "./biology-two-floor.js";
// Coordinates in metres in the rotated campus frame. Fronts face local +Z at angle 0.
const lazeez = shopFront("LZ");
const pac = studentDoors.find((door) => door.name === "PAC");
const bioNorth = biologyDoors.find((door) => door.name === "118");
export const places = [
  ["DC", "Davis Centre", 237.4, -108.95, Math.PI / 2, "Davis Centre Library"],
  ["MC", "Mathematics & Computer", 63.45, -58.46, 0, "MC third floor"],
  ["C2", "Chemistry 2", 144.617, -86.731, Math.PI, "Chemistry 2"],
  ["GSC", serviceNames.GSC, 226.72, -196.935, Math.PI / 2],
  ["CSB", serviceNames.CSB, 180.134, -259.57, 0],
  ["COM", serviceNames.COM, 264.95, -274.31, Math.PI / 2],
  ["ERC", "Energy Research Centre", 88.2617, -258.8137, 0, "ERC · South entrance"],
  ["M3", "Mathematics 3", 90.715, -198.388, 0, "Bruce White Atrium"],
  ["SLC", "Student Life Centre", -23.67, -106.5, 0, "Student Life Centre"],
  ["PAC", "Physical Activities Complex", pac.x, pac.z, pac.angle, "PAC East"],
  [
    "QNC",
    "Quantum Nano Centre",
    -26.912,
    -33.896,
    -Math.PI / 2,
    "Quantum Nano Centre",
  ],
  ["LIB", "Dana Porter Library", 60.071, 208.117, 0, "Dana Porter Library"],
  ["B2", "Biology 2", -25.898, 27.372, -Math.PI / 2, "Biology 2"],
  ["STC", "Science Teaching Complex", -18.38, 44.606, -Math.PI / 2],
  [
    "ESC",
    "Earth Sciences & Chemistry",
    96.58,
    -11.235,
    -Math.PI / 2,
    "Earth Sciences & Chemistry",
  ],
  [
    "EIT",
    "Earth Sciences Museum",
    171.22,
    -14.207,
    Math.PI,
    "Earth Sciences Museum",
  ],
  ["E3", "Engineering 3", 304.524, 39.368, Math.PI / 2, "E3 Ring Road lobby"],
  ["E2", "Engineering 2", 260.955, 164.261, -Math.PI / 2, "E2 south entrance"],
  ["PHY", "Physics", 145.039, 133.565, 0, "Physics main lobby"],
  ["RCH", "J.R. Coutts Engineering Lecture Hall", couttsDoors[0].x, couttsDoors[0].z, 0, "RCH level 3"],
  ["BR", "Engineering 5 Bridge", 323.0, 28.6, 0.34],
  [
    "E5",
    "Engineering 5",
    ...station(67.38, 619.76),
    -Math.PI / 2 + rotation,
    "E5 Design Centre overlook",
  ],
  [
    "PSE",
    "Pearl Sullivan Engineering (E7)",
    ...station(552, 102),
    Math.PI + rotation,
    "E7 atrium",
  ],
  [
    "E6",
    "Engineering 6",
    e6Doors[0].x,
    e6Doors[0].z,
    e6Doors[0].angle,
    "E6 Woodbridge Group Atrium",
  ],
  ["ION", "University of Waterloo Station", 312.94, -137.96, -2.994],
  ["PCW", "Pink Crow Café", crowDoor.x, crowDoor.z, crowDoor.angle, "Pink Crow Café · William Street"],
  ["BWP", "Barrel Warehouse Park", 1031.444, 1544, 1.691],
  ["WWS", "Willis Way Station", ...willis.point(11.48, -0.968), Math.atan2(-willis.dx, -willis.dz)],
  ["ION-WPS", "Waterloo Public Square Station", ...square.point(65.75, 0.968), Math.atan2(square.dx, square.dz)],
  ["WP", "Waterloo Park West", 263.71, 696.66, -3.016],
  ["SL", "Waterloo Park · Silver Lake", 890.81, 970.43, -3.014],
  [
    "LWP",
    "Laurier–Waterloo Park Station",
    ...parkPoint(12.05, -0.91),
    Math.atan2(-parkSin, -parkCos),
  ],
  [
    "LZ",
    "Lazeez Shawarma",
    lazeez.x,
    lazeez.z,
    lazeez.angle,
    "Lazeez Shawarma",
  ],
  ["DWE", "Douglas Wright Engineering", 192.295, 245.878, -Math.PI / 2, "DWE · Main doors"],
  ["TC", "William M. Tatham Centre", 108.649, 313.435, Math.PI / 2, "TC · Main doors"],
  ["SCH", "South Campus Hall", 183.097, 322.864, 0, "SCH · Main doors"],
  ["V1", "Village 1", -391, -241.21, 0],
  ["EC2", "East Campus 2", 385.6083, -275.34, 2.3501, "EC2 · Columbia entrance"],
  ["EC4", "East Campus 4", ...ec4Frame.point(38.803, 3.168), ec4Frame.angle + Math.PI, "EC4 · Main lobby"],
  ["ECH", "East Campus Hall", ...echPoint(337, 671), echFrame.angle - Math.PI / 2, "East Campus Hall · Fine Arts"],
  ["EC1", "East Campus 1", ...ec1Point(734, 315), ec1Frame.angle + Math.PI, "EC1 · Entrance lobby"],
  ["NRB", "New Residence Building", ...nrbFrame.point(48.198,8.39), nrbFrame.angle-Math.PI/2, "NRB · Entrance lobby"],
  ["GH", "Graduate House", 152.4394, 234.3315, -1.40464, "Graduate House · Rear entrance"],
  ["AL", "Arts Lecture Hall", 51.937, 273.187, Math.PI, "AL · Main doors"],
  ["HH", "Hagey Hall", 13.56, 429.529, 0, "HH · Humanities Theatre"],
  ["CIF", "Columbia Icefield", -95, -546.38, 0],
  ["EC5", "East Campus 5", 451.8819, -310.5088, -0.8422, "EC5 · Terminal entrance"],
  [
    "FED",
    "Federation Hall",
    fedDoors[0].x,
    fedDoors[0].z,
    fedDoors[0].angle,
    "Federation Hall",
  ],
  ["AHS", "Health Expansion", -23.435, -359.255, Math.PI],
  ["BMH", "B.C. Matthews Hall", matthewsOpenings[0].x, matthewsOpenings[0].z, matthewsOpenings[0].angle],
  ["LHI", "Lyle S. Hallman Institute", hallmanCourt.x, hallmanCourt.z, hallmanCourt.angle],
  ["PAS", "Psychology, Anthropology and Sociology", -66.338, 365.29, Math.PI, "PAS · Environment walkway"],
  ["ML", "Modern Languages", 2.512, 243.499, Math.PI / 2, "ML · Theatre of the Arts"],
  ["NH", "Ira G. Needles Hall", -42.165, 145.428, -Math.PI / 2, "NH · The Centre"],
  ["EV1", "Environment 1", -20.619, 304.953, Math.PI, "EV1 · Arts entrance"],
  ["EV2", "Environment 2", -119.545, 331.357, -Math.PI / 2, "EV2 · Ring Road"],
  ["EV3", "Environment 3", -105.887, 303.364, -Math.PI / 2, "EV3 · Atrium"],
  ["CGR", "Conrad Grebel University College", ...cgr.frame.point(16.665,70.216), cgr.frame.angle+Math.PI/2, "CGR · Campus entrance"],
  ["CMH", "Claudette Millar Hall", millarDoors[0].x, millarDoors[0].z, millarDoors[0].angle, "CMH · Main lobby"],
  ["B1", "Biology 1", 71.33, 38.405, Math.PI / 2, "Biology 1"],
  ["CPH", "Carl A. Pollock Hall", 337.806, 217.283, 0, "CPH · Main doors"],
].map(([id, name, x, z, angle, interior]) => ({
  id,
  name,
  x,
  z,
  angle,
  interior: interior || (outlets[id] ? name + " shops" : undefined),
}));
places.push(...storefronts);
export const byId = Object.fromEntries(places.map((p) => [p.id, p]));
Object.assign(byId.LZ, lazeez);
byId.PCW.walkIn = williamShops.point(2.386, 4.923);
byId.PCW.walkHeight = cafeLevel;
byId.E3.walkIn = [299.995, 39.841];
byId.E3.walkHeight = towerY[0];
byId.EC2.walkIn = [383.048, -272.829];
byId.EC2.walkHeight = 3.156;
byId.EC4.walkIn = ec4Frame.point(38.803, 7.347);
byId.EC4.walkHeight = ec4Levels[0];
byId.CMH.walkIn = millar.point(-2.11, -28.744);
byId.CMH.walkHeight = millarFloor;
byId.ECH.walkIn = echPoint(355, 671);
byId.ECH.walkHeight = 2.24;
byId.EC1.walkIn = ec1Point(734, 365);
byId.EC1.walkHeight = 4.29;
byId.CGR.walkIn = cgr.frame.point(13.415,70.216);
byId.CGR.walkHeight = -3.022;
byId.NRB.walkIn = nrbFrame.point(50.541, 8.39);
byId.NRB.walkHeight = -1.88;
byId.GH.walkIn = [154.414, 234.0004];
byId.GH.walkHeight = 3.982;
byId.AL.walkIn = [51.937, 276.211];
byId.AL.walkHeight = 1.675;
byId.HH.walkIn = [13.56, 425.248];
byId.HH.walkHeight = 2.135;
byId.EC5.walkIn = [454.957, -313.408];
byId.EC5.walkHeight = 3.962;
byId.CPH.walkIn = [337.806, 213.381];
byId.CPH.walkHeight = -1.68;
byId.DWE.walkIn = [194.586, 245.878];
byId.DWE.walkHeight = 2.03;
byId.TC.walkIn = [104.39, 313.435];
byId.TC.walkHeight = 1.602;
byId.PAS.walkIn = [-66.33, 369.016];
byId.PAS.walkHeight = 2.4;
byId.ERC.walkIn = [88.2617, -263.02];
byId.ERC.walkHeight = 0.05;
byId.M3.walkIn = [90.715, -203.632];
byId.M3.walkHeight = 0.592;
byId.ML.walkIn = [-1.305, 243.499];
byId.ML.walkHeight = 1.016;
byId.NH.walkIn = [-36.223, 145.428];
byId.NH.walkHeight = 1.677;
byId.EV1.walkIn = [-20.619, 309.93];
byId.EV1.walkHeight = 1.246;
byId.EV2.walkIn = [-113.339, 331.112];
byId.EV2.walkHeight = -2.769;
byId.EV3.walkIn = [-101.5, 303.36];
byId.EV3.walkHeight = -2.769;
byId.SCH.walkIn = [183.097, 320.193];
byId.SCH.walkHeight = 1.02;
byId.E2.walkIn = [264.435, 164.232];
byId.E2.walkHeight = -1.68;
byId.PHY.walkIn = [145.039, 130.65];
byId.PHY.walkHeight = -0.25;
byId.RCH.walkIn = couttsPoint(-3.63, 10.042);
byId.RCH.walkHeight = couttsFloors[2];
byId.E6.walkIn = e6Point(386, 244);
byId.E6.walkHeight = e6Levels[0];
byId.E5.walkIn = station(144, 619.76);
byId.E5.walkHeight = levels[1];
byId.PSE.walkIn = station(552, 208);
byId.PSE.walkHeight = levels[0];
byId.LIB.walkIn = [60.071, 201.178];
byId.LIB.walkHeight = libraryDeck;
byId.C2.walkIn = [144.617, -83.501];
byId.C2.walkHeight = -2.546;
byId.ESC.walkIn = [100.62, -11.32];
byId.ESC.walkHeight = -2.546;
byId.EIT.walkIn = [171.22, -8.137];
byId.EIT.walkHeight = -1.865;
byId.MC.walkIn = [63.45, -76.52];
byId.QNC.walkIn = [-19.718, -33.112];
byId.B1.walkIn = [66.471, 38.405];
byId.B2.walkIn = [-20.772, 27.372];
byId.STC.walkIn = [-10.719, 44.606];
byId.DC.walkIn = [233.2, -108.95];
byId.FED.walkIn = fed.point(25.864, -2.641);
byId.AHS.walkIn = [-23.435, -354.09];
byId.AHS.walkHeight = columbia;
byId.LHI.walkIn = hFrame.point(30.416, -39.331);
byId.SLC.walkIn = [-23.67, -111];
byId.PAC.walkIn = courtPoint(54.791, -30.3385);
byId.PAC.walkHeight = mainLevel;
byId.PAC.walkAngle = pacFrame.angle + Math.PI / 2;
byId.SLC.walkHeight = mainLevel;
byId.SLCB = {
  ...byId.SLC,
  id: "SLCB",
  walkIn: union.point(-12.88, 20.877),
  walkHeight: flex,
  name: "Student Life Centre lower level",
  interior: "SLC lower level",
};
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Positions and headings in campus coordinates. Reserve index zero for
// the Davis Centre arrival. Each parked scooter moves independently.
// prettier-ignore
export const scooters = [
  // Davis Centre, main campus and the original STC stand.
  [255, -107.2, 1.9],
  [68.04, -51.05, 1.41],
  [143, -94, -0.38],
  [104, -193, 1.62],
  [-16, -108, -2.66],
  [58.21, 222.53, 2.8],
  [407.74, 5.23, -0.91],
  [445.676, 62.319, 2.1],
  [300, -137, -0.95],
  [-412, -224, 1.02],
  [30.09, 433.98, 0.9],
  [-46.31, 43.367, -1.232],
  [-45.239, 43.353, 0.767],
  [-44.294, 43.88, 2.768],
  // North campus, Columbia, Phillip and Lester.
  [-9.25, -203.65, 1.75],
  [-21.8, -379.52, 4.76],
  [29.27, -283.3, 0.27],
  [25.74, -331.04, 1.4],
  [-174.59, -360.61, 2.53],
  [-92.16, -536.52, 0.15],
  [101.1, -344.39, 0.62],
  [476.42, -284.08, 1.91],
  [611.15, -317.41, -0.15],
  [693.37, -436.42, 1.9],
  [616.1, -180.52, -0.27],
  [677.01, -149.19, -1.26],
  [613.58, -50.94, 6.19],
  [811.36, -114.88, 0.48],
  [312.13, -160.74, -0.02],
  // Engineering, Science and the east court.
  [399.89, -86.23, 1.34],
  [342.1, -32.16, 0.3],
  [448.16, -27.52, 0.04],
  [314.8, 45.13, -1.23],
  [333.5, 54.36, 0.92],
  [170.31, -32.04, 1.44],
  [82.6, -14.76, -0.92],
  [-49.91, -29.69, -1.62],
  [-37.18, 26.05, 2.61],
  [41.77, 13.95, -0.06],
  [146.56, 144.86, 1.7],
  [246.24, 162.92, -1.61],
  [194.96, 217.92, -2.71],
  [334.68, 224.76, 0.72],
  [181.11, 242.12, 4.48],
  [187.51, 342.7, 1.36],
  // Arts, Environment and the west side.
  [128.34, 309.28, 3.27],
  [50.24, 260.64, 1.98],
  [10.96, 241.5, 0.21],
  [-53.85, 145.71, 6.04],
  [-26.67, 292.57, -1.71],
  [-124.71, 333.35, -1.16],
  [-115.17, 301.94, -0.61],
  [143.65, 408.47, -0.96],
  [224.17, 401.92, -0.42],
  [-304, -131, -0.7],
  [-224.08, 77.34, 1.52],
  [-266.07, 233.51, -1.51],
  // University Shops Plaza, University Avenue and the residences.
  [493.25, 55.6, -1.12],
  [532.98, 54.52, 1.24],
  [596.61, 82.4, 0.23],
  [594.88, 152.68, 3.02],
  [510.02, 173.06, -1.64],
  [529.4, 366.66, 0.11],
  [634.04, 310.51, -1.04],
  [812.21, 188.72, 1.48],
  [780, 355, 1.62],
  // Seagram, Waterloo Park, Silver Lake and Perimeter.
  [568.92, 525.77, 1.92],
  [839.22, 469.73, -1.64],
  [1024, 431, -1.46],
  [257.05, 688.24, 0.2],
  [887.01, 955.81, 1.95],
  [753.06, 886.08, -1.53],
  [968.21, 953.16, 4.64],
  [852.36, 649.41, -1.53],
  [892.6, 528.2, 0.05],
  [514.9, 943, -1.67],
  [432.61, 892.66, -1.26],
  [703, 703, -2.63],
  [267.48, 872.19, -2.88],
  [894.91, 1208.05, 3.46],
  [928.36, 734.39, -0.46],
  [834.9, 917.1, -2.99],
  [136.04, 737.51, -1.19],
].map(([x, z, angle]) => ({ x, z, angle }));

// Keep the entire starting circle, the camera behind it and the path to
// the first Lime clear of the bike racks along the Davis Centre walk.
export function firstArrival(direction = Math.random(), area = Math.random()) {
  const angle = direction * 2 * Math.PI,
    radius = 3 * Math.sqrt(area);
  const x = 264 + Math.sin(angle) * radius,
    z = -111.15 + Math.cos(angle) * radius;
  return { x, z, yaw: Math.atan2(x - scooters[0].x, z - scooters[0].z) };
}

export function arrival(place, exit = false) {
  if (place.id === "BWP")
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.146 };
  if (place.id === "WWS" || place.id === "ION-WPS")
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.09 };
  if (place.parkStop)
    return { x: place.x, z: place.z, yaw: place.angle, pitch: -0.13 };
  // Approach Biology 1 through the northern cross-hall. Its east
  // vestibule faces the unfinished connection to Earth Sciences.
  if (place.id === "B1")
    return {
      x: bioNorth.x,
      z: bioNorth.z - (exit ? 2.2 : 4.995),
      yaw: exit ? 0 : Math.PI,
      pitch: exit ? 0.095 : -0.076,
    };
  // Frame approaches down the actual open space, especially along the two narrow lanes.
  const [approach, elevation, angle = place.angle] =
    {
      WP: [14.1, -0.088],
      PCW: [6.368, -0.18],
      SL: [14.3, -0.134],
      DC: [22, -0.09],
      XI: [4.941, -0.054, -1.28],
      DS: [13.617, -0.094, 0.19],
      HG: [12.12, -0.093, 0.135],
      AD: [12.62, -0.116, -0.141],
      CC: [12.534, -0.09, 0.013],
      KS: [12.28, -0.127, 1.482],
      HP: [12.37, -0.106, 1.317],
      C2: [5.647, 0.14, Math.PI],
      FED: [21.089, -0.129],
      AHS: [19.1, -0.192],
      BMH: [20.2, -0.121],
      LHI: [6.65, -0.14],
      B2: [12.51, -0.164, -1.568],
      STC: [18.91, -0.126, -1.637],
      ESC: [15.12, -0.15, -1.556],
      EIT: [21.382, -0.247, 3.194],
      MC: [22, -0.106],
      LIB: [20.884, -0.127, 0],
      PSE: [18.2, -0.231],
      SLC: [18, -0.172, 0.317],
      PAC: [11.53, -0.121],
      M3: [18.913, -0.184, -0.181],
      LZ: [13.316, -0.085],
      PH: [13.188, -0.132, 0.795 + 0.212],
      BM: [12.617, -0.135, 0.795 - 0.297],
      RC: [11.648, -0.079],
      SS: [11.738, -0.076],
      IP: [12.014, -0.085],
      WF: [12.746, -0.109],
      ION: [15.025, 0.059, -2.994],
      E3: [11.27, -0.205],
      TC: [17.432, -0.168],
      PAS: [6.86, -0.19],
      ML: [8.898, -0.156],
      NH: [16.232, -0.144],
      EV1: [11.705, -0.16],
      EV2: [6.845, -0.15],
      EV3: [8.947, -0.185],
      SCH: [23.46, -0.165],
      EC2: [12.84, -0.192],
      EC4: [11.98, -0.16],
      ECH: [5.71, -0.097],
      GSC: [6.85, -0.098],
      CSB: [14.72, -0.241, 0.623],
      COM: [5.17, -0.094],
      ERC: [4.288, -0.196],
      EC1: [6.52, -0.126],
      CGR: [9.9, -0.16],
      NRB: [8.733, -0.169],
      GH: [5.104, -0.115],
      AL: [11.613, -0.149],
      HH: [12.948, -0.119],
      EC5: [12.43, -0.169],
      CPH: [11.734, -0.164],
      DWE: [11.36, -0.078],
      E2: [12.36, -0.085],
      // Stop in the covered walks rather than parking stalls.
      machi: [1.24, 0], uniclaw: [1.27, 0], bbq: [1.29, 0],
      mels: [1.24, 0], onnuri: [1.33, 0], momoya: [1.27, 0], central: [1.26, 0],
      asakusa: [1.17, 0], gols: [1.25, 0], mizu: [1.19, 0], kabob: [1.17, 0],
      ipho: [1.19, 0], live150: [1.21, 0],
      HOO: [2.6, 0], HEY: [2.13, 0], HYG: [2.21, 0], TAH: [2.55, 0],
      // Stop inside the two long planters along the Blair arcade.
      "blair-myungga": [2.03, 0],
      "blair-ups": [2.03, 0],
      "blair-ken": [2.03, 0],
      PHY: [9.86, -0.084],
      RCH: [6.58, -0.077],
      BR: [26, -0.035],
      E5: [26, -0.249],
      E6: [17.106, -0.14],
      QNC: [24.741, -0.221, -1.477],
    }[place.id] ||
    (courtRegisters[place.id] || marketFront(place.id) || cornerFront(place.id)
      ? [12.402, -0.127]
      : place.angle === strip.angle
        ? [11.763, -0.108]
        : [place.store ? 4.7 : 7.7, 0]);
  // The Porter doors sit under the arcade. Exit on the outer landing
  // between the line of the overhang and the first stair nosing.
  const d = exit
      ? place.id === "LIB"
        ? 7.05
        : place.store
          ? 1.7
          : 4.6
      : approach,
    a = exit ? place.angle : angle;
  // PAC has two pairs of outer doors. Aim at an openable pair instead
  // of sending a player who walks straight ahead into the centre post.
  const heading = place.id === "PAC" ? a - Math.atan2(pac.width / 4, d) : a;
  return {
    yaw: exit ? a + Math.PI : heading,
    pitch: exit ? 0.095 : elevation,
    // Align the view with the right leaf of 2085 and the stair beyond.
    x: place.x + Math.sin(a) * d +
      (place.id === "MC" ? 0.46 : place.id === "PHY" ? -0.818 : 0),
    z: place.z + Math.cos(a) * d,
  };
}

export const entries = places.filter((p) => p.interior && !p.walkIn);
