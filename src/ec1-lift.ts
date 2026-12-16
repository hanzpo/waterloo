import type { World } from "./world.ts";
import { installLift } from "./sch-lift.ts";
import { ec1Frame, ec1Point } from "./ec1-frame.ts";
import { levels } from "./ec1-plan.ts";

export function installEc1Lift(world: World) {
  const [x, z] = ec1Point(775, 343);
  return installLift(world, {
    title: "East Campus 1",
    label: "EC1 lift · Entrance lobby",
    x,
    z,
    south: true,
    angle: ec1Frame.angle,
    levels,
    names: [
      "1 · Human Resources and Games Institute",
      "2 · WIL and Advancement",
    ],
    indicators: ["1", "2"],
  });
}
