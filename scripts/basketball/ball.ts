import { MathUtils, Quaternion, Vector3, Matrix4, Line3 } from "three";
import { up, mid, unit, point, rotation } from "./rig.ts";
import { orient, reach, sides } from "./plant.ts";
import type {
  BodyPose,
  Contact,
  Dribble,
  Meta,
  Side,
  Student,
  Take,
} from "./rig.ts";
import { ballRadius as radius } from "../../src/basketball-flight.ts";

type Hand = ReturnType<typeof handRig>;
type Frame = ReturnType<typeof frameOf>;
// How the ball moves from the catch of a rebound to the chest.
interface Gather {
  at: number;
  high: Vector3;
  low: Vector3;
}
// The ball in the palm at one contact.
interface Mark {
  t: number;
  side: Side;
  p: Vector3;
}
type Stroke = ReturnType<typeof stroke>;
interface Span {
  a: Mark;
  b: Mark;
  t: number;
  bounce: Vector3;
  down: Stroke;
  up: Stroke;
}

const { clamp, smoothstep } = MathUtils;
const sign = (side: Side) => (side === "R" ? -1 : 1);
const plane = (v: Vector3, n: Vector3) =>
  v.addScaledVector(n, -v.dot(n)).normalize();

function basis(tangent: Vector3, normal: Vector3) {
  const across = tangent.clone().cross(normal).normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(tangent, across.clone().cross(tangent), across),
  );
}

function handRig(body: Student, side: Side) {
  const bone = body.bones["hand_" + side];
  const at = (n: string) => body.place.get(body.bones[n + "_" + side])!;
  const t = unit(at("middle_01"), at("hand"));
  const n = t
    .clone()
    .cross(unit(at("index_01"), at("pinky_01")))
    .normalize()
    .multiplyScalar(sign(side));
  const rest = basis(t, n).invert().multiply(body.bind.get(bone)!);
  const length =
    at("hand").distanceTo(at("forearm")) +
    at("forearm").distanceTo(at("upperarm"));
  return { bone, rest, side, length };
}

function grip(
  hand: Hand,
  frame: Frame,
  center: Vector3,
  normal: Vector3,
  toward: Vector3,
  weight: number,
  align = 0,
  cradle = 0,
) {
  if (weight <= 0) return;
  const { bone, rest, side } = hand;
  const q = rotation(bone);
  const pole = frame.out
    .clone()
    .multiplyScalar(
      (side === "R" ? MathUtils.lerp(0.55, 0.14, align) : 0.55) * sign(side),
    )
    .addScaledVector(frame.face, MathUtils.lerp(-0.43, 0.75, align))
    .addScaledVector(up, -0.82);
  const load = cradle && settle(hand, center, normal, toward, cradle);
  if (load) {
    pole.lerp(load.pole, load.weight);
    align = MathUtils.lerp(align, 1, load.weight);
  }
  const tangent = plane(toward, normal);
  const wrist = center
    .clone()
    .addScaledVector(normal, -radius - 0.016)
    .addScaledVector(tangent, -0.085);
  reach(bone, wrist, pole, weight, align * weight);
  orient(bone, q.slerp(basis(tangent, normal).multiply(rest), weight));
}

