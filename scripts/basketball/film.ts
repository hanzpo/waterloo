import { readFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3, MathUtils } from "three";
import { mid, unit, point, rotation, yaw, right } from "./rig.ts";
import { orient, reach } from "./plant.ts";
import type { BodyPose, Contact, Meta, Plant, Student, Take } from "./rig.ts";
import type { Cut } from "./takes.ts";

// The joints that capture.py reads from one video.
interface Film {
  fps: number;
  start: number;
  valid: boolean[];
  pose: [x: number, y: number, z: number][][];
}

const { clamp, degToRad, smoothstep, lerp } = MathUtils;
function basis(left: Vector3, rise: Vector3) {
  const z = left.clone().cross(rise).normalize();
  const x = rise.clone().cross(z).normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x, rise, z),
  );
}

function poseFromVideo(body: Student, p: Vector3[], move: Cut) {
  const { bones, bind } = body;

  const shoulders = mid(p[11], p[12]);
  const turn = (a: Vector3, b: Vector3) => Math.atan2(b.z - a.z, a.x - b.x);
  const pelvis = yaw(clamp(turn(p[23], p[24]), -1.08, 1.08));
  const line = unit(shoulders, mid(p[23], p[24]));
  const chest = basis(unit(p[11], p[12]), line);
  const set = (name: string, Q: Quaternion) => {
    const b = bones[name];
    b.quaternion
      .copy(rotation(b.parent!))
      .invert()
      .multiply(Q)
      .multiply(bind.get(b)!);
  };
  const aim = (name: string, child: string, dir: Vector3) => {
    const b = bones[name];
    const current = unit(point(bones[child]), point(b));
    const q = new Quaternion()
      .setFromUnitVectors(current, dir)
      .multiply(rotation(b));
    b.quaternion.copy(rotation(b.parent!)).invert().multiply(q);
  };
  const hips = pelvis.clone().slerp(chest, 0.32);
  set("hips", hips);
  set("spine", hips.clone().slerp(chest, 0.49));
  set("spine1", hips.clone().slerp(chest, 0.83));
  set("chest", chest);
  const gaze = unit(p[0], mid(p[7], p[8]));
  const look = yaw(clamp(turn(p[7], p[8]), -1.1, 1.1));
  const nod = clamp(Math.asin(gaze.y), -0.33, 0.53);
  look.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -nod));
  look.slerp(chest, 0.2);
  set("neck", chest.clone().slerp(look, 0.65));
  set("head", look);
  for (const [s, k, sign] of [
    ["_L", 0, 1],
    ["_R", 1, -1],
  ] as const) {
    const arm = p[13 + k],
      wrist = p[15 + k],
      leg = p[25 + k],
      foot = p[27 + k];
    const elbow = unit(arm, p[11 + k]),
      lower = unit(wrist, arm);
    const rise = clamp(elbow.y, 0, 1);
    if (rise > 0)
      aim(
        "shoulder" + s,
        "upperarm" + s,
        new Vector3(sign, 0.4 * rise, 0.08).normalize().applyQuaternion(chest),
      );
    aim("upperarm" + s, "forearm" + s, elbow);
    aim("forearm" + s, "hand" + s, lower);
    const fingers = unit(mid(p[17 + k], p[19 + k]), wrist);
    aim(
      "hand" + s,
      "middle_01" + s,
      lower.clone().lerp(fingers, 0.58).normalize(),
    );
    const thigh = unit(leg, p[23 + k]);
    const calf = unit(foot, leg);
    aim("thigh" + s, "calf" + s, thigh);
    aim("calf" + s, "foot" + s, calf);
    const toe = unit(p[31 + k], p[29 + k]);
    const toeHeading = clamp(Math.atan2(toe.x, toe.z), -1.12, 1.12);
    const ankle = yaw(toeHeading);
    if (!move.loop)
      ankle.multiply(
        new Quaternion().setFromAxisAngle(
          new Vector3(1, 0, 0),
          clamp(-Math.asin(toe.y) - 0.34, -0.22, 0.79),
        ),
      );
    set("foot" + s, ankle);
  }
}

export function floor(b: Student) {
  return Math.min(
    ...["foot_L", "foot_R", "toe_L", "toe_R"].map(
      (n) => point(b.bones[n]).y - b.place.get(b.bones[n])!.y,
    ),
  );
}

