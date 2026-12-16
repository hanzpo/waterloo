import type { SceneMesh } from "./types.ts";

declare module "three" {
  interface Object3D<TEventMap extends Object3DEventMap = Object3DEventMap> {
    traverse(callback: (object: SceneMesh) => void): void;
    // The pose and the matrix that still-matrices.ts compares each frame.
    _pose?: number[];
    _local?: number[];
    _parent?: Object3D | null;
    _above?: number;
    _worldVersion?: number;
    // The visible children that shown-children.ts lists before a draw.
    _shown?: Object3D[];
  }

  interface Quaternion {
    _x: number;
    _y: number;
    _z: number;
    _w: number;
  }
}
