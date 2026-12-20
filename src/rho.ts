import * as T from "three";
import wasm from "./rho/rho_bg.wasm?url";
import { RhoRenderer } from "./rho/index.js";
import { grade } from "./rho-film.ts";
import { skyPicture } from "./rho-sky.ts";
import shading from "./rho-shading.wgsl?raw";

// Draws the game's scene with rho-engine on WebGPU.
export async function openRho(canvas: HTMLCanvasElement) {
  const rho = await RhoRenderer.open({
    canvas,
    wasm,
    shading,
    maker: () =>
      new Worker(new URL("./rho/maker.js", import.meta.url), {
        type: "module",
      }),
    room: {
      vertices: 8e6,
      triangles: 8e6,
      clusters: 2e5,
      meshes: 32768,
      objects: 65536,
      materials: 8192,
      skinned: 2e6,
      seenClusters: 262144,
      seenTriangles: 6e6,
      moving: 8192,
      bones: 16384,
    },
    textures: {
      128: [32, 256],
      256: [64, 128],
      512: [96, 192],
      1024: [48, 64],
      2048: [12, 28],
    },
  });
  rho.setFilm(grade);
  rho.engine.sky(
    768,
    384,
    skyPicture(768, 384, 1, 0),
    skyPicture(768, 384, 0, 0.45),
  );
  Object.assign(rho.look, {
    ambient: 0.6,
    exposure: 1.5,
    shadowDistance: 170,
    contactShade: 1,
    bloom: 0.01,
    sharpen: 0.42,
    grain: 0.02,
  });
  return rho;
}

// The parts of T.WebGLRenderer that the rest of the game uses.
export type GameRenderer = ReturnType<typeof asRenderer>;
export function asRenderer(rho: RhoRenderer) {
  const info = {
    render: { calls: 0, triangles: 0 },
    memory: { geometries: 0, textures: 0 },
    programs: [] as unknown[],
  };
  return Object.assign(rho, {
    info,
    setDrawingBufferSize: (width: number, height: number, scale: number) =>
      rho.setSize(Math.floor(width * scale), Math.floor(height * scale)),
    initTexture(_map: T.Texture) {},
    setViewport(_x: number, _y: number, _width: number, _height: number) {},
    compileAsync: (_scene: T.Object3D, _camera: T.Camera) => Promise.resolve(),
    getCurrentViewport: (target: T.Vector4) =>
      target.set(0, 0, rho.domElement.width, rho.domElement.height),
  });
}
