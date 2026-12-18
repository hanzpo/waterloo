import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";

// The third floor changes grade twice. In 3808A two short flights are
// alongside one another. In 3812A the longer flight is parallel to the
// glazing. The two ramps run on different axes. The drawings fix the
// treads and the rests. The riser heights are fitted to the curtain wall.
export const loungeLevel = 8.361,
  nestLevel = 8.793,
  studyLevel = 9.843;
export const nestSteps = flight(
  [-27.817, loungeLevel, -156.476],
  [-26.887, nestLevel, -156.476],
  3.427,
  3,
);
export const nestRamp = flight(
  [-32.86, loungeLevel, -153.975],
  [-26.887, nestLevel, -153.975],
  1.26,
  14,
);
export const studySteps = flight(
  [-23.774, nestLevel, -158.737],
  [-23.774, studyLevel, -160.837],
  3.874,
  7,
);
export const studyRamp = flight(
  [-20.014, nestLevel, -152.611],
  [-20.014, studyLevel, -169.033],
  2.016,
  27,
  1.984,
);
export const northFlights = [nestSteps, nestRamp, studySteps, studyRamp];

// Eastern addition. Fit the 03 plate around the upper volume of 2143/4,
// the cutout over the climbing centre and the returns behind Stair A.
// These points are in campus coordinates, not the Campus Centre frame.
export const northEdge = [
  [-26.887, -159.685],
  [-30.022, -160.269],
  [-32.153, -180.854],
  [-35.157, -180.484],
  [-37.715, -182.832],
  [-41.068, -179.344],
  [-41.229, -181.083],
  [-55.683, -194.726],
  [-46.853, -204.169],
  [-53.254, -210.174],
  [-41.554, -222.441],
  [-38.965, -219.993],
  [-36.833, -222.322],
  [-24.708, -222.361],
  [-24.659, -208.803],
  [-21.702, -208.813],
  [-18.237, -175.831],
  [-18.118, -169.033],
  [-17.636, -141.746],
  [-26.887, -141.638],
];
export const studyDeck = [
  ...northEdge.slice(0, -2),
  [-21.022, -169.033],
  [-21.022, -160.837],
  [-25.711, -160.837],
  [-25.711, -159.685],
];
export const nestDeck = [
  northEdge[0],
  [-25.711, -159.685],
  [-25.711, -158.737],
  [-21.022, -158.737],
  [-21.022, -152.611],
  [-19.006, -152.611],
  [-19.006, -169.033],
  ...northEdge.slice(-3),
];
export function northLevel(x: number, z: number) {
  if (z < -159.685 && onPlan(x, z, studyDeck)) return studyLevel;
  if (x < -26.887) {
    if (z >= -154.693 && z <= -153.296) return nestRamp.surface(x + 32.86);
    if (z > -158.252 && z < -154.693) return nestSteps.surface(x + 27.817);
    return;
  }
  if (x < -21.022 && z <= -158.737 && z >= -160.837)
    return studySteps.surface(-z - 158.737);
  if (x >= -21.022 && x <= -19.006 && z <= -152.611 && z >= -169.033)
    return studyRamp.surface(-z - 152.611);
  if (onPlan(x, z, nestDeck)) return nestLevel;
  return undefined;
}
