import type { RoadEvent } from "../src/traffic.ts";
import type { LoopVehicle } from "../src/road-types.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.ts";
import { groundY } from "../src/ground-height.ts";
import {
  crossings,
  laneOffset,
  ringRoad,
  trafficPlan,
} from "../src/traffic.ts";

const road = ringRoad();
const L = road.length;
const gap = (a: LoopVehicle, b: LoopVehicle) => (((b.u - a.u) % L) + L) % L;
const clock = 1.8e9;
const dt = 1 / 30;

function lone() {
  const plan = trafficPlan({ road, cars: 1, buses: 0 });
  const car = plan.vehicles[0];
  plan.step(dt, clock);
  return { plan, car };
}
function place(
  plan: ReturnType<typeof trafficPlan>,
  car: LoopVehicle,
  u: number,
  v = 10,
) {
  car.u = u;
  car.v = v;
  car.phase = car.table.when(u) - clock;
}

test("Every vehicle keeps to its own lane around the whole loop", () => {
  const plan = trafficPlan({ road });
  assert.ok(L > 2500 && L < 2800);
  for (const car of plan.vehicles.filter(
    (c, i, all) =>
      all.findIndex((o) => o.lane === c.lane && o.kind === c.kind) === i,
  )) {
    const { dir } = car.lane;
    for (let u = 0; u < L; u += 2) {
      car.u = u;
      car.offset = car.kind === "bus" ? plan.bay(u) : 0;
      const pose = plan.pose(car);
      const at = road.locate(pose.x, pose.z)!;
      const lat = dir * at.lat - car.offset;
      assert.ok(
        Math.abs(lat - laneOffset) < 0.45,
        `${car.kind} ${dir} at ${u.toFixed(0)} is ${lat.toFixed(2)} m off centre`,
      );
      assert.ok(Math.abs(pose.steer) < 0.6);
    }
  }
});

test("Both lanes and the bus bay are clear of walls and parked cars", async () => {
  const { world } = await offlineWorld({ withCars: true });
  assert.ok(world.fleet.cars.length > 100);
  const plan = trafficPlan({ road });
  for (const track of plan.lanes)
    for (let u = 0; u < L; u += 1) {
      const p = track.at(u, track.bay?.(u) ?? 0);
      const probe = { x: p.x, y: groundY(p.x, p.z, 0), z: p.z };
      assert.ok(
        !world.walls.blocked(probe, track.bay?.(u) ? 1.27 : 0.95),
        `blocked at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`,
      );
      const q = track.at(u + 1, track.bay?.(u + 1) ?? 0);
      const rise = groundY(q.x, q.z, probe.y) - probe.y;
      assert.ok(Math.abs(rise) < 0.2);
    }
});

test("Vehicles keep a following gap and never overlap over twenty minutes", () => {
  const plan = trafficPlan({ road });
  let closest = Infinity,
    stops = 0;
  for (let i = 0; i < 20 * 60 * 30; i++) {
    for (const e of plan.step(dt, clock + i * dt))
      if (e.type === "depart") stops++;
    for (const a of plan.vehicles)
      for (const b of plan.vehicles) {
        if (a === b || a.lane !== b.lane) continue;
        if (Math.abs(a.offset - b.offset) > (a.width + b.width) / 2) continue;
        const g = gap(a, b);
        if (g < L / 2)
          closest = Math.min(closest, g - (a.length + b.length) / 2);
      }
  }
  assert.ok(closest > 2, `closest bumper gap ${closest.toFixed(2)} m`);
  assert.ok(stops >= 6, `buses served the Davis stop ${stops} times`);
  for (const car of plan.vehicles) {
    assert.ok(car.v <= 13);
  }
});

test("Two clients that step at different rates see the same traffic", () => {
  const a = trafficPlan({ road }),
    b = trafficPlan({ road });
  for (let t = 0; t < 300; t += 1 / 60) a.step(1 / 60, clock + t);
  for (let t = 0; t < 300; t += 1 / 24) b.step(1 / 24, clock + t);
  a.vehicles.forEach((car, i) => {
    const other = b.vehicles[i];
    const d = Math.abs(((car.u - other.u + L / 2) % L) - L / 2);
    assert.ok(d < 1.5, `${car.kind} ${i} differs by ${d.toFixed(2)} m`);
  });
});

