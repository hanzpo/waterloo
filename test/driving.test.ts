import type { InstancedMesh } from "three";
import type { Car } from "../src/types.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { Matrix4, Vector3 } from "three";
import bays from "../src/parking-bays.json" with { type: "json" };
import { offlineWorld } from "../scripts/offline-world.ts";
import {
  accessDistance,
  alight,
  clearRoad,
  drive,
  halfWidth,
  parkCollider,
  reverseSpeed,
  topSpeed,
} from "../src/driving.ts";
import { maxSteer } from "../src/car-layout.ts";
import { Player, Walls } from "../src/motion.ts";
import { lotBCars, lotBLocation } from "../src/lot-b.ts";

const flat = () => 0;
const blank = () => ({
  x: -222,
  z: 134,
  y: 0.026,
  clearance: 0.026,
  length: 4.62,
  angle: 0,
  steer: 0,
  travel: 0,
  velocity: 0,
  shift: 0,
  wheelbase: 2.81,
});
const dt = 1 / 90;
function advance(
  car: ReturnType<typeof blank>,
  walls: Walls,
  n: number,
  input: { x?: number; y?: number; brake?: boolean },
  sample:
    | (() => number)
    | ((_: number, z: number) => number)
    | ((x: number, z: number) => number)
    | ((x: number) => number) = flat,
) {
  for (let i = 0; i < n; i++)
    drive(car as Car, { x: 0, y: 0, ...input }, walls, dt, sample);
}
test("A driver steers around the rear axle and shifts through rest before reversing", () => {
  const walls = new Walls(),
    a = blank(),
    b = blank();
  advance(a, walls, 90, { x: 1 });
  assert.equal(a.travel, 0);
  assert.equal(a.angle, 0);
  assert.ok(a.steer < -0.98 * maxSteer);
  advance(a, walls, 60, { x: 1, y: 1 });
  assert.ok(a.angle < 0 && a.x < -222);
  advance(b, walls, 2400, { y: 1 });
  assert.equal(b.velocity, topSpeed);
  advance(b, walls, 90, { x: 1, y: 1 });
  assert.ok(Math.abs(b.steer) < 0.19);
  advance(b, walls, 225, { y: -1 });
  assert.ok(b.velocity > 0 && (b as Car).brake && !(b as Car).reverse);
  advance(b, walls, 90, { y: -1 });
  assert.ok((b as Car).reverse);
  const start = b.travel;
  advance(b, walls, 80, { y: -1 });
  assert.ok(b.velocity < 0 && (b as Car).reverse && b.travel < start);
  advance(b, walls, 400, { y: -1 });
  assert.equal(b.velocity, -reverseSpeed);
  advance(b, walls, 60, { y: -1, brake: true });
  assert.equal(Math.abs(b.velocity), 0);
  assert.ok((b as Car).brake);
});

test("Acceleration tapers towards a campus top speed and coasting slows on engine braking", () => {
  const walls = new Walls();
  const timing = (step: number) => {
    const car = blank();
    let fifty = 0,
      t = 0;
    while (car.velocity < 100 / 3.6 && t < 20) {
      drive(car as Car, { x: 0, y: 1 }, walls, step, flat);
      t += step;
      if (!fifty && car.velocity >= 50 / 3.6) fifty = t;
    }
    return { fifty, top: t, car };
  };
  const { fifty, top, car } = timing(dt);
  assert.ok(topSpeed * 3.6 >= 100 && topSpeed * 3.6 <= 140);
  assert.ok(fifty > 1.8 && fifty < 3, "0-50 km/h in " + fifty);
  assert.ok(top > 5 && top < 8, "0-100 km/h in " + top);
  const slow = timing(1 / 45);
  assert.ok(
    Math.abs(slow.top - top) < 0.05 && Math.abs(slow.fifty - fifty) < 0.05,
  );
  const coast = { ...car },
    brake = { ...car };
  advance(coast, walls, 90, {});
  advance(brake, walls, 90, { y: -1 });
  assert.ok(
    coast.velocity < car.velocity - 1 && coast.velocity > car.velocity - 3,
  );
  assert.ok(brake.velocity < car.velocity - 9.5 && brake.velocity > 0);
  assert.ok(!(coast as Car).brake && (brake as Car).brake);
});

test("Weight transfer pitches the body under braking and rolls it out of a turn", () => {
  const walls = new Walls(),
    car = blank();
  advance(car, walls, 30, { y: 1 });
  assert.ok((car as Car).pitch < -0.01);
  advance(car, walls, 300, { y: 1 });
  advance(car, walls, 30, { y: -1 });
  assert.ok((car as Car).pitch > 0.02);
  advance(car, walls, 200, { y: 1 });
  advance(car, walls, 60, { x: -1, y: 1 });
  assert.ok(car.angle > 0 && (car as Car).roll > 0.02);
  advance(car, walls, 60, { x: 1, y: 1 });
  assert.ok((car as Car).roll < -0.02);
  for (const k of ["pitch", "roll"])
    assert.ok(Math.abs(car[k as keyof typeof car]) < 0.07);
});

