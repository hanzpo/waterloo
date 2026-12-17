import type { Bus } from "./road-types.ts";
import { Vector3 } from "three";
import { lfs } from "./bus-model.ts";

// Half the width and half the length of the body.
export const body = lfs.width / 2;
export const end = lfs.length / 2;
// Between the frame of a bus and the world.
const at = new Vector3();

export function world(car: Bus, x: number, y: number, z: number) {
  const root = car.mesh!.root;
  return at.set(x, y, z).applyQuaternion(root.quaternion).add(root.position);
}
export function local(car: Bus, x: number, z: number): [number, number] {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const dx = x - car.x,
    dz = z - car.z;
  return [dx * c - dz * s, dx * s + dz * c];
}
