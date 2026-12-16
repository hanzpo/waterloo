import type { World } from "./world.ts";
import { installLift } from "./sch-lift.ts";
import { ec2Frame, ec2Levels } from "./ec2-floor.ts";
import { liftDoors } from "./ec2-plan.ts";

// Both cabs open on the diagonal across from the curved glass lobby.
function atriumLift(world: World, index: number) {
  const [x, z] = ec2Frame.point(...(liftDoors[index] as [number]));
  return installLift(world, {
    title: "East Campus 2",
    label: "EC2 lift · " + (index ? "1803" : "1804"),
    x,
    z,
    angle: ec2Frame.angle + Math.PI / 4,
    levels: ec2Levels,
    names: [
      "1 · Lobby and Millennium",
      "2 · Space Planning",
      "3 · Offices",
      "4 · Institutional Analysis & Planning",
    ],
    indicators: ["1", "2", "3", "4"],
  });
}
export const installEc2Lift = (world: World) => atriumLift(world, 0);
export const installEc2EastLift = (world: World) => atriumLift(world, 1);
