import { MathUtils, Quaternion, Vector3 } from "three";
import type { Object3D } from "three";
import { point, rotation, unit, front, yaw } from "./rig.ts";
import type { BodyPose, Meta, Plant, Side, Student, Take } from "./rig.ts";

const { clamp, smoothstep } = MathUtils;
// One foot in one frame. The pin is the weight of the planted position.
interface Step {
  ankle: Vector3;
  toe: Vector3;
  low: number;
  pin: number;
  rotation: Quaternion;
  plant?: Vector3;
}
interface Swing {
  offset: Vector3;
  z: number;
  swing: number;
}
interface Foot {
  foot: Object3D;
  toe: Object3D;
  path: Step[];
  pins: Vector3[];
}
export const sides: Side[] = ["L", "R"];
export function orient(b: Object3D, world: Quaternion, weight = 1) {
  b.quaternion.slerp(rotation(b.parent!).invert().multiply(world), weight);
}

function aim(bone: Object3D, child: Object3D, target: Vector3) {
  const start = point(bone);
  const delta = new Quaternion().setFromUnitVectors(
    unit(point(child), start),
    unit(target, start),
  );
  orient(bone, delta.multiply(rotation(bone)));
}

// Preserve the plane of the measured elbow or knee while enforcing bone lengths.
export function reach(
  end: Object3D,
  target: Vector3,
  pole: Vector3,
  weight = 1,
  align = 0,
) {
  const joint = end.parent!,
    top = joint.parent!;
  const a = point(top),
    b = point(joint),
    c = point(end);
  const axis = c.clone().lerp(target, weight).sub(a);
  const upper = a.distanceTo(b),
    lower = b.distanceTo(c);
  const d = clamp(
    axis.length(),
    Math.abs(upper - lower) + 0.002,
    upper + lower - 0.0005,
  );
  axis.normalize();
  const along = (upper * upper - lower * lower + d * d) / (2 * d);
  const bend = b.sub(a);
  bend.addScaledVector(axis, -bend.dot(axis));
  const bias = pole.clone().addScaledVector(axis, -pole.dot(axis)).normalize();
  if (align) bend.lerp(bias.clone().multiplyScalar(0.12), align);
  if (bend.dot(bias) < 0) bend.lerp(bias.multiplyScalar(0.07), 0.86);
  else bend.addScaledVector(bias, Math.max(0, 0.065 - bend.length()));
  const hinge = a
    .clone()
    .addScaledVector(axis, along)
    .addScaledVector(
      bend.normalize(),
      Math.sqrt(Math.max(0, upper * upper - along * along)),
    );
  aim(top, joint, hinge);
  aim(joint, end, a.addScaledVector(axis, d));
}

function closeLoop(poses: BodyPose[]) {
  const first = poses[0],
    last = poses.at(-1)!,
    offset = last.root.clone().sub(first.root);
  const seam = first.joints.map((q, i) => q.clone().slerp(last.joints[i], 0.5));
  const y = (first.root.y + last.root.y) / 2;
  poses.forEach((p, i) => {
    const weight = 1 - smoothstep(Math.min(i, poses.length - i - 1), 0, 7);
    p.root.addScaledVector(offset.clone().setY(0), -i / (poses.length - 1));
    p.root.y += (y - p.root.y) * weight;
    p.joints.forEach((q, j) => q.slerp(seam[j], weight));
  });
}

function anchors(path: Step[], stationary?: boolean) {
  const n = path.length;
  const pins = path.map((p) => p.toe.clone());
  const stuck = path.map(({ toe, low }, i) => {
    const d = path[Math.max(0, i - 2)].toe
      .clone()
      .sub(path[Math.min(n - 1, i + 2)].toe)
      .setY(0);
    return stationary || (low < 0.05 && d.length() < 0.057);
  });
  let start = 0;
  while (start < n) {
    if (!stuck[start]) {
      start++;
      continue;
    }
    let end = start;
    while (end + 1 < n && stuck[end + 1]) end++;
    if (end - start >= 3) {
      const mean = new Vector3();
      for (let i = start; i <= end; i++) mean.add(path[i].toe);
      mean.divideScalar(end - start + 1);
      for (let i = Math.max(0, start - 4); i <= Math.min(n - 1, end + 4); i++) {
        const weight = 1 - smoothstep(Math.max(start - i, i - end), 0, 5);
        pins[i].lerp(mean, weight);
        path[i].pin = Math.max(path[i].pin, weight);
      }
    }
    start = end + 1;
  }
  return pins;
}