test("Space at speed lets the rear step out and the car recovers when it is released", () => {
  const walls = new Walls();
  const turn = (brake: boolean) => {
    const car = { ...blank(), velocity: 15 };
    let slide = 0;
    for (let i = 0; i < 60; i++) {
      drive(car as Car, { x: -1, y: 1, brake }, walls, dt, flat);
      slide = Math.max(slide, Math.abs((car as Car).slide));
    }
    return { car, slide };
  };
  const grip = turn(false),
    skid = turn(true);
  assert.ok(grip.slide < 1.4);
  assert.ok(skid.slide > 3 && skid.slide < 11);
  assert.ok(skid.car.angle > grip.car.angle * 1.5);
  assert.ok(skid.car.velocity < grip.car.velocity - 2);
  advance(skid.car, walls, 180, { y: 1 });
  assert.ok(
    Math.abs((skid.car as Car).slide) < 0.1 &&
      Math.abs((skid.car as Car).yaw) < 0.1,
  );
  const slow = { ...blank(), velocity: 2.5 };
  advance(slow, walls, 90, { x: -1, brake: true });
  assert.equal(slow.velocity, 0);
  assert.ok(Math.abs((slow as Car).slide) < 0.01);
});

test("A wall hit rebounds, scrapes and loses speed without letting the body through", () => {
  const cases = [
    [0, 20],
    [0.5, 15],
    [1.2, 15],
  ].map(([angle, velocity]) => {
    const walls = new Walls();
    walls.add([-400, 160], [100, 160]);
    const car = { ...blank(), z: 152, angle, velocity };
    let peak = 0,
      low = Infinity,
      hit: { before: number; after: number; angle: number } | null = null;
    for (let i = 0; i < 180; i++) {
      const before = car.velocity;
      drive(car as Car, { x: 0, y: 1 }, walls, dt, flat);
      if (!hit && car.velocity < before - 1)
        hit = { before, after: car.velocity, angle: car.angle };
      assert.ok(clearRoad(car, walls));
      const reach = 0.5 * car.length - halfWidth;
      peak = Math.max(peak, car.z + reach * Math.abs(Math.cos(car.angle)));
      low = Math.min(low, car.velocity);
    }
    assert.ok(hit);
    return { car, peak, low, hit };
  });
  for (const { peak } of cases) assert.ok(peak + halfWidth < 160);
  const [square, steep, glance] = cases;
  assert.ok(
    square.hit.after < 0 && square.hit.after > -0.4 * square.hit.before,
  );
  assert.ok(square.low < -1 && Math.abs(square.car.angle) < 1e-9);
  assert.ok(steep.car.angle > 0.7);
  assert.ok(glance.hit.after > 0.6 * glance.hit.before);
  assert.ok(glance.hit.after < glance.hit.before - 1);
  assert.ok(glance.car.angle > 1.45 && glance.car.x > -205);
});

test("The nose stops before a low rail or step without firing a door contact or spinning the wheels", () => {
  const walls = new Walls(),
    a = blank();
  const rail = walls.add([-226, 146], [-218, 146], 0.07, false);
  rail.contact = () => assert.fail("Probe must not touch a door");
  advance(a, walls, 265, { y: 1 });
  assert.ok(a.z > 143.45 && a.z + 0.5 * a.length < 145.94);
  assert.equal(a.velocity, 0);
  const travel = a.travel;
  advance(a, walls, 90, { y: 1 });
  assert.equal(a.travel, travel);
  walls.remove(rail);
  advance(a, walls, 230, { y: 1 }, (_: number, z: number) =>
    z > 147 ? 1.42 : 0,
  );
  assert.ok(a.z < 145.61);
  assert.ok((a as Car).brake);
  advance(a, walls, 120, { y: -1 });
  assert.ok(a.z < 144);
});

