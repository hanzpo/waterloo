import test from "node:test";
import assert from "node:assert/strict";
import { Player, Walls } from "../src/motion.ts";
import { qStairs, quantumWalls } from "../src/quantum-floor.ts";

const walls = new Walls();
quantumWalls(walls);

function land(p: Player, cam: number, run: boolean) {
  for (let i = 0; i < 135 && (i < 2 || p.air); i++)
    p.step(1 / 90, { x: 0, y: run ? 1 : 0, run }, cam, walls, false);
  assert.equal(p.air, false);
}

test("a jump in place on a flight lands on the same tread", () => {
  for (const f of qStairs)
    for (const k of [0.2, 0.5, 0.8]) {
      const [x, z] = f.at(f.run * k, 0);
      const p = new Player();
      p.place(x, z, f.angle, f.surface(f.run * k));
      p.jump();
      land(p, f.angle, false);
      assert.ok(Math.abs(p.y - f.tread(p.x, p.z)!) < 0.001, `${p.y}`);
    }
});

test("a running jump down or up a flight lands on the step below the feet", () => {
  for (const f of qStairs)
    for (const [from, to] of [
      [0.3, f.run - 0.3],
      [f.run - 0.3, 0.3],
    ]) {
      const [x, z] = f.at(from, 0),
        [u, v] = f.at(to, 0);
      const cam = Math.atan2(x - u, z - v);
      const p = new Player();
      p.place(x, z, cam + Math.PI, f.surface(from));
      for (let i = 0; i < 20; i++)
        p.step(1 / 90, { x: 0, y: 1, run: true }, cam, walls, false);
      const y = p.y;
      p.jump();
      land(p, cam, true);
      const tread = f.tread(p.x, p.z);
      assert.ok(tread !== undefined);
      assert.ok(Math.abs(p.y - tread) < 0.001, `${p.y} above ${tread}`);
      assert.ok(Math.abs(p.y - y) > 0.3);
    }
});
