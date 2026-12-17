import type { World } from "./world.ts";
import { installLift } from "./sch-lift.ts";
import { ec4Frame, ec4Levels } from "./ec4-frame.ts";

// The public stair wraps three sides of 1803. The opening faces 1802.
export function installEc4Lift(world: World) {
  const [x, z] = ec4Frame.point(38.89, 10.849);
  return installLift(world, {
    title: "East Campus 4",
    label: "EC4 lift · 1803",
    x,
    z,
    angle: ec4Frame.angle,
    north: true,
    levels: ec4Levels,
    names: ["1 · Lobby and seminar room 1104", "2 · Boardroom 2101A"],
    indicators: ["1", "2"],
  });
}
