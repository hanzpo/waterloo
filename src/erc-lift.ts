import type { World } from "./world.ts";
import { installLift } from "./sch-lift.ts";
import { ercLevels } from "./erc-floor.ts";

// The same east-opening shaft is 1906, 2904 and 3904 on the three sheets.
export function installErcLift(world: World) {
  return installLift(world, {
    title: "Energy Research Centre",
    label: "ERC lift · South lobby",
    x: 85.8522,
    z: -264.9175,
    levels: ercLevels,
    names: [
      "1 · Photovoltaics and Lot L",
      "2 · Research offices",
      "3 · Solar thermal and fuel cell labs",
    ],
    indicators: ["1", "2", "3"],
  });
}