// A settled grip is tangent to the ball along the forearm. Solve the
// elbow against that combined forearm and palm reach first.
function settle(
  hand: Hand,
  center: Vector3,
  normal: Vector3,
  toward: Vector3,
  weight: number,
) {
  const wrist = hand.bone;
  const shoulder = point(wrist.parent!.parent!);
  const elbow = point(wrist.parent!);
  const axis = center.clone().sub(shoulder);
  const distance = axis.length();
  const upper = shoulder.distanceTo(elbow);
  const lower = point(wrist).distanceTo(elbow) + 0.085;
  const reach = Math.hypot(lower, radius + 0.016);
  weight *=
    1 - smoothstep(distance, upper + reach - 0.14, upper + reach - 0.018);
  if (weight <= 0 || distance < 0.08) return;
  axis.normalize();
  const along =
    (upper * upper + distance * distance - reach * reach) / (2 * distance);
  const pole = plane(elbow.sub(shoulder), axis);
  const elbowOffset = axis
    .multiplyScalar(along)
    .addScaledVector(
      pole,
      Math.sqrt(Math.max(0, upper * upper - along * along)),
    );
  const ray = center.clone().sub(shoulder).sub(elbowOffset).normalize();
  const n = plane(normal.clone(), ray)
    .multiplyScalar(lower / reach)
    .addScaledVector(ray, (radius + 0.016) / reach);
  const turn = basis(plane(toward, normal), normal).slerp(
    basis(plane(ray, n), n),
    weight,
  );
  normal.set(0, 1, 0).applyQuaternion(turn);
  toward.set(1, 0, 0).applyQuaternion(turn);
  return { pole: elbowOffset.normalize(), weight };
}

function frameOf(body: Student, pose: BodyPose) {
  body.write(pose);
  const p = (n: string) => point(body.bones[n]);
  const out = p("upperarm_L").sub(p("upperarm_R")).setY(0).normalize();
  const face = out.clone().cross(up);
  const obstacles: [line: Line3, gap: number][] = [
    [new Line3(p("hips"), p("chest")), 0.273],
  ];
  for (const side of sides) {
    const joint = (n: string) => p(n + "_" + side);
    const knee = joint("calf"),
      ankle = joint("foot");
    obstacles.push(
      [new Line3(joint("thigh"), knee), 0.213],
      [new Line3(knee, ankle), 0.183],
      [new Line3(ankle, joint("toe")), 0.177],
    );
  }
  return {
    out,
    face,
    obstacles,
    root: pose.root,
    head: p("head"),
    chest: p("chest"),
    L: p("hand_L"),
    R: p("hand_R"),
    shoulder: { L: p("upperarm_L"), R: p("upperarm_R") },
  };
}

