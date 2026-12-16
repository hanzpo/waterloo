import { MathUtils, Quaternion } from "three";
import { motion, sample } from "./handles.mjs";
import { front, point, right, rotation, yaw } from "./rig.mjs";
import { orient, reach, sides } from "./plant.mjs";

const { lerp, smoothstep } = MathUtils;

function level(body, pose, gaze) {
  body.write(pose);
  const neck = body.bones.neck;
  const head = body.bones.head;
  const target = rotation(head).slerp(gaze, 0.94);
  const turn = target.clone().multiply(rotation(head).invert());
  orient(neck, turn.multiply(rotation(neck)), 0.53);
  orient(head, target);
  return body.read();
}

function square(body, p) {
  body.write(p);
  const across = point(body.bones.thigh_L).sub(point(body.bones.thigh_R));
  p.joints[0].premultiply(yaw(Math.atan2(across.z, across.x)));
  return p;
}

function waiting(body, source, receive, defense) {
  const idle = motion(body, "idle");
  const scan = motion(body, "look_around");
  const poses = [];
  const frames = defense ? 172 : 204;
  const base = defense ? source(28)[330] : receive[0];
  for (let i = 0; i <= frames; i++) {
    const u = i / frames;
    const shifting = idle(u);
    const look = scan(u);
    const gaze = rotation(body.bones.head);
    const turn = look.heading;
    gaze.premultiply(yaw(-turn * (defense ? 0.91 : 0.63)));
    const weight = smoothstep(shifting.root.x, -0.047, 0.012);
    const ready = square(body, sample([base], 0));
    const stance = square(
      body,
      defense
        ? sample(source(28), 3 + weight * 4)
        : sample(source(22), 7 + weight * 18),
    );
    const arms = square(
      body,
      defense
        ? sample(source(23), 106 + weight * 16)
        : sample(receive, 3 + 9 * weight),
    );
    const mix = defense ? 0.64 : 0.34;
    ready.root.copy(shifting.root);
    ready.root.x = (shifting.root.x + 0.018) * (defense ? 1.5 : 1.16);
    ready.root.y =
      lerp(base.root.y, stance.root.y, mix) + (shifting.root.y - 0.92) * 0.6;
    ready.joints.forEach((q, j) => {
      const name = body.parts[j].name;
      q.slerp(stance.joints[j], mix);
      if (/^(spine|chest|neck|head)/.test(name))
        q.slerp(look.joints[j], defense ? 0.27 : 0.51);
      if (/^(shoulder|upperarm|forearm|hand)/.test(name)) {
        if (defense) q.slerp(arms.joints[j], name.endsWith("L") ? 0.63 : 0.26);
        else
          q.slerp(shifting.joints[j], 0.35).slerp(
            arms.joints[j],
            0.29 + turn * (name.endsWith("L") ? 0.16 : -0.16),
          );
      }
    });
    poses.push(level(body, ready, gaze));
  }
  return {
    meta: {
      id: defense ? "guard" : "ready",
      title: defense ? "Guard the ball" : "Show for a pass",
      fps: 30,
      group: defense ? "Defense" : "Footwork",
      loop: true,
      planted: true,
    },
    poses,
  };
}

function slide(body, source, guard, left) {
  const [n, start, end] = left ? [28, 275, 302] : [27, 36, 66];
  const poses = [];
  const move = source(n);
  const drift = move[end].root.clone().sub(move[start].root).setY(0);
  const align = yaw(-Math.atan2(drift.x, drift.z));
  const facing = ((left ? -1 : 1) * Math.PI) / 2;
  const face = yaw(facing);
  const stance = guard.poses[0];
  body.write(stance);
  const gaze = rotation(body.bones.head).premultiply(face);
  for (let i = start; i <= end; i++) {
    const p = sample(move, i);
    const u = (i - start) / (end - start);
    const near = Math.min(i - start, end - i);
    const other = sample(move, i < (start + end) / 2 ? end : start);
    const blend = 0.5 * (1 - smoothstep(near, 0, 6));
    p.root.sub(move[start].root).applyQuaternion(align);
    p.root.y = lerp(move[i].root.y, other.root.y, blend);
    p.root.z = lerp(p.root.z, u * drift.length(), 0.65);
    p.joints[0].premultiply(align);
    other.joints[0].premultiply(align);
    p.joints.forEach((q, j) => {
      q.slerp(other.joints[j], blend);
      if (
        /^(shoulder|upperarm|forearm|hand|chest|spine)/.test(body.parts[j].name)
      )
        q.slerp(stance.joints[j], 0.68);
    });
    poses.push(level(body, p, gaze));
  }
  return {
    meta: {
      id: left ? "slideL" : "slideR",
      title: left ? "Shuffle left" : "Shuffle right",
      fps: 60,
      speed: (drift.length() * 60) / (end - start),
      facing,
      group: "Defense",
    },
    poses,
  };
}

