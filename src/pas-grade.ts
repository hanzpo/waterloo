import type { Matrix4 } from "three";
import { ground as g, bridge as b, firstPlate, atB } from "./pas-plan.ts";
import { surveySurface } from "./survey-surface.ts";
import { onPlan, rect } from "./plan.ts";

export const pasCut = [
  [-81, 364.65],
  [-26, 364.65],
  [-26, 491],
  [-115, 491],
  [-115, 389],
  [-109, 389],
  [-109, 384.3],
  [-81, 384.3],
];
export const pasPaving = [
  rect(-81, -26, 364.65, 384.3),
  rect(-109, -26, 384.3, 389),
  rect(-115, -26, 389, 491),
];
// NRCan sections across the upper garden, the drop at the loading court
// and the lane by 1120. The ground under the walk from EV2 is separate.
// prettier-ignore
const xs=[-115,-109,-106,-100,-90,-81,-79.634,-78,-55,-52,-42,-38,-35.9,-34,-31,-29,-26];
// prettier-ignore
const rows=[
 [364.65,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [365.29,0,0,0,0,0,0,g,g,-.36,.1,.38,.43,.58,.46,.36,.31,0],
 [370,0,0,0,0,0,0,g,g,-.1,.69,1.41,1.63,1.6,1.56,1.4,1.11,0],
 [376,0,0,0,0,0,0,g,g,.8,1.36,1.84,1.836,1.81,1.75,1.62,1.31,0],
 [384.3,0,0,0,0,0,0,g,g,1.75,2,2.19,2.21,2.18,2.1,1.93,1.63,0],
 [389,0,0,-1.76,-1.894,-1.928,g,g,g,1.91,2.1,2.17,2.2,2.13,2.1,2.05,1.61,0],
 [395,-1.5,-1.721,-1.8,-1.865,g,g,g,g,2,2.126,2.233,2.207,2.18,2.19,2.079,1.747,0],
 [401.77,-1.28,-1.288,-1.31,g,g,g,g,g,2.11,b,b,b,2.24,2.18,2.094,1.63,0],
 [403,-1.2,-1.189,-1.312,g,g,g,g,g,2.15,b,b,b,2.33,2.16,2.059,1.587,0],
 [408,-1.093,-1.019,-1.27,g,g,g,g,g,b,b,b,b,2.3,2.1,2.01,1.49,0],
 [416,-.9,-.89,-1.121,g,g,g,g,g,1.88,2.237,2.34,2.28,2.01,1.964,1.814,1.237,0],
 [420,-.923,-.813,-1.35,g,g,g,g,g,1.76,1.92,1.99,2.16,1.7,1.499,1.143,.994,0],
 [425,-.961,-.838,-1.23,g,g,g,g,g,g,g,g,g,g,-1.074,.61,.583,0],
 [433,-1,-1.02,-1.3,g,g,g,g,g,g,g,g,g,g,-1.86,-1.892,-1.21,0],
 [446.34,-.822,-.84,-1.451,g,g,g,g,g,g,g,g,g,g,-1.865,-1.92,-1.478,0],
 [447,-.8,-.81,-1.411,g,g,g,g,g,g,g,g,g,g,-1.884,-1.92,-1.494,-.159],
 [450.823,-.927,-.715,-.56,g,g,g,g,g,g,g,g,g,g,-1.875,-1.921,-1.698,-1.08],
 [455.72,-1.09,-.523,.334,g,g,g,g,g,g,g,g,g,g,-1.88,-1.933,-1.883,-1.81],
 [461,-1.267,-.57,.296,1.03,g,g,g,g,g,g,g,g,g,-1.833,-1.853,-1.795,-1.73],
 [465,-1.4,-.59,.292,1.367,.524,g,g,g,g,g,g,g,g,g,g,-1.51,-1.451],
 [466.919,-1.468,-.68,.166,1.449,.22,g,g,g,g,g,g,g,g,g,g,-1.393,-1.32],
 [472.358,-1.663,-1.109,-.676,.187,.296,g,g,g,g,g,g,g,g,g,g,-1.44,-1.31],
 [478.861,-1.895,-1.649,-1.149,-.585,.787,1.872,1.943,1.804,g,g,g,g,g,g,g,-.08,.05],
 [483.115,-1.9,-1.872,-1.498,-.923,.16,.996,1.197,1.109,-.76,-1.113,-1.084,-.762,-.496,-.133,.222,.393,.62],
 [486.431,-1.9,-1.883,-1.718,-1.2,-.296,.303,.462,.343,-.912,-1.162,-1.146,-.889,-.566,.406,.406,.406,.58],
 [487.88,-1.9,-1.903,-1.808,-1.302,-.4,.127,.213,.147,-.96,-1.18,-1.199,-.917,-.67,.388,.403,.409,.56],
 [491,-1.9,-1.9,-1.9,-1.6,-1,-.3,-.199,-.1,-1.1,-1.123077,-1.2,-1.0965,-1.0421625,-.993,-.620625,-.372375,0]
];
const yard = surveySurface(xs, rows);
// Two exterior stairs reach the locked 1126 and 1127 exits. The internal
// switchbacks use the same axis one level above the court.
const [u0, v0] = atB(4.739, 1.134);
const insert = firstPlate.findIndex(([x, z]) => x === u0 && z === v0);
export const courtsOutsideB = [
  ...firstPlate.slice(0, insert + 1),
  atB(4.739, 7.46),
  atB(-1.608, 7.46),
  ...firstPlate.slice(insert + 7),
];
export const pairB = [
  [-1.35, 0.213],
  [2.918, 4.491],
];
export const bLow = 2.697,
  bHigh = 4.976,
  bTop = 0.259;
export function terraceB(u: number, v: number) {
  const p = Math.min(1, Math.max(0, (v - bHigh) / (7.46 - bHigh)));
  return bTop + p * (yard.height(...atB(u, 7.46))! - bTop);
}
function stairGrade(x: number, z: number) {
  const u = (x + z - 378.565) * Math.SQRT1_2,
    v = (z - x - 560.94) * Math.SQRT1_2;
  if (u < -1.608 || u > 4.739 || v < 1.134 || v > 7.46) return;
  if (v >= bHigh) return terraceB(u, v);
  if (u > 0.213 && u < 2.918) return bTop;
  return g + Math.max(0, (v - bLow) / (bHigh - bLow)) * (bTop - g);
}

export const groundPas = yard.draw;
export function pasGrade(x: number, z: number, h: number | Matrix4 = 0) {
  if (z < 364.65 || z > 491 || x < -115 || x > -26 || !onPlan(x, z, pasCut))
    return;
  if (z <= 365.29 && x >= -68.433 && x <= -62.24 && (h as number) > 0.58)
    return;
  if (onPlan(x, z, firstPlate)) return;
  if (z > 463 && z < 482 && x < -84 && x > -101) {
    const h = stairGrade(x, z);
    if (h !== undefined) return h;
  }
  return yard.height(x, z);
}