function secure(
  meta: Meta,
  frame: Frame,
  time: number,
  hands: Hand[],
  gather?: Gather,
) {
  const { group } = meta;
  const release = meta.release!,
    receive = meta.receive!,
    landing = meta.landing!;
  const id = meta.finish ?? meta.id;
  const shootingHand = (meta.shootingHand ?? "R") as Side;
  const { L, R, out, face, head, chest } = frame;
  const finish = group === "Finishing",
    dunk = id === "dunk";
  const shot = finish && !dunk;
  const one = shot
    ? smoothstep(
        time,
        release - (id === "layup" ? 0.25 : 0.14),
        release - 0.016,
      )
    : 0;
  const force = finish
    ? smoothstep(time, release - (dunk ? 0.157 : 0.23), release)
    : 0;
  const exit = release
    ? 1 - smoothstep(time, release, release + 0.125)
    : smoothstep(time, receive - 0.19, receive - 0.02);
  const hold = receive == null && release == null ? 1 : exit;
  const center = mid(L, R).lerp(frame[shootingHand], one);
  const scoop =
    id === "scoop" ? 1 - smoothstep(Math.abs(time - receive), 0.02, 0.34) : 0;
  const high = smoothstep(center.y, head.y - 0.06, head.y + 0.35);
  center
    .addScaledVector(face, 0.131 - high * 0.042)
    .addScaledVector(up, 0.016 + high * 0.125);
  if (meta.held) {
    center.lerp(
      frame.root
        .clone()
        .addScaledVector(face, 0.395)
        .addScaledVector(out, -0.045)
        .addScaledVector(up, 0.2),
      0.91,
    );
  }
  if (scoop)
    center.lerp(
      frame.root
        .clone()
        .addScaledVector(face, 0.44)
        .setY(radius + 0.085),
      scoop,
    );
  if (gather && time >= gather.at) {
    const drop = smoothstep(time, gather.at, landing + 0.27);
    center.copy(gather.high).lerp(gather.low, drop).add(frame.root);
  }
  if (dunk) {
    center.z = Math.max(center.z, frame.root.z + 0.416 * force);
    center.z -= high * (1 - force) * 0.054;
    center.x += (frame.root.x - center.x) * force * 0.77;
  }
  const level = clamp((center.y - chest.y) / (head.y - chest.y), 0, 1);
  const body = chest.clone().lerp(head, level);
  const projection = center.clone().sub(body).dot(face);
  const separation =
    (0.285 - 0.19 * scoop) *
    (1 - smoothstep(center.y, head.y + 0.13, head.y + 0.32));
  if (projection < separation)
    center.addScaledVector(face, separation - projection);
  const jump = id === "jumper" || id === "pullup";
  if (jump) {
    // Constrain noisy depth to the shooting pocket. The ball rises close to
    // the face, then travels out towards the rim through extension.
    const rise = smoothstep(center.y, chest.y - 0.15, head.y);
    const extension = smoothstep(center.y, head.y + 0.06, head.y + 0.55);
    center.x = MathUtils.lerp(center.x, head.x - 0.085, 0.83);
    center.z = chest.z + 0.39 - 0.078 * rise + 0.135 * extension;
  }
  const grasps = hands.map((hand) => {
    const shooting = hand.side === shootingHand && shot;
    const side = sign(hand.side);
    const normal = out
      .clone()
      .multiplyScalar(-side)
      .addScaledVector(face, 0.46)
      .normalize();
    const reach = face.clone().addScaledVector(up, high * 0.85);
    const setShot = shooting && id !== "layup";
    if (setShot) {
      // The fingers roll from under the ball to over the top on release.
      const roll =
        0.94 + 3.04 * smoothstep(time, release - 0.05, release + 0.116);
      const touch = smoothstep(center.y, chest.y - 0.3, head.y + 0.12);
      const palm = up
        .clone()
        .multiplyScalar(Math.cos(roll))
        .addScaledVector(face, Math.sin(roll));
      const fingers = up
        .clone()
        .multiplyScalar(Math.sin(roll))
        .addScaledVector(face, -Math.cos(roll));
      const turn = basis(plane(reach, normal), normal).slerp(
        basis(fingers, palm),
        touch,
      );
      normal.set(0, 1, 0).applyQuaternion(turn);
      reach.set(1, 0, 0).applyQuaternion(turn);
    } else if (shooting) {
      normal.lerp(up, Math.max(force, high) * 0.93).normalize();
      reach.addScaledVector(out, 0.14);
    } else if (dunk) {
      const over = smoothstep(time, release - 0.064, release);
      normal.addScaledVector(up, high * (0.6 - 0.93 * over)).normalize();
      reach.addScaledVector(up, high * 0.9);
    } else if (id === "bounce") normal.y -= 0.33;
    normal.normalize();
    const guide = jump ? smoothstep(time, release - 0.052, release + 0.1) : one;
    const weight = hold * (shooting ? 1 : 1 - guide);
    const limit = frame.shoulder[hand.side]
      .clone()
      .addScaledVector(normal, radius + 0.016)
      .addScaledVector(plane(reach, normal), 0.085);
    return { hand, normal, reach, weight, limit, setShot };
  });
  // Keep the ball inside both reach spheres as the arms straighten.
  for (let i = 0; i < 3; i++)
    for (const { hand, limit, weight } of grasps) {
      const d = center.distanceTo(limit);
      const arm = hand.length - 0.002;
      if (d > arm) center.lerp(limit, (weight * (d - arm)) / d);
    }
  for (const { hand, normal, reach, weight, setShot } of grasps) {
    const rise = smoothstep(center.y, chest.y - 0.08, head.y + 0.11);
    const open = setShot
      ? rise
      : shot && hand.side === shootingHand
        ? smoothstep(time, release - 0.35, release - 0.1)
        : 0;
    grip(hand, frame, center, normal, reach, weight, jump ? rise : 0, 1 - open);
    if (!jump || time <= release - 0.125) continue;
    const t = time - release;
    if (!setShot && t > 0) {
      const upper = hand.bone.parent!.parent!;
      const start = point(upper);
      const wrist = point(hand.bone);
      const aim = wrist.clone();
      const width = aim.x - head.x;
      aim.x += clamp(width, 0.135, 0.315) - width;
      const strength =
        smoothstep(t, 0, 0.11) * smoothstep(wrist.y, head.y, head.y + 0.25);
      const align = new Quaternion().setFromUnitVectors(
        unit(wrist, start),
        unit(aim, start),
      );
      orient(upper, align.multiply(rotation(upper)), strength);
    }
    const arm = unit(point(hand.bone), point(hand.bone.parent!));
    if (!setShot) {
      // The guide palm stays on the side of the ball as the fingers lift free.
      const peel = smoothstep(t, -0.08, 0.13);
      const fingers = reach.lerp(arm, peel * 0.84).normalize();
      normal.lerp(out.clone().negate(), 0.72 * peel);
      const follow =
        smoothstep(t, -0.125, -0.052) *
        (1 - smoothstep(t, 0.23, landing - release + 0.39));
      orient(hand.bone, basis(fingers, normal).multiply(hand.rest), follow);
    } else if (t > 0) {
      // Measure the follow-through from the forearm as the elbow extends.
      const forward = plane(face.clone(), arm);
      const relax = smoothstep(time, landing + 0.055, landing + 0.33);
      const flex = 1.34 * smoothstep(t, -0.022, 0.145) * (1 - relax);
      const fingers = arm
        .clone()
        .multiplyScalar(Math.cos(flex))
        .addScaledVector(forward, Math.sin(flex));
      const palm = forward
        .multiplyScalar(Math.cos(flex))
        .addScaledVector(arm, -Math.sin(flex));
      const follow = 1 - relax;
      const target = basis(reach, normal).slerp(
        basis(fingers, palm),
        smoothstep(t, 0, 0.085),
      );
      orient(hand.bone, target.multiply(hand.rest), follow);
    }
  }
  return center;
}

