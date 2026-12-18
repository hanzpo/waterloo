import type { ParkedPose } from "./types.ts";
import { lakeGrade } from "./clv-grade.ts";
import { axlePlane } from "./parking-grade.ts";

const paint = [0, 0xebeae4, 0x2d2c31, 0x304a67, 0x9e3432, 0xa8b0b5, 0xb7a18e];

export function lakeCars(lots: number[][][]): ParkedPose[][] {
  return lots.map((row) =>
    row.map(([x, z, a, finish]) => {
      const { height, slope } = axlePlane(x, z, a, lakeGrade);
      return [x, z, a, 0.966, paint[finish], height + 0.046, slope];
    }),
  );
}