test("A car stops before a crossing while someone walks over it", () => {
  const { plan, car } = lone();
  const site = road.locate(320.3, 30)!;
  const u = car.lane.param(site.s);
  const half = crossings.find(([x]) => x === 320.3)![2];
  place(plan, car, u - 60);
  const walker = (t: number) => ({
    x: 320.3 + 1.1 * t - 3,
    z: 30,
    vx: 1.1,
    vz: 0,
    angle: Math.PI / 2,
    r: 0.32,
  });
  let front = -Infinity;
  for (let i = 0; i < 10 * 30; i++) {
    plan.step(dt, clock + i * dt, [walker(Math.min(i * dt, 5))]);
    front = car.u + car.length / 2;
  }
  assert.ok(car.v < 0.05, `still moving at ${car.v.toFixed(2)}`);
  assert.ok(
    front < u - half,
    `front ${(front - u).toFixed(2)} m from the crossing`,
  );
  for (let i = 0; i < 8 * 30; i++) plan.step(dt, clock + 10 + i * dt);
  assert.ok(car.u + car.length / 2 > u + half);
});

test("A car pulls up for a player standing in the lane and honks", () => {
  const { plan, car } = lone();
  place(plan, car, 900);
  const at = car.lane.at(950);
  const player = { x: at.x, z: at.z, r: 0.35, still: true, player: true };
  const horns: number[] = [];
  for (let i = 0; i < 12 * 30; i++)
    for (const e of plan.step(dt, clock + i * dt, [player]))
      if (e.type === "horn") horns.push(i * dt);
  assert.ok(car.v < 0.05);
  const front = car.u + car.length / 2;
  assert.ok(front < 950 - 0.6 && front > 950 - 5, `front at ${front - 950}`);
  assert.ok(horns.length >= 2, `${horns.length} horns`);
  const stopped = horns[0];
  assert.ok(stopped > 1.5);
});

test("A car brakes hard when someone jumps out close ahead", () => {
  const { plan, car } = lone();
  place(plan, car, 1200, 10);
  plan.step(dt, clock, []);
  const at = car.lane.at(car.u + 14);
  const before = car.v;
  plan.step(dt, clock + dt, [{ x: at.x, z: at.z, r: 0.35, player: true }]);
  assert.ok(car.hard);
  assert.ok((before - car.v) / dt > 6);
  for (let i = 0; i < 90; i++)
    plan.step(dt, clock + i * dt, [{ x: at.x, z: at.z, r: 0.35 }]);
  assert.ok(car.v === 0);
  assert.ok(car.u + car.length / 2 < 1200 + 14);
});

test("Someone in the other lane does not stop traffic, but a stopped car does", () => {
  const { plan, car } = lone();
  place(plan, car, 1500);
  const side = car.lane.at(1530, -2 * laneOffset);
  for (let i = 0; i < 4 * 30; i++)
    plan.step(dt, clock + i * dt, [{ x: side.x, z: side.z, r: 0.35 }]);
  assert.ok(car.u > 1530);
  const block = car.lane.at(car.u + 40);
  for (let i = 0; i < 10 * 30; i++)
    plan.step(dt, clock + i * dt, [
      { x: block.x, z: block.z, r: 0.95, car: true },
    ]);
  assert.ok(car.v === 0);
  const free = car.lane.param(road.locate(block.x, block.z)!.s) - car.u;
  assert.ok(free > car.length / 2 + 0.95 + 1.5);
});

test("A new client separates coincident timetable samples on either side of lap zero", () => {
  for (const seats of [
    [0, 0, 0],
    [L - 3, L - 0.2, 1],
    [582, 582, 582],
  ]) {
    const plan = trafficPlan({ road, cars: 2, buses: 1 });
    const queue = plan.vehicles.filter((v) => v.lane === plan.lanes[0]);
    queue.forEach((v, i) => {
      v.phase = v.table.when(seats[i]);
    });
    for (let frame = 0; frame < 120; frame++) {
      plan.step(dt, dt * frame);
      for (const a of queue)
        for (const b of queue) {
          if (a === b) continue;
          const space = gap(a, b) - (a.length + b.length) / 2;
          assert.ok(space > 2, "initial following gap " + space);
        }
    }
  }
});

