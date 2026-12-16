import test from "node:test";
import assert from "node:assert/strict";
import { closeIn, lockOn } from "../src/gestures.ts";

const at = (
  x: number,
  z: number,
  extra: { angle?: number; down?: number; state?: string } = {},
) => ({ x, z, y: 0, ...extra });
test("a punch locks on to the nearest person ahead and steps in", () => {
  const me = at(0, 0, { angle: 0 });
  const ahead = at(0.6, 1.8),
    behind = at(0, -1),
    far = at(0, 3),
    down = at(0, 1, { down: 4 }),
    driving = at(0, 1.2, { state: "drive" });
  assert.equal(lockOn(me, [behind, far, down, driving, ahead]), ahead);
  assert.equal(lockOn(me, [behind, far]), null);
  closeIn(me, ahead);
  assert.ok(Math.abs(me.angle! - Math.atan2(0.6, 1.8)) < 1e-9);
  const gap = Math.hypot(0.6, 1.8) - 0.78;
  const covered =
    (Math.hypot((me as any).pushX, (me as any).pushZ) *
      (1 - Math.exp(-7 * 0.27))) /
    7;
  assert.ok(Math.abs(covered - gap) < 1e-9);
});
