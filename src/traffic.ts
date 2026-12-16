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
import { level } from "./graphics.ts";
import { createCar } from "./car-model.ts";
import { createBus, lfs } from "./bus-model.ts";
import { busDent } from "./bus-crush.ts";
import { asset } from "./asset.ts";
import { axlePlane } from "./parking-grade.ts";
import { groundY } from "./motion.ts";
import { weberDeck } from "./weber-bridge.ts";
import { bridgeLevel } from "./university-bridge.ts";
import { accessDistance } from "./driving.ts";
import { busActions } from "./bus-ride.ts";
import { busService } from "./bus-service.ts";
import { busShare } from "./bus-share.ts";
import { busSignals } from "./bus-crossings.ts";

import { trafficPlan } from "./traffic-plan.ts";

export { crossings, laneOffset, lane, ringRoad } from "./traffic-road.ts";
export { timetable } from "./traffic-timetable.ts";
export { trafficPlan };
export type { RoadEvent } from "./traffic-plan.ts";

const paints = [0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc];

// At the overpass the same X/Z point can be a pedestrian in the
// gallery or a pedestrian on Ring Road. A new vehicle may also inherit
// the observer's height until its first tyre samples are available.
const onOverpass = ({ x, z, y }: { x: number; z: number; y: number }) =>
  bridgeLevel(x, z, y) !== undefined;
const roadLevel = (x: number, z: number, h: number) =>
  weberDeck(x, z) ?? groundY(x, z, bridgeLevel(x, z, h) === undefined ? h : 0);

// The visible fleet. Every client runs the same timetable; yielding to
// local people only delays a vehicle until it catches up again.
export interface OptionsParts {
  mobile?: boolean;
  tone: (f: number, d: number, g?: number, wave?: string) => void;
  hit: (from: { x: number; z: number }, speed: number, side: number) => void;
  alarm: (x: number, z: number) => void;
}

// Runs when the car that a player drives hits a car of the game.
type Struck = { struck?: (car: LoopCar) => unknown };

