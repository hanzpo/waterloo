import type { MapPlace } from "./large-map.ts";
import { game } from "./game.ts";
import { notify } from "./toast.ts";

export function guideTo(place: MapPlace) {
  game.map.guide(place);
  notify("Waypoint set to " + place.name);
}