test("A parking edge leaves every cell including the diagonal and camera clearance does not bypass walls", () => {
  const car = { ...blank(), x: 10, z: 10, angle: 0.97 };
  const walls = new Walls();
  (car as Car).edge = parkCollider(walls, car);
  assert.equal(walls.cells.size, 4);
  assert.ok(walls.blocked(car, 0.31));
  assert.ok(walls.resolve(car, 0.18, true));
  assert.ok(!walls.resolve({ ...car, overCars: true }, 0.18, true));
  walls.remove((car as Car).edge!);
  assert.equal(walls.cells.size, 0);
  walls.add([9, 10], [11, 10]);
  assert.ok(walls.resolve({ ...car, overCars: true }, 0.18, true));
});
test("Exit chooses the free door and never jumps through a fence to a clear spot", () => {
  const car = blank(),
    walls = new Walls();
  (car as Car).edge = parkCollider(walls, car);
  const side = alight(car as Car, walls, flat)!;
  assert.ok(side.x > car.x);
  for (const sign of [1, -1]) {
    const x = car.x + sign * 1.08;
    walls.add([x, 131], [x, 138]);
    if (sign === 1) assert.ok(alight(car as Car, walls, flat)!.x < car.x);
  }
  assert.equal(alight(car as Car, walls, flat), undefined);
  assert.equal(accessDistance(side as Car, car as Car, walls), Infinity);
});
test("Steep terrain is rejected while all four tyres follow a crossfall", () => {
  const car = blank(),
    walls = new Walls();
  const grade = (x: number, z: number) => 0.039 * (x + 222) + 0.05 * (z - 134);
  advance(car, walls, 48, { y: 1 }, grade);
  assert.ok(Math.abs(car.y - 0.026 - grade(car.x, car.z)) < 1e-7);
  const normal = new Vector3(0, 1, 0).transformDirection((car as Car).slope);
  assert.ok(
    normal.distanceTo(new Vector3(-0.039, 1, -0.05).normalize()) < 1e-6,
  );
});
test("Every outdoor parking bay can be approached, driven out of and returned to the batch", async () => {
  const {
    world: { walls, fleet, group },
  } = await offlineWorld({ withCars: true });
  const shadow = group.getObjectByName("Vehicle contacts")!;
  assert.equal(shadow.count, bays.length);
  assert.equal(fleet.cars.length, bays.length);
  assert.equal(
    lotBCars.length,
    fleet.cars.filter((o) => lotBLocation(o.x, o.z)).length,
  );
  const p = new Player(),
    matrix = new Matrix4();
  // Play an entry or exit through to the end, with the car held still.
  function settle(car: Car) {
    for (let i = 0; i < 1000 && car.entry; i++) {
      fleet.step(p, { x: 0, y: 1 }, dt);
      if (p.car) fleet.sync(car);
    }
    assert.equal(car.entry ?? null, null);
  }
  let sedan = 0,
    suv = 0;
  for (const car of fleet.cars) {
    const { id, x, z, y } = car;
    const why = "Bay " + id;
    assert.deepEqual(
      bays[id],
      [x, z, y].map((v) => Math.round(v * 100)),
      why,
    );
    if (car.label === "sedan") sedan++;
    else suv++;
    assert.ok(clearRoad(car, walls, car.edge), why);
    const spot = alight(car, walls);
    assert.ok(spot, why);
    p.place(spot.x, spot.z, spot.angle! + Math.PI, spot.y);
    assert.equal(fleet.nearest(p)?.id, id, why);
    assert.ok(fleet.enter(p, car), why);
    assert.ok(car.entry, why);
    settle(car);
    assert.equal(p.seated, "driver");
    assert.ok(p.seatFrame!.elements.every(Number.isFinite));
    assert.equal(car.edge, null);
    assert.equal(walls.blocked(car, 0.25), false, why);
    for (const near of fleet.nearby(car, 20)) near.shunt = null;
    const options = [1, -1].map((y) => {
      const copy = { ...car };
      for (let i = 0; i < 202 && Math.abs(copy.travel) < 3.5; i++)
        drive(copy, { x: 0, y }, walls, dt);
      return Math.abs(copy.travel);
    });
    assert.ok(Math.max(...options) > 3.4, why);
    assert.ok(fleet.leave(p), why);
    settle(car);
    assert.equal(p.seatFrame, null);
    assert.ok(walls.blocked(car, 0.25), why);
    assert.equal(walls.blocked(p, 0.31), false, why);
    (shadow as InstancedMesh).getMatrixAt(id, matrix);
    assert.ok(
      Math.hypot(matrix.elements[12] - x, matrix.elements[14] - z) < 0.0001,
    );
  }
  assert.ok(sedan > 0 && suv > 0);
  const car = fleet.cars.find((o) => o.x === 508.683);
  const spot = alight(car!, walls)!;
  p.place(spot.x, spot.z, spot.angle! + Math.PI, spot.y);
  assert.ok(fleet.enter(p, car!));
  settle(car!);
  for (let i = 0; i < 108; i++) fleet.step(p, { x: 0, y: 1 }, dt);
  assert.ok(p.speed > 3);
  assert.ok(!fleet.leave(p));
  for (let i = 0; i < 85; i++) fleet.step(p, { x: 0, y: 0, brake: true }, dt);
  fleet.sync(car!);
  assert.ok(fleet.leave(p));
  settle(car!);
  assert.ok(!walls.blocked(car!.origin, 0.25));
  assert.ok(walls.blocked(car!, 0.25));
  (shadow as InstancedMesh).getMatrixAt(car!.id, matrix);
  assert.ok(
    Math.hypot(matrix.elements[12] - car!.x, matrix.elements[14] - car!.z) <
      0.0001,
  );
  fleet.reset(p);
  assert.ok(walls.blocked(car!.origin, 0.25));
});
test("A car climbs a smooth grass bank more slowly than it drives on the flat, and holds on the brake", () => {
  const walls = new Walls();
  const bank = (_: number, z: number) =>
    Math.max(0, Math.min(3.5, 0.35 * (z - 140)));
  const climb = blank(),
    level = blank();
  advance(climb, walls, 420, { y: 1 }, bank);
  advance(level, walls, 420, { y: 1 });
  assert.ok(climb.y > 3.5, "reaches the top of the bank");
  assert.ok(climb.z < level.z - 1, "loses speed on the way up");
  const hold = { ...blank(), z: 145, y: bank(0, 145) + 0.026 };
  advance(hold, walls, 1, { y: 0 }, bank);
  advance(hold, walls, 120, { y: 0, brake: true }, bank);
  assert.ok(Math.abs(hold.z - 145) < 0.01);
  advance(hold, walls, 120, { y: 0 }, bank);
  assert.ok(hold.z < 144, "rolls back down without the brake");
});
test("A smooth bank at 60 and 30 frames a second is driven the same, and a ledge still stops the car", () => {
  const walls = new Walls();
  const bank = (_: number, z: number) =>
    Math.max(0, Math.min(3.5, 0.4 * (z - 160)));
  for (const step of [1 / 60, 1 / 30]) {
    const car = blank();
    for (let t = 0; t < 4; t += step)
      drive(car as Car, { x: 0, y: 1 }, walls, step, bank);
    assert.ok(car.y > 3.5);
  }
  const car = blank();
  advance(car, walls, 300, { y: 1 }, (_: number, z: number) =>
    z > 150 ? 0.45 : 0,
  );
  assert.ok(car.z < 150);
});
test("A car already on ground steeper than the limit can still drive off it", () => {
  const walls = new Walls(),
    car = blank(),
    bank = (x: number) => 0.56 * (x + 222);
  advance(car, walls, 120, { y: 1 }, bank);
  assert.ok(car.travel > 1);
  const turned = blank();
  advance(turned, walls, 120, { x: 1, y: 1 }, bank);
  assert.ok(turned.travel > 1);
});
test("Holding the throttle against a steep bank from flat ground never climbs it", () => {
  const walls = new Walls(),
    car = blank(),
    wall = (x: number, z: number) => Math.max(0, 0.7 * (z - 136));
  advance(car, walls, 400, { y: 1 }, wall);
  assert.ok(car.z < 137 && car.y < 0.9);
});
test("Reverse is a gear: it shows only after a stop, and a car rolling back on a hill can still pull forward", () => {
  const walls = new Walls(),
    car = blank(),
    hill = (x: number, z: number) => 0.3 * (z - 134);
  advance(car, walls, 30, {}, hill);
  assert.ok(car.velocity < 0 && !(car as Car).reverse);
  advance(car, walls, 200, { y: 1 }, hill);
  assert.ok(car.velocity > 1 && !(car as Car).reverse);
  const flat = blank();
  advance(flat, walls, 60, { y: 1 });
  advance(flat, walls, 4, { y: -1 });
  assert.ok(flat.velocity > 0 && !(flat as Car).reverse && (flat as Car).brake);
});

