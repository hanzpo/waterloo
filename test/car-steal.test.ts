import type { Car } from "../src/types.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.ts";
import { accessDistance, alight, halfWidth } from "../src/driving.ts";
import { Player } from "../src/motion.ts";
import { groundY } from "../src/ground-height.ts";
import { trafficPlan } from "../src/traffic.ts";

test("Stealing a traffic car puts the player in a matching car where it stood", async () => {
  const { world } = await offlineWorld({ withCars: true });
  const { fleet, walls } = world;
  const plan = trafficPlan({ cars: 1, buses: 0 });
  const npc = plan.vehicles[0];
  let stolen = 0;
  for (const u of [300, 900, 1500, 2100]) {
    npc.u = u;
    const pose = plan.pose(npc);
    const target = {
      ...pose,
      y: groundY(pose.x, pose.z, 0),
      label: stolen % 2 ? "SUV" : "sedan",
      paint: 0x762526,
    };
    const s = Math.sin(pose.angle),
      c = Math.cos(pose.angle);
    const p = new Player();
    let placed = false;
    for (const across of [-(halfWidth + 0.55), halfWidth + 0.55]) {
      const x = pose.x + c * across + s * 0.16,
        z = pose.z - s * across + c * 0.16;
      p.place(x, z, Math.atan2(pose.x - x, pose.z - z), groundY(x, z, 0));
      const probe = { ...target, edge: null };
      if (Number.isFinite(accessDistance(p, probe as Car, walls))) {
        placed = true;
        break;
      }
    }
    if (!placed) continue;
    const car = fleet.hijack(p, target);
    assert.ok(car, "hijack at " + u);
    assert.equal(p.car, car);
    assert.equal(car.label, target.label);
    assert.ok(Math.hypot(car.x - pose.x, car.z - pose.z) < 0.01);
    assert.ok(
      Math.hypot(car.origin.x - p.x, car.origin.z - p.z) >= 220,
      "taken from a bay out of sight",
    );
    if (
      fleet.cars.some(
        (o) => o.label === target.label && o.paint === target.paint,
      )
    )
      assert.equal(car.paint, target.paint);
    fleet.leave(p, true);
    assert.equal(p.car, null);
    stolen++;
  }
  assert.ok(stolen >= 2, stolen + " cars stolen");
});

test("A player on foot can take the car another player is sitting in", async () => {
  const { world } = await offlineWorld({ withCars: true });
  const { fleet, walls } = world;
  const thief = new Player();
  let done = false;
  for (const car of fleet.cars) {
    const spot = alight(car, walls);
    if (!spot) continue;
    const driver = new Player();
    driver.place(car.x, car.z, car.angle, car.y);
    fleet.remote(driver, car.id, 0, 0, 10);
    assert.equal(car.driver, driver);
    thief.place(spot.x, spot.z, spot.angle! + Math.PI, spot.y);
    if (fleet.held(thief) !== car) {
      fleet.release(driver);
      continue;
    }
    car.velocity = 5;
    assert.equal(fleet.held(thief), undefined, "not while it is moving");
    car.velocity = 0;
    assert.ok(fleet.snatch(thief, car));
    assert.equal(car.driver, thief);
    assert.equal(thief.car, car);
    assert.equal(driver.car, null);
    assert.equal(fleet.remote(driver, car.id, 0, 0, 10), false);
    assert.equal(car.driver, thief);
    done = true;
    break;
  }
  assert.ok(done);
});
