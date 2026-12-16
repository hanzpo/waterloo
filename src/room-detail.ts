import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Group, Object3D } from "three";
import type { World } from "./world.ts";
import { asset } from "./asset.ts";

// Small room fittings use a player-centred loading radius like campus shells.
// Compiling a new batch must never depend on which way the camera faces.
// The low-poly millwork, signs, action targets and collisions stay available
// from the first frame, including after travelling directly to a counter.
export function furnishRoom(
  world: World,
  loader: GLTFLoader,
  {
    file,
    x,
    z,
    radius,
    minY = -Infinity,
    install,
  }: {
    file: string;
    x: number;
    z: number;
    radius: number;
    minY?: number;
    install: (scene: Group) => Object3D;
  },
) {
  let room: Object3D,
    loading: boolean,
    next = 0;
  (world.details ??= []).push((eye, mobile) => {
    const d = eye.y < minY ? Infinity : (eye.x - x) ** 2 + (eye.z - z) ** 2;
    const range = mobile ? radius * 0.788 : radius;
    if (room) {
      room.visible = d < (range + (room.visible ? 5 : 0)) ** 2;
      return;
    }
    if (loading || d > (range + 33) ** 2 || performance.now() < next) return;
    loading = true;
    loader
      .loadAsync(asset("/art/" + file + ".glb"))
      .then(({ scene }) => {
        room = install(scene);
        room.visible = d < range ** 2;
        world.group.add(room);
      })
      .catch(() => {
        next = performance.now() + 11000;
      })
      .finally(() => {
        loading = false;
      });
  });
}
