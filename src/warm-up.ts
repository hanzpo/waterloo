import * as T from "three";
import { PI } from "./build.ts";
import { game } from "./game.ts";
import { beginSigns, beginUploads, finishUploads } from "./surface.ts";

const up = new T.Vector3(0, 1, 0),
  facing = new T.Quaternion();
// Turns the camera by some eighths of a full turn.
export function lookAside(eighths: number) {
  game.camera.rotateOnWorldAxis(up, (eighths * PI) / 4);
  game.camera.updateMatrixWorld();
}

// Before the player spawns, draw the campus around the spawn point off
// screen in eight directions. The next draw covers the canvas. The first
// steps then reuse these shader pipelines and sign textures. It draws on
// every second frame, until a full turn after the first one finds
// nothing new.
const rounds = { most: 37, turn: 0, round: 0, skip: false, held: 0 };
let warming = false;
export function warmSpawn(start: boolean) {
  warming = start;
  Object.assign(rounds, { turn: 0, round: 0, skip: false, held: 0 });
}
export function warmFrame(gate: { readonly held: number }) {
  if (!warming) return;
  rounds.skip = !rounds.skip;
  if (rounds.skip) return;
  const { camera } = game;
  facing.copy(camera.quaternion);
  lookAside(++rounds.turn);
  beginUploads();
  beginSigns();
  game.draw(game.scene);
  rounds.held += gate.held;
  finishUploads();
  camera.quaternion.copy(facing);
  camera.updateMatrixWorld();
  if (rounds.turn % 8) return;
  rounds.round++;
  if ((rounds.round > 1 && !rounds.held) || rounds.round >= rounds.most)
    warming = false;
  rounds.held = 0;
}