function ballAtHand(frame: Frame, side: Side, id: string) {
  const { face, root } = frame;
  const p = frame[side]
    .clone()
    .addScaledVector(face, 0.082)
    .addScaledVector(up, -radius - 0.016);
  if (id === "wrap") p.z = root.z - 0.245;
  if (id === "switch") {
    p.z = root.z + (side === "L" && p.y > 0.85 ? -0.27 : 0.39);
    if (side === "R") {
      p.x = root.x - 0.26;
      p.z = root.z + 0.55;
    }
  }
  if (id === "split" || id === "quick") p.z = Math.max(p.z, root.z + 0.415);
  if (id === "102_11" || id === "102_15") {
    const target = root
      .clone()
      .addScaledVector(frame.out, sign(side) * 0.38)
      .addScaledVector(face, 0.415);
    p.lerp(target, 0.7);
  }
  if (["idle", "walk", "sizeup", "protect"].includes(id)) {
    const open = id === "idle" || id === "walk";
    p.z = clamp(p.z, root.z + (id === "walk" ? 0.41 : 0.29), root.z + 0.49);
    if (id === "protect") p.z -= 0.14;
    p.x =
      root.x +
      sign(side) *
        MathUtils.lerp(
          0.43,
          clamp(sign(side) * (p.x - root.x), 0.2, 0.56),
          0.36,
        );
    const waist = root.y + (open ? 0.09 : id === "protect" ? -0.19 : -0.055);
    p.y = MathUtils.lerp(p.y, waist, open ? 0.66 : 0.5);
  }
  const drive = id === "driveR" || id === "driveL";
  if (drive || id === "runR" || id === "runL") {
    p.x =
      frame.root.x +
      sign(side) * clamp(sign(side) * (p.x - frame.root.x), 0.36, 0.49);
    p.z = frame.root.z + clamp(p.z - frame.root.z, 0.39, 0.59);
    p.y = MathUtils.lerp(p.y, frame.root.y + (drive ? -0.08 : 0.061), 0.62);
  }
  p.y = Math.max(0.34, p.y);
  const closest = new Vector3();
  for (const [line, r] of frame.obstacles) {
    line.closestPointToPoint(p, true, closest);
    if (p.distanceTo(closest) < r + 0.021)
      p.sub(closest)
        .setLength(r + 0.021)
        .add(closest);
  }
  const wrist = frame.shoulder[side]
    .clone()
    .addScaledVector(up, -radius - 0.016)
    .addScaledVector(face, id === "wrap" ? -0.07 : 0.07);
  if (p.distanceTo(wrist) > 0.55) p.sub(wrist).setLength(0.55).add(wrist);
  return p;
}

