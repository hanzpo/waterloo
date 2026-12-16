import type { SceneMesh } from "./types.ts";
import { Quaternion, Vector3 } from "three";
import { limbSolver } from "./pose-limbs.ts";

// Lower and tip the pelvis, then bend each leg back onto the sampled ankle
// so a walk cycle keeps its footfalls under a crouched body.
export function crouchPose(
  bones: Record<string, SceneMesh>,
  rotate: (bone: SceneMesh, x: number, y: number, z: number) => void,
) {
  const { reach } = limbSolver();
  const legs = ["L", "R"].map((side, i) => ({
    hip: bones["thigh_" + side],
    knee: bones["calf_" + side],
    ankle: bones["foot_" + side],
    pole: new Vector3(i ? -0.18 : 0.18, 0, 1),
    target: new Vector3(),
    turn: new Quaternion(),
  }));
  const hips = new Vector3(),
    parent = new Quaternion();
  return (c: number, walk: number) => {
    if (!bones.hips) return;
    for (const leg of legs) {
      leg.ankle.getWorldPosition(leg.target);
      leg.ankle.getWorldQuaternion(leg.turn);
    }
    bones.hips.getWorldPosition(hips);
    hips.y -= 0.4 * c;
    hips.z -= 0.09 * c;
    bones.hips.parent!.updateWorldMatrix(true, false);
    bones.hips.position.copy(bones.hips.parent!.worldToLocal(hips));
    rotate(bones.hips, 0.32 * c, 0, 0);
    rotate(bones.spine, 0.14 * c * (1 - 0.4 * walk), 0, 0);
    rotate(bones.neck, -0.38 * c, 0, 0);
    for (const side of ["_L", "_R"]) {
      rotate(bones["upperarm" + side], -0.42 * c, 0, 0);
      rotate(bones["forearm" + side], -0.38 * c, 0, 0);
    }
    for (const { hip, knee, ankle, pole, target, turn } of legs) {
      reach(hip, knee, ankle, target, pole, 1);
      knee.getWorldQuaternion(parent);
      ankle.quaternion.copy(parent.invert().multiply(turn));
    }
  };
}
