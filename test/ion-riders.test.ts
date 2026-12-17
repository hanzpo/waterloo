import type { Campus } from "../src/types.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { railLine, campusDwell } from "../src/rail.ts";
import { timetable, headway } from "../src/ion.ts";
import { boardingBands, deck, location } from "../src/island.ts";
import {
  alightAt,
  boardAt,
  canBoard,
  carFloor,
  doorStations,
  gatherLead,
  keepOnDeck,
  nextService,
  platformPoint,
  waitingSpots,
} from "../src/ion-riders.ts";

const data: Campus = JSON.parse(
  fs.readFileSync(new URL("../public/campus.json", import.meta.url), "utf8"),
);
const trips = timetable([railLine(data.rail, -6.5), railLine(data.rail, 0)]);

test("Riders use the four marked boarding bands", () => {
  assert.equal(doorStations.length, 4);
  for (const s of doorStations)
    assert.ok(
      boardingBands.some(([a, b]) => s >= a && s <= b),
      String(s),
    );
  for (const direction of [1, -1]) {
    const [, r] = location(...platformPoint(direction, 20, 1));
    assert.equal(Math.sign(r), direction > 0 ? -1 : 1);
    for (const spot of waitingSpots(direction)) {
      const [s, r] = location(spot.x, spot.z);
      assert.ok(Math.abs(r) >= 1.05 && Math.abs(r) <= 1.5);
      assert.ok(s > 7 && s < 40);
    }
  }
});

test("Alighting and boarding happen while the doors are fully open", () => {
  for (const direction of [1, -1]) {
    let seen = 0;
    for (let t = 0; t < 2 * headway + 40; t += 0.05) {
      for (const trip of trips) trip.sample(t);
      const service = nextService(trips, direction)!;
      assert.ok(service.arriving >= 0 && service.arriving <= 2 * headway);
      if (service.dwell === null) continue;
      assert.ok(service.dwell >= 0 && service.dwell <= campusDwell);
      const { trip, dwell } = service;
      for (let i = 0; i < 6; i++)
        if (Math.abs(dwell - alightAt(i)) < 0.03) {
          assert.equal(trip.open, 1, "alight " + i);
          seen++;
        }
      for (let i = 0; i < 8; i++) {
        const walk = 4 / 1.2;
        if (Math.abs(dwell - boardAt(i)) < 0.03) {
          assert.ok(canBoard(dwell, walk), "board " + i);
          assert.ok(trip.accepting);
          assert.ok(boardAt(i) > alightAt(2));
        }
        if (Math.abs(dwell - boardAt(i) - walk) < 0.03)
          assert.ok(trip.accepting && !trip.warning, "inside " + i);
      }
    }
    assert.ok(seen > 6);
  }
});

test("Riders gather before the train and step down to the car floor", () => {
  assert.ok(gatherLead < headway);
  for (const s of doorStations) {
    for (const direction of [1, -1]) {
      assert.equal(carFloor(...platformPoint(direction, s, 2.95)), deck);
      assert.equal(carFloor(...platformPoint(direction, s, 1.4)), undefined);
    }
  }
});

test("A rider who steps aside stays on the deck", () => {
  for (const direction of [1, -1]) {
    const [x, z] = platformPoint(direction, 20, 1.2);
    const p = { x: 0, z: 0 };
    [p.x, p.z] = platformPoint(direction, 20.3, 2.6);
    keepOnDeck(p, x, z);
    const [s, r] = location(p.x, p.z);
    assert.ok(Math.abs(Math.abs(r) - 1.95) < 1e-9);
    assert.ok(Math.abs(s - 20.3) < 1e-9);
  }
});
