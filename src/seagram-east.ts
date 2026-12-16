import { driveWest, westName } from "./seagram-west.ts";

// West cut of the station approach at x = 539. Z, Y in campus metres.
// The crossing's local zero is about 3.52 m below the campus datum.
// Both walks tie to the existing flat lawn at the ends of this row.
export const seagramWest = [
  [510, 0],
  [514.216, 0.113],
  [516.767, 0.104],
  [517.091, -0.041],
  [522.972, 0.019],
  [528.854, -0.061],
  [529.191, 0.079],
  [532.791, 0.081],
  [536, 0],
];
// The along-street station u starts at (600,507.92). v increases toward
// the park. Rows give centreline offset, crown above the gutter and the
// two walk centres. The road falls to the station's local +25 mm datum.
// The city strip outside the grade survey still uses its flat datum.
// prettier-ignore
export const seagramRoad = [
  [-13, .653, 0, -7.924, 8.814],
  [0, 1.41, .044, -6.972, 8.557],
  [34, 1.627, .061, -6.762, 8.761],
  [51, 1.612, .058, -6.788, 8.774],
  [61, 1.594, .064, -6.806, 10.254],
  [90, 1.557, .074, -6.847, 10.182],
  [129, 1.534, .062, -6.886, 10.121],
  [171, 1.447, .054, -6.992, 10.013],
  [207.73, 1.409, .068, -7.047, 9.941],
  [210, 1.382, .068, -7.134, 8.432],
  [219, 1.359, .073, -7.118, 8.411],
  [228, 1.328, .052, -6.063, 8.39],
  [273, 1.145, .072, -6.227, 8.196],
  [290, 1.052, .043, -6.291, 8.073],
  [337, .841, .071, -6.461, 7.932],
  [385, .632, .062, -6.741, 7.636],
  [429, .432, .071, -6.901, 7.509],
  [461, .337, .068, -7.011, 7.387],
  [474, .211, .009, -7.122, 7.261],
  [488, .172, 0, -7.218, 7.181],
];
// Curb returns at drive aisles and side streets. Each entry records the
// tangent limits on Seagram, followed by the radii on entering and leaving.
// prettier-ignore
export const seagramDrives = [
  [[-5.41,6.921,.75,.78],[65.034,80.21,4.327,3.761],
   [214.781,229.196,4.114,3.634],[273.23,293.12,4.73,4.69],
   [306.002,317.193,3.128,2.868],[339.232,349.341,2.672,2.468],
   [373.042,384.113,1.849,1.717],[401.383,411.289,1.482,1.31],
   [431.117,436.74,1.281,1.411],[471.714,489,7.957,0]],
  [[50.546,67.792,4.619,4.509],[144.824,157.967,1.726,1.871],
   [229.411,244.674,3.152,2.882],[266.813,277.703,1.886,1.821],
   [284.833,294.572,1.59,1.611],[316.031,333.302,1.404,1.313],
   [374.741,395.821,2.144,2.328],[413.512,422.49,1.766,1.451],
   [437.724,446.116,1.821,1.643],
   [471.787,489,8.337,0]]
];

const c = Math.cos(0.20718),
  s = Math.sin(0.20718);
export function seagramPoint(u: number, v: number): [number, number] {
  return [600 + u * c + v * s, 507.92 - u * s + v * c];
}

// The club and stadium lots replace every old roadside tree, including
// trees that otherwise appear in the stalls as adjacent tiles load.
export function seagramPlanting(x: number, z: number) {
  if (x < 572) return driveWest(x, z);
  if (x < 572 || x > 1091 || z < 380 || z > 650) return false;
  const u = (x - 600) * c - (z - 507.92) * s,
    v = (x - 600) * s + (z - 507.92) * c;
  return (
    (u >= -25 && u < 496 && v > -12 && v < 13.5) ||
    (u > 9 && u < 248 && v >= 13.5 && v < 79) ||
    (x > 838 && x < 1055 && z > 476)
  );
}

export function seagramName(x: number, z: number) {
  if (x < 572) return westName(x, z);
  if (x < 572 || x > 1080 || z < 389 || z > 578) return;
  const u = (x - 600) * c - (z - 507.92) * s,
    v = (x - 600) * s + (z - 507.92) * c;
  if (u > 163 && u < 227 && v > 13.4 && v < 77.5)
    return "K-W Granite Club · Rink in the Park";
  if (u >= -25 && u < 488 && v > -9 && v < 10) return "Seagram Drive";
  if (u > 11.6 && u < 162 && v >= 10 && v < 70.4)
    return "Waterloo Park · Seagram Lot";
}

export function seagramHeight(x: number, z: number) {
  if (x < 572 || x > 1081 || z < 388 || z > 578) return;
  const u = (x - 600) * c - (z - 507.92) * s,
    v = (x - 600) * s + (z - 507.92) * c;
  if (u < -13 || u > 488 || v < -11 || v > 13) return;
  let i = 1;
  while (seagramRoad[i][0] < u) i++;
  const a = seagramRoad[i - 1],
    b = seagramRoad[i],
    t = (u - a[0]) / (b[0] - a[0]);
  const lerp = (j: number) => a[j] + (b[j] - a[j]) * t;
  const d = v - lerp(1);
  if (Math.abs(d) <= 5.46) return 0.025 + lerp(2) * (1 - Math.abs(d) / 5.46);
  const side = d > 0 ? 1 : 0,
    walk = lerp(3 + side);
  if (Math.abs(v - walk) > 1.321 && Math.abs(d) > 5.786) return;
  let lift = 1;
  for (const [l, r] of seagramDrives[side])
    lift = Math.min(lift, Math.max(0, (l - u) / 1.57, (u - r) / 1.57));
  return 0.025 + 0.123 * lift;
}
