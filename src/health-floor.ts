import type { Matrix4 } from "three";
import { southOpenings, southLevel, southName } from "./hallman-south-floor.ts";
import {
  hFrame,
  northOpenings,
  northLevel,
  northLocation,
} from "./hallman-floor.ts";
import { expDoors, expLevel, expLocation } from "./exp-floor.ts";
import { healthGrade } from "./health-grade.ts";
import {
  matthewsLevel,
  matthewsName,
  matthewsOpenings,
} from "./matthews-floor.ts";
export const healthDoors = [
  ...expDoors,
  ...northOpenings,
  ...southOpenings,
  ...matthewsOpenings,
];
export function healthHeight(x: number, z: number, y: number = 0) {
  const exp = expLevel(x, z, y);
  if (exp !== undefined) return exp;
  if (z < -334 && x < 35) {
    const yLHN = northLevel(...hFrame.local(x, z), y);
    if (yLHN !== undefined) return yLHN;
  }
  if (z > -306 && x < 31) {
    const a = southLevel(...hFrame.local(x, z), y);
    if (a !== undefined) return a;
  }
  return matthewsLevel(x, z, y) ?? healthGrade(x, z) ?? 0;
}
export function healthLocation(x: number, z: number, y = 0) {
  if (x < -76.4 || x > 75 || z < -363.67 || z > -260.7) return "";
  return (
    expLocation(x, z, y) ||
    (z < -334 && x < 35 ? northLocation(...hFrame.local(x, z), y) : "") ||
    (z > -306 && x < 31 ? southName(...hFrame.local(x, z), y) : "") ||
    matthewsName(x, z, y)
  );
}
