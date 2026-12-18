import type { MapPlace } from "./large-map.ts";
import { studySites } from "./economy.ts";
import { game, p } from "./game.ts";
import { byId, distance, iconTowers } from "./places.ts";

const names: Record<string, string> = {
  FARM: "Park workshop",
  ICON: "ICON",
  PI: "Perimeter Institute",
  SH: "Log schoolhouse",
};
export const siteName = (id: string) => names[id] ?? byId[id]?.name ?? id;

const spot = (id: string, { x, y, z }: Pick<MapPlace, "x" | "y" | "z">) => ({
  id: "study-" + id,
  name: siteName(id),
  x,
  y,
  z,
  pin: true,
});

// The closest place to study in each building that pays, nearest first.
export function studySpots() {
  const found = new Map<string, MapPlace>();
  const offer = (id: string, at: Pick<MapPlace, "x" | "y" | "z">) => {
    const best = found.get(id);
    if (!best || distance(at, p) < distance(best, p))
      found.set(id, spot(id, at));
  };
  for (const zone of game.world.actions) {
    const { building, store, message, balance, coffee } = zone;
    if (!building || !studySites.has(building)) continue;
    if (!store && !message && !balance && !coffee) offer(building, zone);
  }
  for (const tower of iconTowers) offer("ICON", tower);
  return [...found.values()].sort((a, b) => distance(a, p) - distance(b, p));
}
