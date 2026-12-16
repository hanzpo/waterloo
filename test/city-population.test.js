import assert from "node:assert/strict";
import test from "node:test";
import { cityParking, cityScooters } from "../src/city-population.js";
import { vehicleGrid } from "../src/vehicle-grid.js";
import bays from "../src/parking-bays.json" with { type: "json" };

test("Outer parking appends to the multiplayer fleet and leaves the campus spawn alone", () => {
  const cars = Array.from(cityParking([0])).flatMap(({ poses }) => poses);
  assert.ok(cars.length > 1500);
  assert.deepEqual(
    cars.map(([x, z, , , , y = 0.033]) => [
      Math.round(x * 100), Math.round(z * 100), Math.round(y * 100),
    ]),
    bays.slice(-cars.length),
  );
  assert.ok(cityScooters().length > 1500);
});

test("Local vehicle queries follow a ride across the map and forget the old stop", () => {
  const grid = vehicleGrid();
  const stop = { x: -0.1, z: 160.1 };
  const here = { x: 0.1, z: 159.9 };
  const there = { x: -4100, z: 5120 };
  grid.add(stop);
  assert.deepEqual(grid.near(here), [stop]);
  assert.deepEqual(grid.near(there), []);
  Object.assign(stop, there);
  grid.add(stop);
  assert.deepEqual(grid.near(there), [stop]);
  assert.deepEqual(grid.near(here), []);
  grid.remove(stop);
  assert.deepEqual(grid.near(there), []);
});