// Guide the ball with the palm around the apex. Match position and velocity
// to the ballistic leg at release, solving for the measured floor time.
function stroke(mark: Mark, floor: number, id: string) {
  const duration = Math.abs(floor - mark.t);
  const height = mark.p.y - radius;
  const feel =
    id === "protect" ? 0.26 : id === "walk" || id === "idle" ? 0.4 : 0.33;
  const free = Math.min(duration * (1 - feel), Math.sqrt(height / 6.8));
  const touch = duration - free;
  const acceleration =
    (height - 4.905 * free * free) / (touch * (duration - touch / 2));
  return {
    mark,
    duration,
    touch,
    acceleration,
    speed: acceleration * touch + 9.81 * free,
  };
}

function travel(span: Span, time: number) {
  const {
    mark: m,
    duration,
    touch,
    acceleration,
  } = time <= span.t ? span.down : span.up;
  const elapsed = Math.min(duration, Math.abs(time - m.t));
  const hand = Math.min(elapsed, touch);
  const air = elapsed - hand;
  const u = elapsed / duration;
  const center = m.p.clone().lerp(span.bounce, u);
  center.y =
    m.p.y - acceleration * hand * (0.5 * hand + air) - 4.905 * air * air;
  return { center, m, u, touch };
}

// Pick a clear point on the court for each bounce. Moving the point here
// keeps both flights straight and preserves the hand and floor timings.
function clearLegs(spans: Span[], frames: Frame[], fps: number) {
  const nearest = new Vector3(),
    push = new Vector3();
  for (const span of spans) {
    const first = Math.max(0, Math.ceil(span.a.t * fps));
    const last = Math.min(frames.length - 1, Math.floor(span.b.t * fps));
    const original = span.bounce.clone();
    let best = original.clone(),
      score = Infinity;
    for (let k = 0; k < 16; k++) {
      let worst = 0,
        error = 0;
      for (let i = first; i <= last; i++) {
        const { center, u } = travel(span, i / fps);
        for (const [line, d] of frames[i].obstacles) {
          line.closestPointToPoint(center, true, nearest);
          const dist = center.distanceTo(nearest);
          if (dist >= d) continue;
          error += (d - dist) ** 2;
          const scale = (d - dist) / Math.max(u, 0.19);
          if (scale > worst) {
            worst = scale;
            push
              .subVectors(center, nearest)
              .setY(0)
              .setLength(Math.min(0.215, scale * 1.04));
          }
        }
      }
      error += 0.002 * original.distanceToSquared(span.bounce);
      if (error < score) {
        score = error;
        best.copy(span.bounce);
      }
      if (worst < 0.002) break;
      span.bounce.add(push).sub(original).clampLength(0, 0.49).add(original);
    }
    span.bounce.copy(best);
  }
}

