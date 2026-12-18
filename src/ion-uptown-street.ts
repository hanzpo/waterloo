import type { ParkedPose } from "./types.ts";
// Parallel parking is on the west curb. Leave the southbound bus stop
// beside the square and the northbound turn lane at Erb unobstructed.
export function kingBays() {
  const bays: ParkedPose[][] = [[], []];
  const a = (14 * Math.PI) / 180;
  const c = Math.cos(a),
    s = Math.sin(a);
  // Slot centres, body and finish. Gaps at the marked accesses.
  for (const [v, type, paint] of [
    [-51.7, 0, 0xe7e7e3],
    [-45.7, 1, 0x2e465c],
    [-33.3, 0, 0x252428],
    [-27.1, 0, 0xc3c6cb],
    [118.45, 1, 0x343635],
    [124.75, 0, 0xd9dbd8],
    [137.35, 0, 0x862829],
    [143.65, 1, 0x21292d],
    [162.55, 0, 0xaaaaab],
    [190.45, 1, 0xf0f0ea],
    [196.75, 0, 0x183343],
    [209.35, 0, 0x323739],
  ]) {
    const u =
      v < 0
        ? -4.54 - 0.0125 * (v + 53) + (v < -50 ? 0.24 : 0)
        : -7.094 - 0.0198 * v;
    const heading = -a - Math.atan(v < 0 ? 0.0125 : 0.0198);
    bays[type].push([
      1253 + c * u - s * v,
      1450 + s * u + c * v,
      heading,
      0.96,
      paint,
      0.057,
    ]);
  }
  return bays;
}

// The high clipped hedge protects the tight curve at King. A lower
// strip on the plaza side follows the back of the platform approach.
export function spurShrubs(): ParkedPose[] {
  const poses = [
    [1223.36, 1453.82, 0.94],
    [1224.54, 1454.14, 1.05],
    [1225.95, 1454.5, 1],
    [1227.33, 1454.89, 0.94],
    [1228.62, 1455.36, 1.1],
    [1230.04, 1456.05, 1.14],
    [1231.45, 1456.66, 1.12],
    [1232.89, 1457.11, 1.1],
    [1234.43, 1457.69, 1.08],
    [1235.75, 1458.51, 1.02],
    [1237, 1459.44, 0.85],
  ];
  for (let i = 0; i < 22; i++)
    poses.push([
      1222.13 + i * 0.631,
      1455.93 + i * 0.215,
      0.32 + (i % 5) * 0.023,
    ]);
  for (let i = 0; i < 12; i++)
    poses.push([
      1108.57 + i * (2.18 + 0.013 * i),
      1416.39 + i * (1.14 - 0.015 * i),
      0.52,
    ]);
  return poses.map(([x, z, scale], i) => [x, z, i * 1.81, scale, null, 0.115]);
}
