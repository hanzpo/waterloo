import type { Matrix4 } from "three";
import { northGrade } from "./north-grade.ts";
import { axlePlane } from "./parking-grade.ts";

// M has its busiest banks at the south and east, R towards the
// Columbia entrance. Keep the transfer aisles and visitor loop clear.
// Only the Club bay sits outside the sloped surface, on flat pavement.
const grade = (x: number, z: number) => northGrade(x, z) ?? 0;
export function northBays() {
  const parking = [
    [],
    [] as [number, number, number, number, number, number, Matrix4][],
  ];
  for (const [m, x, z, a, paint] of [
    // R, either side of the permit reader.
    [0, -121.862, -389.432, -0.014, 0x354052],
    [1, -111.801, -389.473, 0.026, 0x823632],
    [0, -104.262, -389.666, 3.135, 0x316993],
    [1, -68.068, -389.242, 0.017, 0x3b4344],
    [0, -58.179, -389.123, 3.129, 0xe2e0dc],
    [1, -45.689, -388.916, 0.021, 0xa22e24],
    [0, -38.328, -388.831, -0.026, 0x626d77],
    [0, -30.883, -388.684, 0.016, 0xd1d3d4],
    [1, -23.823, -402.412, 1.569, 0xeae9e3],
    [0, -47.993, -401.677, 3.146, 0x9f3828],
    [0, -58.018, -407.028, -0.013, 0x4979a0],
    [1, -73.072, -401.806, -0.027, 0x363b3e],
    [0, -99.089, -407.281, 0.031, 0xac3626],
    [0, -106.61, -402.086, 3.145, 0xf3f1eb],
    [1, -86.344, -419.403, 3.12, 0x354151],
    [0, -61.21, -419.283, -0.019, 0xdedbd9],
    [0, -43.785, -419.184, 3.162, 0x586269],
    // M, side aisles and the two Health rows.
    [0, -128.126, -351.894, -0.023, 0xe6e5e0],
    [1, -74.413, -351.236, 3.151, 0x233443],
    [0, -154.773, -341.628, 1.538, 0x345a83],
    [1, -142.863, -339.176, 1.582, 0x383a3e],
    [0, -154.456, -314.389, -1.586, 0x9b3328],
    [0, -120.818, -332.101, 3.143, 0xe9e6e1],
    [1, -91.371, -337.861, -0.033, 0x313e4d],
    [0, -79.817, -332.243, -0.004, 0xccc9c5],
    [0, -68.944, -337.864, 0.022, 0x315680],
    [1, -112.796, -314.095, 3.153, 0x595652],
    [0, -102.137, -319.803, -0.021, 0xd5d6d7],
    [0, -72.654, -314.208, 3.137, 0xedeeeb],
    [1, -118.48, -298.98, 3.116, 0x325171],
    [0, -94.36, -298.859, 0.013, 0xbcc4c9],
    // University Club, second bay from the round island.
    [0, -172.929, -289.975, -0.011, 0x343337],
  ]) {
    const { slope, height } = axlePlane(x, z, a, grade);
    parking[m].push([x, z, a, 0.966, paint, height + 0.032, slope]);
  }
  return parking;
}