function dribble({ meta, contacts, hold }: Dribble, frames: Frame[]) {
  const { fps } = meta;
  const id = meta.base ?? meta.id;
  const duration = (frames.length - 1) / fps;
  const keys = contacts.slice();
  if (meta.spin && keys.at(-1)![0] > duration)
    keys[keys.length - 1] = [duration, keys.at(-2)![1]];
  if (!hold && !meta.spin && keys[0][0] > 0)
    keys.unshift([keys[0][0] - 0.59, keys[0][1]]);
  if (keys.at(-1)![0] < duration - 0.0001)
    keys.push([keys.at(-1)![0] + 0.57, keys.at(-1)![1]]);
  const marks = keys.map(([t, side]): Mark => {
    const i = clamp(Math.round(t * fps), 0, frames.length - 1);
    const frame = frames[i],
      p = ballAtHand(frame, side, id);
    if (t < 0 || t > duration + 0.001) {
      const j = clamp(i + (t < 0 ? 8 : -8), 0, frames.length - 1);
      p.addScaledVector(
        frame.root.clone().sub(frames[j].root).setY(0),
        ((t - i / fps) * fps) / (i - j),
      );
    }
    return { t, side, p };
  });
  const spans: Span[] = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1],
      b = marks[i];
    const f = Math.sqrt(a.p.y - radius),
      g = Math.sqrt(b.p.y - radius);
    const t = a.t + (b.t - a.t) * clamp(f / (f + g), 0.42, 0.58);
    const frame = frames[clamp(Math.round(t * fps), 0, frames.length - 1)];
    const bounce = a.p
      .clone()
      .lerp(b.p, (t - a.t) / (b.t - a.t))
      .setY(radius);
    if (id === "wrap") bounce.z = frame.root.z - 0.373;
    else if (id === "switch" && a.side !== b.side)
      bounce.z = frame.root.z + (b.side === "L" ? -0.063 : 0.455);
    else if (
      a.side !== b.side ||
      bounce.clone().sub(frame.root).setY(0).length() < 0.27
    ) {
      const offset = bounce.clone().sub(frame.root).dot(frame.face);
      if (offset < 0.38 && offset > -0.16)
        bounce.addScaledVector(frame.face, 0.38 - offset);
    }
    spans.push({
      a,
      b,
      t,
      bounce,
      down: stroke(a, t, id),
      up: stroke(b, t, id),
    });
  }
  clearLegs(spans, frames, fps);
  meta.contacts = marks
    .filter((m) => m.t >= 0 && m.t <= duration + 0.001)
    .map((m): Contact => [m.t, m.side]);
  const impacts = spans.filter((s) => s.t >= 0 && s.t <= duration);
  meta.bounces = impacts.map((s) => s.t);
  meta.impacts = impacts.map((s) => s.down.speed);
  meta.touch = meta.contacts.map(([time]) => {
    const before = spans.find((span) => span.b.t === time);
    const after = spans.find((span) => span.a.t === time);
    return [before?.up.touch ?? 0, after?.down.touch ?? 0];
  });
  return (time: number, frame: Frame, hands: Hand[]) => {
    if (meta.spin && time < marks[0].t) {
      const start = marks[0];
      const center = ballAtHand(frame, start.side, id);
      const hand = hands.find((h) => h.side === start.side)!;
      grip(hand, frame, center, up.clone().negate(), frame.face.clone(), 1);
      return center;
    }
    const span = spans.find((s) => time <= s.b.t) ?? spans.at(-1)!;
    const { center, m, touch } = travel(span, time);
    const near =
      1 - smoothstep(Math.abs(time - m.t), 0.62 * touch, touch + 0.053);
    const hand = hands.find((h) => h.side === m.side)!;
    if (meta.sections || id === "walk" || meta.speed) {
      // A moving capture can sweep across the thigh between contacts.
      // Keep the recorded downstroke over the stationary bounce.
      const wrist = hand.bone;
      const palm = rotation(wrist);
      const target = center.clone().addScaledVector(frame.face, -0.08);
      target.y = Math.max(frame[m.side].y, center.y + radius + 0.012);
      const pole = frame.out
        .clone()
        .multiplyScalar(0.68 * sign(m.side))
        .addScaledVector(up, -0.58)
        .addScaledVector(frame.face, -1);
      const shoulder = frame.shoulder[m.side];
      target
        .sub(shoulder)
        .clampLength(0, 0.96 * hand.length)
        .add(shoulder);
      reach(wrist, target, pole, 0.94, 0.68);
      const normal = center.clone().sub(point(wrist)).normalize();
      normal.lerp(up.clone().negate(), 0.56).normalize();
      const fingers = frame.face
        .clone()
        .addScaledVector(frame.out, -0.22 * sign(m.side));
      const down = basis(plane(fingers, normal), normal).multiply(hand.rest);
      orient(wrist, palm.slerp(down, 0.78));
    }
    if (near > 0) {
      const normal = up.clone().negate();
      const toward = frame.face
        .clone()
        .addScaledVector(frame.out, -0.22 * sign(m.side));
      if (id === "wrap") toward.z = -0.42;
      const arm = center
        .clone()
        .addScaledVector(up, radius + 0.016)
        .sub(point(hand.bone.parent!));
      const flat = arm.clone().setY(0);
      const turn = smoothstep(flat.length(), 0.03, 0.19);
      toward
        .normalize()
        .lerp(flat.normalize(), 0.72 * turn)
        .normalize();
      const angle = arm.angleTo(toward);
      normal
        .addScaledVector(toward, -Math.tan(clamp(angle - 0.83, 0, 0.72)))
        .normalize();
      grip(
        hand,
        frame,
        center,
        normal,
        toward,
        near,
        0,
        0.42 * smoothstep(angle, 0.85, 1.9),
      );
    }
    return center;
  };
}