// The overhead drill keeps both shoes in view. Use its ankle separation
// and clearance through the stride, synced to each pass's release.
function passStride(source: Film, time: number) {
  const frame = clamp(46 + time * source.fps, 29, 45);
  let stride = 0,
    lift = 0,
    weight = 0;
  for (let i = 29; i <= 45; i++) {
    const w = Math.max(0, 4 - Math.abs(frame - i));
    const p = source.pose[i - source.start];
    stride += w * (p[27][0] - p[28][0]);
    lift += w * (p[28][1] - p[27][1]);
    weight += w;
  }
  return {
    forward: clamp((stride / weight - 0.085) * 0.77, 0, 0.5),
    up: Math.max(0, lift / weight - 0.035),
  };
}

export function videoTakes(
  body: Student,
  moves: Cut[],
  passStep: BodyPose[],
): Take[] {
  const sources: Record<string, Film> = JSON.parse(
    readFileSync(
      new URL("../../.refs/film/joints.json", import.meta.url),
      "utf8",
    ),
  );
  return moves.map((move) => {
    const {
      id,
      title,
      first,
      last,
      release,
      receive,
      flight,
      pass,
      contacts,
      heading,
      travel,
    } = move;
    const source = sources[move.source ?? id];
    const toLocal = yaw(-degToRad(heading || 0)),
      poses: BodyPose[] = [];
    const clock = (f: number) => {
      const stretch = id === "dunk" ? 1.31 : 1;
      const air = flight ? clamp(f - flight[0], 0, flight[1] - flight[0]) : 0;
      return (f - first + air * (stretch - 1)) / fps;
    };
    let zero: Vector3 | null = null;
    const fps = source.fps;
    for (let f = first; f <= last; f++) {
      if (!source.valid[f - source.start])
        throw Error(id + " missing pose " + f);
      const p = source.pose[f - source.start].map((v) =>
        new Vector3(...v).applyQuaternion(toLocal),
      );
      body.reset();
      body.bones.hips.position.set(0, 0, 0);
      if (pass && !receive) {
        // In profile the near arm masks the far one. The two-hand passes
        // are symmetric about the ball, so reflect the more visible arm.
        for (const j of [13, 15, 17, 19, 21]) {
          const central = mid(p[j], p[j + 1]);
          if (id === "bounce") central.lerp(p[j], 0.87);
          const width = clamp((p[j].x - p[j + 1].x) / 2, 0.12, 0.33);
          const span = j === 13 ? width : 0.15;
          p[j] = central.clone().setX(span);
          p[j + 1] = central.clone().setX(-span);
        }
      }
      poseFromVideo(body, p, move);
      if (id === "dunk") {
        const across = point(body.bones.thigh_L).sub(point(body.bones.thigh_R));
        body.bones.hips.quaternion.premultiply(
          yaw(0.79 * Math.atan2(across.z, across.x)),
        );
      }
      const hip = body.bones.hips.position;
      hip.y = -floor(body);
      const feet = mid(point(body.bones.foot_L), point(body.bones.foot_R));
      if (!zero) zero = feet;
      if (travel) {
        const end = id === "dunk" ? flight![0] + 3 : flight![1];
        const stride = clamp((f - first) / (end - first), 0, 1);
        hip.z = travel * (id === "dunk" ? 1 - (1 - stride) ** 2.45 : stride);
        hip.x = clamp((zero.x - feet.x) * 0.18, -0.1, 0.1);
      } else {
        hip.x = zero.x - feet.x;
        hip.z = zero.z - feet.z;
      }
      if (flight) {
        const t = clamp((f - flight[0]) / (flight[1] - flight[0]), 0, 1);
        const apex = 1.22625 * (clock(flight[1]) - clock(flight[0])) ** 2;
        hip.y += 4 * t * (1 - t) * apex;
      }
      const pose = body.read();
      if (pass && !receive) {
        // The far leg is occluded in the side view. Use the stance and
        // forward plant from the start of subject 102’s drive.
        const t = smoothstep(f, release! - 14, release! + 2);
        const step = passStep[Math.round(t * 30)];
        const absolute = pose.joints[0].clone().multiply(pose.joints[1]);
        pose.root.copy(step.root);
        pose.root.x *= 0.42;
        pose.root.z *= 0.61;
        body.parts.forEach((bone, i) => {
          if (/^(hips|thigh|calf|foot|toe)/.test(bone.name))
            pose.joints[i].copy(step.joints[i]);
        });
        pose.joints[1].copy(pose.joints[0]).invert().multiply(absolute);
      }
      poses.push(pose);
    }
    const meta: Meta = {
      id,
      title,
      fps,
      group: pass ? "Passing" : release ? "Finishing" : "Handles",
      loop: move.loop,
      finish: move.finish,
      shootingHand: move.shootingHand,
    };
    if (release) meta.release = clock(release);
    if (flight) {
      meta.landing = clock(flight[1]);
      meta.takeoff = clock(flight[0]);
    }
    if (receive) meta.receive = clock(receive);
    const resampled: BodyPose[] = [];
    const length = Math.round(clock(last) * 60);
    meta.fps = length / clock(last);
    for (let i = 0, j = 0; i <= length; i++) {
      const t = i / meta.fps;
      while (j < poses.length - 2 && clock(first + j + 1) < t) j++;
      const blend = clamp(
        (t - clock(first + j)) / (clock(first + j + 1) - clock(first + j)),
        0,
        1,
      );
      const a = poses[j],
        b = poses[j + 1];
      resampled.push({
        root: a.root.clone().lerp(b.root, blend),
        joints: a.joints.map((q, k) => q.clone().slerp(b.joints[k], blend)),
      });
    }
    return {
      meta,
      poses: resampled,
      plants: move.plants?.map(([side, start, end]): Plant => [
        side,
        Math.round(clock(start) * meta.fps),
        Math.round(clock(end) * meta.fps),
      ]),
      stride:
        pass && !receive
          ? resampled.map((_, i) =>
              passStride(sources.overhead, i / meta.fps - meta.release!),
            )
          : undefined,
      contacts: contacts?.map((t): Contact => [
        clock(Math.abs(t)),
        t > 0 ? "R" : "L",
      ]),
    };
  });
}

