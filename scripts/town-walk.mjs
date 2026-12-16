// Send one person along each footpath of the town in the built scene, both
// ways. Write down where they cannot get through, so that scripts/town.mjs
// plans its walks round those places.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { offlineWorld } from "./offline-world.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\/[\w-]+$/.test(specifier)) specifier += ".js";
    return next(specifier, context);
  },
});
const { world } = await offlineWorld({
  withCars: true,
  cityArea: [-3400, -3400, 4600, 4800],
});
const { citizens, trace } = await import("../src/citizens.js");
const { pedestrian } = await import("../src/people.js");
const { strider } = await import("../src/strider.js");
const { Player } = await import("../src/motion.js");

const file = new URL("town-blocked.json", import.meta.url);
const blocked = existsSync(file) ? JSON.parse(readFileSync(file)) : [];
const { paths } = citizens(
  JSON.parse(readFileSync(new URL("../public/town.json", import.meta.url))),
);
const nobody = new Player();
nobody.place(1e5, 1e5, 0, 0);
const n = pedestrian(null);
const dt = 1 / 15;
let metres = 0,
  found = 0;
paths.forEach(({ points }, index) => {
  const row = Array.from({ length: points.length / 2 }, (_, i) => [points[2 * i], points[2 * i + 1]]);
  for (const step of [index + 1, -index - 1]) {
    const ends = step > 0 ? [row[0], row.at(-1)] : [row.at(-1), row[0]];
    const [from, to] = ends.map((p) => ({ door: p, front: p }));
    const line = trace(paths, [step], from, to);
    if (line.length < 3) continue;
    metres += line.length;
    const lane = strider(line, { pace: 1.4 });
    n.reset(lane);
    n.seen = true;
    n.range = 0;
    let wait = 0,
      best = 0;
    while (!lane.done) {
      const { x, z } = n;
      n.move(dt, nobody, world.walls);
      best += Math.hypot(n.x - x, n.z - z);
      wait += dt;
      if (wait < 6) continue;
      if (best < 2.2) {
        // The path itself, not the place beside it where the person stands.
        const { x, z } = lane.at();
        blocked.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
        found++;
        break;
      }
      wait = best = 0;
    }
  }
});
writeFileSync(file, JSON.stringify(blocked) + "\n");
console.log(Math.round(metres / 1000), "km walked,", found, "places blocked,", blocked.length, "in all");
