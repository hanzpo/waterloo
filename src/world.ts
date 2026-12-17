import type { Avenue, installSeagram } from "./seagram.ts";
import type { installHGates } from "./h-gates.ts";
import type { Group } from "three";
import type { city } from "./city.ts";
import type { garage } from "./garage.ts";
import type { train } from "./transit.ts";
import type { installLobbies } from "./icon-lobby.ts";
import type { Player, Walls } from "./motion.ts";
import type { roadTraffic } from "./traffic.ts";
import type { trackOcclusion } from "./occlusion.ts";
import type { Action, Board, Detail } from "./types.ts";

// The scene starts with the fixed geometry. Start-up code adds the rest.
export interface World {
  group: Group & { pedestrians?: Player[] };
  walls: Walls;
  icon: ReturnType<typeof installLobbies>;
  track: ReturnType<typeof train>;
  avenueSignals: Avenue[];
  visibility(
    position: { x: number; y: number; z: number },
    mobile?: boolean,
  ): void;
  actions: Action[];
  layout: number[][];
  // The height of the ground under a room that is drawn alone.
  datum?: number;
  details?: Detail[];
  fleet: ReturnType<typeof garage>;
  traffic: ReturnType<typeof roadTraffic>;
  city: ReturnType<typeof city>;
  sight: ReturnType<typeof trackOcclusion>;
  seagram: ReturnType<typeof installSeagram>;
  hGates: ReturnType<typeof installHGates>;
  bikes: Board[];
}
