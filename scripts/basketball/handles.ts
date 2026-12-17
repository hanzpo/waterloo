import type { Interpolant, KeyframeTrack, Object3D } from "three";
import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import { point, rotation, front, right, up, yaw } from "./rig.ts";
import { orient, reach } from "./plant.ts";
import type { BodyPose, Contact, Dribble, Side, Student, Take } from "./rig.ts";

const { lerp, clamp, smoothstep } = MathUtils;

// Three adds this method to each track at run time.
type Track = KeyframeTrack & { createInterpolant(): Interpolant };
export type Motion = ReturnType<typeof motion>;
type Adjust = ReturnType<typeof checkStep>;

export function sample(poses: BodyPose[], frame: number): BodyPose {
  const t = clamp(frame, 0, poses.length - 1);
  const a = poses[Math.floor(t)],
    b = poses[Math.ceil(t)];
  return {
    root: a.root.clone().lerp(b.root, t % 1),
    joints: a.joints.map((q, j) => q.clone().slerp(b.joints[j], t % 1)),
  };
}

export function motion(body: Student, name: string) {
  const clip = body.animations.find((c) => c.name === name)!;
  const tracks = clip.tracks.map((track) => {
    const [bone, key] = track.name.split(".");
    return {
      value: body.bones[bone][key as "quaternion"],
      curve: (track as Track).createInterpolant(),
    };
  });
  return (phase: number) => {
    for (const { value, curve } of tracks)
      value.fromArray(curve.evaluate(phase * clip.duration));
    const pose = body.read();
    const eye = front.clone().applyQuaternion(rotation(body.bones.head));
    return Object.assign(pose, { heading: Math.atan2(eye.x, eye.z) });
  };
}

// The ball-side shoulder can turn away while the gaze stays upcourt.
function faceCourt(body: Student, heading: number) {
  const eye = front.clone().applyQuaternion(rotation(body.bones.head));
  const lift = Math.max(0, -Math.asin(clamp(eye.y, -1, 1))) * 0.8;
  const neck = body.bones.neck;
  const aim = yaw(0.8 * (heading - Math.atan2(eye.x, eye.z)));
  aim.multiply(new Quaternion().setFromAxisAngle(right, -lift));
  orient(neck, aim.multiply(rotation(neck)));
  steadyHead(body);
}

function steadyHead(body: Student, facing?: Vector3) {
  const head = body.bones.head;
  const bind = body.bind.get(head)!;
  const view = rotation(head).multiply(bind.clone().invert());
  const look = new Euler().setFromQuaternion(view, "YXZ");
  look.z *= facing ? 0.1 : 0.27;
  if (facing) {
    const heading = Math.atan2(facing.x, facing.z);
    const offset = look.y - heading;
    const turn = Math.atan2(Math.sin(offset), Math.cos(offset));
    look.y = heading + 0.8 * Math.tanh(turn / 0.98);
    look.x *= 0.26;
  }
  orient(head, view.setFromEuler(look).multiply(bind));
}

// Redistribute part of the spin by the distance the shoulders turn.
// Move the contact marks with the capture, leaving the exit time intact.
export function paceTurn(body: Student, { poses, contacts, meta }: Dribble) {
  const n = Math.min(
    poses.length - 1,
    Math.round(contacts.at(-1)![0] * meta.fps),
  );
  const arc = [0];
  let last: Vector3 | undefined;
  for (const pose of poses.slice(0, n + 1)) {
    body.write(pose);
    const shoulders = point(body.bones.upperarm_L)
      .sub(point(body.bones.upperarm_R))
      .setY(0);
    if (last) arc.push(arc.at(-1)! + last.angleTo(shoulders));
    last = shoulders;
  }
  const clock = arc.map((a, i) => lerp(i, (n * a) / arc[n], 0.42));
  for (const mark of contacts) {
    const frame = mark[0] * meta.fps;
    if (frame < n)
      mark[0] =
        lerp(clock[Math.floor(frame)], clock[Math.ceil(frame)], frame % 1) /
        meta.fps;
  }
  let j = 0;
  const paced = clock.map((_, i) => {
    while (clock[j + 1] < i) j++;
    return sample(poses, j + (i - clock[j]) / (clock[j + 1] - clock[j]));
  });
  poses.splice(0, paced.length, ...paced);
}

