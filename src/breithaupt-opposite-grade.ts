import { landingGrade, porch } from "./breithaupt-north-homes.ts";

export const buffPorch = porch(
  3116.7,
  3271.7,
  3.1,
  0.1,
  0,
  3.1,
  -1.93,
  0.08,
  1.54,
  1.42,
  2,
);
export const sidingSteps = porch(
  3133.1,
  3275,
  5.3,
  0.3,
  0.57,
  2.65,
  -0.02,
  0.83,
  1.61,
  1.69,
  3,
);
const landings = [buffPorch, sidingSteps];

export function oppositeGrade(x: number, z: number) {
  return landingGrade(x, z, landings);
}

export function oppositeWalls(lines: number[][]) {
  for (const e of lines) {
    if (
      Math.abs(e[0] - 3119.8) > 0.02 ||
      Math.abs(e[1] - 3271.8) > 0.02 ||
      Math.abs(e[2] - 3116.7) > 0.02
    )
      continue;
    e[5] = 2.8;
    e[6] = 3.11;
  }
}