export function solveBall(body: Student, take: Take) {
  const { poses, meta, contacts, hold } = take;
  if (
    !contacts?.length &&
    !hold &&
    !meta.held &&
    !meta.rebound &&
    !meta.release &&
    !meta.receive
  )
    return;
  meta.ball = true;
  const hands = sides.map((s) => handRig(body, s));
  const frames = poses.map((pose) => frameOf(body, pose));
  let gather: Gather | undefined;
  if (meta.rebound) {
    // Bring the ball into the chest as the legs absorb the landing.
    // A straight arm sweep sends it through the entire arc of the wrists.
    const peak = Math.round(((meta.takeoff! + meta.landing!) * meta.fps) / 2);
    const offset = (i: number) => {
      body.write(poses[i]);
      return secure(meta, frames[i], i / meta.fps, hands).sub(frames[i].root);
    };
    gather = {
      at: peak / meta.fps,
      high: offset(peak),
      low: offset(poses.length - 1),
    };
  }
  const track = contacts?.length ? dribble(take as Dribble, frames) : null;
  poses.forEach((pose, i) => {
    body.write(pose);
    const time = i / meta.fps;
    const frame = frames[i];
    const free = hold
      ? smoothstep(
          time,
          hold - 0.1,
          Math.max(hold + 0.02, contacts![0]?.[0] ?? hold),
        )
      : 1;
    let center: Vector3 | undefined;
    if (!track || free < 1) center = secure(meta, frame, time, hands, gather);
    if (track && free > 0) {
      const before = free < 1 ? body.read() : null;
      if (before) body.write(pose);
      const ball = track(time, frame, hands);
      if (before) {
        body.parts.forEach((b, j) =>
          b.quaternion.slerp(before.joints[j], 1 - free),
        );
        center!.lerp(ball, free);
      } else center = ball;
    }
    poses[i] = { ...body.read(), ball: center };
  });

  // A noisy radius marker can reverse the forearm twist near extension.
  // Dampen angular spikes using the surrounding solved poses.
  body.parts.forEach((bone, j) => {
    if (!/^(upperarm|forearm|hand)/.test(bone.name)) return;
    const wrist = bone.name.startsWith("hand");
    for (let k = 0; k < (wrist ? 10 : 3); k++) {
      const q = poses.map((p) => p.joints[j].clone());
      for (let i = 1; i < q.length - 1; i++) {
        const middle = q[i - 1].clone().slerp(q[i + 1], 0.5);
        const jerk = q[i].angleTo(middle);
        const speed = wrist ? 0.5 * meta.fps * q[i - 1].angleTo(q[i + 1]) : 0;
        const strength = Math.max(
          smoothstep(jerk, 0.047, 0.32),
          smoothstep(speed, 8, 18),
        );
        if (strength) poses[i].joints[j].slerp(middle, 0.68 * strength);
      }
    }
  });
}