export function balanceTurn(
  body: Student,
  take: Take,
  ready: BodyPose[],
  drive: BodyPose,
) {
  const { chest, spine, head, neck } = body.bones;
  const bind = body.bind.get(chest)!.clone().invert();
  body.write(drive);
  const reference = point(head).sub(point(spine));
  const pitch = Math.atan2(reference.z, reference.y) * 0.88;
  const arms = body.parts
    .map((b, i): [Object3D, Quaternion] => [b, ready[0].joints[i]])
    .filter(([b]) => /^(shoulder|upperarm|forearm|hand)/.test(b.name));
  for (const pose of take.poses) {
    body.write(pose);
    const facing = front
      .clone()
      .applyQuaternion(rotation(chest).multiply(bind))
      .setY(0)
      .normalize();
    steadyHead(body, facing);
    const gaze = rotation(head);
    const axis = point(head).sub(point(spine)).normalize();
    const target = up
      .clone()
      .addScaledVector(facing, Math.tan(pitch))
      .normalize();
    const tilt = new Quaternion().setFromUnitVectors(axis, target);
    orient(spine, tilt.multiply(rotation(spine)), 0.82);
    const eyes = gaze.clone().multiply(rotation(head).invert());
    orient(neck, eyes.multiply(rotation(neck)), 0.57);
    orient(head, gaze);
    for (const side of ["L", "R"]) {
      const wrist = point(body.bones["hand_" + side]).sub(pose.root);
      const trail = 1 - smoothstep(wrist.dot(facing), -0.16, 0.32);
      for (const [b, rest] of arms)
        if (b.name.endsWith(side))
          b.quaternion.slerp(rest, 0.26 + 0.54 * trail);
    }
    pose.joints = body.read().joints;
  }
}

// Use the check step before the pump fake for a small foot adjustment.
// The support foot stays fixed while the lead shoe steps out and comes back.
function checkStep(body: Student, source: BodyPose[]) {
  const path = source.slice(0, 73).map((p) => {
    body.write(p);
    return point(body.bones.toe_R);
  });
  return (frames: Vector3[], start: number, end: number, reach: number) => {
    const length = Math.min(end - start, Math.round(72 * (1.12 + reach)));
    const first = Math.floor((start + end - length) / 2);
    for (let i = 0; i <= length; i++) {
      const u = i / length;
      const t = u * (path.length - 1);
      const base = path[0].clone().lerp(path.at(-1)!, u);
      const offset = path[Math.floor(t)]
        .clone()
        .lerp(path[Math.ceil(t)], t % 1)
        .sub(base);
      const lift = smoothstep(Math.min(u, 1 - u), 0, 0.1);
      frames[first + i] = offset.multiplyScalar(reach * lift);
      offset.y = Math.max(0, offset.y);
    }
  };
}

export function handles(
  body: Student,
  take: Dribble,
  mocap: Dribble[],
  ready: BodyPose[],
) {
  const scan = motion(body, "look_around");
  const stroll = motion(body, "stroll");
  const variant = (id: string, title: string): Dribble => ({
    ...take,
    meta: { ...take.meta, id, title },
  });
  const size = variant("sizeup", "Size up");
  const low = variant("protect", "Protect the ball");
  const walk = variant("walk", "Walk up");
  const hold = variant("hold", "Triple threat");
  const adjust = checkStep(
    body,
    mocap.find((t) => t.meta.id === "102_20")!.poses,
  );
  const variants = [take, size, low, walk];
  const left = variants.map(({ meta }) => ({
    ...variant(meta.id + "L", meta.title + " left"),
    contacts: [14, 35, 62, 86, 114, 138, 166, 190].map((i): Contact => [
      i / meta.fps,
      "L",
    ]),
  }));
  for (const [i, dribble] of left.entries()) {
    dribble.meta.base = variants[i].meta.id;
    variants[i].meta.left = dribble.meta.id;
  }
  variants.push(...left);
  for (const dribble of variants)
    sequence(body, dribble, mocap, ready, scan, stroll, adjust);

  const { meta } = hold;
  meta.held = true;
  hold.contacts = [];
  hold.poses = [];
  const count = Math.round(meta.fps * 4.8);
  const idle = motion(body, "idle");
  const recovery = mocap.find((t) => t.meta.id === "102_28")!.poses;
  const plant = sample(recovery, (recovery.length - 1) * 0.34);
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const pose = sample(ready, ready.length - 1);
    const look = scan(u);
    const breath = idle(u);
    pose.root.x = (look.root.x + 0.02) * 0.19;
    pose.root.y =
      lerp(pose.root.y, plant.root.y, 0.44) + (breath.root.y - 0.92) * 0.46;
    pose.joints.forEach((q, j) => {
      const name = body.parts[j].name;
      if (/^(chest|spine)/.test(name)) q.slerp(breath.joints[j], 0.22);
      if (/^(hips|chest|spine|thigh|calf|toe|foot)/.test(name))
        q.slerp(plant.joints[j], 0.4);
      if (/^(head|neck)/.test(name)) q.slerp(look.joints[j], 0.34);
    });
    body.write(pose);
    faceCourt(body, look.heading * 0.25);
    hold.poses.push(body.read());
  }
  return [...variants, hold];
}

