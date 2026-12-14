import { installEngineeringLift } from "./engineering-lift.js";
import { installPacLift } from "./pac-lift.js";
import { installDavisLift } from "./davis-lift.js";
import { installEc5Lift } from "./ec5-lift.js";
import { installEc1Lift } from "./ec1-lift.js";
import { installEc2Lift, installEc2EastLift } from "./ec2-lift.js";
import { installEc4Lift } from "./ec4-lift.js";
import { installEchLift } from "./ech-lift.js";
import { installErcLift } from "./erc-lift.js";
import {
  installHageyLift,
  installTheatreLift,
  installLectureLift,
  installNrbLift,
  installPollockLift,
  installSouthLift,
  installTathamLift,
  installWrightLift,
} from "./sch-lift.js";

// Install each shaft once. The game and offline walker must query the same
// cars for prompts, passenger motion, camera position and cancellation.
export function installCampusLifts(world, library) {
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
    at(player) {
      for (const car of shafts) if (car.at(player)) return car;
    },
  };
}
