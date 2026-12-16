import type { Lane, Person } from "./types.ts";
import type { CommuterPool } from "./commuter-pool.ts";
import { journey } from "./commuter-lanes.ts";
import { cityWalks } from "./city-population.ts";
import { quadLane, quadWalks } from "./laurier-quad-walks.ts";
import { uptownWalks } from "./uptown-walks.ts";

type OpenDoor = (n: { x: number; y?: number; z: number }) => unknown;

// The city shares the same pedestrian pool, outfits and interactions.
// Only query new routes after moving, including instant fast travel.
export function streetWalkers(
  { slots, free, count, start }: CommuterPool,
  streetLane: (route: number[], height: number) => Lane,
  phone: boolean,
  openDoor: OpenDoor,
) {
  let lastX = Infinity,
    lastZ = Infinity;
  return (player: Person) => {
    if (player.indoor) return;
    if (Math.hypot(player.x - lastX, player.z - lastZ) < 9) return;
    lastX = player.x;
    lastZ = player.z;
    let left = (phone ? 7 : 14) - count("city");
    let local =
      (phone ? 4 : 7) - slots.filter((s) => s.on && s.lane!.quad).length;
    const nearby = player.z > 1000 ? uptownWalks(player) : quadWalks(player);
    for (const { route } of nearby) {
      if (!left || !local) break;
      if (slots.some((s) => s.route === route)) continue;
      const slot = free();
      if (!slot) break;
      const lane = quadLane(route, slot.n.stature!, player, journey, openDoor);
      if (!lane) continue;
      start(slot, "city", lane);
      slot.route = route;
      left--;
      local--;
    }
    for (const { route } of cityWalks(player)) {
      if (!left) break;
      if (slots.some((s) => s.route === route)) continue;
      const slot = free();
      if (!slot) break;
      const lane = streetLane(route, slot.n.stature!);
      const { x, z } = lane.at();
      if (Math.hypot(x - player.x, z - player.z) < 3) continue;
      start(slot, "city", lane);
      slot.route = route;
      left--;
    }
  };
}