test("A car opens the Davis sliding doors, drives in and backs out", async () => {
  const {
    world: { walls },
    doors,
  } = await offlineWorld();
  const { groundY } = await import("../src/ground-height.ts");
  for (const [x, z, angle, throttle] of [
    [250, -108.95, -Math.PI / 2, 0.6],
    [270, -108.95, -Math.PI / 2, 0.6],
    [191, -108.64, Math.PI / 2, 0.3],
  ]) {
    const car = { ...blank(), x, z, y: groundY(x, z, 0) + 0.026, angle };
    const p = { seated: "driver", car };
    const run = (n: number, y: number) => {
      for (let i = 0; i < n; i++) {
        Object.assign(p, {
          x: car.x,
          y: car.y,
          z: car.z,
          vx: Math.sin(car.angle) * car.velocity,
          vz: Math.cos(car.angle) * car.velocity,
        });
        doors.step(p as Player, dt);
        drive(car as Car, { x: 0, y }, walls, dt, groundY);
      }
    };
    run(270, throttle);
    run(450, 0);
    const depth = (car.x - (x > 200 ? 235 : 197.48)) * Math.sin(angle);
    assert.ok(depth > 4, `${x}: ${car.x}`);
    run(1500, -1);
    const out = (car.x - (x > 200 ? 237.416 : 195.065)) * Math.sin(angle);
    assert.ok(out < -2.4, `${x}: ${car.x}`);
  }
});