test("Route 30 serves every bay twice without rolling with a door open", () => {
  const plan = trafficPlan({ road, cars: 0, buses: 1 });
  const [bus] = plan.vehicles;
  const counts = new Map<number | undefined, number>(),
    doors = new Map<number, boolean>();
  let lastClosed = 0;
  for (let frame = 0; frame < (2 * plan.tables.bus.lap) / dt; frame++) {
    const events = plan.step(dt, frame * dt);
    if (bus.open > 0) {
      assert.equal(bus.v, 0);
      assert.ok(bus.open <= 1);
      assert.ok(bus.brake);
      lastClosed = 0;
      const stop = plan.stops.find((p) => Math.abs(p.u - bus.u) < 0.25);
      assert.ok(stop, "doors only open at the boarding point");
      if (bus.open === 1) doors.set(stop.id, true);
    } else lastClosed += dt;
    for (const e of events)
      if (e.type === "depart") {
        assert.ok(lastClosed >= 0.3);
        assert.ok(doors.get(e.stop!));
        doors.delete(e.stop!);
        counts.set(e.stop, (counts.get(e.stop) ?? 0) + 1);
      }
  }
  for (const stop of plan.stops)
    assert.equal(counts.get(stop.id), 2, String(stop.id));
});

test("A clock join during boarding finishes the cycle even with a customer beside the doors", () => {
  const { stops } = trafficPlan({ road });
  for (const stop of stops) {
    const plan = trafficPlan({ road, cars: 0, buses: 1 });
    const [car] = plan.vehicles;
    const leave = car.table.when(stop.u);
    const person = {
      ...car.lane.at(stop.u + 4.9, stop.depth + 1.81),
      r: 0.32,
      still: true,
      player: true,
    };
    let count = 0,
      opened = false;
    for (let frame = 0; frame < 30 * 17; frame++) {
      const events = plan.step(dt, leave - 4 + frame * dt, [person]);
      if (events.some((e) => e.type === "depart")) count++;
      if (car.open === 1) opened = true;
    }
    assert.equal(count, 1, String(stop.id));
    assert.ok(opened);
    assert.ok(car.u - stop.u > 18, "stuck at " + stop.id);
  }
});

test("A car stuck behind a parked car leaves, then returns out of sight", () => {
  const { plan, car } = lone();
  place(plan, car, 1500);
  const block = car.lane.at(1540);
  const parked = [{ x: block.x, z: block.z, r: 0.95, car: true }];
  const events: RoadEvent[] = [];
  let t = 0,
    seen = false;
  for (; t < 40 * 30; t++)
    events.push(
      ...plan.step(
        dt,
        clock + t * dt,
        parked,
        () => true,
        () => false,
        () => seen,
      ),
    );
  assert.ok(car.gone, "despawned");
  assert.ok(events.some((e) => e.type === "gone" && e.car === car));
  const stopped = car.u;
  for (let i = 0; i < 30; i++, t++)
    plan.step(
      dt,
      clock + t * dt,
      parked,
      () => true,
      () => false,
      () => false,
    );
  assert.ok(
    car.gone && car.u === stopped,
    "stays hidden while its spot is in view",
  );
  seen = true;
  plan.step(
    dt,
    clock + t * dt,
    parked,
    () => true,
    () => false,
    () => true,
  );
  assert.ok(!car.gone && car.stuck === 0);
});

test("A bus at its stop is not counted as stuck", () => {
  const plan = trafficPlan({ road, cars: 0, buses: 1 });
  const bus = plan.vehicles[0];
  for (let i = 0; i < 60 * 30; i++) {
    plan.step(dt, clock + i * dt);
    assert.ok(!bus.gone);
  }
});
