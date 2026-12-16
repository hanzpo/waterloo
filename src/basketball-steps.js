import { MathUtils, Quaternion, Vector3 } from "three";
import { blendPose } from "./basketball-motion.js";

// Blend the body while the supporting toe stays down and the other foot
// steps to its new mark.
export function steps({ bones, point }) {
  const legs = ["L", "R"].map((side) => ({
    hip: "thigh_" + side,
    knee: "calf_" + side,
    ankle: "foot_" + side,
    tip: "toe_" + side,
    thigh: bones.indexOf("thigh_" + side),
    calf: bones.indexOf("calf_" + side),
    foot: bones.indexOf("foot_" + side),
    from: new Vector3(),
    to: new Vector3(),
    goal: new Vector3(),
    distance: 0,
  }));
  const hip = new Vector3(),
    knee = new Vector3(),
    ankle = new Vector3(),
    toe = new Vector3();
  const axis = new Vector3(),
    pole = new Vector3(),
    upper = new Vector3(),
    lower = new Vector3(),
    target = new Vector3();
  const top = new Quaternion(),
    shin = new Quaternion(),
    foot = new Quaternion(),
    turn = new Quaternion();

  function place(pose, leg) {
    const q = pose.joints;
    point(hip, pose, leg.hip);
    point(knee, pose, leg.knee);
    point(ankle, pose, leg.ankle);
    upper.subVectors(knee, hip);
    lower.subVectors(ankle, knee);
    const a = upper.length(),
      b = lower.length();
    axis.subVectors(leg.goal, hip);
    const d = Math.min(a + b - 0.0002, axis.length());
    axis.normalize();
    const along = (a * a - b * b + d * d) / (2 * d);
    pole.copy(upper).addScaledVector(axis, -upper.dot(axis));
    if (pole.lengthSq() < 0.0004) {
      pole.set(0, 0, 1).applyQuaternion(q[0]).projectOnPlane(axis);
    }
    target
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(
        pole.normalize(),
        Math.sqrt(Math.max(0, a * a - along * along)),
      );
    top.multiplyQuaternions(q[0], q[leg.thigh]);
    shin.multiplyQuaternions(top, q[leg.calf]);
    foot.multiplyQuaternions(shin, q[leg.foot]);
    top.premultiply(
      turn.setFromUnitVectors(upper.normalize(), knee.copy(target).normalize()),
    );
    target.negate().addScaledVector(axis, d).normalize();
    shin.premultiply(turn.setFromUnitVectors(lower.normalize(), target));
    q[leg.thigh].copy(q[0]).invert().multiply(top);
    q[leg.calf].copy(top).invert().multiply(shin);
    q[leg.foot].copy(shin).invert().multiply(foot);
  }

  return (pose, previous, weight) => {
    if (weight <= 0 || weight >= 1) return blendPose(pose, previous, weight);
    for (const leg of legs) {
      point(leg.from, previous, leg.tip);
      point(leg.to, pose, leg.tip);
      leg.distance = Math.hypot(leg.to.x - leg.from.x, leg.to.z - leg.from.z);
    }
    // Open space for the turning foot before it swings past the other shoe.
    const left = legs[0].to.distanceTo(legs[1].from);
    const right = legs[1].to.distanceTo(legs[0].from);
    const first = left > right ? 0 : 1;
    const shift =
      0.43 *
      MathUtils.smoothstep(
        Math.min(legs[0].distance, legs[1].distance),
        0.025,
        0.135,
      ) *
      MathUtils.smoothstep(Math.abs(left - right), 0, 0.12);
    blendPose(pose, previous, weight);
    let sink = 0;
    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i];
      const delay = i === first ? 0 : shift;
      const t = MathUtils.clamp((1 - weight - delay) / (1 - shift), 0, 1);
      const u = MathUtils.lerp(t, MathUtils.smoothstep(t, 0, 1), shift);
      const height = Math.min(0.092, 0.24 * leg.distance);
      leg.goal.lerpVectors(leg.from, leg.to, u);
      leg.goal.y += 4 * height * u * (1 - u);
      point(ankle, pose, leg.ankle);
      point(toe, pose, leg.tip);
      leg.goal.add(ankle).sub(toe);
      leg.goal.y = Math.max(0.081, leg.goal.y);
      point(hip, pose, leg.hip);
      point(knee, pose, leg.knee);
      const reach = hip.distanceTo(knee) + ankle.distanceTo(knee) - 0.0003;
      const r = Math.hypot(hip.x - leg.goal.x, hip.z - leg.goal.z);
      sink = Math.max(
        sink,
        hip.y - leg.goal.y - Math.sqrt(Math.max(0, reach * reach - r * r)),
      );
    }
    pose.root.y -= Math.min(0.08, sink);
    for (const leg of legs) place(pose, leg);
  };
}
