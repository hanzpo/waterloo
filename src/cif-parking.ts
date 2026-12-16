import type { Matrix4 } from "three";
import { axlePlane } from "./parking-grade.ts";
import { cifGrade } from "./cif-grade.ts";

export function cifBays() {
  const parking = [
    [] as [number, number, number, number, number, number, Matrix4][],
    [],
  ];
  const paints = [0x34363d, 0xc1c6ca, 0x753630, 0x2e3d50, 0xedece5, 0x938778];
  let index = 0;
  // Keep the stair crossings, hatched transfer bays and middle lanes free.
  for (const [row, stations, across = false] of [
    [-535.523, [-106.95, -99.45, -86.95, -64.45, -56.95]],
    [-522.413, [-94.45, -91.95, -69.45, -54.45]],
    [-517.085, [-101.95, -94.45, -89.45, -56.95, -51.95, -31.95]],
    [-503.996, [-81.95, -59.45, -34.45]],
    [-498.716, [-96.95, -56.95, -46.95]],
    [-485.991, [-41.95, -34.45, -29.45]],
    [-641.77, [-62.65, -59.95, -54.55, -46.45, -43.75, -33.15, -27.75]],
    [
      -45.38,
      [-665.71, -668.55, -671.58, -678.62, -681.61, -688.09, -697.53],
      true,
    ],
    [-37.74, [-668.57, -673.62, -680.31, -687.91, -690.64], true],
    [-23.74, [-653.93, -657.12, -661.04, -665.93, -669.28], true],
  ] as [number, number[], boolean?][]) {
    for (const station of stations) {
      const [x, z] = across ? [row, station] : [station, row];
      const a =
        (across ? Math.PI / 2 : 0) +
        (index % 3 ? 0 : Math.PI) +
        0.014 * Math.sin(x);
      const { slope, height } = axlePlane(x, z, a, cifGrade);
      parking[index % 3 === 1 ? 1 : 0].push([
        x,
        z,
        a,
        0.966,
        paints[(index * 5) % paints.length],
        height + 0.045,
        slope,
      ]);
      index++;
    }
  }
  return parking;
}
