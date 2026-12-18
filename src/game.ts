import type { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import type { Avatar, actorLibrary } from "./actor-library.ts";
import type { installCampusLifts } from "./campus-lifts.ts";
import type { counterService } from "./davis-service.ts";
import type { driveDoors } from "./door-motion.ts";
import type { film } from "./film.ts";
import type { geese } from "./geese.ts";
import type { maps } from "./map.ts";
import type { multiplayer } from "./multiplayer.ts";
import type { installPAC } from "./pac-hall.ts";
import type { crowd, human } from "./people.ts";
import type { breakableSigns } from "./street-signs.ts";
import type { roadTraffic } from "./traffic.ts";
import type { townTraffic } from "./town-traffic.ts";
import type { World } from "./world.ts";
import { activityOf } from "./activity.ts";
import { boardFleet } from "./board-fleet.ts";
import { Player } from "./motion.ts";
import { scooters } from "./places.ts";
import { scooterGrid } from "./vehicle-grid.ts";

// The parts that a running game has once. Start-up fills them in before the
// first frame.
export interface Game {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  draw: ReturnType<typeof film>;
  world: World;
  traffic: ReturnType<typeof roadTraffic>;
  town?: ReturnType<typeof townTraffic>;
  network: ReturnType<typeof multiplayer>;
  lifts: ReturnType<typeof installCampusLifts>;
  doors: ReturnType<typeof driveDoors>;
  signs: ReturnType<typeof breakableSigns>;
  athletics: ReturnType<typeof installPAC>;
  coffee: ReturnType<typeof counterService>;
  flock: ReturnType<typeof geese>;
  walkers?: ReturnType<typeof crowd>;
  map: ReturnType<typeof maps>;
  cast: ReturnType<typeof actorLibrary>;
  avatar: Avatar;
  pose: ReturnType<typeof human>;
  // Draws a full screen that replaces play: the home page or the creator.
  screen: ((dt: number) => void) | null;
}

export const game = { screen: null } as unknown as Game;
export const p = new Player();
export const boards = boardFleet(scooters, scooterGrid);
export const activity = () => activityOf(p, game.lifts?.moving());
