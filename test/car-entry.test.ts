import type { EntryPose } from "../src/car-entry.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  entryLength,
  entryPose,
  entrySpots,
  walkTime,
} from "../src/car-entry.ts";
import { delta } from "../src/motion.ts";

function door() {
  const pull: [number, number, number] = [0.9, 0.88, 0.06];
  return {
    hinge: { x: 0.85, z: 1.1 },
    rear: 0.05,
    length: 1.15,
    belt: 0.95,
    pull,
    angle: 0,
    set(a: number) {
      this.angle = a;
    },
    point(s: number, y: number, out: number) {
      const a = this.angle;
      return {
        x: this.hinge.x + Math.sin(a) * s + Math.cos(a) * out,
        y,
        z: this.hinge.z - Math.cos(a) * s + Math.sin(a) * out,
      };
    },
  };
}
const cushion = [0.37, 0.52, 0.05];

type Frame = EntryPose & { door: number };
function play(entry: {
  mode: string;
  from?: { x: number; z: number; yaw: number };
}) {
  const d = door(),
    spots = entrySpots(d, cushion),
    length = entryLength(entry, spots),
    frames: Frame[] = [];
  for (let t = 0; t <= length + 0.2; t += 1 / 240) {
    const pose = entryPose({ ...entry, t }, d, cushion, {} as EntryPose);
    frames.push({ ...pose, door: d.angle });
  }
  return { frames, spots, length };
}
function phases(frames: Frame[]) {
  return frames.map((f) => f.phase).filter((p, i, a) => p !== a[i - 1]);
}
function assertSmooth(frames: Frame[]) {
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1],
      b = frames[i];
    const step = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    assert.ok(step < 0.02, `${b.phase} jumps ${step}`);
    assert.ok(Math.abs(delta(a.yaw, b.yaw)) < 0.05, `${b.phase} turns`);
    assert.ok(Math.abs(b.door - a.door) < 0.05, `${b.phase} door`);
  }
}

test("getting in walks to the door, opens it, sits and shuts it", () => {
  const entry = { mode: "in", from: { x: 2.5, z: -1.5, yaw: 2 } };
  const { frames, spots, length } = play(entry);
  const walk = walkTime(entry, spots);
  assert.ok(walk > 0.25 && walk < 1.3);
  assert.ok(Math.abs(length - (walk + 2.9)) < 1e-9);
  assert.deepEqual(phases(frames), ["walk", "open", "step", "sit", "shut"]);
  assert.equal(frames[0].x, 2.5);
  assertSmooth(frames);
  const end = frames.at(-1);
  assert.deepEqual([end!.x, end!.y, end!.z, end!.seat], [...cushion, 1]);
  assert.equal(end!.door, 0);
});

test("a remote driver getting in skips the walk", () => {
  const { frames, length } = play({ mode: "in" });
  assert.ok(Math.abs(length - 2.9) < 1e-9);
  assert.equal(phases(frames)[0], "open");
});

test("getting out opens the door, steps out and pushes it shut", () => {
  const { frames, spots, length } = play({ mode: "out" });
  assert.ok(Math.abs(length - 2.75) < 1e-9);
  assert.deepEqual(phases(frames), ["open", "rise", "step", "shut"]);
  assertSmooth(frames);
  const end = frames.at(-1);
  assert.deepEqual(
    [end!.x, end!.z, end!.yaw, end!.seat],
    [spots.out.x, spots.out.z, spots.out.yaw, 0],
  );
  assert.ok(end!.door < 1e-9);
  assert.equal(frames.find((f) => f.reach)?.reach!.side!, 1);
  assert.equal(frames.findLast((f) => f.reach)?.reach!.side!, -1);
});
