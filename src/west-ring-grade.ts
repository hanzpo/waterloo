import { pacGrade } from "./pac-grounds.ts";
import { surveySurface } from "./survey-surface.ts";

// Local relief beside the V1 trail. The connected walks at the Club and
// PAC still have a common datum. Remove the longitudinal fall from the
// LiDAR profiles here, retaining the transverse berm and hollow.
export const villageBank = surveySurface(
  [-252, -244, -238, -235, -231, -226, -223, -218, -214, -209, -204, -199],
  [
    // z        V1 trail       road         footway       lawn
    [-276, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    // Bring the toe of the berm to the Club's brick forecourt. The
    // diagonal from (-209, -265) tracks the edge of its level landing.
    [-265, 0, 0.38, 0.3, 0.1, 0.04, 0.0, 0.15, 0.46, 0.5, 0, 0, 0],
    [-251, 0, 0.75, 0.44, 0.09, 0.08, 0.05, 0.31, 0.84, 0.89, 0.53, 0.23, 0],
    [-237, 0, 0.95, 0.33, 0.07, 0.05, 0.04, 0.26, 0.72, 1.06, 0.8, 0.36, 0],
    [-224, 0, 0.57, 0.15, 0.03, 0.05, 0.04, 0.04, 0.28, 0.91, 0.68, 0.2, 0],
    [-217, 0, 0.25, 0.1, 0.05, 0.03, 0.1, 0.04, 0.14, 0.48, 0.74, 0.26, 0],
    [
      -207, 0, -0.18, -0.11, -0.05, -0.01, 0.02, 0.08, 0.05, 0.05, 0.31, 0.22,
      0,
    ],
    [-199, 0, -0.26, -0.24, -0.22, -0.1, 0.01, 0.03, 0.06, 0.02, 0.02, 0.11, 0],
    [
      -189, 0, -0.1, -0.16, -0.21, -0.21, -0.08, 0.02, 0.03, 0.05, 0.04, 0.02,
      0,
    ],
    [-179, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
);
export function westGrade(x: number, z: number) {
  return villageBank.height(x, z) ?? pacGrade(x, z) ?? 0;
}
