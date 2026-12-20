import type { Car, CarModel, ParkedPose, Spot } from "./types.ts";
import type { Blow, Parked } from "./protocol.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { rest } from "./car-contact.ts";
import {
  accessDistance,
  alight,
  atRest,
  carPoint,
  clearRoad,
  drive,
  meet,
  parkCollider,
  strike,
} from "./driving.ts";
import { carDamage, type GarageEvents } from "./garage-damage.ts";
import {
  advance,
  exitSpot,
  freeDriver,
  getIn,
  getOut,
  poseDriver,
  reported,
  seatDriver,
} from "./garage-entry.ts";
import { carLooks } from "./garage-looks.ts";
import { trace } from "./garage-remote.ts";
import { Player, delta } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { carReturn, states } from "./session.ts";
import { afloat, isFlooded, isSunk, wheelY } from "./afloat.ts";
import { draught, waterAt } from "./water.ts";
import { vehicleGrid } from "./vehicle-grid.ts";
import { rareCars } from "./rare-cars.ts";
import { paintOf, tuneOf, type Style } from "./car-mods.ts";
import { kindOf } from "./spare-cars.ts";

const still = { x: 0, y: 0, run: false, brake: true };
const limp = { x: 0, y: 0, brake: true, locked: true };
// Brakes and pedals do nothing in deep water.
const adrift = { x: 0, y: 0 };

// A car of the game that a player takes or hits.
type Target = Pick<Car, "x" | "z" | "angle"> & {
  y?: number | undefined;
  label?: string;
  paint?: number;
  v?: number;
};
type Others = { x: number; z: number }[];

const busy = (p: Player) =>
  p.board ||
  p.ion ||
  p.bus ||
  p.tap ||
  p.seated ||
  p.action ||
  p.speed > 3 ||
  p.swimming ||
  p.air ||
  p.hop ||
  p.down;

// Where a car stands once nothing moves it any more.
function settled(
  car: Car,
  { x, y, z, angle }: { x: number; y: number; z: number; angle: number },
) {
  const at = rest(
    {
      x,
      y,
      z,
      angle,
      length: car.length,
      clearance: car.clearance,
      wheelbase: car.wheelbase ?? 2.75,
      ...(car.spec && { spec: car.spec, mesh: car.mesh }),
    },
    wheelY,
  );
  return { x, y: at.y, z, angle, slope: at.slope };
}

function follow(p: Player, car: Car) {
  p.x = car.x;
  p.z = car.z;
  p.y = car.y;
  p.angle = car.angle;
  const { velocity: u, slide: v = 0 } = car;
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle);
  p.speed = Math.hypot(u, v);
  p.vx = s * u + c * v;
  p.vz = c * u - s * v;
}