// The frontal view loses the dip and exaggerates fore-aft motion. Take the
// compression from the side-on pull-up and keep the flight over the feet.
export function setShot({ meta, poses }: Take, pullup: Take) {
  const start = Math.round(meta.takeoff! * meta.fps);
  const end = Math.round(meta.landing! * meta.fps);
  const lift = Math.round(pullup.meta.takeoff! * pullup.meta.fps);
  const push = pullup.poses[lift].root.y;
  const landing = poses[end].root.z;
  for (let i = 0; i < poses.length; i++) {
    const p = poses[i];
    if (i <= start) {
      const source = pullup.poses[lift - start + i];
      const dip = Math.max(0, push - source.root.y);
      p.root.y = poses[start].root.y - dip;
      p.root.z = -0.42 * dip;
      p.joints[0].premultiply(
        new Quaternion().setFromAxisAngle(right, 1.42 * dip),
      );
    } else if (i <= end) {
      p.root.z = (landing * (i - start)) / (end - start);
    } else p.root.z = lerp(landing, p.root.z, 0.26);
  }
}

function shootingPlane(body: Student, p: BodyPose, weight: number) {
  if (weight <= 0) return;
  body.write(p);
  for (const side of ["R", "L"]) {
    const upper = body.bones["upperarm_" + side];
    const dir = unit(point(body.bones["hand_" + side]), point(upper));
    const pitch = Math.atan2(dir.y, dir.z);
    const cap = side === "R" ? 1.08 : 0.92;
    const amount =
      Math.max(0, pitch - cap) * smoothstep(dir.y, 0.5, 0.87) * weight;
    const local = rotation(upper.parent!).invert();
    upper.quaternion.premultiply(
      new Quaternion().setFromAxisAngle(
        right.clone().applyQuaternion(local),
        amount,
      ),
    );
  }
  p.joints = body.read().joints;
}

