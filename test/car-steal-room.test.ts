import type { PlayerState } from "../src/protocol.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { canSteal, validSnapshot, validSteal } from "../src/session.ts";
import bays from "../src/parking-bays.json" with { type: "json" };
import { spareCount } from "../src/spare-cars.ts";

const foot: PlayerState = ["world", 10, 10, 0, 0, 0, 0, 0, 0, 0, 0];
const driving = (x: number, speed: number): PlayerState => [
  "world",
  x,
  10,
  0,
  11,
  speed,
  0,
  0,
  0,
  0,
  0,
  42,
  0,
  1,
];

test("Only a player on foot can ask to steal a car", () => {
  assert.ok(validSteal(["steal", 42], foot));
  assert.ok(!validSteal(["steal", 42], driving(10, 0)));
  assert.ok(!validSteal(["steal", "42"], foot));
});

test("Driving and transfers cover the whole registered fleet", () => {
  const driver = driving(12, 0);
  for (const id of [0, bays.length - 1]) {
    driver[11] = id;
    assert.ok(validSnapshot(driver));
    assert.ok(validSteal(["steal", id], foot));
    assert.ok(canSteal(foot, driver, id));
  }
  for (const id of [-1, 0.5, bays.length + spareCount]) {
    driver[11] = id;
    assert.ok(!validSnapshot(driver));
    assert.ok(!validSteal(["steal", id], foot));
  }
});

test("The driver must be beside the thief, in that car and nearly stopped", () => {
  assert.ok(canSteal(foot, driving(12, 0), 42));
  assert.ok(!canSteal(foot, driving(12, 0), 41));
  assert.ok(!canSteal(foot, driving(30, 0), 42));
  assert.ok(!canSteal(foot, driving(12, 8), 42));
  assert.ok(!canSteal(foot, foot, 42));
});