// Single-camera depth can place both ankles behind the hips. Centre the
// measured stance under the landing and keep the soles planted through recovery.
function settle(
  body: Student,
  feet: Foot[],
  poses: BodyPose[],
  landing: number,
  takeoff = Infinity,
) {
  const stance = feet.map((f) => f.path[landing + 3].ankle);
  const mid = stance[0].clone().lerp(stance[1], 0.5);
  for (const [i, f] of feet.entries()) {
    const target = stance[i].clone().sub(mid).add(poses[landing].root);
    target.y = body.place.get(f.foot)!.y;
    const bind = body.bind.get(f.foot)!;
    const direction = front
      .clone()
      .applyQuaternion(
        f.path[landing + 3].rotation.clone().multiply(bind.clone().invert()),
      );
    const flat = yaw(Math.atan2(direction.x, direction.z)).multiply(bind);
    for (
      let k = Math.max(0, landing - 11);
      k < Math.min(poses.length, takeoff + 9);
      k++
    ) {
      const p = f.path[k];
      p.pin =
        smoothstep(k, landing - 12, landing) *
        (1 - smoothstep(k, takeoff, takeoff + 9));
      p.plant = target.clone();
      if (k < landing)
        p.plant.y += Math.max(0, poses[k].root.y - poses[landing].root.y);
      if (k > takeoff) p.plant.y += poses[k].root.y - poses[takeoff].root.y;
      p.rotation.slerp(flat, p.pin);
    }
  }
}

// The last two contacts before a finish are visible in the film even
// when the pose detector loses an ankle behind the other leg.
function gather(
  body: Student,
  feet: Foot[],
  poses: BodyPose[],
  [side, start, end]: Plant,
) {
  const { foot, path } = feet[sides.indexOf(side)];
  const sign = side === "L" ? 1 : -1;
  const spot = new Vector3();
  const bind = body.bind.get(foot)!;
  const facing = new Vector3();
  for (let i = start; i <= end; i++) {
    spot.add(path[i].ankle);
    facing.add(
      front
        .clone()
        .applyQuaternion(
          path[i].rotation.clone().multiply(bind.clone().invert()),
        ),
    );
  }
  spot.divideScalar(end - start + 1);
  spot.x = sign * clamp(sign * spot.x, 0.105, 0.22);
  spot.y = body.place.get(foot)!.y;
  spot.z = clamp(spot.z, poses[end].root.z - 0.34, poses[start].root.z + 0.42);
  const flat = yaw(clamp(Math.atan2(facing.x, facing.z), -0.55, 0.55)).multiply(
    bind,
  );
  const toe = body.bones["toe_" + side].position;
  const fixed = toe.clone().applyQuaternion(flat);
  for (let i = Math.max(0, start - 10); i <= end + 8; i++) {
    const p = path[i];
    const landing = i < start;
    const weight =
      1 - smoothstep(Math.max(start - i, i - end), 0, landing ? 11 : 9);
    const roll = smoothstep(i, end - 5, end + 2);
    const rotation = flat.clone().slerp(p.rotation, roll);
    const step = toe.clone().applyQuaternion(rotation);
    p.rotation.slerp(rotation, weight);
    p.pin = weight;
    p.plant = spot.clone().add(fixed).sub(step);
    p.plant.y = Math.max(p.plant.y, spot.y);
    if (i < start || i > end) {
      const lift = Math.min(0.095, p.ankle.distanceTo(spot) * 0.27);
      p.plant.y += Math.max(0, p.low, 4 * (1 - weight) * lift);
    }
  }
}

