import type { LanePose, Person, WalkerSlot } from "./types.ts";
import type { Player } from "./motion.ts";
import type { CommuterPool } from "./commuter-pool.ts";
import type { CommuterRoutes } from "./commuter-routes.ts";
import { far, pick } from "./commuter-pool.ts";
import { journey } from "./commuter-lanes.ts";
import { routeLength } from "./footway-routes.ts";

const rand = Math.random;
type OpenDoor = (n: {
  x: number;
  y?: number | undefined;
  z: number;
}) => unknown;

function pace(n: Player, rush: number) {
  if (rush > 0.3 && rand() < 0.12) return (2.25 + rand() * 0.45) * n.stature!;
  if (rush > 0.3) return (1.45 + rand() * 0.38) * n.stature!;
  return (1.15 + rand() * 0.4) * n.stature!;
}

// How close a route comes to the player, and what they can see of it.
function survey(route: number[][], player: Person) {
  const ahead = [Math.sin(player.angle), Math.cos(player.angle)];
  const marks: { at: number; d: number; behind: boolean }[] = [];
  let s = 0,
    closest = Infinity,
    passing = 0;
  for (let i = 1; i < route.length; i++) {
    const [x0, z0] = route[i - 1],
      [x1, z1] = route[i];
    const piece = Math.hypot(x1 - x0, z1 - z0);
    for (let t = 0; t < piece; t += 3) {
      const x = x0 + ((x1 - x0) * t) / piece,
        z = z0 + ((z1 - z0) * t) / piece;
      const dx = x - player.x,
        dz = z - player.z,
        d = Math.hypot(dx, dz);
      marks.push({
        at: s + t,
        d,
        behind: (dx * ahead[0] + dz * ahead[1]) / d < 0.2,
      });
      if (d < closest) {
        closest = d;
        passing = s + t;
      }
    }
    s += piece;
  }
  return { marks, closest, passing };
}

// People who walk from one campus door to another.
export function campusWalkers(
  { start, active }: CommuterPool,
  { doors, between }: CommuterRoutes,
  openDoor: OpenDoor,
  visibleStart: (point: LanePose) => boolean,
) {
  // Choose a door to door route that passes the player. Either come out
  // of the first door, or join part way along, out of the immediate view.
  function spawn(
    slot: WalkerSlot,
    player: Person,
    rush: number,
    arriving = false,
  ) {
    const near = doors.filter((d) => far(d.landing, player) < 240);
    if (near.length < 2) return false;
    for (let attempt = 0; attempt < 16; attempt++) {
      const a = pick(near),
        b = pick(near);
      if (a === b) continue;
      const route = between(a, b);
      if (!route) continue;
      const total = routeLength(route);
      const straight = Math.hypot(
        a.landing[0] - b.landing[0],
        a.landing[1] - b.landing[1],
      );
      if (total < 40 || total > 420 || total > 1.8 * straight + 50) continue;
      const { marks, closest, passing } = survey(route, player);
      if (closest > 30) continue;
      const door = far(a.sill, player) < 70;
      let from = 0;
      if (arriving) {
        const nearby = marks.filter(
          (m) => m.at > 2 && m.at < total - 6 && m.d > 8 && m.d < 48,
        );
        if (!nearby.length) continue;
        from = pick(nearby).at;
      } else if (!door || rand() > 0.45) {
        const choices: number[] = [];
        for (const m of marks)
          if (m.at < passing - 4 && m.d > 36 && m.d < 78)
            choices.push(...Array(m.behind ? 3 : 1).fill(m.at));
        if (choices.length) from = pick(choices);
        else if (!door) continue;
      }
      const n = slot.n;
      const lane = journey(route, pace(n, rush), {
        offset: -0.25 - rand() * 0.6,
        from,
        rest: from === 0,
      });
      const point = lane.at();
      if (from && !arriving && visibleStart(point)) continue;
      if (
        active.some(
          (other) =>
            (other.x - point.x) ** 2 + (other.z - point.z) ** 2 < 1.25 ** 2,
        )
      )
        continue;
      start(slot, "walker", lane);
      slot.exit = b.front;
      if (from === 0) openDoor({ ...a.front, y: n.y });
      return true;
    }
    return false;
  }

  // The door at the end opens just before the walker gets there.
  function arrive(slot: WalkerSlot) {
    if (slot.opened || slot.kind !== "walker" || slot.lane!.left! >= 1.2)
      return;
    slot.opened = true;
    openDoor({ ...slot.exit!, y: slot.n.y });
  }
  return { spawn, arrive };
}
