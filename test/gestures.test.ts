import type { Target } from "../src/gestures.ts";
import type { Driving, Sitting } from "../src/types.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Player, Walls } from "../src/motion.ts";
import { snapshot, validGesture } from "../src/session.ts";
import {
  inReach,
  shoveNearest,
  startGesture,
  tickGesture,
  touchNearest,
} from "../src/gestures.ts";

test("A single animation has one contact and cannot restart while in recovery", () => {
  const p = new Player();
  for (const dt of [1 / 90, 1 / 24, 0.1]) {
    assert.ok(startGesture(p, "punch", 1));
    let contacts = 0;
    for (let t = 0; t < 0.8; t += dt) {
      if (p.action) assert.equal(startGesture(p, "punch", -1), false);
      if (tickGesture(p, dt)) contacts++;
    }
    assert.equal(contacts, 1);
    assert.equal(p.action, null);
  }
  p.seated = { kind: "ion" } as Sitting;
  assert.equal(startGesture(p, "punch", 1), false);
  p.seated = null;
  p.mount({ x: 0, z: 0, angle: 0 });
  assert.equal(startGesture(p, "punch", 1), false);
});

test("Contacts stop at walls and closed leaves and cannot cross a floor", () => {
  const walls = new Walls(),
    p = new Player();
  const other: Target = { x: 0, y: 0, z: 0.841 };
  assert.ok(inReach(p, other, walls));
  for (const q of [
    { z: -0.4 },
    { x: 0.73 },
    { z: 1.8 },
    { y: 3.7 },
    { board: {} },
    { seated: "driver" as Driving },
  ])
    assert.ok(!inReach(p, { ...other, ...q }, walls));
  const leaf = walls.between(-0.21, 2.1).add([-0.5, 0.42], [0.5, 0.42], 0.026);
  assert.ok(!inReach(p, other, walls));
  leaf.x = 1;
  assert.ok(inReach(p, other, walls));
  p.angle = Math.PI / 2;
  assert.equal(inReach(p, other, walls), false);
});

test("Only the nearest visible person reacts, on the correct side", () => {
  const p = new Player(),
    walls = new Walls();
  const seen: number[][] = [];
  startGesture(p, "punch", -1);
  const crowd = [1.08, 0.81, 0.56].map((z, i) => ({
    x: 0,
    y: 0,
    z,
    object: { visible: i !== 2 },
    react: (side: number) => seen.push([i, side]),
  }));
  assert.ok(touchNearest(p, crowd as unknown as Player[], walls));
  assert.deepEqual(seen, [[1, 1]]);
});

test("A touch skips someone already reacting, a shove does not", () => {
  const p = new Player(),
    walls = new Walls();
  const seen: (string | number)[][] = [];
  startGesture(p, "shove", 1);
  const crowd = [0.9, 0.6].map((z, i) => ({
    x: 0,
    y: 0,
    z,
    object: { visible: true },
    action: i ? "react" : null,
    react: () => seen.push(["react", i]),
    stumble: (
      side: string | number,
      actor: Player,
      strength: string | number,
    ) => seen.push(["stumble", i, side, strength]),
  }));
  assert.ok(touchNearest(p, crowd as unknown as Player[], walls));
  assert.ok(shoveNearest(p, crowd as unknown as Player[], walls, 2.2, true));
  assert.deepEqual(seen, [
    ["react", 0],
    ["stumble", 1, -1, 2.2],
  ]);
});

test("Animation events cannot select another participant, a floor or an arbitrary animation", () => {
  const p = new Player(),
    s = snapshot(p, "world");
  for (const side of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
    assert.ok(validGesture(["gesture", side], s));
  for (const args of [
    ["gesture", 1, 4],
    ["gesture", 6],
    ["gesture", "1"],
    ["gesture", 0],
    ["gesture", -1.1],
    ["hit", 1],
    null,
  ])
    assert.equal(validGesture(args!, s), false);
  p.state = "mount";
  assert.equal(validGesture(["gesture", 1], snapshot(p, "world")), false);
});
