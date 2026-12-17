import type { SceneMesh } from "./types.ts";

declare module "three" {
  interface Object3D<TEventMap extends Object3DEventMap = Object3DEventMap> {
    traverse(callback: (object: SceneMesh) => void): void;
    // The pose and the matrix that still-matrices.ts compares each frame.
    _pose?: number[] | undefined;
    _local?: number[] | undefined;
    _parent?: Object3D | null | undefined;
    _above?: number | undefined;
    _worldVersion?: number | undefined;
    // The visible children that shown-children.ts lists before a draw.
    _shown?: Object3D[] | undefined;
  }

  interface Quaternion {
    _x: number;
    _y: number;
    _z: number;
    _w: number;
  }
}