// Every parked car of the map and who has it. A car is in one of four places:
// parked, loose after a hit, with a driver, or held by someone out of sight.
// `park`, `shunt`, `take` and `hide` move it there. Keep parked cars in their
// original instanced sets even if someone leaves a car on the other side of
// campus. Only drivers need a separate scene with articulated wheels,
// transparent panes and furnishings.
export function garage(
  world: World,
  material: T.MeshStandardMaterial,
  mobile = false,
) {
  const { walls, group } = world;
  const cars: Car[] = [],
    parked = vehicleGrid<Car>(),
    active = new Set<Car>(),
    loose = new Map<Car, { t: number; still: number; sent: number }>(),
    // Cars that are not in their own bay.
    moved = new Set<Car>(),
    // What the server said about a car before the cars were there.
    waiting = new Map<number, Parked | null>(),
    // Cars that a driver of the game is bringing to their owner.
    brought = new Set<Car>();
  const on: GarageEvents = {
    dent() {},
    shunt() {},
    hit() {},
    crash() {},
    damaged() {},
    sunk() {},
  };
  const looks = carLooks(group, material, mobile, cars, parked, active),
    damage = carDamage(on);

  function register(
    model: CarModel,
    poses: ParkedPose[],
    length: number,
    batch: T.Group,
    spare = false,
  ) {
    const part = batch.children[0] as T.InstancedMesh,
      placement = new T.Matrix4();
    const layout = model.scenes?.[2]?.userData.layout;
    const spec = rareCars.find((s) => s.layout === layout);
    // Keep the exact glTF floor offset and scale for a round trip to
    // the parked batch, independent of the driver's suspension.
    for (let i = 0; i < poses.length; i++) {
      const [x, z, angle, scale = 1, paint, y = 0.033, slope] = poses[i];
      const origin = { x, y, z, angle, slope };
      const base = new T.Matrix4().makeRotationY(angle);
      if (slope) base.premultiply(slope);
      base.setPosition(x, y, z).invert();
      part.getMatrixAt(i, placement);
      const car = {
        id: cars.length,
        index: i,
        model,
        batch,
        paint,
        stock: paint,
        length: length * scale,
        origin,
        base: base.multiply(placement),
        clearance: Math.max(0.018, Math.min(0.046, y - groundY(x, z, y))),
        spec,
        spare,
        label: spec?.label ?? (layout === "suv" ? "SUV" : "sedan"),
        ...origin,
      } as Car;
      fence(car);
      car.shunt = () => shunt(car);
      cars.push(car);
      parked.add(car);
    }
  }
  function finish() {
    looks.finish();
    for (const car of cars) if (car.spare) hide(car);
    for (const [id, packet] of waiting)
      if (packet) parkAt(packet);
      else hold(id);
    waiting.clear();
  }

  // The wall around a car that stands or that others can run into.
  function unfence(car: Car) {
    if (car.edge) walls.remove(car.edge);
    car.edge = null;
  }
  function fence(car: Car) {
    unfence(car);
    // Swimmers pass over a car on the bed.
    if (!isSunk(car)) car.edge = parkCollider(walls, car);
  }

  function park(car: Car, resting?: Spot & { slope?: T.Matrix4 }) {
    if (!resting && car.body && !car.body.calm) resting = settled(car, car);
    settleDown(car);
    Object.assign(car, atRest, {
      rig: null,
      body: null,
      velocity: 0,
      steer: 0,
      gear: 1,
      brake: false,
      reverse: false,
    });
    vacate(car);
    car.held = false;
    if (resting) Object.assign(car, resting);
    car.soak = 0;
    if (resting === car.origin) {
      moved.delete(car);
      damage.repair(car);
      looks.mend(car);
      if (car.spare) {
        dress(car.id, null);
        return hide(car);
      }
    } else {
      moved.add(car);
      car.left = Date.now();
    }
    fence(car);
    parked.add(car);
    looks.park(car);
  }
  function shunt(car: Car) {
    if (loose.has(car) || car.driver || car.held) return;
    looks.lift(car);
    Object.assign(car, atRest, {
      rig: car.mesh,
      wheelbase: car.mesh.wheelbase,
      slide: car.slide ?? 0,
      yaw: car.yaw ?? 0,
      velocity: car.velocity ?? 0,
      steer: 0,
      travel: car.travel ?? 0,
      shift: 0,
      skid: 1,
      body: null,
      loose: true,
    });
    loose.set(car, { t: 0, still: 0, sent: -Infinity });
  }
  function settleDown(car: Car) {
    if (loose.delete(car)) car.loose = false;
  }
  function take(car: Car, driver: Player) {
    settleDown(car);
    unfence(car);
    looks.drive(car);
    Object.assign(car, {
      shunt: null,
      wheelbase: car.mesh.wheelbase,
      travel: car.travel ?? 0,
      velocity: 0,
      slide: undefined,
      steer: 0,
      shift: 0,
      cog: 1,
      gear: 1,
      brake: true,
      reverse: false,
    });
    seatDriver(car, driver);
    parked.remove(car);
    active.add(car);
  }
  function vacate(car: Car) {
    if (!car.driver) return;
    brought.delete(car);
    active.delete(car);
    car.shunt = () => shunt(car);
    looks.empty(car);
    freeDriver(car, car.driver);
  }
  function hide(car: Car) {
    settleDown(car);
    looks.hide(car);
    unfence(car);
    parked.remove(car);
  }
  // Someone has this car, here or out of sight. Out of sight it must not
  // stand in its bay as well.
  function hold(id: number) {
    const car = cars[id];
    if (!looks.ready()) return void waiting.set(id, null);
    if (!car) return;
    car.held = true;
    moved.add(car);
    car.left = Date.now();
    if (!car.driver) hide(car);
  }
  function release(p: Player) {
    const { car } = p;
    if (!car) return;
    if (!car.held) return park(car);
    vacate(car);
    hide(car);
  }

  function nearest(p: Player) {
    if (busy(p) || !looks.ready()) return;
    let selected: Car | undefined,
      distance = Infinity;
    for (const car of parked.near(p)) {
      if (car.loose || car.locked || isFlooded(car) || isSunk(car)) continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  // Another player's car can be taken while it is stopped. Their own
  // game puts them out when the server passes the request on.
  function held(p: Player) {
    if (busy(p)) return;
    let selected: Car | undefined,
      distance = Infinity;
    for (const car of active) {
      if (
        car.driver === p ||
        car.entry ||
        car.locked ||
        Math.abs(car.velocity ?? 0) > 2
      )
        continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  function enter(p: Player, car: Car) {
    if (
      !car ||
      car.driver ||
      busy(p) ||
      !Number.isFinite(accessDistance(p, car, walls))
    )
      return false;
    const start = { x: p.x, z: p.z, angle: p.angle };
    take(car, p);
    getIn(car, start);
    follow(p, car);
    // The sitting pose has its own continuous blend. Older rooms only
    // know the base on-foot and scooter cycles and reject unknown codes.
    p.change(states.includes("drive") ? "drive" : "idle");
    sync(car);
    return true;
  }
  function leave(p: Player, travel = false) {
    const { car } = p;
    if (!car) return false;
    if (!travel && isFlooded(car)) {
      swimOut(p, car);
      return true;
    }
    if (!travel) {
      if (car.entry || p.speed > 0.45 || car.body?.air) return false;
      const end = exitSpot(car, walls);
      if (end) return getOut(car, end);
    }
    const spot = alight(car, walls);
    if (!spot && !travel) return false;
    stepOut(p, car, spot ?? p);
    return true;
  }
  function stepOut(p: Player, car: Car, { x, z, angle, y }: Spot) {
    park(car);
    p.place(x, z, angle, y);
  }
  // Out through the window. The car goes down without its driver.
  function swimOut(p: Player, car: Car) {
    const { x, y, z, angle, slope, soak } = car;
    const side = carPoint(car, 1.5, 0.2);
    park(car, { x, y, z, angle, slope });
    car.soak = soak;
    shunt(car);
    p.place(side.x, side.z, angle, y);
    const water = waterAt(p.x, p.z, y);
    if (water) p.y = Math.max(water.bed, water.top - draught(0));
  }
  function snatch(p: Player, car: Car) {
    if (!car || car.driver === p) return false;
    if (car.driver) park(car);
    return enter(p, car);
  }

  function step(
    p: Player,
    input: { x: number; y: number; brake?: boolean },
    dt: number,
  ) {
    p.time += dt;
    const car = p.car!;
    const ground = afloat(car, dt);
    drive(
      car,
      isFlooded(car) ? adrift : car.entry ? still : input,
      walls,
      dt,
      ground,
    );
    follow(p, car);
    if (isSunk(car) && isFlooded(car)) {
      swimOut(p, car);
      on.sunk();
      return;
    }
    // Something can push the car while the driver gets out.
    const end = advance(car, dt);
    if (end) stepOut(p, car, exitSpot(car, walls) ?? alight(car, walls) ?? end);
  }
  function sync(car: Car, range = 0) {
    looks.driven(car, range);
    poseDriver(car);
  }
  function remote(
    p: Player,
    id: number,
    steer: number,
    flags: number,
    range: number,
  ) {
    const car = cars[id];
    if (p.car && p.car !== car) release(p);
    if (!car || (car.driver && car.driver !== p)) return false;
    const fresh = !car.driver;
    if (fresh) take(car, p);
    reported(car, fresh, flags);
    const now = performance.now();
    const gap = Math.min(0.1, (now - (car.clock ?? now)) / 1000);
    car.clock = now;
    advance(car, gap);
    if (trace(car, p, steer, flags, gap)) fence(car);
    sync(car, range);
    return car.mesh.cabin.visible;
  }

  // Moves the parked cars that were hit, and lets other cars run into the
  // one this player drives.
  function roll(dt: number, p: Player) {
    for (const [car, state] of loose) {
      unfence(car);
      const ground = afloat(car, dt);
      drive(car, isFlooded(car) ? adrift : limp, walls, dt, ground);
      fence(car);
      parked.add(car);
      state.t += dt;
      const going =
        Math.hypot(car.velocity, car.slide) + Math.abs(car.yaw) > 0.06;
      state.still = going || car.body?.calm === false ? 0 : state.still + dt;
      if (state.still > 0.2 || state.t > 15) {
        damage.feel(car, false);
        park(car, settled(car, car));
        on.shunt(car);
      }
    }
    // This game decides the crashes of its player's car and of a car that
    // its driver brings.
    for (const own of [p?.car, ...brought]) {
      if (!own) continue;
      for (const set of [active, loose.keys()])
        for (const car of set)
          if (
            car !== own &&
            Math.abs(car.x - own.x) < 7 &&
            Math.abs(car.z - own.z) < 7
          )
            meet(own, car);
      damage.feel(own, own === p?.car);
    }
    for (const car of loose.keys()) damage.feel(car, false);
  }
  function stage(eye: T.Vector3, now: number) {
    if (!looks.ready()) return;
    looks.stage(eye, now);
    for (const [car, state] of loose)
      if (now - state.sent > 200) {
        state.sent = now;
        on.shunt(car);
      }
    damage.share(now);
  }
  function* moving() {
    yield* active;
    yield* loose.keys();
  }
  // Cars that someone left away from their bays, such as in a street.
  const strays = () => moved.values();

  function parkAt(packet: Parked) {
    const [id, x, z, angle, y, age = 0] = packet;
    if (!looks.ready()) return void waiting.set(id, packet);
    const car = cars[id];
    if (!car || loose.has(car) || brought.has(car)) return;
    const was =
      !car.driver &&
      !car.held &&
      Math.hypot(car.x - x, car.z - z) < 8 &&
      looks.inView(x, z) &&
      looks.drawn(car);
    car.offset = null;
    park(car, settled(car, { x, y, z, angle }));
    car.left = Date.now() - age * 1000;
    if (!was) return;
    const offset = {
      x: was.x - car.x,
      y: was.y - car.y,
      z: was.z - car.z,
      angle: delta(car.angle, was.angle),
    };
    if (Math.hypot(offset.x, offset.z) + Math.abs(offset.angle) >= 0.02)
      looks.glide(car, offset);
  }
  // Taking a car out of traffic swaps it for a matching parked car that
  // nobody can see. Its bay refills later like any other taken car.
  function spare(p: Player, target: Target, others: Others, sight: number) {
    let pick: Car | null = null;
    for (const car of cars) {
      if (car.driver || car.held || car.loose || moved.has(car)) continue;
      if (car.spare || car.label !== target.label) continue;
      if (Math.hypot(car.x - p.x, car.z - p.z) < sight) continue;
      if (others.some((o) => Math.hypot(car.x - o.x, car.z - o.z) < sight))
        continue;
      pick = car;
      if (car.paint === target.paint) break;
    }
    if (!pick) return null;
    const { x, z, angle } = target;
    const y = groundY(x, z, target.y) + pick.clearance;
    park(pick, settled(pick, { x, y, z, angle }));
    return pick;
  }
  // A crash with a car in traffic does the same, and leaves it in the road
  // at the speed it had.
  function swap(p: Player, target: Target, others: Others = [], sight = 220) {
    const pick = spare(p, target, others, sight);
    if (pick) pick.velocity = target.v ?? 0;
    return pick;
  }
  function hijack(p: Player, target: Target, others: Others = [], sight = 220) {
    const pick = spare(p, target, others, sight);
    if (!pick) return null;
    if (enter(p, pick)) return pick;
    park(pick, pick.origin);
    return null;
  }
  // A car someone drove off goes back to its own bay a while after it was
  // left, once neither place is in view and nothing stands in the bay.
  function restock(p: Player, now = Date.now(), sight = mobile ? 110 : 160) {
    for (const car of moved) {
      if (car.driver || now - car.left < carReturn * 1000) continue;
      const home = car.origin;
      if (
        Math.hypot(car.x - p.x, car.z - p.z) < sight ||
        Math.hypot(home.x - p.x, home.z - p.z) < sight ||
        !clearRoad({ ...home, length: car.length }, walls, car.edge)
      )
        continue;
      park(car, home);
    }
  }
  // An owned car in its owner's paint and parts.
  function dress(id: number, style: Style | null) {
    const car = cars[id];
    if (!car?.spare) return;
    if (style) car.style = style;
    else delete car.style;
    if (!style) car.locked = false;
    car.paint = style ? paintOf(kindOf(id), style) : car.stock!;
    car.tune = tuneOf(style);
    car.batch.userData.setPaint?.(car.index, car.paint);
    if (!car.driver) looks.refresh(car);
  }
  // A driver of the game brings a car. It starts at the wheel, out of sight.
  function bring(driver: Player, id: number, at: Spot & { y: number }) {
    const car = cars[id];
    if (!car || car.driver || loose.has(car) || !looks.ready()) return null;
    park(car, settled(car, at));
    take(car, driver);
    follow(driver, car);
    driver.change(states.includes("drive") ? "drive" : "idle");
    brought.add(car);
    sync(car);
    return car;
  }
  function goHome(id: number) {
    if (!looks.ready()) waiting.delete(id);
    else if (cars[id]) park(cars[id], cars[id].origin);
  }
  // Every car back in its bay, except the one this player is driving.
  function reset(p: Player) {
    waiting.clear();
    for (const car of cars)
      if (car !== p.car && (car.held || car.driver || moved.has(car)))
        park(car, car.origin);
    if (p.car?.dents) damage.marked.add(p.car);
  }
  return {
    cars,
    active,
    *nearby(p: { x: number; z: number }, radius: number) {
      yield* parked.near(p, radius);
      yield* active;
    },
    register,
    finish,
    stage,
    cabins: looks.group,
    nearest,
    enter,
    leave,
    step,
    sync,
    remote,
    parkAt,
    restock,
    hijack,
    held,
    snatch,
    reset,
    release,
    hold,
    goHome,
    dress,
    bring,
    roll,
    moving,
    strays,
    swap,
    setDents(id: number, list: number[], quiet: boolean) {
      if (cars[id]) damage.reported(cars[id], list, quiet);
    },
    struck(car: Car, by: number, at: Blow) {
      if (car) strike(car, at, cars[by]);
    },
    on,
  };
}
