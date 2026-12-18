import type { World } from "./world.ts";
import { pacFrame, courtPoint } from "./pac.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";
import { upperEast, pacShaft } from "./pac-east-floor.ts";
import { installLift } from "./sch-lift.ts";

export function installPacLift(world: World) {
  const [x, z] = courtPoint(...(pacShaft as [number]));
  return installLift(world, {
    title: "Physical Activities Complex",
    label: "PAC East · 1842, 2842, 3842",
    x,
    z,
    angle: pacFrame.angle + Math.PI,
    levels: [courtLevel, upperEast, galleryLevel],
    names: [
      "1 · Gyms, changing rooms and pool",
      "2 · East entrance and fitness centre",
      "3 · Warrior Zone and gallery",
    ],
    indicators: ["1", "2", "3"],
  });
}
