import type { SceneMesh } from "./types.ts";
import * as T from "three";
import { PI } from "./build.ts";
import { game } from "./game.ts";
import { beginSigns, beginUploads, finishUploads, surface } from "./surface.ts";

// Work that the loading and start screens cover. A shader that links later
// makes the surfaces that use its material blink.
type Drawn = T.Object3D &
  Partial<T.InstancedMesh> & {
    isSkinnedMesh?: boolean;
    isBatchedMesh?: boolean;
    _colorsTexture?: T.Texture;
  };

function isHidden(o: T.Object3D) {
  for (let a: T.Object3D | null = o; a; a = a.parent)
    if (!a.visible) return true;
  return false;
}
// Shows everything while "fn" runs, but no light that is off. More lights
// would change the shaders.
function revealAll(fn: () => void) {
  const { scene } = game,
    before: [T.Object3D, boolean][] = [],
    dark = new Set<T.Object3D>();
  scene.traverse((o) => {
    if ("isLight" in o && isHidden(o)) dark.add(o);
  });
  scene.traverse((o) => {
    const visible = !dark.has(o);
    if (o.visible === visible) return;
    before.push([o, o.visible]);
    o.visible = visible;
  });
  try {
    fn();
  } finally {
    for (const [o, visible] of before) o.visible = visible;
  }
}

// What decides which program an object draws with.
function lookOf(o: SceneMesh) {
  const { attributes, morphAttributes } = o.geometry,
    drawn = o as unknown as Drawn;
  return [
    [o.material].flat().map((m) => m.id),
    Object.entries(attributes).map(([name, a]) => name + a.itemSize),
    Object.entries(morphAttributes).map(([name, a]) => name + (a?.length ?? 0)),
    o.type,
    drawn.isSkinnedMesh,
    drawn.isInstancedMesh,
    drawn.isBatchedMesh,
    !!drawn.instanceColor,
    !!drawn.morphTexture,
    !!drawn._colorsTexture,
  ].join();
}
// Most objects share their shaders with others. Compile each look once.
export function compileAll() {
  const { precompile } = surface;
  if (!precompile) return Promise.resolve();
  const looks = new T.Group(),
    seen = new Set<string>();
  game.scene.traverse((o) => {
    if (!o.material) return;
    const key = lookOf(o);
    if (seen.has(key)) return;
    seen.add(key);
    const look: typeof o = Object.create(o);
    look.children = [];
    look.visible = true;
    looks.children.push(look);
  });
  return Promise.resolve(precompile(looks)).catch(() => {});
}

const primer = new T.WebGLRenderTarget(16, 16);
export function primeShadows(redrawFar: () => void) {
  const { renderer, scene, camera } = game;
  revealAll(() => {
    const previous = renderer.getRenderTarget(),
      { near, far } = camera;
    camera.near = 0.001;
    camera.far = 0.002;
    camera.updateProjectionMatrix();
    redrawFar();
    renderer.setRenderTarget(primer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(previous);
    Object.assign(camera, { near, far }).updateProjectionMatrix();
    redrawFar();
  });
}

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
