import { walnut } from "./university-retail.ts";
import { parkOnSlope } from "./parking-grade.ts";

// First stripe at the fence, then its mate at the aisle. A different
// orientation on either side of the street follows the two property lines.
export function lindenRow(i: number, d: number): [number, number] {
  const z = 201.32 + i * 2.71;
  return [777.133 + 0.221 * (z - 201.32) + 5.363 * d, z - 1.161 * d];
}
export function walnutRow(i: number, d: number) {
  return walnut.point(30.36 - 5.296 * d, 0.3 + 2.728 * i);
}

const black = 0x262930,
  charcoal = 0x414342,
  silver = 0xacb3b9,
  rust = 0x8f2a25,
  pearl = 0xe7e6e2;

export function lesterBays() {
  const parking = [[], []];
  // West of 203. Keep the break by the spine of the parking lot clear.
  for (const [i, body, paint] of [
    [1, 0, black],
    [3, 0, black],
    [5, 1, pearl],
    [7, 0, charcoal],
    [10, 1, black],
    [11, 0, silver],
    [13, 0, black],
    [14, 1, black],
    [15, 0, silver],
    [16, 0, pearl],
    [18, 0, charcoal],
    [23, 1, black],
  ])
    parkOnSlope(
      parking,
      body,
      ...lindenRow(i + 0.5, 0.497),
      i % 3 === 1 ? 1.784 : -1.358,
      paint,
    );
  // East row below 202 and the three short parking drives by the houses.
  for (const [i, body, paint] of [
    [8, 0, black],
    [9, 0, pearl],
    [12, 1, black],
    [14, 0, charcoal],
    [15, 0, rust],
    [16, 0, black],
  ])
    parkOnSlope(
      parking,
      body,
      ...walnutRow(i + 0.5, 0.503),
      i % 2 ? 1.778 : -1.364,
      paint,
    );
  for (const p of [
    [0, 858.579, 197.948, 0.031, charcoal],
    [1, 877.065, 198.638, -0.035, black],
    [0, 893.596, 196.766, 3.123, pearl],
    [0, 896.85, 197.509, -0.052, black],
  ] satisfies [number, number, number, number, number][])
    parkOnSlope(parking, ...p);
  return parking;
}
