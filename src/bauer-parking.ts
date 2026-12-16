import type { Matrix4 } from "three";
import { axlePlane } from "./parking-grade.ts";
import { parkGrade } from "./park-grade.ts";

// Bauer lot on the 2024 spring flight. The footway and four accessible
// stalls are clear between the two west rows. Heights follow the tyres.
const bays = [
  [0, 529.061, 912.133, -1.49, 0xdeddd4],
  [1, 529.592, 917.53, 1.6, 0x888b93],
  [1, 543.185, 919.057, 1.642, 0x24262d],
  [0, 544.267, 933.328, -1.51, 0x151a25],
  [0, 544.658, 938.836, 1.606, 0x879198],
  [1, 544.778, 944.157, -1.534, 0x40424b],
  [0, 531.571, 950.962, -1.48, 0xeeeeec],
  [1, 531.874, 956.494, -1.521, 0xcccfd4],
  [0, 532.356, 961.994, 1.619, 0x982829],
  [0, 532.882, 970.027, -1.505, 0x283544],
  [0, 555.834, 943.432, 1.618, 0x773e3e],
  [1, 555.817, 946.175, -1.529, 0x878b92],
  [1, 556.538, 954.431, -1.529, 0x384349],
  [0, 557.134, 965.304, 1.645, 0x202534],
  [1, 567.715, 930.99, -1.512, 0xc7cbd0],
  [0, 568.063, 933.653, -1.53, 0xac3533],
  [0, 568.24, 939.163, 1.649, 0x242836],
  [1, 569.962, 963.754, 1.641, 0xe4e5e5],
  [0, 570.956, 977.6, 1.627, 0xe8e7e7],
];

export function bauerBays() {
  const parking = [
    [] as [number, number, number, number, number, number, Matrix4][],
    [],
  ];
  for (const [m, x, z, a, paint] of bays) {
    const { slope, height } = axlePlane(x, z, a, parkGrade);
    parking[m].push([x, z, a, 0.968, paint, height + 0.032, slope]);
  }
  return parking;
}
