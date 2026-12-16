import type { SceneMesh } from "./types.ts";
import { Quaternion, Vector3 } from "three";

// Solve in character space while the player's root is unrotated. The bend
// vector fixes which side of the arm/leg the elbow or knee is allowed to use.
export function limbSolver() {
  const origin = new Vector3(),
    axis = new Vector3(),
    bend = new Vector3(),
    joint = new Vector3(),
    dir = new Vector3(),
    local = new Vector3();
  const parent = new Quaternion(),
    change = new Quaternion();
  function aim(
    bone: SceneMesh,
    tip: SceneMesh,
    direction: Vector3,
    weight: number,
  ) {
    bone.parent!.getWorldQuaternion(parent).invert();
    local.copy(tip.position).normalize().applyQuaternion(bone.quaternion);
    dir.copy(direction).normalize().applyQuaternion(parent);
    change.setFromUnitVectors(local, dir).multiply(bone.quaternion);
    bone.quaternion.slerp(change, weight);
  }
  function reach(
    a: SceneMesh,
    b: SceneMesh,
    c: SceneMesh,
    target: Vector3,
    pole: Vector3,
    t: number,
  ) {
    a.getWorldPosition(origin);
    const l1 = origin.distanceTo(b.getWorldPosition(joint)),
      l2 = joint.distanceTo(c.getWorldPosition(dir));
    axis.subVectors(target, origin);
    const length = Math.max(
      Math.abs(l1 - l2) + 0.0001,
      Math.min(l1 + l2 - 0.0001, axis.length()),
    );
    axis.normalize();
    bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize();
    const along = (l1 * l1 + length * length - l2 * l2) / (2 * length);
    joint
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
    aim(a, b, joint, t);
    aim(b, c, axis.multiplyScalar(length).sub(joint), t);
  }
  return { aim, reach };
}
