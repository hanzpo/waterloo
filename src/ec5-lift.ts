import type { Peer } from "./multiplayer.ts";
import type { LiftMenu } from "./lift-trip.ts";
import type { Player } from "./motion.ts";
import type { World } from "./world.ts";
import { installLift } from "./sch-lift.ts";
import { ec5Frame, ec5Levels } from "./ec5-frame.ts";

// The paired lifts in corridor 1808 serve all four floors. Their call
// zones are separate. Only the occupied car drives the follow camera.
export function installEc5Lift(world: World) {
  const cars = [20.649, 23.16].map((u, i) => {
    const [x, z] = ec5Frame.point(u, 39.961);
    return installLift(world, {
      title: "East Campus 5",
      label: "EC5 · Lift " + (i ? 1809 : 1807),
      x,
      z,
      south: true,
      levels: ec5Levels,
      names: [
        "1 · Enterprise Theatre and Tim Hortons",
        "2 · Seminar room 2301",
        "3 · Multipurpose room 3167",
        "4 · Offices",
      ],
      indicators: ["1", "2", "3", "4"],
    });
  });
  const active = () => cars.find((car) => car.moving);
  return {
    at: (p: Player) => cars.some((car) => car.at(p)),
    call: (p: Player, ...menu: LiftMenu) =>
      cars.find((car) => car.at(p))?.call(p, ...menu),
    advance: (p: Player, dt: number) => active()?.advance(p, dt),
    cancel: () => active()?.cancel(),
    watch(peers: Peer[], dt: number) {
      for (const car of cars) car.watch(peers, dt);
    },
    get moving() {
      return !!active();
    },
    get destination() {
      return active()?.destination;
    },
    get camera() {
      return active()?.camera;
    },
  };
}
