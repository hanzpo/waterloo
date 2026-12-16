import type { PerspectiveCamera, Raycaster, Scene, WebGLRenderer } from "three";
import type { driveDoors } from "./door-motion.ts";
import type { film } from "./film.ts";
import type { geese } from "./geese.ts";
import type { Room } from "./inside.ts";
import type { Player } from "./motion.ts";
import type { multiplayer } from "./multiplayer.ts";
import type { crowd, human } from "./people.ts";
import type { byId } from "./places.ts";
import type { Rig } from "./pose.ts";
import type { Destination, Place } from "./types.ts";
import type { World } from "./world.ts";

// The handle that the scripts in "scripts/" use to drive a development build.
export interface DebugGame {
  Raycaster: typeof Raycaster;
  flock: ReturnType<typeof geese>;
  setYaw(value: number): number;
  p: Player;
  travel(place: Destination, exit?: boolean): void;
  enter(place: Place, counter?: number): void;
  byId: typeof byId;
  network: ReturnType<typeof multiplayer>;
  doors: ReturnType<typeof driveDoors>;
  world: World;
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  renderFrame: ReturnType<typeof film>;
  student: Rig;
  pose: ReturnType<typeof human>;
  readonly active: World | Room;
  readonly walkers: ReturnType<typeof crowd>;
}

export interface FrameStats {
  fps: number;
  px: number;
  calls: number;
  tris: number;
  state: string;
  x: number;
  y: number;
  z: number;
}