// Align each wrist in the low two-ball drill with a dribble from subject 102.
function sequence(
  body: Student,
  take: Dribble,
  mocap: Dribble[],
  ready: BodyPose[],
  scan: Motion,
  stroll: Motion,
  adjust: Adjust,
) {
  const { meta, contacts, poses } = take;
  const id = meta.base ?? meta.id;
  const side = contacts[0][1];
  const left = side === "L";
  const free: Side = left ? "R" : "L";
  const walking = id === "walk";
  const relaxed = id === "idle";
  const guarding = id === "protect";
  const rest = relaxed && motion(body, "idle");
  const upright = walking ? 0.87 : relaxed ? 0.73 : guarding ? 0.08 : 0.37;
  if (walking) {
    delete meta.loop;
    meta.travel = 2 * 1.47;
  }
  const get = (id: number) =>
    mocap.find((m) => m.meta.id === "102_" + String(id).padStart(2, "0"))!;
  const pivot = get(29).poses;
  const legs = body.parts.map((b) => /^(thigh|calf|foot|toe)/.test(b.name));
  const guard = body.parts.map(
    (b) =>
      b.name.endsWith("_" + free) &&
      /^(shoulder|upperarm|forearm|hand)/.test(b.name),
  );

  function beat(low: number, id: number, index: number, mix: number) {
    const source = get(id);
    const time = source.contacts[index][0];
    const at = contacts[low][0];
    const duration = (list: Contact[], i: number) =>
      list[i + 1] ? list[i + 1][0] - list[i][0] : list[i][0] - list[i - 1][0];
    const pace = lerp(
      duration(contacts, low),
      duration(source.contacts, index),
      mix,
    );
    const pose = (phase: number) => {
      const p = sample(
        poses,
        (at + phase * duration(contacts, low)) * meta.fps,
      );
      const high = sample(
        source.poses,
        (time + phase * duration(source.contacts, index)) * source.meta.fps,
      );
      p.root.y = lerp(p.root.y, high.root.y, mix);
      const protect = sample(ready, 9 + phase * 7);
      const cover = sample(pivot, 39 + phase * 8);
      p.joints.forEach((q, i) => {
        if (legs[i]) return;
        if (guard[i])
          q.copy(protect.joints[i])
            .slerp(cover.joints[i], 0.43)
            .slerp(high.joints[i], 0.1);
        else q.slerp(high.joints[i], i === 0 ? mix * 0.38 : mix);
      });
      return p;
    };
    body.write(pose(0));
    const height = point(body.bones["hand_" + side]).y;
    return { pose, pace, height };
  }
  const home = left ? beat(4, 19, 0, 0.47) : beat(5, 6, 0, 0.47);
  const patterns = left
    ? [
        [beat(5, 21, 1, 0.72), beat(3, 5, 1, 0.65), beat(4, 19, 1, 0.69)],
        [
          beat(1, 21, 0, 0.54),
          beat(2, 8, 1, 0.26),
          beat(3, 16, 2, 0.22),
          beat(4, 19, 0, 0.62),
        ],
        [beat(4, 19, 1, 0.58), beat(5, 21, 1, 0.84)],
        [
          beat(6, 12, 1, 0.5),
          beat(5, 16, 2, 0.61),
          beat(2, 8, 1, 0.38),
          beat(3, 21, 0, 0.3),
        ],
      ]
    : [
        [beat(6, 6, 1, 0.78), beat(7, 1, 0, 0.82), beat(4, 32, 0, 0.67)],
        [
          beat(4, 31, 1, 0.64),
          beat(2, 17, 1, 0.22),
          beat(3, 17, 2, 0.19),
          beat(4, 31, 2, 0.62),
        ],
        [beat(4, 1, 1, 0.54), beat(5, 33, 0, 0.89)],
        [
          beat(6, 2, 1, 0.53),
          beat(7, 2, 2, 0.72),
          beat(4, 32, 1, 0.66),
          beat(3, 13, 0, 0.27),
        ],
      ];
  const phrases = walking
    ? [patterns[2]]
    : guarding
      ? [patterns[1], patterns[3]]
      : relaxed
        ? patterns
        : [patterns[2], patterns[1], patterns[0]];
  const step: Vector3[] = [],
    sections = [0],
    frames: BodyPose[] = [],
    marks: Contact[] = [[0, side]];
  meta.sections = sections;
  take.step = step;
  for (const [n, phrase] of phrases.entries()) {
    const beats = [home, ...phrase, home];
    const start = frames.length;
    for (const [i, a] of beats.slice(0, -1).entries()) {
      const b = beats[i + 1];
      const drop = Math.max(0, (a.height + b.height) / 2 - 0.255);
      const natural = 0.48 * a.pace + 0.52 * 0.78 * Math.sqrt(drop);
      const change = clamp((a.pace - 0.43) / 0.31, 0, 1);
      const duration = walking
        ? 0.73 + 0.15 * (change - 0.5)
        : relaxed
          ? 0.4 * natural + 0.29 + 0.38 * change
          : guarding
            ? 0.69 * natural + 0.075
            : natural + (change - 0.4) * 0.38;
      const length = Math.round(meta.fps * duration);
      for (let k = 0; k < length; k++) {
        const u = k / length;
        const from = a.pose(u),
          to = b.pose(u - 1);
        const w = smoothstep(u, 0.18, 0.82);
        from.root.lerp(to.root, w);
        from.joints.forEach((q, j) => q.slerp(to.joints[j], w));
        frames.push(from);
      }
      marks.push([frames.length / meta.fps, side]);
    }
    const end = frames.length;
    if (!walking && !guarding && n % 2 === (relaxed ? 1 : 0))
      adjust(step, start, end, relaxed ? 0.47 : 0.76);
    const offset = n * 87;
    for (let i = start; i < end; i++) {
      const u = (i - start) / (end - start);
      const p = frames[i];
      const look = scan(n % 2 ? 1 - u : u);
      const stance = walking ? stroll((0.2 + 2 * u) % 1) : look;
      const relaxedArm = rest ? rest(u) : stance;
      const weight = sample(pivot, offset + u * 100).root;
      const drift = pivot[offset].root
        .clone()
        .lerp(pivot[offset + 100].root, u);
      const shift = smoothstep(Math.min(u, 1 - u), 0, 0.17);
      const glance =
        n === 0
          ? scan(u * 0.5)
          : n === 1
            ? scan(1 - u * 0.44)
            : n === 2
              ? scan(0.18 * u)
              : look;
      p.heading = glance.heading * shift * (relaxed || walking ? 0.38 : 0.18);
      p.root.y = lerp(p.root.y, stance.root.y, upright);
      p.root.addScaledVector(
        weight.sub(drift).setY(0).multiply({ x: 1, y: 0, z: 0.45 }),
        0.21 * shift,
      );
      p.root.x += (look.root.x + 0.02) * upright * 0.43;
      if (guarding) {
        const shield = sample(pivot, 29 + 60 * (0.87 - p.root.y));
        p.root.y = lerp(p.root.y, get(31).poses[12].root.y, 0.48);
        p.joints.forEach((q, j) => {
          if (/^(hips|chest|spine)/.test(body.parts[j].name))
            q.slerp(shield.joints[j], 0.62);
        });
      }
      if (step[i]) p.root.z += 0.34 * step[i].z;
      if (walking) {
        p.root.copy(stance.root);
        p.root.z += meta.travel! * u;
      }
      p.joints.forEach((q, j) => {
        if (legs[j]) {
          if (walking) q.copy(stance.joints[j]);
          return;
        }
        const name = body.parts[j].name;
        if (name === "hips") q.slerp(stance.joints[j], walking ? 1 : upright);
        else if (guard[j] && (walking || relaxed)) {
          const upper = /^(shoulder|upperarm)/.test(name);
          q.slerp(relaxedArm.joints[j], upper ? 0.82 : 0.74);
        } else if (/^(spine|chest)/.test(name))
          q.slerp(stance.joints[j], upright * 0.75);
        else if (/^(neck|head)/.test(name))
          q.slerp(glance.joints[j], 0.28 + upright * 0.22);
      });
    }
    sections.push(end / meta.fps);
  }
  const first = frames[0];
  const last = {
    root: first.root.clone(),
    joints: first.joints.map((q) => q.clone()),
  };
  if (walking) {
    last.root.z += meta.travel!;
    delete meta.sections;
  }
  frames.push(last);
  const wrist = body.bones["hand_" + free];
  const pole = new Vector3(left ? -0.78 : 0.78, -1, -0.5);
  for (const p of frames) {
    if (!relaxed && !walking) {
      const brace = sample(
        get(23).poses,
        85 + 11 * smoothstep(p.root.y, 0.74, 0.92),
      );
      p.joints.forEach((q, j) => {
        if (guard[j]) q.slerp(brace.joints[j], 0.66);
      });
    }
    body.write(p);
    if (!relaxed && !walking) {
      const target = point(wrist).sub(p.root);
      const sign = left ? -1 : 1;
      target.x = sign * clamp(sign * target.x, guarding ? 0.32 : 0.26, 0.4);
      target.y = clamp(
        target.y,
        guarding ? 0.07 : -0.09,
        guarding ? 0.16 : 0.065,
      );
      target.z = clamp(
        target.z,
        guarding ? 0.22 : 0.11,
        guarding ? 0.34 : 0.27,
      );
      reach(wrist, target.add(p.root), pole, 0.94, 0.6);
    }
    faceCourt(body, p.heading ?? 0);
    p.joints = body.read().joints;
  }
  take.poses = frames;
  take.contacts = marks;
}