// Sync the recorded push to the footfall on the same side. The legs share
// one continuous stride even as the player changes the dribbling hand.
function running(body, source, side) {
  const beats =
    side === "R"
      ? [
          [6, 5, 40],
          [1, 78, 112],
          [30, 50, 84],
        ]
      : side === "L"
        ? [
            [21, 196, 231],
            [19, 41, 84],
            [4, 23, 65],
          ]
        : [[10, 6, 44]];
  const sprint = motion(body, "sprint");
  const poses = [],
    contacts = [];
  const fps = 60,
    stride = 40,
    distance = 2.82;
  const samples = beats.map(([n, start, end]) => {
    const m = source(n);
    const d = m[end].root.clone().sub(m[start].root);
    const neutral = yaw(-Math.atan2(d.x, d.z));
    return (phase) => {
      const p = sample(m, lerp(start, end, phase));
      p.joints[0].premultiply(neutral);
      return p;
    };
  });
  for (let i = 0; i <= beats.length * stride; i++) {
    const f = i / stride,
      phase = f % 1,
      k = Math.floor(f) % beats.length;
    if (side && phase === 0) contacts.push([i / fps, side]);
    const gait = sprint((phase + (side === "R" ? 0.5 : 0)) % 1);
    const gaze = rotation(body.bones.head);
    const capture = samples[k](phase);
    const adjacent =
      phase < 0.5
        ? samples[(k + beats.length - 1) % beats.length](1)
        : samples[(k + 1) % beats.length](0);
    const overlap = 0.5 * (1 - smoothstep(Math.min(phase, 1 - phase), 0, 0.19));
    gait.root.z += f * distance;
    gait.joints.forEach((q, j) => {
      const name = body.parts[j].name;
      if (/^(hips|thigh|calf|toe|foot)/.test(name)) return;
      const ballSide = side && name.endsWith("_" + side);
      const mix = ballSide
        ? 0.91
        : /^(shoulder|upperarm|forearm|hand)/.test(name)
          ? side
            ? 0.22
            : 0.6
          : 0.32;
      q.slerp(capture.joints[j].slerp(adjacent.joints[j], overlap), mix);
    });
    poses.push(level(body, gait, gaze));
  }
  return {
    meta: {
      id: side ? "run" + side : "runFree",
      title: side
        ? (side === "L" ? "Left" : "Right") + " hand in stride"
        : "Run off the ball",
      fps,
      group: "Footwork",
      speed: (distance * fps) / stride,
    },
    poses,
    contacts,
  };
}

// Transfer the compression and forward lean from the first step of each
// drive. Keep the running footfalls so a defender can close mid-stride.
function drive(body, source, run) {
  const side = run.contacts[0][1];
  const left = side === "L";
  const attack = source(left ? 14 : 13);
  const { hips, head, spine } = body.bones;
  const free = body.bones[left ? "hand_R" : "hand_L"];
  const pole = right
    .clone()
    .multiplyScalar(left ? -1 : 1)
    .sub(front);
  const feet = sides.map((s) => body.bones["foot_" + s]);
  const stride = run.contacts[1][0] * run.meta.fps;
  const poses = run.poses.map((p, i) => {
    const phase = (i % stride) / stride;
    const start = left ? 27 : 14;
    const push = sample(attack, start + phase * stride);
    const edge = attack[start + (phase < 0.5 ? stride : 0)];
    const overlap = 0.5 * (1 - smoothstep(Math.min(phase, 1 - phase), 0, 0.22));
    push.root.lerp(edge.root, overlap);
    push.joints.forEach((q, j) => q.slerp(edge.joints[j], overlap));
    body.write(push);
    const lean = point(head).sub(push.root);
    const cover = sample(
      source(22),
      lerp(90, 112, smoothstep(p.root.y, 0.88, 0.95)),
    );
    body.write(cover);
    const guard = point(free).sub(cover.root);
    const palm = rotation(free);
    body.write(p);
    const gaze = rotation(head);
    const upright = point(head).sub(p.root);
    const angle = Math.atan2(lean.z, lean.y) - Math.atan2(upright.z, upright.y);
    const bend = new Quaternion().setFromAxisAngle(right, angle * 0.72);
    orient(spine, bend.multiply(rotation(spine)));
    body.parts.forEach((bone, j) => {
      if (
        /^(shoulder|upperarm|forearm|hand)/.test(bone.name) &&
        !bone.name.endsWith(side)
      )
        bone.quaternion.slerp(push.joints[j], 0.51);
    });
    const anchors = feet.map((foot) => ({
      at: point(foot),
      q: rotation(foot),
    }));
    hips.position.y = lerp(p.root.y, push.root.y, 0.55);
    reach(free, guard.add(hips.position), pole, 0.57, 0.45);
    orient(free, palm, 0.42);
    feet.forEach((foot, j) => {
      reach(foot, anchors[j].at, front, 1, 0.32);
      orient(foot, anchors[j].q);
    });
    return level(body, body.read(), gaze);
  });
  return {
    meta: {
      ...run.meta,
      id: "drive" + side,
      title: left ? "Shield left" : "Shield right",
    },
    contacts: run.contacts,
    poses,
  };
}

export function locomotion(body, mocap, receive) {
  const source = (n) =>
    mocap.find((t) => t.meta.id === "102_" + String(n).padStart(2, "0")).poses;
  const guard = waiting(body, source, receive, true);
  const rightRun = running(body, source, "R");
  const leftRun = running(body, source, "L");
  return [
    waiting(body, source, receive, false),
    guard,
    slide(body, source, guard, true),
    slide(body, source, guard, false),
    running(body, source),
    rightRun,
    leftRun,
    drive(body, source, rightRun),
    drive(body, source, leftRun),
  ];
}
