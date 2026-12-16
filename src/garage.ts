import { clamp } from "./scalar.ts";
import type { SceneMesh, Car } from "./types.ts";
import type { World } from "./world.ts";
import { vehicleGrid } from "./vehicle-grid.ts";
import { carReturn, states } from "./session.ts";
import * as T from "three";
import { createCar } from "./car-model.ts";
import { maxSteer, seatLayout } from "./car-layout.ts";
import {
  accessDistance,
  alight,
  drive,
  meet,
  parkCollider,
  strike,
} from "./driving.ts";
import { dent, wear } from "./car-damage.ts";
import { Player, delta, groundY } from "./motion.ts";
import { entryLength, entryPose, entrySpots } from "./car-entry.ts";
import { stepY } from "./stair-steps.ts";
import { rest, settle, stance, touch } from "./car-contact.ts";
import { showroom } from "./car-showroom.ts";

// Keep parked cars in their original instanced sets even if someone
// leaves a car on the other side of campus. Only drivers need a separate
// scene with articulated wheels, transparent panes and furnishings.
interface PoseState {
  yaw?: any;
  x?: any;
  y?: any;
  z?: any;
  seat?: any;
  speed?: any;
  reach?: any;
  steps?: any;
}

interface CarState {
  x: number | T.Matrix4;
  y: number | T.Matrix4;
  z: number | T.Matrix4;
  angle: number | T.Matrix4;
  slope: number | T.Matrix4;
  id: number;
  index: number;
  model: any;
  batch: T.Group;
  paint: number | T.Matrix4;
  length: number;
  origin: {
    x: number | T.Matrix4;
    y: number | T.Matrix4;
    z: number | T.Matrix4;
    angle: number | T.Matrix4;
    slope: number | T.Matrix4;
  };
  base: T.Matrix4;
  clearance: number;
  label: string;
  edge?: {
    x: any;
    z: any;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  };
  shunt?: () => void;
}

