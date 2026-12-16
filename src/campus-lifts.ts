import type { Peer } from "./multiplayer.ts";
import type { libraryLift } from "./library-lift.ts";
import type { World } from "./world.ts";
import type { Player } from "./motion.ts";
import { installEngineeringLift } from "./engineering-lift.ts";
import { installPacLift } from "./pac-lift.ts";
import { installDavisLift } from "./davis-lift.ts";
import { installEc5Lift } from "./ec5-lift.ts";
import { installEc1Lift } from "./ec1-lift.ts";
import { installEc2Lift, installEc2EastLift } from "./ec2-lift.ts";
import { installEc4Lift } from "./ec4-lift.ts";
import { installEchLift } from "./ech-lift.ts";
import { installErcLift } from "./erc-lift.ts";
import {
  installHageyLift,
  installTheatreLift,
  installLectureLift,
  installNrbLift,
  installPollockLift,
  installSouthLift,
  installTathamLift,
  installWrightLift,
} from "./sch-lift.ts";

// Install each shaft once. The game and offline walker must query the same
// cars for prompts, passenger motion, camera position and cancellation.
export function installCampusLifts(
  world: World,
  library: {
    update: (p: Player) => void;
    lift: ReturnType<typeof libraryLift>;
  },
) {
  const cars = {
    davisLift: installDavisLift(world),
    engineeringLift: installEngineeringLift(world),
    pacLift: installPacLift(world),
    southLift: installSouthLift(world),
    tathamLift: installTathamLift(world),
    wrightLift: installWrightLift(world),
    hageyLift: installHageyLift(world),
    theatreLift: installTheatreLift(world),
    lectureLift: installLectureLift(world),
    ercLift: installErcLift(world),
    nrbLift: installNrbLift(world),
    ec5Lift: installEc5Lift(world),
    ec1Lift: installEc1Lift(world),
    ec2EastLift: installEc2EastLift(world),
    ec2Lift: installEc2Lift(world),
    ec4Lift: installEc4Lift(world),
    echLift: installEchLift(world),
    pollockLift: installPollockLift(world),
    libraryLift: library.lift,
  };
  const shafts = Object.values(cars);
  return {
    cars,
    moving() {
      for (const car of shafts) if (car.moving) return car;
    },
    // Skips the lift this player is in, which follows their own ride.
    watch(peers: Peer[], dt: number) {
      for (const car of shafts) if (!car.moving) car.watch(peers, dt);
    },
    at(player: Player) {
      for (const car of shafts) if (car.at(player)) return car;
    },
  };
}
