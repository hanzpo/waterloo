import type { Object3D } from "three";
import { Quaternion, MathUtils } from "three";
import { point, rotation, unit } from "./rig.ts";
import type { BodyPose, Side, Student, Take } from "./rig.ts";
import { orient, reach, sides } from "./plant.ts";

// The student has a wider torso than the source skeleton. Swing a free arm
// out of the shirt. For a grip, swivel around the shoulder-to-wrist axis so
// neither the palm position nor the orientation of the fingers changes.
function clearance(body: Student, side: Side, locked: boolean) {
  const bone = (name: string) => body.bones[name + "_" + side];
  const root = point(body.bones.hips);
  const up = unit(point(body.bones.chest), root);
  const front = point(body.bones.upperarm_L)
    .sub(point(body.bones.upperarm_R))
    .cross(up)
    .normalize();
  const out = up
    .clone()
    .cross(front)
    .multiplyScalar(side === "L" ? 1 : -1);
  const start = point(bone("upperarm"));
  const wrist = point(bone("hand"));
  const axis = unit(wrist, start);
  const elbow = point(bone("forearm"));
  const finger = point(bone("middle_02"));
  const samples = [elbow];
  for (let j = 1; j <= 5; j++) samples.push(elbow.clone().lerp(wrist, j / 5));
  if (!locked) samples.push(finger);
  const q = new Quaternion();
  for (let i = 0; i < 6; i++) {
    let worst = 0,
      turn: Quaternion | undefined;
    for (const p of samples) {
      const ray = p.clone().sub(start).applyQuaternion(q);
      const v = ray.clone().add(start).sub(root);
      const y = v.dot(up),
        x = v.dot(out),
        z = v.dot(front);
      const dy = y - MathUtils.clamp(y, 0, 0.38);
      const depth = 0.226 - Math.hypot(x, 1.19 * z, dy);
      if (depth <= worst) continue;
      const normal = out
        .clone()
        .multiplyScalar(Math.max(0.08, x))
        .addScaledVector(front, 1.24 * z)
        .addScaledVector(up, dy)
        .normalize();
      const delta = ray.cross(normal);
      if (locked) delta.projectOnVector(axis);
      const arm = delta.length();
      if (arm < 0.016) continue;
      worst = depth;
      turn = new Quaternion().setFromAxisAngle(
        delta.normalize(),
        Math.min(depth / arm, 0.23),
      );
    }
    if (!turn) break;
    q.premultiply(turn);
  }
  return { q, locked: Number(locked), axis };
}

// Fold the elbow to keep the knuckles on the ball when a retargeted
// wrist would otherwise have to bend back against the forearm.
function wristLimit(
  wrist: Object3D,
  knuckle: Object3D,
  locked: number,
  limit: number,
) {
  const hand = point(wrist);
  const arm = unit(hand, point(wrist.parent!));
  const contact = point(knuckle);
  const fingers = unit(contact, hand);
  const bend = fingers.angleTo(arm);
  if (bend <= limit) return;
  const turn = new Quaternion().slerp(
    new Quaternion().setFromUnitVectors(fingers, arm),
    (bend - limit) / bend,
  );
  const target = rotation(wrist).premultiply(turn);
  if (locked) {
    const pole = unit(point(wrist.parent!), point(wrist.parent!.parent!));
    hand.sub(contact).applyQuaternion(turn).add(contact);
    reach(wrist, hand, pole, locked);
  }
  orient(wrist, target);
}

export function clearArms(
  body: Student,
  { poses, meta, contacts = [], hold }: Take,
  idle: BodyPose,
) {
  for (const side of sides) {
    const wrist = body.bones["hand_" + side],
      arm = body.bones["upperarm_" + side];
    const knuckle = body.bones["middle_01_" + side];
    const path = poses.map((p, i) => {
      body.write(p);
      const time = i / meta.fps;
      const held =
        p.ball &&
        time < (meta.release ?? Infinity) + 0.02 &&
        time > (meta.receive ?? -Infinity) - 0.1
          ? 1 -
            MathUtils.smoothstep(point(knuckle).distanceTo(p.ball), 0.16, 0.27)
          : 0;
      const correction = clearance(body, side, held > 0);
      if (held > 0 && held < 1)
        correction.q.slerp(clearance(body, side, false).q, 1 - held);
      correction.locked = held;
      return correction;
    });
    poses.forEach((p, i) => {
      const { q, locked, axis } = path[i];
      const delta = q.clone();
      for (const j of [-1, 1, -2, 2]) {
        const idx = meta.loop
          ? (i + j + path.length - 1) % (path.length - 1)
          : MathUtils.clamp(i + j, 0, path.length - 1);
        delta.slerp(path[idx].q, Math.abs(j) === 1 ? 0.23 : 0.1);
      }
      if (locked) {
        const s = axis.x * delta.x + axis.y * delta.y + axis.z * delta.z;
        delta.slerp(
          new Quaternion(
            s * axis.x,
            s * axis.y,
            s * axis.z,
            delta.w,
          ).normalize(),
          locked,
        );
      }
      body.write(p);
      if (delta.w <= 0.9999999) {
        const hand = rotation(wrist);
        orient(arm, delta.multiply(rotation(arm)));
        if (locked) orient(wrist, hand, locked);
      }
      const time = i / meta.fps;
      let free =
        meta.held || meta.rebound || meta.receive || time < (hold ?? 0) ? 0 : 1;
      if (meta.release) {
        const follow =
          side === "R" && ["jumper", "pullup"].includes(meta.finish ?? meta.id);
        const down =
          (meta.landing ?? meta.release + 0.12) + (follow ? 0.14 : 0);
        free = MathUtils.smoothstep(time, down, down + 0.35);
      }
      for (const [t, hand] of contacts) {
        if (side !== hand) continue;
        const d = Math.abs(time - t);
        const near = meta.loop
          ? Math.min(d, (poses.length - 1) / meta.fps - d)
          : d;
        free = Math.min(free, MathUtils.smoothstep(near, 0.155, 0.29));
      }
      if (free > 0) {
        wrist.quaternion.slerp(
          idle.joints[body.parts.indexOf(wrist)],
          0.76 * free,
        );
        const arm = unit(point(wrist), point(wrist.parent!));
        const fingers = unit(point(knuckle), point(wrist));
        const align = new Quaternion().setFromUnitVectors(fingers, arm);
        orient(wrist, align.multiply(rotation(wrist)), 0.88 * free);
      }
      const follow =
        meta.release &&
        time >= meta.release &&
        (meta.shootingHand ?? "R") === side;
      wristLimit(wrist, knuckle, locked, follow ? 1.36 : 1.12);
      poses[i] = { ...body.read(), ball: p.ball };
    });
  }
}
