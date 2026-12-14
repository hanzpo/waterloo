import { installLift } from "./sch-lift.js";
import { echFrame, echPoint } from "./ech-frame.js";
import { footprints } from "./ech-plan.js";

// Lift 1503A/2508 opens east on the west studio corridor. The
// Phillip Street studios have a separate, lower, upper-floor datum.
export function installEchLift(world) {
  const [x, z] = echPoint(337, 543.5);
  return installLift(world, {
    title: "East Campus Hall",
    label: "ECH lift · 1503A, 2508",
    x,
    z,
    angle: echFrame.angle,
    levels: [footprints[0][0], footprints[1][0]],
    names: ["1 · Fine Arts and galleries", "2 · Graduate studios"],
    indicators: ["1", "2"],
  });
}
