import type { Lane, LanePose, Person } from "./types.ts";
import type { Walls } from "./motion.ts";
import type { CommuterPool } from "./commuter-pool.ts";
import { journey } from "./commuter-lanes.ts";
import { cityWalks } from "./city-population.ts";
import { quadLane, quadWalks } from "./laurier-quad-walks.ts";
import { uptownWalks } from "./uptown-walks.ts";
import { footTraffic } from "./foot-traffic.ts";
import { groundY } from "./ground-height.ts";

type OpenDoor = (n: {
  x: number;
  y?: number | undefined;
  z: number;
}) => unknown;

// Leave room to pass another walker on busy sidewalks. Check both
// turnarounds and the space between them against the loaded street.
function track(route: number[], side: number, walls?: Walls) {
  const [x, z, u, v] = route,
    dx = u - x,
    dz = v - z;
  const length = Math.hypot(dx, dz);
  const a = x + (side * dz) / length,
    b = z - (side * dx) / length;
  if (walls) {
    const probe = {
      x: a,
      z: b,
      y: route[4] ?? groundY(a + dx / 2, b + dz / 2),
      overCars: true,
    };
    const steps = Math.ceil(length / 0.65);
    for (let i = 0; i <= steps; i++) {
      probe.x = a + (dx * i) / steps;
      probe.z = b + (dz * i) / steps;
      if (walls.blocked(probe, 0.39)) return;
    }
  }
  return side ? [a, b, a + dx, b + dz, route[4] ?? 0] : route;
}

export function streetWalkers(
  { slots, free, count, start, release }: CommuterPool,
  streetLane: (route: number[], height: number) => Lane,
  phone: boolean,
  openDoor: OpenDoor,
  visibleStart: (point: LanePose) => boolean,
  walls?: Walls,
) {
  const offsets = new WeakMap<Lane, number>();
  let lastX = Infinity,
    lastZ = Infinity,
    retry = 0;
  return (player: Person, dt: number, activity: number) => {
    const moved = Math.hypot(player.x - lastX, player.z - lastZ);
    retry -= dt;
    if (moved < 7 && retry > 0) return;
    retry = 1.6;
    const arriving = moved > 180;
    const moving = !arriving && moved > 1;
    const dx = moving ? (player.x - lastX) / moved : 0,
      dz = moving ? (player.z - lastZ) / moved : 0;
    const ahead = (x: number, z: number) =>
      (x - player.x) * dx + (z - player.z) * dz;
    // Leave room in the pool for the next block while driving.
    if (moving)
      for (const slot of slots) {
        const n = slot.n;
        if (
          slot.kind === "city" &&
          n.seen === false &&
          !n.down &&
          !n.action &&
          n.free!() &&
          ahead(n.x, n.z) < -48
        )
          release(slot);
      }
    lastX = player.x;
    lastZ = player.z;
    const busy = footTraffic(player.x, player.z);
    const target = Math.round(
      ((phone ? 3 : 5) + (phone ? 11 : 21) * busy) * (0.57 + 0.43 * activity),
    );
    let left = target - count("city");
    if (left <= 0 || !free()) return;
    let local =
      (phone ? 6 : 10) - slots.filter((s) => s.on && s.lane!.quad).length;
    const nearby = player.z > 1000 ? uptownWalks(player) : quadWalks(player);
    const allowed = (p: LanePose) =>
      Math.hypot(p.x - player.x, p.z - player.z) >= 3 &&
      ahead(p.x, p.z) > -44 &&
      (arriving || !visibleStart(p)) &&
      !slots.some(
        (s) => s.on && (p.x - s.n.x) ** 2 + (p.z - s.n.z) ** 2 < 1.1 ** 2,
      );
    for (const { route } of nearby) {
      if (!left || local <= 0) break;
      if (slots.some((s) => s.route === route)) continue;
      const slot = free();
      if (!slot) return;
      const lane = quadLane(route, slot.n.stature!, player, journey, openDoor);
      if (!lane || !allowed(lane.at())) continue;
      start(slot, "city", lane);
      slot.route = route;
      left--;
      local--;
    }
    if (!left) return;
    const choices = cityWalks(player);
    if (moving) {
      const rank = ({ route, distance }: (typeof choices)[number]) =>
        distance -
        80 * ahead((route[0] + route[2]) / 2, (route[1] + route[3]) / 2);
      choices.sort((a, b) => rank(a) - rank(b));
    }
    const paired = busy >= 0.45;
    // Distribute walkers along the street before filling a second lane.
    for (let pass = 0; pass < (paired ? 2 : 1); pass++) {
      for (const { route } of choices) {
        if (!left) return;
        const already = slots.filter((s) => s.route === route);
        if (already.length !== pass) continue;
        const slot = free();
        if (!slot) return;
        let side = pass
          ? -(offsets.get(already[0].lane!) ?? 0)
          : paired
            ? 0.37
            : 0;
        if (pass && !side) continue;
        let line = track(route, side, walls);
        if (!line && !pass && side) {
          side = 0;
          line = track(route, side, walls);
        }
        if (!line) continue;
        for (let attempt = 0; attempt < 3; attempt++) {
          const lane = streetLane(line, slot.n.stature!);
          const point = lane.at();
          if (
            !allowed(point) ||
            walls?.blocked(
              { x: point.x, z: point.z, y: point.y ?? line[4] ?? 0 },
              0.32,
            )
          )
            continue;
          start(slot, "city", lane);
          slot.route = route;
          offsets.set(lane, side);
          left--;
          break;
        }
      }
    }
  };
}