// Fit alternating support intervals to the two recorded shoe paths. A plant
// that straddles the end of a shuffle belongs to the next stride.
function shuffle(body: Student, feet: Foot[], meta: Meta) {
  const n = feet[0].path.length - 1;
  const speed = meta.speed!;
  const travel = (n * speed) / meta.fps;
  const support = clamp(0.84 - 0.23 * speed, 0.26, 0.5);
  let best = Infinity,
    cycle: { spot: Vector3; samples: Swing[] }[] | undefined;
  for (let start = 0; start < n; start++) {
    let error = 0;
    const candidate = feet.map(({ path }, side) => {
      const spot = new Vector3();
      const samples = path.map((p, i) => {
        const t = (i - start) / n - 0.5 * side;
        const phase = t - Math.floor(t);
        const swing = smoothstep(phase, support, 1);
        const z = (Math.floor(t) + swing) * travel;
        const offset = p.ankle.clone();
        offset.z -= z;
        spot.add(offset);
        return { offset, z, swing };
      });
      spot.divideScalar(n + 1);
      for (const { offset } of samples) error += offset.distanceToSquared(spot);
      return { spot, samples };
    });
    if (error < best) {
      best = error;
      cycle = candidate;
    }
  }
  feet.forEach(({ path, foot }, side) => {
    const { spot, samples } = cycle![side];
    const clearance = clamp(Math.max(...path.map((p) => p.low)), 0.045, 0.105);
    const height = body.place.get(foot)!.y;
    const bind = body.bind.get(foot)!;
    const heading = new Vector3();
    for (const p of path)
      heading.add(
        front
          .clone()
          .applyQuaternion(p.rotation.clone().multiply(bind.clone().invert())),
      );
    const flat = yaw(Math.atan2(heading.x, heading.z)).multiply(bind);
    path.forEach((p, i) => {
      const { z, swing } = samples[i];
      const lift = 4 * swing * (1 - swing);
      p.plant = spot.clone().setY(height + clearance * lift);
      p.plant.z += z;
      p.plant.lerp(p.ankle, 0.22 * lift);
      p.pin = 1;
      p.rotation.slerp(flat, 1 - 0.75 * lift);
    });
  });
}