export function garage(
  world: World,
  material: T.MeshStandardMaterial,
  mobile = false,
) {
  const cars: any[] = [];
  const parked = vehicleGrid();
  const { walls, group } = world;
  const stamp = new T.Matrix4(),
    tilt = new T.Matrix4().makeRotationX(-Math.PI / 2);
  const shadowSize = new T.Vector3(3.44, 6.1, 1);
  const placement = new T.Matrix4();
  const moved = new Set<Car>(),
    waiting = new Map<number, null>();
  const frame = new T.Matrix4(),
    inverse = new T.Matrix4(),
    point = new T.Vector3(),
    pose: PoseState = {};
  const gone = new T.Matrix4().makeScale(0, 0, 0);
  const still = { x: 0, y: 0, run: false, brake: true };
  const limp = { x: 0, y: 0, brake: true, locked: true };
  const active = new Set<Car>();
  // Parked cars that a crash set moving, and parked cars with a mesh of
  // their own: those that move, glide to a new place or carry damage.
  const loose = new Map<Car, { t: number; still: number; sent: number }>(),
    solo = new Set<Car>(),
    marked = new Set<Car>();
  const soloLimit = mobile ? 4 : 8,
    soloReach = mobile ? 60 : 110;
  const on = {
    dent() {},
    shunt() {},
    hit() {},
    crash() {},
    damaged() {},
  };
  const eyeAt = { x: Infinity, z: Infinity };
  let clock = 0,
    markedAt = 0;
  const limit = mobile ? 3 : 10,
    reach = mobile ? 6 : 16;
  const rooms = showroom(limit),
    shown = new Set<any>();
  let contacts: T.InstancedMesh,
    staged = -Infinity;
  function register(
    model: any,
    poses: (number | T.Matrix4)[][],
    length: number,
    batch: T.Group,
  ) {
    const part = batch.children[0];
    // Keep the exact glTF floor offset and scale for a round trip to
    // the parked batch, independent of the driver's suspension.
    for (let i = 0; i < poses.length; i++) {
      const [x, z, angle, scale = 1, paint, y = 0.033, slope] = poses[i];
      const origin = { x, y, z, angle, slope };
      const base = new T.Matrix4().makeRotationY(angle as any);
      if (slope) base.premultiply(slope as any);
      base.setPosition(x as any, y as any, z as any).invert();
      (part as any).getMatrixAt(i, placement);
      const car: CarState = {
        id: cars.length,
        index: i,
        model,
        batch,
        paint,
        length: length * (scale as number),
        origin,
        base: base.multiply(placement),
        clearance: Math.max(
          0.018,
          Math.min(0.046, (y as number) - groundY(x as number, z as number, y)),
        ),
        label: model.scenes?.[2]?.userData.layout === "suv" ? "SUV" : "sedan",
        ...origin,
      };
      car.edge = parkCollider(walls, car);
      car.shunt = () => shunt(car);
      cars.push(car);
      parked.add(car);
    }
  }
  function contact(car: Car) {
    stamp.makeRotationY(car.angle);
    if (car.slope) stamp.premultiply(car.slope);
    stamp
      .multiply(tilt)
      .scale(shadowSize)
      .setPosition(car.x, car.y + 0.018, car.z);
    contacts.setMatrixAt(car.id, stamp);
    contacts.instanceMatrix.needsUpdate = true;
  }
  function finish() {
    contacts = new T.InstancedMesh(
      new T.PlaneGeometry(),
      material,
      cars.length,
    );
    contacts.name = "Vehicle contacts";
    contacts.frustumCulled = false;
    contacts.userData.drawOnly = true;
    contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (const car of cars) contact(car);
    group.add(contacts);
    for (const car of cars) rooms.add(car.model);
    // The first dent of a model has to cut its panels finer. Do it now and
    // not in the middle of a crash.
    const models = new Map(cars.map((car) => [car.model, car]));
    for (const car of models.values()) {
      const mesh = createCar(car.model, car);
      mesh.crush([0, 5, 23, 31, 20]);
      mesh.detail(1000);
      mesh.dispose();
    }
    group.add(rooms.group);
    for (const [id, packet] of waiting)
      if (packet) parkAt(packet);
      else hold(id);
    waiting.clear();
  }
  const busy = (p: Player) =>
    p.board || p.seated || p.action || p.speed > 3 || p.air || p.hop || p.down;
  function nearest(p: Player) {
    if (busy(p) || !contacts) return;
    let selected: any,
      distance = Infinity;
    for (const car of parked.near(p)) {
      if (car.loose) continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  // Someone has this car, here or out of sight. Out of sight it must not
  // stand in its bay as well.
  function hold(id: any) {
    const car = cars[id];
    if (!contacts) return void waiting.set(id, null);
    if (!car) return;
    car.held = true;
    if (!car.driver) hide(car);
  }
  function standing(car: Car) {
    placement.makeRotationY(car.angle);
    if (car.slope) placement.premultiply(car.slope);
    return placement.setPosition(car.x, car.y, car.z).multiply(car.base);
  }
  // Swap the nearest parked cars for ones with a cabin, and back.
  function stage(eye: T.Vector3, now: number) {
    if (!contacts) return;
    eyeAt.x = eye.x;
    eyeAt.z = eye.z;
    present(now);
    if (now - staged < 100) return;
    staged = now;
    solos(eye);
    const near: any[] = [];
    for (const car of parked.near(eye)) {
      if (solo.has(car) || !rooms.has(car.model)) continue;
      const d = Math.hypot(car.x - eye.x, car.y - eye.y, car.z - eye.z);
      if (d < reach + (shown.has(car) ? 1.5 : 0)) near.push([d, car]);
    }
    near.sort((a: number[], b: number[]) => a[0] - b[0]);
    const count = new Map<any, any>(),
      next = new Set<any>();
    for (const [, car] of near) {
      const n = count.get(car.model) ?? 0;
      if (n === limit) continue;
      count.set(car.model, n + 1);
      next.add(car);
    }
    let changed = false;
    for (const car of shown)
      if (!next.has(car)) {
        shown.delete(car);
        car.batch.userData.setParked(car.index, true);
        changed = true;
      }
    for (const car of next)
      if (!shown.has(car)) {
        shown.add(car);
        car.batch.userData.setParked(car.index, false);
        changed = true;
      }
    if (changed) rooms.show([...shown], standing);
  }
  function unstage(car: Car) {
    staged = -Infinity;
    if (shown.delete(car)) rooms.show([...shown], standing);
  }
  function build(car: Car) {
    if (!car.mesh) {
      car.mesh = createCar(car.model, car);
      group.add(car.mesh.root);
    }
    if (!car.dents) car.mesh.crush(undefined, car.id);
    car.shaped = undefined;
    car.crushed = 0;
  }
  function lift(car: any) {
    if (solo.has(car)) return;
    build(car);
    solo.add(car);
    unstage(car);
    car.batch.userData.setParked(car.index, false);
    show(car);
  }
  function lower(car: Car) {
    solo.delete(car);
    car.mesh?.dispose();
    car.mesh = null!;
    car.offset = null;
  }
  function show(car: Car) {
    const { offset: o, mesh } = car;
    mesh.update(
      o
        ? {
            ...car,
            x: car.x + o.x,
            y: car.y + o.y,
            z: car.z + o.z,
            angle: car.angle + o.angle,
          }
        : car,
    );
    contact(car);
  }
  // Bending a body takes a few milliseconds, so a long scrape updates the
  // shape a few times a second.
  function refit(car: Car) {
    if (!car.mesh || car.shaped === car.dents) return false;
    if (clock - (car.crushed ?? 0) < 140) return false;
    car.mesh.crush(car.dents!, car.id);
    car.shaped = car.dents;
    car.crushed = clock;
    return true;
  }
  function present(now: number) {
    const dt = Math.min(0.1, (now - clock) / 1000);
    clock = now;
    let bent = false;
    for (const car of active) bent ||= refit(car);
    for (const car of solo) {
      bent ||= refit(car);
      const o = car.offset;
      if (o) {
        const k = Math.exp(-9 * dt);
        for (const key in o) o[key as keyof typeof o] *= k;
        if (Math.hypot(o.x, o.y, o.z) + Math.abs(o.angle) < 0.004)
          car.offset = null;
      }
      if (o || car.loose) show(car);
    }
    for (const [car, state] of loose)
      if (now - state.sent > 200) {
        state.sent = now;
        (on.shunt as any)(car);
      }
    if (marked.size && now - markedAt > 250) {
      markedAt = now;
      for (const car of marked) (on.dent as any)(car.id, car.dents);
      marked.clear();
    }
  }
  function solos(eye: T.Vector3) {
    const near: any[] = [];
    for (const car of parked.near(eye)) {
      const d = Math.hypot(car.x - eye.x, car.z - eye.z);
      car.range = d;
      if (car.dents && d < soloReach + (solo.has(car) ? 6 : 0)) near.push(car);
    }
    near.sort((a: any, b: any) => a.range - b.range);
    const keep = new Set(near.slice(0, soloLimit));
    for (const car of [...solo])
      if (!keep.has(car) && !car.loose && !car.offset) {
        lower(car);
        car.batch.userData.setParked(car.index, true, standing(car));
      } else car.mesh.detail(car.range ?? 0, mobile);
    for (const car of keep)
      if (!solo.has(car)) {
        lift(car);
        break;
      }
  }
  function hurt(car: Car, list?: number[]) {
    car.dents = list?.length ? list : undefined;
    const { power, bent, engine } = wear(car.dents!);
    car.power = power;
    car.bent = bent;
    car.smoke = engine;
  }
  function mend(car: Car) {
    marked.delete(car);
    hurt(car);
    car.mesh?.crush(undefined, car.id);
    car.shaped = undefined;
  }
  // What everyone else's game says about a car's damage.
  function setDents(id: number, list: any, quiet: boolean) {
    const car = cars[id];
    if (!car || marked.has(car) || list.join() === car.dents?.join()) return;
    const sum = (dents: number[] = []) =>
      dents.reduce((n, v, i) => n + (i % 5 === 4 ? v : 0), 0);
    const more = sum(list) - sum(car.dents);
    hurt(car, list);
    if (more > 0 && !quiet) (on.damaged as any)(car, more);
  }
  function feel(car: Car, own: any) {
    const list = car.knocks;
    if (!list?.length) return;
    car.knocks = [];
    for (const hit of list) {
      const next = dent(car.dents, hit);
      const marks = next.length > 0 && next !== car.dents;
      if (marks) {
        hurt(car, next);
        marked.add(car);
      }
      (on.crash as any)(car, hit, own, marks);
      if (own && hit.other?.driver) (on.hit as any)(hit.other, hit);
    }
  }
  function shunt(car: any) {
    if (loose.has(car) || car.driver || car.held) return;
    lift(car);
    Object.assign(car, {
      rig: car.mesh,
      wheelbase: car.mesh.wheelbase,
      slide: car.slide ?? 0,
      yaw: car.yaw ?? 0,
      velocity: car.velocity ?? 0,
      steer: 0,
      travel: car.travel ?? 0,
      shift: 0,
      spin: 0,
      skid: 1,
      pitch: 0,
      roll: 0,
      nod: 0,
      sway: 0,
      load: 0,
      burn: 0,
      heave: 0,
      sink: 0,
      body: null,
      loose: true,
    });
    loose.set(car, { t: 0, still: 0, sent: -Infinity });
  }
  function settleDown(car: Car) {
    if (!loose.delete(car)) return;
    car.loose = false;
  }
  // Moves the parked cars that were hit, and lets other cars run into the
  // one this player drives.
  function roll(dt: number, p: Player) {
    for (const [car, state] of loose) {
      if (car.edge) walls.remove(car.edge);
      car.edge = null;
      drive(car, limp, walls, dt);
      car.edge = parkCollider(walls, car);
      parked.add(car);
      state.t += dt;
      const going =
        Math.hypot(car.velocity, car.slide) + Math.abs(car.yaw) > 0.06;
      state.still = going || car.body?.calm === false ? 0 : state.still + dt;
      if (state.still > 0.2 || state.t > 15) {
        feel(car, false);
        park(car, settled(car, car));
        (on.shunt as any)(car);
      }
    }
    const own = p?.car;
    if (own) {
      for (const set of [active, loose.keys()])
        for (const car of set)
          if (
            car !== own &&
            Math.abs(car.x - own.x) < 7 &&
            Math.abs(car.z - own.z) < 7
          )
            meet(own, car);
      feel(own, true);
    }
    for (const car of loose.keys()) feel(car, false);
  }
  function* moving() {
    yield* active;
    yield* loose.keys();
  }
  function hide(car: Car) {
    settleDown(car);
    unstage(car);
    if (solo.has(car)) lower(car);
    if (car.edge) walls.remove(car.edge);
    car.edge = null;
    car.batch.userData.setParked(car.index, false);
    parked.remove(car);
    contacts.setMatrixAt(car.id, gone);
    contacts.instanceMatrix.needsUpdate = true;
  }
  function take(car: Car, driver: Player) {
    settleDown(car);
    solo.delete(car);
    car.offset = null;
    car.shunt = null;
    unstage(car);
    if (car.edge) walls.remove(car.edge);
    car.edge = null;
    car.batch.userData.setParked(car.index, false);
    build(car);
    const { mesh } = car;
    Object.assign(car, {
      driver,
      wheelbase: mesh.wheelbase,
      rig: null,
      travel: car.travel ?? 0,
      velocity: 0,
      slide: undefined,
      steer: 0,
      shift: 0,
      cog: 1,
      gear: 1,
      brake: true,
      reverse: false,
      seat: new T.Matrix4().makeTranslation(
        ...(seatLayout(mesh.layout).cushion as [number, number, number]),
      ),
    });
    Object.assign(driver, {
      seated: "driver",
      seatBlend: 1,
      seatFrame: new T.Matrix4(),
      carLayout: mesh.layout,
      car,
      steer: 0,
      action: null,
      board: null,
      waving: 0,
      ride: 0,
      lean: 0,
      turn: 0,
    });
    parked.remove(car);
    active.add(car);
  }
  // Getting in or out runs as a timed entry on the car, only for cars with
  // a hinged door. A local driver getting in starts from a world position that
  // is moved into the cabin frame at the first sync. The length, which
  // includes that walk, is known from then on.
  function begin(
    car: Car,
    mode: string,
    fields: {
      start?: { x: number; z: number; angle: number };
      end?: { x: number; z: number; y: number; angle: number };
      remote?: boolean;
    },
  ) {
    if (!car.mesh.door) return false;
    car.entry = { mode, t: 0, ...fields };
    return true;
  }
  // Pose the driver through an entry or exit: their root is held in the
  // car's frame, the door swings and one hand can follow a door point.
  function choreograph(car: Car, p: Player) {
    const { mesh, entry } = car;
    const cushion = seatLayout(mesh.layout).cushion;
    if (entry!.start) {
      inverse.copy(mesh.cabin.matrixWorld).invert();
      point.set(entry!.start.x, car.y, entry!.start.z).applyMatrix4(inverse);
      entry!.from = {
        x: point.x,
        z: point.z,
        yaw: entry!.start.angle - car.angle,
      };
      entry!.body = bodyBox(mesh);
      entry!.start = null!;
    }
    entryPose(entry!, mesh.door!, cushion, pose);
    entry!.length ??= entryLength(entry!, entrySpots(mesh.door!, cushion));
    frame.makeRotationY(pose.yaw).setPosition(pose.x, pose.y, pose.z);
    p.seatFrame!.multiplyMatrices(mesh.cabin.matrixWorld, frame);
    p.seatBlend = pose.seat;
    p.gaitSpeed = pose.speed;
    if (pose.reach) {
      const { point: at, side, w } = pose.reach;
      const dx = at.x - pose.x,
        dz = at.z - pose.z,
        c = Math.cos(pose.yaw),
        s = Math.sin(pose.yaw);
      p.reach = {
        side,
        w,
        point: new T.Vector3(dx * c - dz * s, at.y - pose.y, dx * s + dz * c),
      };
    } else p.reach = null;
    p.steps = pose.steps && footing(pose, cushion);
  }
  // Move the feet and the seat into the driver's own frame.
  function footing(
    {
      x,
      y,
      z,
      yaw,
      steps,
    }: { x?: number; y?: number; z?: number; yaw?: number; steps?: number },
    [cx, cy, cz]: number[],
  ) {
    const c = Math.cos(yaw!),
      s = Math.sin(yaw!);
    const local = (u: number, v: number, w: number) =>
      new T.Vector3(
        (u - x!) * c - (w - z!) * s,
        v - y!,
        (u - x!) * s + (w - z!) * c,
      );
    const foot = (f: any) => ({ t: f.t, stand: local(f.x, 0, f.z) });
    return {
      lock: (steps! as any).lock,
      turn: -yaw!,
      seat: local(cx, cy, cz),
      near: foot((steps! as any).near),
      last: foot((steps! as any).last),
    };
  }
  // The body footprint in the cabin frame, for walking around the car.
  function bodyBox(mesh: any): null | [number, number, number, number] {
    const box = new T.Box3(),
      part = new T.Box3(),
      local = new T.Matrix4();
    mesh.root.updateWorldMatrix(true, true);
    inverse.copy(mesh.cabin.matrixWorld).invert();
    mesh.root.traverse((o: SceneMesh) => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      part
        .copy(o.geometry.boundingBox!)
        .applyMatrix4(local.multiplyMatrices(inverse, o.matrixWorld));
      box.union(part);
    });
    return box.isEmpty() ? null : [box.min.x, box.min.z, box.max.x, box.max.z];
  }
  function sync(car: Car, range = 0) {
    const { mesh, driver: p } = car;
    mesh.update(car);
    mesh.detail(range, mobile);
    mesh.root.visible = range < (mobile ? 90 : 140);
    mesh.cabin.updateWorldMatrix(true, false);
    if (car.entry) choreograph(car, p!);
    else {
      mesh.door?.set(0);
      p!.seatFrame!.multiplyMatrices(mesh.cabin.matrixWorld, car.seat);
      p!.seatBlend = 1;
      p!.gaitSpeed = undefined as any;
      p!.reach = p!.steps = null;
    }
    p!.steer = car.steer / maxSteer;
    contact(car);
  }
  function advance(car: Car, dt: number) {
    const entry = car.entry,
      p = car.driver!;
    if (!entry) return;
    entry.t += dt;
    if (p.gaitSpeed > 0.05)
      p.stride =
        (p.stride + (dt * p.gaitSpeed) / Player.strideLength(p.gaitSpeed)) % 1;
    if (entry.length === undefined || entry.t < entry.length) return;
    // In ends seated. Out ends on foot beside the door, or for a remote
    // driver holds there until their next packet parks the car.
    if (entry.mode === "in") car.entry = null;
    else if (entry.remote) entry.t = entry.length;
    else {
      const spot = entry.end;
      park(car);
      p.place(spot.x, spot.z, spot.angle, spot.y);
    }
  }
  // The driver's door must open and the path past its swing must be clear.
  function exitSpot(car: Car) {
    const { mesh } = car;
    const spots = entrySpots(mesh.door!, seatLayout(mesh.layout).cushion);
    mesh.cabin.updateWorldMatrix(true, false);
    const world = (spot: { x: any; z: number; yaw?: number }) =>
      new T.Vector3(spot.x, 0, spot.z).applyMatrix4(mesh.cabin.matrixWorld);
    const out = world(spots.out),
      gap = world(spots.gap);
    out.y = groundY(out.x, out.z, car.y);
    if (
      Math.abs(out.y - car.y) > 0.4 ||
      walls.blocked(out, 0.34) ||
      walls.blocked({ x: gap.x, y: car.y, z: gap.z }, 0.22)
    )
      return null;
    return { x: out.x, z: out.z, y: out.y, angle: car.angle + spots.out.yaw };
  }
  function vacate(car: Car) {
    const p = car.driver;
    if (!p) return;
    active.delete(car);
    car.shunt = () => shunt(car);
    if (car.dents) {
      car.mesh.door?.set(0);
      solo.add(car);
    } else {
      car.mesh.dispose();
      car.mesh = null!;
    }
    p.seatFrame = null;
    p.seated = null;
    p.seatBlend = 0;
    p.gaitSpeed = undefined as any;
    p.reach = p.steps = null;
    car.entry = null;
    p.car = null;
    p.steer = 0;
    car.driver = null;
  }
  function release(p: Player) {
    const car = p.car;
    if (!car) return;
    if (!car.held) return park(car);
    vacate(car);
    hide(car);
  }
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
      },
      stepY,
    );
    return { x, y: at.y, z, angle, slope: at.slope };
  }
  function park(
    car: Car,
    resting?: { x: any; y: any; z: any; angle: any; slope: T.Matrix4 },
  ) {
    if (!resting && car.body && !car.body.calm) resting = settled(car, car);
    settleDown(car);
    Object.assign(car, {
      body: null,
      velocity: 0,
      slide: 0,
      yaw: 0,
      spin: 0,
      pitch: 0,
      roll: 0,
      heave: 0,
      steer: 0,
      brake: false,
      reverse: false,
    });
    vacate(car);
    unstage(car);
    car.held = false;
    if (car.edge) walls.remove(car.edge);
    if (resting) Object.assign(car, resting);
    if (resting === car.origin) {
      moved.delete(car);
      mend(car);
      if (solo.has(car)) lower(car);
    } else {
      moved.add(car);
      car.left = Date.now();
    }
    car.batch.userData.setParked(car.index, !solo.has(car), standing(car));
    car.edge = parkCollider(walls, car);
    parked.add(car);
    if (solo.has(car)) show(car);
    else contact(car);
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
    begin(car, "in", { start });
    follow(p, car);
    // The sitting pose has its own continuous blend. Older rooms only
    // know the base on-foot and scooter cycles and reject unknown codes.
    p.change(states.includes("drive") ? "drive" : "idle");
    sync(car);
    return true;
  }
  function leave(p: Player, travel = false) {
    if (!p.car) return false;
    if (p.car.entry && !travel) return false;
    if (!travel && (p.speed > 0.45 || p.car.body?.air)) return false;
    const end = !travel && p.car.mesh.door && exitSpot(p.car);
    if (end) return begin(p.car, "out", { end });
    const spot = alight(p.car, walls);
    if (!spot && !travel) return false;
    park(p.car);
    if (spot) p.place(spot.x, spot.z, spot.angle!, spot.y);
    else p.place(p.x, p.z, p.angle, p.y);
    return true;
  }
  function step(
    p: Player,
    input: { x: number; y: number; brake?: boolean },
    dt: number,
  ) {
    p.time += dt;
    const car = p.car!;
    drive(car, car.entry ? still : input, walls, dt);
    follow(p, car);
    advance(car, dt);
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
    if (!car.driver) {
      take(car, p);
      if (flags & 4) begin(car, "in", { remote: true });
    }
    if (flags & 8 && car.entry?.mode !== "out")
      begin(car, "out", { remote: true });
    const now = performance.now();
    const gap = Math.min(0.1, (now - (car.clock ?? now)) / 1000);
    advance(car, gap);
    car.clock = now;
    const changed =
      car.x !== p.x || car.z !== p.z || car.angle !== p.angle || !car.edge;
    const along =
      (p.x - car.x) * Math.sin(p.angle) + (p.z - car.z) * Math.cos(p.angle);
    car.travel += along;
    const across =
      (p.x - car.x) * Math.cos(p.angle) - (p.z - car.z) * Math.sin(p.angle);
    const swing = delta(car.angle, p.angle);
    if (Math.abs(along) > 6) car.velocity = car.slide = car.yaw = 0;
    else if (gap > 0) {
      const rate = Math.min(1, gap * 8);
      car.velocity +=
        (clamp(along / gap, -42, 42) - (car.velocity ?? 0)) * rate;
      car.yaw = (car.yaw ?? 0) + (clamp(swing / gap, -4, 4) - car.yaw) * rate;
      const slide = across / gap - car.yaw * car.wheelbase * 0.5;
      car.slide =
        (car.slide ?? 0) + (clamp(slide, -20, 20) - (car.slide ?? 0)) * rate;
    }
    car.slip = Math.abs(car.slide ?? 0);
    car.x = p.x;
    car.y = p.y;
    car.z = p.z;
    car.angle = p.angle;
    car.steer = steer * maxSteer;
    car.brake = !!(flags & 1);
    car.reverse = !!(flags & 2);
    if (changed || car.body?.calm === false) {
      // The height comes from the driver's game. The lean follows from what
      // the car touches here.
      const roll = Math.abs(along);
      const on = touch(car, car, along < 0 ? -1 : 1, stepY);
      const before =
        car.body && roll < 6 ? car.body : stance({ ...car, body: null }, stepY);
      const h = car.y - car.clearance;
      const next = settle(
        car,
        { ...before, h, vh: 0 },
        car,
        on,
        roll,
        Math.max(gap, 1 / 240),
        car.velocity,
      );
      car.slope = next.slope;
      car.body = { ...next.body, h };
      if (car.edge) walls.remove(car.edge);
      car.edge = parkCollider(walls, car);
    }
    sync(car, range);
    return car.mesh.cabin.visible;
  }
  function parkAt(packet: number[] | number[][]) {
    const [id, x, z, angle, y, age = 0] = packet;
    if (!contacts) {
      waiting.set(id as any, packet as any);
      return;
    }
    const car = cars[id as any];
    if (!car || loose.has(car)) return;
    const was =
      !car.driver &&
      !car.held &&
      Math.hypot(car.x - (x as number), car.z - (z as number)) < 8 &&
      Math.hypot((x as number) - eyeAt.x, (z as number) - eyeAt.z) <
        soloReach &&
      (car.offset
        ? {
            x: car.x + car.offset.x,
            y: car.y + car.offset.y,
            z: car.z + car.offset.z,
            angle: car.angle + car.offset.angle,
          }
        : { x: car.x, y: car.y, z: car.z, angle: car.angle });
    park(car, settled(car, { x, y, z, angle } as any));
    car.left = Date.now() - (age as number) * 1000;
    if (!was) return;
    const offset = {
      x: was.x - car.x,
      y: was.y - car.y,
      z: was.z - car.z,
      angle: delta(car.angle, was.angle),
    };
    if (Math.hypot(offset.x, offset.z) + Math.abs(offset.angle) < 0.02) return;
    car.offset = offset;
    if (solo.has(car)) show(car);
    else lift(car);
  }
  // Taking a car out of traffic swaps it for a matching parked car that
  // nobody can see. Its bay refills later like any other taken car.
  function spare(
    p: Player,
    target: Pick<Car, "label" | "paint" | "x" | "z" | "angle" | "y">,
    others: any,
    sight: number,
  ) {
    let pick: any = null;
    for (const car of cars) {
      if (car.driver || car.held || car.loose || moved.has(car)) continue;
      if (car.label !== target.label) continue;
      if (Math.hypot(car.x - p.x, car.z - p.z) < sight) continue;
      if (others.some((o: Car) => Math.hypot(car.x - o.x, car.z - o.z) < sight))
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
  function swap(p: Player, target: any, others: any[] = [], sight = 220) {
    const pick = spare(p, target, others, sight);
    if (pick) pick.velocity = target.v ?? 0;
    return pick;
  }
  function hijack(
    p: Player,
    target: {
      y: any;
      label: string;
      paint: number;
      x: number;
      z: number;
      angle: number;
      steer: number;
    },
    others: any[] = [],
    sight = 220,
  ) {
    const pick = spare(p, target, others, sight);
    if (!pick) return null;
    if (enter(p, pick)) return pick;
    park(pick, pick.origin);
    return null;
  }
  // Another player's car can be taken while it is stopped. Their own
  // game puts them out when the server passes the request on.
  function held(p: Player) {
    if (busy(p)) return;
    let selected!: Car,
      distance = Infinity;
    for (const car of active) {
      if (car.driver === p || car.entry || Math.abs(car.velocity ?? 0) > 2)
        continue;
      const d = accessDistance(p, car, walls);
      if (d < distance) {
        selected = car;
        distance = d;
      }
    }
    return selected;
  }
  function snatch(p: Player, car: Car) {
    if (!car || car.driver === p) return false;
    if (car.driver) park(car);
    return enter(p, car);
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
        cars.some(
          (o) => o !== car && Math.hypot(o.x - home.x, o.z - home.z) < 3,
        )
      )
        continue;
      park(car, home);
    }
  }
  function goHome(id: any) {
    if (!contacts) waiting.delete(id);
    else if (cars[id]) park(cars[id], cars[id].origin);
  }
  // Every car back in its bay, except the one this player is driving.
  function reset(p: Player) {
    waiting.clear();
    for (const car of cars)
      if (car !== p.car && (car.held || car.driver || moved.has(car)))
        park(car, car.origin);
    if (p.car?.dents) marked.add(p.car);
  }
  return {
    cars,
    active,
    *nearby(p: Player, radius: number) {
      yield* parked.near(p, radius);
      yield* active;
    },
    register,
    finish,
    stage,
    cabins: rooms.group,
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
    roll,
    moving,
    swap,
    setDents,
    struck(car: Car, by: number[], at: number[]) {
      if (car) strike(car, at, cars[by as any]);
    },
    on,
  };
}
