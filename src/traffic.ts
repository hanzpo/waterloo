import type { Car, CarModel, Spot } from "./types.ts";
import type { Peer } from "./multiplayer.ts";
import type { BusData } from "./bus-service.ts";
import type {
  Bus,
  LoopBus,
  LoopCar,
  LoopVehicle,
  Obstacle,
} from "./road-types.ts";
import { clamp } from "./scalar.ts";
import type { GLTFLoader, GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Player, Walls } from "./motion.ts";

import type { World } from "./world.ts";

import type { actorLibrary } from "./actor-library.ts";
import { vehicleRange as show } from "./scenery-fade.ts";
import { trafficDriver } from "./traffic-driver.ts";
import { createCar } from "./car-model.ts";
import { createBus, lfs } from "./bus-model.ts";
import { busDent } from "./bus-crush.ts";
import { asset } from "./asset.ts";
import { axlePlane } from "./parking-grade.ts";
import { groundY } from "./ground-height.ts";
import { weberDeck } from "./weber-bridge.ts";
import { bridgeLevel } from "./university-bridge.ts";
import { accessDistance } from "./driving.ts";
import { busActions } from "./bus-ride.ts";
import { busService } from "./bus-service.ts";
import { busShare } from "./bus-share.ts";
import { busSignals } from "./bus-crossings.ts";

import type { HitOptions } from "./traffic-hits.ts";
import { roadHits } from "./traffic-hits.ts";
import {
  addBuses,
  addCars,
  addLoop,
  addPeople,
  within,
} from "./traffic-obstacles.ts";
import { trafficPlan } from "./traffic-plan.ts";

export { crossings, laneOffset, lane, ringRoad } from "./traffic-road.ts";
export { timetable } from "./traffic-timetable.ts";
export { trafficPlan };
export type { RoadEvent } from "./traffic-plan.ts";

const roadLevel = (x: number, z: number, h: number) =>
  weberDeck(x, z) ?? groundY(x, z, bridgeLevel(x, z, h) === undefined ? h : 0);

// The visible fleet. Every client runs the same timetable; yielding to
// local people only delays a vehicle until it catches up again.
export interface OptionsParts extends HitOptions {
  mobile?: boolean;
  tone: (f: number, d: number, g?: number, wave?: string) => void;
}

// Runs when the car that a player drives hits a car of the game.
type Struck = { struck?: (car: LoopCar) => unknown };

