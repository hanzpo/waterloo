import { oppositeGrade } from "./breithaupt-opposite-grade.ts";
import { mooreGrade } from "./breithaupt-moore.ts";
import { endGrade } from "./breithaupt-end.ts";
import { lancasterGrade } from "./breithaupt-lancaster.ts";
import { shopGrade } from "./breithaupt-shops.ts";
import { northHomesGrade } from "./breithaupt-north-homes.ts";
import { westHomesGrade } from "./breithaupt-west-homes.ts";
import { eastHomesGrade } from "./breithaupt-east-homes.ts";
import { porchGrade } from "./breithaupt-porches.ts";

export function breithauptHouses(x: number, z: number) {
  if (x >= 2534 && x <= 2538 && z >= 3257 && z <= 3260) return mooreGrade(x, z);
  if (x >= 3274 && x <= 3767 && z >= 3264 && z <= 3324) return shopGrade(x, z);
  if (x >= 3920 && x <= 3986 && z >= 3251 && z <= 3259)
    return lancasterGrade(x, z);
  if (x >= 4003 && x <= 4049 && z >= 3254 && z <= 3260) return endGrade(x, z);
  if (x >= 3018 && x <= 3097 && z >= 3247 && z <= 3280)
    return northHomesGrade(x, z);
  if (x >= 3105 && x <= 3114 && z >= 3296 && z <= 3302)
    return westHomesGrade(x, z);
  if (x >= 3115 && x <= 3139 && z >= 3269 && z <= 3278)
    return oppositeGrade(x, z);
  if (x >= 3121 && x <= 3154) return porchGrade(x, z);
  if (x > 3154 && x < 3200) return eastHomesGrade(x, z);
  return undefined;
}

export const landing = 0.74,
  tread = 0.36,
  rise = 0.14,
  stairCount = 4;
export const terrace = {
  left: 29.72,
  right: 49.91,
  ramp: 60.15,
  edge: 2.54,
  start: 34.45,
  end: 38.82,
};
export const plaza = { width: 25.21, rear: -13.64, edge: -1.2 };
const length20 = Math.hypot(40.3, 1.9),
  length25 = Math.hypot(74.8, 2.9);

function stair(d: number) {
  if (d <= 0) return landing;
  const i = Math.ceil(d / tread);
  return i <= stairCount ? landing - i * rise : undefined;
}

export function breithauptLevel(x: number, z: number) {
  if (z < 3253) {
    const a = x - 2305.5,
      b = z - 3249;
    const u = (a * 40.3 + b * 1.9) / length20,
      d = (b * 40.3 - a * 1.9) / length20;
    if (u >= 0 && u <= plaza.width && d >= plaza.rear)
      return stair(d - plaza.edge);
    return undefined;
  } else {
    const a = 2357.2 - x,
      b = 3271.5 - z;
    const u = (a * 74.8 + b * 2.9) / length25,
      d = (b * 74.8 - a * 2.9) / length25;
    if (u < terrace.left || u > terrace.ramp || d < 0) return;
    if (u >= terrace.start && u <= terrace.end) return stair(d - terrace.edge);
    if (d > terrace.edge) return;
    if (u <= terrace.right) return landing;
    return (landing * (terrace.ramp - u)) / (terrace.ramp - terrace.right);
  }
}