export function roadTraffic(
  world: World,
  { mobile = false, tone, hit, alarm }: OptionsParts = {} as OptionsParts,
) {
  const plan = trafficPlan();
  const { vehicles } = plan;
  const show = mobile ? (level === "low" ? 75 : 95) : 150,
    sense = 130,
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
  const struck = new WeakMap<Player, number>();
  const people: Obstacle[] = [];
  function sound(car: LoopVehicle | Bus, d: number) {
    const g = clamp(1 - d / 75, 0, 1);
    if (!tone || g < 0.04) return;
    const [a, b] = car.kind === "bus" ? [311, 370] : [415, 494];
    tone(a, 0.42, 0.05 * g, "sawtooth");
    tone(b, 0.42, 0.04 * g, "sawtooth");
  }
  function touch(
    car: { width: number; length: number; y?: number; v: number },
    pose: Spot,
    target: Player,
    local: boolean,
  ) {
    const s = Math.sin(pose.angle),
      c = Math.cos(pose.angle);
    const dx = target.x - pose.x,
      dz = target.z - pose.z;
    const dir = car.v < 0 ? -1 : 1;
    const along = dir * (dx * s + dz * c),
      across = dx * c - dz * s;
    if (
      Math.abs(across) > car.width / 2 + 0.32 ||
      along < 0 ||
      along > car.length / 2 + 0.35
    )
      return;
    if (Math.abs((target.y ?? 0) - (car.y ?? 0)) > 1.6) return;
    const closing =
      Math.abs(car.v) - dir * ((target.vx ?? 0) * s + (target.vz ?? 0) * c);
    if (closing < 1.3) return;
    const now = performance.now();
    if (now - (struck.get(target) ?? -1e9) < 1500) return;
    struck.set(target, now);
    const side = Math.sign(across) || 1;
    const from = { x: pose.x, z: pose.z };
    if (local) hit?.(from, closing, side);
    else if (closing > 4.5) target.react?.(side, 100, from, closing);
    else target.stumble?.(side, from, 2 + closing * 0.4, false);
    alarm?.(target.x, target.z);
  }
  function update(
    dt: number,
    p: Player,
    clock: number,
    peers?: Map<number, Peer>,
  ) {
    clock ??= Date.now() / 1000;
    const pedestrians = world.group.pedestrians ?? [];
    people.length = 0;
    const close = (o: { x: number; z: number }, r = sense + 20) =>
      Math.abs(o.x - p.x) < r && Math.abs(o.z - p.z) < r;
    if (!p.ion && !p.bus && !p.car && !p.indoor && !onOverpass(p))
      people.push({
        x: p.x,
        z: p.z,
        r: 0.35,
        vx: p.vx,
        vz: p.vz,
        angle: p.angle,
        still: p.speed < 0.3,
        player: true,
      });
    for (const n of pedestrians)
      if (close(n) && !onOverpass(n))
        people.push({
          x: n.x,
          z: n.z,
          r: n.down ? 0.9 : 0.32,
          vx: Math.sin(n.angle) * n.speed,
          vz: Math.cos(n.angle) * n.speed,
          angle: n.angle,
          still: n.speed < 0.2,
        });
    for (const peer of peers?.values?.() ?? [])
      if (
        peer.zone === "world" &&
        !peer.car &&
        close(peer) &&
        !onOverpass(peer) &&
        !peer.aboard
      )
        people.push({
          x: peer.x,
          z: peer.z,
          r: 0.35,
          vx: peer.vx,
          vz: peer.vz,
          angle: peer.angle,
          still: (peer.speed ?? 0) < 0.3,
          player: true,
        });
    const fleet = world.fleet;
    for (const car of fleet?.nearby?.(p, sense + 20) ?? fleet?.cars ?? []) {
      if (!close(car)) continue;
      const s = Math.sin(car.angle),
        c = Math.cos(car.angle),
        end = car.length / 2 - 0.95,
        v = car.driver || car.loose ? (car.velocity ?? 0) : 0;
      for (const k of [-1, 0, 1])
        people.push({
          x: car.x + s * end * k,
          z: car.z + c * end * k,
          r: 0.95,
          vx: s * v,
          vz: c * v,
          car: true,
          player: !!car.driver,
        });
    }
    if (service) {
      const before = people.length;
      for (const car of vehicles) {
        if (!car.mesh?.root.visible || car.gone) continue;
        for (const f of [-1, 1]) {
          const end = f * (car.length / 2 - 0.95);
          people.push({
            x: car.x + Math.sin(car.angle) * end,
            z: car.z + Math.cos(car.angle) * end,
            y: car.y,
            r: 0.95,
            vx: Math.sin(car.angle) * car.v,
            vz: Math.cos(car.angle) * car.v,
          });
        }
      }
      service(clock, p, people);
      people.length = before;
      for (const car of nearby) {
        if (!car.line || car.x > 462 || car.x < -320 || Math.abs(car.z) > 620)
          continue;
        const vx = Math.sin(car.angle),
          vz = Math.cos(car.angle);
        for (const u of [-4.8, -2.4, 0, 2.4, 4.8])
          people.push({
            x: car.x + u * vx,
            z: car.z + u * vz,
            r: 1.3,
            car: true,
            vx: vx * car.v,
            vz: vz * car.v,
          });
      }
    }
    const range = (car: LoopVehicle) => {
      const at = plan.lane(car);
      return Math.hypot(at.x - p.x, at.z - p.z);
    };
    const events = plan.step(
      dt,
      clock,
      people,
      (car: LoopVehicle) => range(car) < sense,
      (car: LoopVehicle, u: number) => {
        if (range(car) < show + 20) return false;
        const at = car.lane.at(u);
        return Math.hypot(at.x - p.x, at.z - p.z) > show + 20 ? "snap" : true;
      },
      (car: LoopVehicle, u: number) => {
        const at = car.lane.at(u);
        return Math.hypot(at.x - p.x, at.z - p.z) > show + 20;
      },
    );
    for (let i = 0; i < vehicles.length + nearby.length; i++) {
      const car =
        i < vehicles.length ? vehicles[i] : nearby[i - vehicles.length];
      if (i >= vehicles.length && !car.line) continue;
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
      if (!seen) continue;
      if (car.kind === "bus" && car.mesh!.dents !== car.dents) {
        car.mesh!.dents = car.dents;
        car.mesh!.crush(car.dents, car.code ?? 0);
      }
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
      car.y = ground.height - mid * ground.forward + 0.02;
      Object.assign(car, {
        x: pose.x,
        z: pose.z,
        angle: pose.angle,
        slope: ground.slope,
      });
      if (car.kind === "bus") ride.rock(car, dt);
      if (car.honk! < clock) {
        car.honk = undefined;
        sound(car, d);
      }
      car.mesh!.detail?.(d, mobile);
      car.mesh!.update({
        x: pose.x,
        y: car.y,
        z: pose.z,
        angle: pose.angle,
        slope: car.slope!,
        steer: pose.steer,
        travel: car.travel,
        brake: car.brake,
        open: car.open,
      });
      if (d < solid) {
        if (car.kind === "bus") ride.solid(car, p);
        else {
          const r = car.width / 2,
            end = car.length / 2 - r,
            s = Math.sin(pose.angle),
            c = Math.cos(pose.angle);
          car.edge = world.walls
            .between(car.y - 0.38, car.y + car.height)
            .add(
              [pose.x - s * end, pose.z - c * end],
              [pose.x + s * end, pose.z + c * end],
              r,
            );
          car.edge.vehicle = true;
          car.edge.owner = car;
          car.yield ??= (closing: number) =>
            closing > 2.5 ? (update as Struck).struck?.(car) : undefined;
        }
        if (car.v > 1.3) {
          if (!p.ion && !p.bus && !p.car && !p.down && !p.indoor)
            touch(car, pose, p, true);
          for (const n of pedestrians)
            if (
              !n.down &&
              Math.abs(n.x - pose.x) < 8 &&
              Math.abs(n.z - pose.z) < 8
            )
              touch(car, pose, n, false);
        }
      }
    }
    for (const car of fleet?.moving?.() ?? fleet?.cars ?? []) {
      const v = car.velocity ?? 0;
      if ((!car.driver && !car.loose) || Math.abs(v) < 1.3 || !close(car, 12))
        continue;
      const body = { width: 1.82, length: car.length, y: car.y, v };
      if (car !== p.car && !p.ion && !p.bus && !p.car && !p.down && !p.indoor)
        touch(body, car, p, true);
      for (const n of pedestrians)
        if (!n.down && Math.abs(n.x - car.x) < 6 && Math.abs(n.z - car.z) < 6)
          touch(body, car, n, false);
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
  update.parked = (
    p: { x: number; y: number; z: number; angle: number },
    walls: Walls,
  ) => {
    let best: LoopCar | null = null,
      distance = Infinity;
    for (const car of vehicles) {
      if (car.kind !== "car" || car.gone || !car.mesh?.root.visible) continue;
      if (car.v > 2) continue;
      const d = accessDistance(p, car, walls);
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
  update.models = (sedan: CarModel, suv: CarModel) => {
    let i = 0;
    for (const car of vehicles) {
      if (car.kind !== "car") continue;
      const model = car.length > 4.7 ? suv : sedan;
      car.paint = paints[i % paints.length];
      car.label = car.length > 4.7 ? "SUV" : "sedan";
      car.mesh = createCar(
        { scene: model.scene, scenes: [model.scene, model.scenes?.[1]] },
        { length: car.length, paint: car.paint },
      );
      car.mesh.root.visible = false;
      world.group.add(car.mesh.root);
      i++;
    }
  };
  return update as typeof update &
    ReturnType<typeof busActions> & {
      // The main file sets this. It gives the player's crash to the traffic.
      struck?: (car: LoopVehicle) => Car | null | undefined;
    };
}
