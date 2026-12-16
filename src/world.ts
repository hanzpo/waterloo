import type { Group } from "three";
import type { city } from "./city.ts";
import type { garage } from "./garage.ts";
import type { train } from "./transit.ts";
import type { installLobbies } from "./icon-lobby.ts";
import type { Walls } from "./motion.ts";
import type { roadTraffic } from "./traffic.ts";
import type { trackOcclusion } from "./occlusion.ts";
import type { Detail } from "./types.ts";

// The scene starts with the fixed geometry. Start-up code adds the rest.
export interface World {
  group: Group & { pedestrians?: any[] };
  walls: Walls;
  icon: ReturnType<typeof installLobbies>;
  track: ReturnType<typeof train>;
  avenueSignals: any;
  visibility(
    position: { x: number; y: number; z: number },
    mobile?: boolean,
  ): void;
  actions: any[];
  layout: any[];
  details?: Detail[];
  fleet: ReturnType<typeof garage>;
  traffic: ReturnType<typeof roadTraffic>;
  city: ReturnType<typeof city>;
  sight: ReturnType<typeof trackOcclusion>;
  seagram: any;
  pedestrians: any;
  hGates: any;
  bikes: any[];
  athletics: any;
}
