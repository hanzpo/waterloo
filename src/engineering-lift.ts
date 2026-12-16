import type { World } from "./world.ts";
import { levels, rotation, station } from "./engineering-axes.ts";
import { installLift } from "./sch-lift.ts";

// Western passenger car. The level 7 lobby wall steps back a little,
// but the landing tracks run on the same axis as the lower six.
export function installEngineeringLift(world: World) {
  const [x, z] = station(723.54, 688.86);
  return installLift(world, {
    title: "Pearl Sullivan Engineering",
    label: "E7 passenger lift · 1843–7843",
    x,
    z,
    angle: rotation + Math.PI / 2,
    levels,
    names: [
      "1 · Atrium, RoboHub and C&D",
      "2 · Conrad School and event space",
      "3 · Lecture halls and E6 bridge",
      "4 · 4043, 4053 and 4417",
      "5 · 5343 and 5353",
      "6 · Offices and E5 bridge",
      "7 · Faculty Hall and Dean’s office",
    ],
    indicators: ["1", "2", "3", "4", "5", "6", "7"],
  });
}