export function roadTraffic(
  world: World,
  {
    mobile = false,
    tone,
    hit,
    alarm,
    impact,
  }: OptionsParts = {} as OptionsParts,
) {
  const plan = trafficPlan();
  const { vehicles } = plan;
  const sense = 130,
    solid = 70;
  const nearby: Bus[] = vehicles.filter((car) => car.kind === "bus");
  const share = busShare();
  let buses: Promise<void>, service: ReturnType<typeof busService> | undefined;
  function release(car: Bus) {
    if (car.edge) {
      world.walls.remove(car.edge);
      car.edge = null;
    }
    car.shell?.clear();
    car.mesh!.root.visible = false;
    car.push = car.jolt = car.dents = car.halt = car.honk = undefined;
  }
  update.loadBuses = (
    loader: GLTFLoader | { loadAsync: (path: string) => Promise<GLTF> },
    cast?: ReturnType<typeof actorLibrary>,
  ) =>
    (buses ??= Promise.all([
      loader.loadAsync(asset("/art/GRT-LFS.glb")),
      fetch(asset("/grt.json"))
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([{ scene }, data]: [GLTF, BusData | null]) => {
      let serial = 0;
      const make = () => {
        const model = createBus(scene, serial++ % 2, cast);
        model.root.visible = false;
        world.group.add(model.root);
        // The first damage is slow to work out, so do it while loading.
        if (serial === 1) {
          model.crush(
            busDent(
              undefined,
              { x: 1, z: 0, nx: -1, nz: 0, speed: 20 },
              { body: lfs.width / 2, end: lfs.length / 2 },
            ),
            0,
          );
          while (model.reshape());
          model.crush();
        }
        return model;
      };
      if (data) {
        service = busService(
          data,
          nearby,
          make,
          release,
          busSignals(world.track),
          share,
        );
        if (
          data.lines.some((line) => line.calls.some((call) => call[2] === 30))
        ) {
          // The city block continues off Ring Road through the terminal.
          // The short loop remains available when the street feed is missing.
          for (const car of nearby)
            vehicles.splice(vehicles.indexOf(car as LoopBus), 1);
          nearby.length = 0;
        }
      }
      for (const car of nearby) car.mesh = make();
    }));
  const touch = roadHits({ hit, alarm, impact });
  const people: Obstacle[] = [];
  function sound(car: LoopVehicle | Bus, d: number) {
    const g = clamp(1 - d / 75, 0, 1);
    if (!tone || g < 0.04) return;
    const [a, b] = car.kind === "bus" ? [311, 370] : [415, 494];
    tone(a, 0.42, 0.05 * g, "sawtooth");
    tone(b, 0.42, 0.04 * g, "sawtooth");
  }
  // Put the body of a vehicle where it now stands on the road.
  function seat(car: LoopVehicle | Bus, pose: Spot, p: Player) {
    // The front overhang is shorter than the engine overhang. Sample the
    // actual axle midpoint, then bring the datum back to the body centre.
    const mid = (car.front + car.rear) / 2;
    const ground = axlePlane(
      pose.x + Math.sin(pose.angle) * mid,
      pose.z + Math.cos(pose.angle) * mid,
      pose.angle,
      roadLevel,
      (car.front - car.rear) / 2,
      car.y ?? (car.line ? 0 : p.y),
    );
    car.x = pose.x;
    car.y = ground.height - mid * ground.forward + 0.02;
    car.z = pose.z;
    car.angle = pose.angle;
    car.slope = ground.slope;
  }
  function wall(car: LoopCar) {
    const r = car.width / 2,
      end = car.length / 2 - r,
      s = Math.sin(car.angle),
      c = Math.cos(car.angle);
    const edge = (car.edge = world.walls
      .between(car.y! - 0.38, car.y! + car.height)
      .add(
        [car.x - s * end, car.z - c * end],
        [car.x + s * end, car.z + c * end],
        r,
      ));
    edge.vehicle = true;
    edge.owner = car;
    car.yield ??= (closing: number) =>
      closing > 2.5 ? (update as Struck).struck?.(car) : undefined;
  }
  const onFoot = (p: Player) => !p.ion && !p.bus && !p.car && !p.down;
  function strike(
    body: Parameters<typeof touch>[0],
    pose: Spot,
    p: Player,
    pedestrians: Player[],
    reach: number,
  ) {
    if (onFoot(p)) touch(body, pose, p, "self");
    for (const n of pedestrians)
      if (!n.down && within(n, pose, reach)) touch(body, pose, n, "walker");
  }
  function present(
    car: LoopVehicle | Bus,
    dt: number,
    p: Player,
    clock: number,
    pedestrians: Player[],
  ) {
    if (car.line) ride.slide(car, dt);
    const pose = car.line ? car : plan.pose(car);
    const d = p.bus?.car === car ? 0 : Math.hypot(pose.x - p.x, pose.z - p.z);
    car.range = d;
    const seen = d < show && !!car.mesh && !car.gone;
    if (car.mesh) car.mesh.root.visible = seen;
    if (car.edge) {
      world.walls.remove(car.edge);
      car.edge = null;
    }
    if (!seen || d >= solid) car.shell?.clear();
    if (!seen) return;
    if (car.kind === "bus" && car.mesh!.dents !== car.dents) {
      car.mesh!.dents = car.dents;
      car.mesh!.crush(car.dents, car.code ?? 0);
    }
    seat(car, pose, p);
    if (car.kind === "bus") ride.rock(car, dt);
    if (car.honk! < clock) {
      car.honk = undefined;
      sound(car, d);
    }
    car.mesh!.detail?.(d, mobile);
    car.mesh!.update({
      x: car.x,
      y: car.y!,
      z: car.z,
      angle: car.angle,
      slope: car.slope!,
      steer: pose.steer,
      travel: car.travel,
      brake: car.brake,
      lamps: car.kind === "car",
      open: car.open,
    });
    if (d >= solid) return;
    if (car.kind === "bus") ride.solid(car, p);
    else wall(car);
    if (car.v > 1.3) strike(car, pose, p, pedestrians, 8);
  }
  function update(
    dt: number,
    p: Player,
    clock: number,
    peers?: Map<number, Peer>,
  ) {
    clock ??= Date.now() / 1000;
    const pedestrians = world.group.pedestrians ?? [];
    const { fleet } = world;
    people.length = 0;
    addPeople(people, p, pedestrians, peers, sense + 20);
    addCars(people, p, fleet, sense + 20, sense + 20);
    if (service) {
      const before = people.length;
      addLoop(people, vehicles);
      service(clock, p, people);
      people.length = before;
      addBuses(people, nearby);
    }
    const range = (car: LoopVehicle) => {
      const at = plan.lane(car);
      return Math.hypot(at.x - p.x, at.z - p.z);
    };
    const unseen = (car: LoopVehicle, u: number) => {
      const at = car.lane.at(u);
      return Math.hypot(at.x - p.x, at.z - p.z) > show + 20;
    };
    const events = plan.step(
      dt,
      clock,
      people,
      (car) => range(car) < sense,
      (car, u) =>
        range(car) < show + 20 ? false : unseen(car, u) ? "snap" : true,
      unseen,
    );
    for (const car of vehicles) present(car, dt, p, clock, pedestrians);
    for (const car of nearby)
      if (car.line) present(car, dt, p, clock, pedestrians);
    for (const car of fleet?.moving?.() ?? fleet?.cars ?? []) {
      const v = car.velocity ?? 0;
      if (
        (!car.driver && !car.loose) ||
        Math.abs(v) < 1.3 ||
        !within(car, p, 12)
      )
        continue;
      const body = { width: 1.82, length: car.length, y: car.y, v };
      strike(body, car, p, pedestrians, 6);
      // The other player's game owns the fall. The driver hears contact now.
      if (car === p.car && peers) {
        for (const peer of peers.values()) {
          if (
            peer.zone !== "world" ||
            peer.car ||
            peer.aboard ||
            peer.state === "down" ||
            !within(peer, car, 6)
          )
            continue;
          touch(body, car, peer, "peer");
        }
      }
    }
    for (const e of events)
      if (e.type === "horn") sound(e.car, e.car.range ?? Infinity);
    return events;
  }
  // Everything on the road that a person can be thrown against.
  update.obstacles = function* () {
    for (const car of vehicles)
      if (car.mesh?.root.visible && !car.gone) yield car;
    for (const car of nearby) if (car.line && car.mesh?.root.visible) yield car;
  };
  update.beside = (
    p: { x: number; y: number; z: number; angle: number },
    walls: Walls,
  ) => {
    let best: LoopCar | null = null,
      distance = Infinity;
    for (const car of vehicles) {
      if (car.kind !== "car" || car.gone || !car.mesh?.root.visible) continue;
      const d = accessDistance(p, car, walls, car.v);
      if (d < distance) {
        best = car;
        distance = d;
      }
    }
    return best;
  };
  update.take = (car: LoopVehicle) => {
    car.gone = true;
    car.v = 0;
    car.stuck = 0;
    car.mesh!.root.visible = false;
    if (car.edge) world.walls.remove(car.edge);
    car.edge = null;
  };
  update.plan = plan;
  update.share = share;
  update.report = (p: Player, clock: number) =>
    share.report(nearby, clock, p.bus?.car);
  const ride = busActions(plan, nearby, world.walls);
  Object.assign(update, ride);
  update.routes = () => service?.routes;
  update.label = (player: Player) =>
    ride.label(player) ?? service?.label(player);
  update.models = (
    sedan: CarModel,
    suv: CarModel,
    cast: ReturnType<typeof actorLibrary>,
  ) => {
    for (const car of vehicles) {
      if (car.kind !== "car") continue;
      const model = car.label === "SUV" ? suv : sedan;
      car.mesh = createCar(
        model,
        { length: car.length, paint: car.paint },
        trafficDriver(cast, car.id),
      );
      car.mesh.root.visible = false;
      world.group.add(car.mesh.root);
    }
  };
  return update as typeof update &
    ReturnType<typeof busActions> & {
      // The main file sets this. It gives the player's crash to the traffic.
      struck?: (car: LoopVehicle) => Car | null | undefined;
    };
}
