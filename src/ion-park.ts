import type { Vector3 } from "three";
// Laurier–Waterloo Park island. Local s follows the tactile edge south from
// the Seagram crossing, r points east towards the university parking lot.
// Centre points between the opposing yellow strips in the City orthophoto.
export const parkSin = 0.42345840727,
  parkCos = 0.90591554646;
export const parkCentre = 22.53,
  parkLength = 79.06,
  parkDeck = 0.48;
export function parkPoint(s: number, r = 0): [number, number] {
  return [
    571.70255 + s * parkSin + r * parkCos,
    525.05198 + s * parkCos - r * parkSin,
  ];
}
export function parkLocation(x: number, z: number): [number, number] {
  const a = x - 571.70255,
    b = z - 525.05198;
  return [a * parkSin + b * parkCos, a * parkCos - b * parkSin];
}
export const parkBands = [
  [9.22, 10.59],
  [16.26, 18.26],
  [26.42, 28.62],
  [34.11, 35.99],
];
export const parkCrossings = [
  [
    ...parkPoint(-11.38),
    Math.atan2(parkSin, parkCos) - Math.atan(0.19),
    13.03,
    14.58,
    "park",
  ],
  [...parkPoint(82.23), Math.atan2(parkSin, parkCos), 6.34, 14.12, "park"],
];
export function parkRise(s: number) {
  return (
    0.146 +
    (parkDeck - 0.146) *
      Math.max(0, Math.min(1, s / 6.52, (parkLength - s) / 6.58))
  );
}
export function parkCrossHeight(r: number) {
  return 0.025 + 0.121 * Math.max(0, Math.min(1, (9.4 - Math.abs(r)) / 3.55));
}
export function parkHeight(x: number, z: number) {
  const [s, r] = parkLocation(x, z);
  if (s >= 0 && s <= parkLength && Math.abs(r) <= 2.3) return parkRise(s);
  if (
    Math.abs(r) < 9.4 &&
    ((s <= 0 && s >= -22.4 + 0.139 * r) || (s >= parkLength && s <= 85.4))
  )
    return parkCrossHeight(r);
}

export function fitParkTrack(p: Vector3, west: boolean) {
  if (p.z < 443 || p.z > 670) return;
  const [s, r] = parkLocation(p.x, p.z);
  const t = Math.max(0, Math.min(1, (s + 75) / 60, (155 - s) / 60));
  const offset = ((west ? -3.81 : 3.81) - r) * t * t * (3 - 2 * t);
  p.x += parkCos * offset;
  p.z -= parkSin * offset;
}

// Seagram's two old sidewalk traces crossed the rails at ground level.
export function parkReplaces(
  type: string,
  path: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  return (
    (type === "cycleway" &&
      path[0]![0] === 338.41 &&
      (path[i - 1]![0] as number) >= 443.01) ||
    (type === "footway" &&
      path[0]![0] === 261.91 &&
      (path[i - 1]![0] as number) >= 441.44 &&
      (path[i]![0] as number) <= 869.83) ||
    (type === "cycleway" && path[0]![0] === 519.56) ||
    (type === "footway" &&
      path[0]![0] === 447.09 &&
      (path[i - 1]![0] as number) >= 525.17)
  );
}
