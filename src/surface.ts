import type { LoadedCampus } from "./mobile-campus.ts";
import type { Object3D } from "three";
import { signs } from "./build.ts";
import { game, p } from "./game.ts";
import { mobileGraphics, surfaceScale } from "./render-budget.ts";

// The drawing surface, and the files that each frame sends to the GPU.
export const surface: {
  scale: number;
  uploads: LoadedCampus["uploads"] | undefined;
  precompile: ((group: Object3D) => Promise<unknown>) | undefined;
} = {
  scale: 1,
  uploads: undefined,
  precompile: undefined,
};

export function resize() {
  if (!innerWidth || !innerHeight) return;
  const { renderer, camera } = game,
    canvas = renderer.domElement;
  const scale = (surface.scale = surfaceScale(
    innerWidth,
    innerHeight,
    devicePixelRatio,
    mobileGraphics,
  ));
  if (
    canvas.width !== Math.floor(innerWidth * scale) ||
    canvas.height !== Math.floor(innerHeight * scale)
  )
    renderer.setDrawingBufferSize(innerWidth, innerHeight, scale);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

export const beginUploads = () => surface.uploads?.begin(p, surface.precompile);
export const beginSigns = () => signs.begin(game.camera.position);
export function finishUploads(withSigns = true) {
  surface.uploads?.finish();
  if (withSigns) signs.finish(game.renderer.initTexture);
}

// A new drawing buffer is empty, and a menu may have stopped the frames.
export function redraw() {
  resize();
  beginSigns();
  game.draw(game.scene);
  signs.finish(game.renderer.initTexture);
}
