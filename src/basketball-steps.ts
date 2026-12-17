import { MathUtils, Quaternion, Vector3 } from "three";
import { blendPose, type Library, type Pose } from "./basketball-motion.ts";

// How a player moves between two frames, in court axes.
export interface Travel {
  x: number;
  z: number;
}
export type Steps = ReturnType<typeof steps>;

// Blend the body while the supporting toe stays down and the other foot
// steps to its new mark.
export function steps({ bones, point }: Pick<Library, "bones" | "point">) {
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
    pin: new Vector3(),
    start: new Vector3(),
    last: new Vector3(),
    distance: 0,
    load: 0,
    space: 0,
    adjust: false,
  }));
  type Leg = (typeof legs)[number];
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
  const across = new Vector3(),
    ahead = new Vector3(),
    gap = new Vector3();
  let turning = false,
    swing: Leg | null = null,
    phase = 0,
    duration = 0,
    lift = 0;

  function place(pose: Pose, leg: Leg, side = 0) {
    const q = pose.joints;
    point(hip, pose, leg.hip);
    point(knee, pose, leg.knee);
    point(ankle, pose, leg.ankle);
    upper.subVectors(knee, hip);
    lower.subVectors(ankle, knee);
    const a = upper.length(),
      b = lower.length();
    axis.subVectors(leg.goal, hip);
    const d = MathUtils.clamp(
      axis.length(),
      Math.abs(a - b) + 0.0002,
      a + b - 0.0002,
    );
    axis.normalize();
    const along = (a * a - b * b + d * d) / (2 * d);
    pole.copy(upper).addScaledVector(axis, -upper.dot(axis));
    if (side) {
      const bend = Math.sqrt(Math.max(0, a * a - along * along));
      const centre = hip.dot(across) + along * axis.dot(across);
      const required = Math.max(
        -0.92,
        (0.5 * leg.space - side * (centre - pose.root.dot(across))) /
          Math.max(bend, 0.001),
      );
      target.copy(across).projectOnPlane(axis).multiplyScalar(side).normalize();
      pole.normalize();
      if (pole.dot(target) < required || pole.dot(ahead) < -0.12) {
        const lateral = MathUtils.clamp(
          Math.max(pole.dot(target), required),
          -0.9,
          0.92,
        );
        pole
          .copy(ahead)
          .projectOnPlane(axis)
          .projectOnPlane(target)
          .normalize()
          .multiplyScalar(Math.sqrt(1 - lateral * lateral))
          .addScaledVector(target, lateral);
      }
    }
    if (pole.lengthSq() < 0.0004)
      pole.set(0, 0, 1).applyQuaternion(q[0]).projectOnPlane(axis);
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

  function pushOff(pose: Pose, x: number, z: number) {
    for (const leg of legs) {
      point(leg.start, pose, leg.tip);
      leg.start.x += x;
      leg.start.z += z;
      leg.last.copy(leg.start);
      const h = Math.min(
        leg.start.y - 0.021,
        point(ankle, pose, leg.ankle).y - 0.081,
      );
      leg.load = 1 - MathUtils.smoothstep(h, 0.01, 0.051);
    }
  }

  // Carry the support point in court coordinates while the root travels
  // through a transition. The faster shoe needs clearance as it swings.
  function transfer(leg: Leg, state: Travel, dt: number, phase: number) {
    const h = Math.min(leg.to.y - 0.021, leg.goal.y - 0.081);
    gap.set(0, 0, 0);
    if (dt > 0 && dt < 0.1 && phase < 1) {
      const x = state.x + leg.to.x,
        z = state.z + leg.to.z;
      const speed = Math.hypot(x - leg.last.x, z - leg.last.z) / dt;
      leg.last.set(x, 0, z);
      const fade = 1 - MathUtils.smoothstep(phase, 0.43, 1);
      gap.set(leg.start.x - x, 0, leg.start.z - z);
      const load =
        leg.load *
        (1 - MathUtils.smoothstep(h, 0.01, 0.06)) *
        (1 - MathUtils.smoothstep(gap.length(), 0.068, 0.285)) *
        fade;
      gap.multiplyScalar(load);
      gap.y = 0.051 * MathUtils.smoothstep(speed, 1.2, 5) * (1 - load) * fade;
    }
    gap.y = Math.max(0, gap.y - h);
    if (gap.lengthSq() < 0.00000025) return false;
    leg.goal.add(gap);
    leg.to.add(gap);
    return true;
  }

  // Measure across the pelvis, not the court. A long stride can overlap
  // in projection, but the knees and shoes must still pass on opposite sides.
  function separate(pose: Pose, state?: Travel, dt = 0, phase = 1) {
    const [l, r] = legs;
    across
      .subVectors(point(hip, pose, l.hip), point(knee, pose, r.hip))
      .setY(0)
      .normalize();
    ahead.set(-across.z, 0, across.x);
    for (const leg of legs) {
      point(leg.goal, pose, leg.ankle);
      point(leg.from, pose, leg.knee);
      point(leg.to, pose, leg.tip);
      leg.adjust = !!state && transfer(leg, state, dt, phase);
    }
    const separation = (
      a: Vector3,
      b: Vector3,
      minimum: number,
      extra: number,
    ) => {
      gap.subVectors(a, b);
      return (
        minimum +
        extra * (1 - MathUtils.smoothstep(Math.abs(gap.dot(ahead)), 0.05, 0.31))
      );
    };
    const ankleRoom =
      separation(l.goal, r.goal, 0.072, 0.106) - gap.dot(across);
    const toeRoom = separation(l.to, r.to, 0.038, 0.112) - gap.dot(across);
    const knees = separation(l.from, r.from, 0.115, 0.067);
    const kneeRoom = knees - gap.dot(across);
    const shift = Math.max(0, ankleRoom, toeRoom, kneeRoom * 0.56);
    if (shift < 0.0005 && kneeRoom <= 0) {
      if (l.adjust) place(pose, l);
      if (r.adjust) place(pose, r);
      return;
    }
    const left =
      0.5 + 0.47 * MathUtils.clamp((l.goal.y - r.goal.y) / 0.085, -1, 1);
    l.goal.addScaledVector(across, left * shift);
    r.goal.addScaledVector(across, -(1 - left) * shift);
    l.space = r.space = knees;
    place(pose, l, 1);
    place(pose, r, -1);
  }

  // Turn on the ball of one foot. The other shoe opens the stance,
  // then carries the load while the trailing foot catches up.
  function pivot(pose: Pose, delta: number, dt: number, planted: boolean) {
    if (!planted || dt > 0.1 || dt <= 0) {
      turning = false;
      swing = null;
      return false;
    }
    if (!turning && Math.abs(delta) < 0.32 * dt) return false;
    let far = 0;
    for (const leg of legs) {
      point(leg.goal, pose, leg.ankle);
      point(leg.to, pose, leg.tip);
      leg.to.lerp(leg.goal, 0.25);
      if (!turning) leg.pin.copy(leg.to);
      leg.distance = gap.subVectors(leg.pin, leg.to).setY(0).length();
      far = Math.max(far, leg.distance);
    }
    turning = true;
    if (!swing) {
      if (far < 0.06 && Math.abs(delta) < 0.25 * dt) {
        if (far < 0.004) {
          turning = false;
          return false;
        }
        for (const leg of legs) leg.pin.lerp(leg.to, 1 - Math.exp(-dt * 17));
      }
      if (far >= 0.06) {
        const speed = Math.abs(delta) / dt;
        swing = legs[0].distance > legs[1].distance ? legs[0] : legs[1];
        duration = MathUtils.clamp(0.72 / Math.max(speed, 0.01), 0.15, 0.23);
        lift = Math.min(0.07, 0.18 * far + 0.008 * speed);
        phase = 0;
      }
    }
    phase = Math.min(1, phase + dt / (duration || 1));
    for (const leg of legs) {
      const moving = leg === swing;
      gap.subVectors(leg.pin, leg.to).setY(0);
      gap.clampLength(0, 0.26);
      if (moving) {
        gap.multiplyScalar(1 - MathUtils.smoothstep(phase, 0, 1));
        gap.y = 4 * lift * phase * (1 - phase);
        if (phase >= 1) leg.pin.copy(leg.to);
      }
      leg.goal.add(gap);
      place(pose, leg);
    }
    if (phase >= 1) swing = null;
    return true;
  }

  function blend(pose: Pose, previous: Pose, weight: number) {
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
  }
  blend.separate = separate;
  blend.pushOff = pushOff;
  blend.pivot = pivot;
  return blend;
}
