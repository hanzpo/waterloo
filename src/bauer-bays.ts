import type { Matrix4 } from "three";
import { parkGrade } from "./park-grade.ts";
import { axlePlane } from "./parking-grade.ts";

type Pose = [number, number, number, number, number, number, Matrix4];

export function parkCars(bays: number[][]) {
  const parking: Pose[][] = [[], []];
  for (const [m, x, z, a, paint] of bays) {
    const { slope, height } = axlePlane(x, z, a, parkGrade);
    parking[m].push([x, z, a, 0.968, paint, height + 0.032, slope]);
  }
  return parking;
}
