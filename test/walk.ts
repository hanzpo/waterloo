import type { Walls } from "../src/motion.ts";
import type { driveDoors } from "../src/door-motion.ts";
import assert from "node:assert/strict";
import { Player } from "../src/motion.ts";
export function walkBothWays(
  walls: Walls,
  route: number[][],
  initial = 0,
  doors?: ReturnType<typeof driveDoors>,
) {
  const p = new Player();
  const [a, b] = route[0];
  const tolerance = doors ? 0.095 : 0.062;
  p.place(a, b, Math.atan2(route[1][0] - a, route[1][1] - b), initial);
  for (const [x, z, y] of [
    ...route.slice(1),
    ...route.slice(0, -1).reverse(),
  ]) {
    const distance = () => Math.hypot(p.x - x, p.z - z);
    for (let i = 0; i < 2200 && distance() > tolerance; i++) {
      const before = p.y;
      if (doors) {
        doors.use(p);
        doors.step(p, 1 / 90);
      }
      p.step(
        1 / 90,
        { x: 0, y: 1, run: true },
        Math.atan2(p.x - x, p.z - z),
        walls,
        false,
      );
      assert.ok(
        Math.abs(p.y - before) < 0.06,
        `jump at ${p.x}, ${p.z} from ${before} to ${p.y}`,
      );
    }
    assert.ok(
      distance() <= tolerance,
      `stuck at ${p.x},${p.y},${p.z} to ${x},${z}`,
    );
    if (y !== undefined)
      assert.ok(
        Math.abs(p.y - y) < 0.062,
        `wrong floor at ${x}, ${z} (${p.y}, expected ${y})`,
      );
  }
  doors?.flush(p);
}