export function recover(
  body: Student,
  { meta, poses }: Take,
  ready: BodyPose[],
) {
  const { id, fps } = meta;
  const release = meta.release!;
  const end = poses.length - 1;
  if (id === "jumper" || id === "pullup" || meta.finish === "pullup") {
    // Let the guide arm fall first, using its own descent from the recording.
    for (const [side, lead] of [
      ["L", id === "jumper" ? 0.51 : 0.21],
      ["R", id === "jumper" ? 0.12 : 0],
    ] as const) {
      const arm = body.parts.map(
        (b) =>
          b.name.endsWith("_" + side) &&
          /^(shoulder|upperarm|forearm|hand)/.test(b.name),
      );
      for (let i = Math.ceil(release * fps); i < end; i++) {
        const t = i / fps - release;
        const at = i + fps * lead * smoothstep(t, 0.02, 0.54);
        const a = poses[Math.min(end, Math.floor(at))],
          b = poses[Math.min(end, Math.ceil(at))];
        poses[i].joints.forEach((q, j) => {
          if (!arm[j]) return;
          q.slerpQuaternions(a.joints[j], b.joints[j], at % 1);
          if (at > end)
            q.slerp(ready[0].joints[j], 0.63 * smoothstep(at - end, 0, 25));
        });
      }
    }
    poses.forEach((p, i) =>
      shootingPlane(body, p, smoothstep(i / fps, release - 0.18, release)),
    );
  }
  // Carry the landing into the measured off-ball stance.
  const overlap = Math.round((id === "jumper" ? 0.075 : 0.16) * fps);
  const start = end - overlap;
  const landing = Math.round(meta.landing! * fps);
  const touchdown = poses[landing];
  const speed = ((poses[landing - 2].root.y - touchdown.root.y) * fps) / 2;
  // Absorb the added ballistic velocity in a damped knee bend.
  for (let i = landing + 1; i <= end; i++) {
    const t = (i - landing) / fps;
    poses[i].root.y -= 0.6 * speed * t * Math.exp(-t / 0.078);
  }
  const angle = (p: BodyPose) => {
    body.write(p);
    const across = point(body.bones.thigh_L).sub(point(body.bones.thigh_R));
    return Math.atan2(-across.z, across.x);
  };
  const stance = ready[12];
  const turn = yaw(angle(touchdown) - angle(stance));
  const last = poses[end];
  for (let i = 1; i <= 44; i++) {
    const p = poses[start + i] ?? last;
    const next = ready[12 + Math.round(i * 0.78)];
    const weight = smoothstep(i, 0, 32);
    const goal = next.root
      .clone()
      .sub(stance.root)
      .applyQuaternion(turn)
      .add(touchdown.root);
    goal.y = next.root.y;
    poses[start + i] = {
      root: p.root.clone().lerp(goal, weight),
      joints: p.joints.map((q, j) =>
        q
          .clone()
          .slerp(
            j === 0 ? next.joints[j].clone().premultiply(turn) : next.joints[j],
            weight,
          ),
      ),
    };
  }

  // Let the guide arm drop ahead of the shooting wrist. Settle the arm
  // when the ball is gone without pulling it behind the body.
  for (const side of ["L", "R"]) {
    const wrist = body.bones["hand_" + side];
    const arm = body.parts.map(
      (bone) =>
        bone.name.endsWith("_" + side) &&
        /^(shoulder|upperarm|forearm|hand)/.test(bone.name),
    );
    const shot = id === "jumper" || (meta.finish ?? id) === "pullup";
    const lead = shot ? (side === "L" ? -0.19 : 0.11) : -0.045;
    let weight = 0;
    for (let i = Math.ceil((release + 0.1) * fps); i < poses.length; i++) {
      const pose = poses[i];
      body.write(pose);
      const down = 1 - smoothstep(point(wrist).y - pose.root.y, 0.05, 0.6);
      const t = (i - landing) / fps - lead;
      weight = Math.max(
        weight,
        down * smoothstep(t, 0, 0.29),
        smoothstep(t, 0, 0.55),
      );
      const target = ready[12 + Math.round(Math.max(0, t) * 30)];
      pose.joints.forEach((q, j) => {
        if (!arm[j]) return;
        q.slerp(target.joints[j], weight);
      });
      if (shot && weight > 0 && weight < 1) {
        body.write(pose);
        const hand = rotation(wrist);
        const bend = 4 * weight * (1 - weight);
        const toward = point(wrist).lerp(
          point(wrist.parent!.parent!),
          0.17 * bend,
        );
        const pole = new Vector3(side === "L" ? 0.48 : -0.48, -1, 0);
        reach(wrist, toward, pole, 1, bend);
        orient(wrist, hand);
        pose.joints = body.read().joints;
      }
    }
  }
}