export function plant(
  body: Student,
  { poses, meta, stride, step, plants }: Take,
) {
  if (meta.loop) closeLoop(poses);
  const landing = meta.landing ? Math.round(meta.landing * meta.fps) : Infinity;
  const feet = sides.map((side): Foot => {
    const foot = body.bones["foot_" + side],
      toe = body.bones["toe_" + side];
    const path = poses.map((p) => {
      body.write(p);
      const ankle = point(foot),
        tip = point(toe);
      const low = Math.min(
        ankle.y - body.place.get(foot)!.y,
        tip.y - body.place.get(toe)!.y,
      );
      return { ankle, toe: tip, low, pin: 0, rotation: rotation(foot) };
    });
    const pins = anchors(path, meta.loop);
    return { foot, toe, path, pins };
  });
  if (meta.facing != null && meta.speed) shuffle(body, feet, meta);
  if (meta.landing) settle(body, feet, poses, landing);
  for (const mark of plants ?? []) gather(body, feet, poses, mark);
  if (meta.receive || meta.sections || meta.held || meta.planted || stride)
    settle(body, feet, poses, 0);
  if (step) step.forEach((delta, i) => feet[1].path[i].plant!.add(delta));
  if (stride) {
    feet[0].path.forEach(({ plant }, i) => {
      plant!.z += stride[i].forward;
      plant!.y += stride[i].up;
    });
  }
  if (meta.id === "jumper")
    settle(body, feet, poses, 0, Math.round(meta.takeoff! * meta.fps));
  const contact = feet.map((f) =>
    f.path.map((p, i) => {
      const target = p.ankle.clone().add(f.pins[i]).sub(p.toe);
      target.y = p.ankle.y - p.low * (p.low < 0 ? 1 : p.pin);
      if (meta.spin) {
        const a = Math.max(i - 2, 0),
          b = Math.min(i + 2, f.path.length - 1);
        const speed =
          (f.path[b].toe.clone().sub(f.path[a].toe).setY(0).length() *
            meta.fps) /
          (b - a);
        const lift = 0.052 * smoothstep(speed, 1.2, 4.5);
        if (lift > 0 && lift > p.low) {
          target.y = p.ankle.y + lift - p.low;
          p.pin = 1;
        }
      }
      const pole = front
        .clone()
        .applyQuaternion(
          p.rotation.clone().multiply(body.bind.get(f.foot)!.clone().invert()),
        );
      pole.y = 0;
      return { target: p.plant ?? target, pole: pole.normalize() };
    }),
  );
  poses.forEach((p, i) => {
    const low = Math.min(...feet.map((f) => f.path[i].low));
    const lower = feet[0].path[i].plant
      ? 0
      : low * (1 - smoothstep(low, 0.021, 0.074));
    p.root.y -= lower;
    body.write(p);
    // Flex before impact instead of locking a straight knee at touchdown.
    const compression = 0.023 * (1 - smoothstep(Math.abs(i - landing), 0, 6));
    let sink = 0;
    feet.forEach(({ foot }, j) => {
      const { target } = contact[j][i];
      const sample = feet[j].path[i];
      const end = sample.plant
        ? sample.ankle.clone().lerp(target, sample.pin)
        : target;
      const gap =
        point(foot.parent!.parent!).distanceTo(end) -
        body.leg +
        0.001 +
        compression;
      sink = Math.max(sink, gap);
    });
    if (sink > 0) {
      p.root.y -= Math.min(sink, 0.075);
      body.write(p);
    }
    feet.forEach(({ foot, path }, j) => {
      const { target, pole } = contact[j][i];
      const w = path[i].pin;
      if (w > 0) {
        reach(foot, target, pole, w, path[i].plant ? w : 0);
        orient(foot, path[i].rotation);
      }
    });
    const { bones, place } = body;
    let gap = Infinity;
    for (const name of ["foot_L", "foot_R", "toe_L", "toe_R"])
      gap = Math.min(gap, point(bones[name]).y - place.get(bones[name])!.y);
    bones.hips.position.y -= Math.min(0, gap);
    poses[i] = body.read();
  });
}

// Repair isolated marker inversions before pinning a foot or reaching for the ball.
export function cleanCapture(body: Student, { poses }: Take) {
  body.parts.forEach((bone, j) => {
    const samples = poses.map((p) => p.joints[j]);
    const detail = /^(toe|hand|forearm)/.test(bone.name);
    for (let i = 1; i < samples.length; i++) {
      const before = samples[i - 1];
      if (before.angleTo(samples[i]) < 0.91) continue;
      let end = i + 1;
      while (
        end < samples.length &&
        end <= i + 6 &&
        before.angleTo(samples[end]) > 0.86
      )
        end++;
      if (end < samples.length && end <= i + 6) {
        for (let k = i; k < end; k++)
          samples[k].slerpQuaternions(
            before,
            samples[end],
            (k - i + 1) / (end - i + 1),
          );
        i = end;
      } else {
        samples[i].rotateTowards(
          before,
          Math.max(0, before.angleTo(samples[i]) - 0.42),
        );
      }
    }
    const radius = detail ? 3 : 1;
    const raw = samples.map((q) => q.clone());
    for (let i = 1; i < samples.length - 1; i++) {
      let weight = radius + 1;
      for (let k = 1; k <= radius; k++) {
        const next = radius + 1 - k;
        const a = raw[Math.max(i - k, 0)],
          b = raw[Math.min(i + k, samples.length - 1)];
        samples[i]
          .slerp(a, next / (weight += next))
          .slerp(b, next / (weight += next));
      }
    }
  });
}
