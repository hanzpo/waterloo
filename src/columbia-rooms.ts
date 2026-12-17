import type { ShopEntry } from "./columbia-hub-rooms.ts";
import {
  crossingEntries,
  crossingInterior,
} from "./columbia-crossing-rooms.ts";
import { albertEntries, albertInterior } from "./columbia-albert-rooms.ts";
import { hubEntries, hubInterior, hubRamps } from "./columbia-hub-rooms.ts";
import { eastGrade } from "./east-grade.ts";
import { axes } from "./plan.ts";

const store = "Petro-Canada";
const cafe = "Tim Hortons";
const shell = "Shell";
const garage = "Mr. Mechanic";
const dentist = "Dentistry on Phillip";
const vision = "Vision Computer Systems";
const buildingA = "134A Columbia Street West";
const buildingB = "134B Columbia Street West";
const auto = "Columbia Auto Service";
const office = "140 Columbia Street West";
const portico = "156 Columbia Street West";

// A broad stoop at 140 serves both doors. Height over the three treads
// is continuous for walking, with a separate lower sidewalk transition.
export const columbiaSteps = [
  {
    x: 475.567,
    z: -469.129,
    r: 1.764,
    y: 3.728,
    top: 3.69,
    run: 1.186,
    tread: 0.389,
    rise: 0.129,
    length: 8.102,
  },
  {
    x: 531.994,
    z: -470.411,
    r: 2.073,
    y: 4.484,
    top: 4.267,
    run: 7.624,
    tread: 0.421,
    rise: 0.156,
    length: 9.67,
  },
  {
    x: 701.041,
    z: -465.836,
    r: 2.874,
    landing: 8.573,
    y: 5.427,
    top: 5.266,
    run: 3.648,
    tread: 0.459,
    rise: 0.143,
    length: 8.282,
  },
];

// Each pivot sits at half the depth of its jamb inside a cut in the
// outside skin. The apron and the walking surface start at that skin.
const north = Math.PI;
const east = north / 2;
const entries: ShopEntry[] = [
  ...hubEntries,
  ...albertEntries,
  ...crossingEntries,
  [store, 630.12, -418.1, north, 4.426, 1.916, 1.821, 2.42],
  [cafe, 622.7, -413.166, -east, 4.426, 1.198, 1.53, 3.16],
  [shell, 617.4, -468.022, east, 4.457, 1.292, 1.335, 1.843],
  [garage, 669.703, -423.65, north, 5.091, 1.23, 1.427, 1.655],
  [buildingB, 749.874, -470.093, east, 6.388, 1.412, 0.956, 2.832],
  [buildingB, 749.874, -497.343, east, 6.676, 1.412, 0.956, 2.816],
  [buildingA, 770.617, -470.909, -east, 6.729, 1.412, 0.956, 2.388],
  [buildingA, 770.617, -498.159, -east, 6.914, 1.412, 0.956, 2.411],
  [auto, 475.567, -469.129, 0, 3.728, 1.424, 0, 0],
  [portico, 531.994, -470.411, 0, 4.484, 1.996, 0, 0],
  [vision, 624.279, -525.128, 0, 4.845, 1.181, 1.522, 3.743],
  [dentist, 639.319, -518.317, -east, 4.845, 1.183, 1.671, 4.252],
  [office, 698.654, -465.836, 0, 5.427, 1.314, 0, 0],
  [office, 703.429, -465.836, 0, 5.427, 1.314, 0, 0],
];
export const columbiaEntries = entries.map(
  ([name, x, z, angle, y, width, r, length]) => {
    const frame = axes(x, z, angle);
    const door = {
      ...frame.door(name, 0, -0.116, 0, width, y),
      kind: "shop",
      head: 2.18,
      finish: 0x828789,
      single: width < 1.5,
    };
    return { door, apron: axes(x, z, angle + Math.PI), r, length };
  },
);

// Doors and the two ends of the covered passage share the same apron.
export const columbiaAprons = [
  ...hubRamps,
  ...columbiaEntries
    .filter(({ length }) => length)
    .map(({ door: { y }, apron, r, length }) => ({ y, apron, r, length })),
];

export function columbiaInterior(
  x: number,
  z: number,
  level: true,
): number | undefined;
export function columbiaInterior(
  x: number,
  z: number,
  level?: false,
): string | undefined;
export function columbiaInterior(
  x: number,
  z: number,
  level?: boolean,
): number | string | undefined;
export function columbiaInterior(x: number, z: number, level = false) {
  if (x < 471 || z < -539 || z > -408) return;
  if (x > 776) {
    const room =
      x > 890 && z > -489
        ? crossingInterior(x, z, level)
        : x > 900
          ? albertInterior(x, z, level)
          : hubInterior(x, z, level);
    if (room !== undefined || !level) return room;
  }
  if (x >= 745.231 && x <= 749.874) {
    if (Math.abs(z + 470.093) <= 1.26) return level ? 6.388 : buildingB;
    if (Math.abs(z + 497.343) <= 1.26) return level ? 6.676 : buildingB;
  }
  if (x >= 770.617 && x <= 775.26) {
    if (Math.abs(z + 470.909) <= 1.26) return level ? 6.729 : buildingA;
    if (Math.abs(z + 498.159) <= 1.26) return level ? 6.914 : buildingA;
  }
  if (x >= 471.561 && x <= 480.927 && z >= -475.893 && z <= -469.129)
    return level ? 3.728 : auto;
  if (x >= 529.665 && x <= 535.956 && z >= -477.688 && z <= -470.411)
    return level ? 4.484 : portico;
  if (x >= 622.014 && x <= 629.903 && z >= -530.437 && z <= -525.128)
    return level ? 4.845 : vision;
  if (x >= 639.319 && x <= 645.214 && z >= -520.169 && z <= -514.347)
    return level ? 4.845 : dentist;
  if (x >= 692.449 && x <= 710.164 && z >= -472.377 && z <= -465.836)
    return level ? 5.427 : office;
  if (
    x >= 622.7 &&
    x <= 642.2 &&
    z <= -408.55 &&
    (z >= -418.1 || (x >= 637.7 && z >= -421.45))
  )
    return level ? 4.426 : x > 635.915 ? cafe : store;
  if (x >= 611.956 && x <= 617.4 && z >= -475.28 && z <= -463.33)
    return level ? 4.457 : shell;
  if (x >= 662.847 && x <= 670.891 && z >= -423.65 && z <= -418.655)
    return level ? 5.091 : garage;
  if (!level) return;
  for (const stair of columbiaSteps) {
    const { r, landing = r, y, top, run, tread, rise, length } = stair;
    const v = z - stair.z;
    if (v < 0 || v > length || Math.abs(x - stair.x) > (v < run ? landing : r))
      continue;
    const end = run + 3 * tread;
    if (v < run) return y + ((top - y) * v) / run;
    if (v < end) return top - (rise * (v - run)) / tread;
    const foot = top - 3 * rise;
    return (
      foot +
      ((eastGrade(x, stair.z + length)! + 0.053 - foot) * (v - end)) /
        (length - end)
    );
  }
  for (const { y, apron, r, length } of columbiaAprons) {
    const [u, v] = apron.local(x, z);
    if (Math.abs(u) > r || v > 0 || v < -length) continue;
    const toe = eastGrade(...apron.point(u, -length))! + 0.053;
    return y + ((y - toe) * v) / length;
  }
  return undefined;
}
