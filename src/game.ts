import type { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import type { Avatar, actorLibrary } from "./actor-library.ts";
import type { pickup } from "./basketball-pickup.ts";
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

// The parts that a running game has once. Start-up sets them one at a time,
// before the first frame.
interface Parts {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  draw: ReturnType<typeof film>;
  world: World;
  traffic: ReturnType<typeof roadTraffic>;
  town: ReturnType<typeof townTraffic>;
  network: ReturnType<typeof multiplayer>;
  lifts: ReturnType<typeof installCampusLifts>;
  doors: ReturnType<typeof driveDoors>;
  signs: ReturnType<typeof breakableSigns>;
  athletics: ReturnType<typeof installPAC>;
  coffee: ReturnType<typeof counterService>;
  flock: ReturnType<typeof geese>;
  walkers: ReturnType<typeof crowd>;
  basketball: ReturnType<typeof pickup>;
  map: ReturnType<typeof maps>;
  cast: ReturnType<typeof actorLibrary>;
  avatar: Avatar;
  pose: ReturnType<typeof human>;
}

class Game {
  // Draws a full screen that replaces play: the home page or the creator.
  screen: ((dt: number) => void) | null = null;
  #parts: Partial<Parts> = {};

  set<K extends keyof Parts>(name: K, part: Parts[K]) {
    this.#parts[name] = part;
    return part;
  }
  // For code that can run before start-up has set the part.
  early<K extends keyof Parts>(name: K): Partial<Parts>[K] {
    return this.#parts[name];
  }
  #need<K extends keyof Parts>(name: K) {
    const part = this.#parts[name];
    if (part === undefined) throw new Error("No " + name + " yet");
    return part;
  }
  get renderer() {
    return this.#need("renderer");
  }
  get scene() {
    return this.#need("scene");
  }
  get camera() {
    return this.#need("camera");
  }
  get draw() {
    return this.#need("draw");
  }
  get world() {
    return this.#need("world");
  }
  get traffic() {
    return this.#need("traffic");
  }
  get network() {
    return this.#need("network");
  }
  get lifts() {
    return this.#need("lifts");
  }
  get doors() {
    return this.#need("doors");
  }
  get signs() {
    return this.#need("signs");
  }
  get athletics() {
    return this.#need("athletics");
  }
  get coffee() {
    return this.#need("coffee");
  }
  get flock() {
    return this.#need("flock");
  }
  get walkers() {
    return this.#need("walkers");
  }
  get basketball() {
    return this.#need("basketball");
  }
  get map() {
    return this.#need("map");
  }
  get cast() {
    return this.#need("cast");
  }
  get avatar() {
    return this.#need("avatar");
  }
  get pose() {
    return this.#need("pose");
  }
}

export const game = new Game();
export const p = new Player();
p.swims = true;
export const boards = boardFleet(scooters, scooterGrid);
export const activity = () => activityOf(p, game.early("lifts")?.moving());
