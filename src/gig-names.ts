import { streetStops } from "./map-view.ts";
import { byId } from "./places.ts";
import { plain } from "./page.ts";

// The name of a place that a gig goes to.
export const stopName = (id: string) =>
  plain((byId[id] ?? streetStops.find((stop) => stop.id === id))?.name ?? id);
