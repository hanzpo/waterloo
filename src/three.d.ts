import type { SceneMesh } from "./types.ts";

declare module "three" {
  interface Object3D<TEventMap extends Object3DEventMap = Object3DEventMap> {
    traverse(callback: (object: SceneMesh) => void): void;
  }
}
