import type { Car } from "./types.ts";
import type { vehicleGrid } from "./vehicle-grid.ts";
import * as T from "three";
import { createCar } from "./car-model.ts";
import { showroom } from "./car-showroom.ts";

const tilt = new T.Matrix4().makeRotationX(-Math.PI / 2);
const shadowSize = new T.Vector3(3.44, 6.1, 1);
const gone = new T.Matrix4().makeScale(0, 0, 0);
// Only the nearest cars have a dark spot on the ground below them.
const spots = 1024,
  spotReach = 240,
  spotStep = 30;

// How the cars of the garage are drawn. A parked car is one of an instanced
// set. The nearest ones show a cabin behind clear glass, and one that moves,
// glides to a new place or carries damage has a mesh of its own.
export function carLooks(
  group: T.Group,
  material: T.MeshStandardMaterial,
  mobile: boolean,
  cars: Car[],
  parked: ReturnType<typeof vehicleGrid<Car>>,
  active: Set<Car>,
) {
  const limit = mobile ? 3 : 10,
    reach = mobile ? 6 : 16,
    soloLimit = mobile ? 4 : 8,
    soloReach = mobile ? 60 : 110,
    sight = mobile ? 90 : 140;
  const rooms = showroom(limit),
    shown = new Set<Car>(),
    solo = new Set<Car>();
  const stamp = new T.Matrix4(),
    placement = new T.Matrix4();
  const eyeAt = { x: Infinity, z: Infinity };
  let contacts: T.InstancedMesh | undefined,
    clock = 0,
    staged = -Infinity;

  function finish() {
    contacts = new T.InstancedMesh(new T.PlaneGeometry(), material, spots);
    contacts.name = "Vehicle contacts";
    contacts.frustumCulled = false;
    contacts.userData.drawOnly = true;
    contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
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
  }

  const spotOf = new Map<Car, number>(),
    spotsFrom = { x: Infinity, z: Infinity };
  function layContacts(eye: T.Vector3) {
    if (Math.hypot(eye.x - spotsFrom.x, eye.z - spotsFrom.z) < spotStep) return;
    spotsFrom.x = eye.x;
    spotsFrom.z = eye.z;
    const range = (car: Car) => Math.hypot(car.x - eye.x, car.z - eye.z);
    const near = cars.filter((car) => range(car) < spotReach);
    if (near.length > spots) near.sort((a, b) => range(a) - range(b));
    spotOf.clear();
    for (let i = 0; i < spots; i++) contacts!.setMatrixAt(i, gone);
    near.slice(0, spots).forEach((car, i) => {
      spotOf.set(car, i);
      contact(car);
    });
  }
  function stampContact(car: Car, matrix: T.Matrix4) {
    let spot = spotOf.get(car);
    if (spot === undefined) {
      if (spotOf.size === spots) return;
      const { x, z } = spotsFrom;
      if (Math.hypot(car.x - x, car.z - z) > spotReach) return;
      spotOf.set(car, (spot = spotOf.size));
    }
    contacts!.setMatrixAt(spot, matrix);
    contacts!.instanceMatrix.needsUpdate = true;
  }
  function contact(car: Car) {
    stamp.makeRotationY(car.angle);
    if (car.slope) stamp.premultiply(car.slope);
    stamp
      .multiply(tilt)
      .scale(shadowSize)
      .setPosition(car.x, car.y + 0.018, car.z);
    stampContact(car, stamp);
  }
  function standing(car: Car) {
    placement.makeRotationY(car.angle);
    if (car.slope) placement.premultiply(car.slope);
    return placement.setPosition(car.x, car.y, car.z).multiply(car.base);
  }
  const batch = (car: Car, parked: boolean, place?: T.Matrix4) =>
    car.batch.userData.setParked(car.index, parked, place);

  // Swap the nearest parked cars for ones with a cabin, and back.
  function stage(eye: T.Vector3, now: number) {
    if (!contacts) return;
    eyeAt.x = eye.x;
    eyeAt.z = eye.z;
    layContacts(eye);
    present(now);
    if (now - staged < 100) return;
    staged = now;
    solos(eye);
    const near: [number, Car][] = [];
    for (const car of parked.near(eye)) {
      if (solo.has(car) || !rooms.has(car.model)) continue;
      const d = Math.hypot(car.x - eye.x, car.y - eye.y, car.z - eye.z);
      if (d < reach + (shown.has(car) ? 1.5 : 0)) near.push([d, car]);
    }
    near.sort((a, b) => a[0] - b[0]);
    const count = new Map<Car["model"], number>(),
      next = new Set<Car>();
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
        batch(car, true);
        changed = true;
      }
    for (const car of next)
      if (!shown.has(car)) {
        shown.add(car);
        batch(car, false);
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
  function scrap(car: Car) {
    car.mesh?.dispose();
    car.mesh = null!;
    car.rig = null;
  }
  // Give a parked car a mesh of its own, and take it away again.
  function lift(car: Car) {
    if (solo.has(car)) return;
    build(car);
    solo.add(car);
    unstage(car);
    batch(car, false);
    show(car);
  }
  function lower(car: Car) {
    if (!solo.delete(car)) return;
    scrap(car);
    car.offset = null;
  }
  // Where a car is drawn while it glides to its place.
  function drawn(car: Car) {
    const { x, y, z, angle, offset: o } = car;
    return o
      ? { x: x + o.x, y: y + o.y, z: z + o.z, angle: angle + o.angle }
      : { x, y, z, angle };
  }
  function show(car: Car) {
    car.mesh.update(car.offset ? { ...car, ...drawn(car) } : car);
    contact(car);
  }
  // Bending a body takes a few milliseconds, so a long scrape updates the
  // shape a few times a second.
  function refit(car: Car) {
    if (!car.mesh || car.shaped === car.dents) return false;
    if (clock - (car.crushed ?? 0) < 140) return false;
    car.mesh.crush(car.dents, car.id);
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
  }
  function solos(eye: T.Vector3) {
    const near: Car[] = [];
    for (const car of parked.near(eye)) {
      const d = Math.hypot(car.x - eye.x, car.z - eye.z);
      car.range = d;
      if ((car.dents || car.style) && d < soloReach + (solo.has(car) ? 6 : 0))
        near.push(car);
    }
    near.sort((a, b) => a.range - b.range);
    const keep = new Set(near.slice(0, soloLimit));
    for (const car of [...solo])
      if (!keep.has(car) && !car.loose && !car.offset) {
        lower(car);
        batch(car, true, standing(car));
      } else car.mesh.detail(car.range ?? 0, mobile);
    for (const car of keep)
      if (!solo.has(car)) {
        lift(car);
        break;
      }
  }

  return {
    group: rooms.group,
    ready: () => !!contacts,
    finish,
    stage,
    lift,
    drawn,
    glide(car: Car, offset: NonNullable<Car["offset"]>) {
      car.offset = offset;
      if (solo.has(car)) show(car);
      else lift(car);
    },
    // A place that the player can see well enough for a car to glide to it.
    inView: (x: number, z: number) =>
      Math.hypot(x - eyeAt.x, z - eyeAt.z) < soloReach,
    // A driver gets the car: it needs its own mesh and leaves its set.
    drive(car: Car) {
      solo.delete(car);
      car.offset = null;
      unstage(car);
      batch(car, false);
      build(car);
      car.rig = null;
    },
    driven(car: Car, range: number) {
      car.mesh.update(car);
      car.mesh.detail(range, mobile);
      car.mesh.root.visible = range < sight;
      contact(car);
    },
    // The driver is out. Only a damaged car keeps its mesh.
    empty(car: Car) {
      if (!car.dents && !car.style) return scrap(car);
      car.mesh.door?.set(0);
      car.mesh.root.visible = true;
      solo.add(car);
    },
    park(car: Car) {
      unstage(car);
      batch(car, !solo.has(car), standing(car));
      if (solo.has(car)) show(car);
      else contact(car);
    },
    // New paint or parts: the next stage builds the mesh again.
    refresh(car: Car) {
      if (!solo.has(car)) return;
      lower(car);
      batch(car, true, standing(car));
      staged = -Infinity;
    },
    hide(car: Car) {
      unstage(car);
      lower(car);
      batch(car, false);
      stampContact(car, gone);
    },
    mend(car: Car) {
      car.mesh?.crush(undefined, car.id);
      car.shaped = undefined;
      lower(car);
    },
  };
}
