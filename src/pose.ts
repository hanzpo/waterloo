import type { AnimationAction, AnimationClip, Bone, Object3D } from "three";
import type { SceneMesh } from "./types.ts";
import { AnimationMixer, Euler, Quaternion, Vector3 } from "three";
import { actorContacts } from "./actor-contacts.ts";
import { limeMotion } from "./lime-rider.ts";
import { damp, delta, Player } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { crouchPose } from "./pose-crouch.ts";
import { footPlacement } from "./pose-feet.ts";
import { flightState } from "./pose-flight.ts";
import { moveLayers, moveLength } from "./pose-layers.ts";
import { limbSolver } from "./pose-limbs.ts";
import { chooseMoves } from "./pose-moves.ts";
import { gettingUp } from "./pose-rise.ts";
import { Ragdoll, ragdollRig } from "./ragdoll.ts";
import { smoothstep } from "./ease.ts";
import { clamp } from "./scalar.ts";
import { holding } from "./session.ts";

export { moveLength };

// The mixer only writes tracks that changed since its previous sample. Restore
// its last output before sampling, never the bind pose. Only the additive
// layer (lean, planted feet, hands on the bar) needs to be taken off each frame.
export function poseSampler(
  mixer: AnimationMixer,
  bones: Record<string, Object3D>,
) {
  const root = bones.hips?.position.clone();
  const saved = Object.values(bones).map((bone): [Object3D, Quaternion] => [
    bone,
    bone.quaternion.clone(),
  ]);
  return (dt: number) => {
    for (const [bone, rotation] of saved) bone.quaternion.copy(rotation);
    if (root) bones.hips.position.copy(root);
    mixer.update(dt);
    if (root) root.copy(bones.hips.position);
    for (const [bone, rotation] of saved) rotation.copy(bone.quaternion);
  };
}

export interface Rig {
  scene: Object3D;
  animations: AnimationClip[];
  updateBounds?(joints: Record<string, Object3D>): void;
}

const cycles = ["stroll", "walk", "jog", "sprint"];
const contactEnd = [0.604, 0.565, 0.307, 0.253];

// A few single-frame dips in the captured run become jolts at sprint
// speed. Blend each key with its neighbours once per shared clip. The
// last key duplicates the first, so both must use the same neighbours.
const sprints = new WeakMap<AnimationClip, AnimationClip>();
function sprintCycle(clip: AnimationClip) {
  const cached = sprints.get(clip);
  if (cached) return cached;
  const cycle = clip.clone();
  const before = new Quaternion(),
    at = new Quaternion(),
    after = new Quaternion();
  for (const track of cycle.tracks) {
    const n = track.times.length - 1;
    if (n < 3) continue;
    const source = track.values.slice();
    for (let i = 0; i <= n; i++) {
      const left = (i + n - 1) % n,
        right = (i + 1) % n;
      if (track.name === "hips.position") {
        track.values[3 * i + 1] =
          (source[3 * left + 1] +
            2 * source[3 * i + 1] +
            source[3 * right + 1]) /
          4;
      } else if (track.name.endsWith(".quaternion")) {
        before.fromArray(source, 4 * left);
        after.fromArray(source, 4 * right);
        at.fromArray(source, 4 * i)
          .slerp(before.slerp(after, 0.5), 0.5)
          .toArray(track.values, 4 * i);
      }
    }
  }
  sprints.set(clip, cycle);
  return cycle;
}

// Every clip drives the same joints and stays active, including at the
// loop boundary. All four locomotion clips share a *distance* phase, while
// the upper body responds independently to changes in speed and heading.
export function studentPose(
  { scene: body, animations, updateBounds }: Rig,
  p: Player,
  floor = groundY,
) {
  const mixer = new AnimationMixer(body),
    actions: Record<string, AnimationAction> = {},
    bones: Record<string, SceneMesh> = {};
  body.traverse((o) => {
    if ((o as Object3D as Bone).isBone) bones[o.name] = o;
  });
  for (const clip of animations) {
    const action = mixer
      .clipAction(clip.name === "sprint" ? sprintCycle(clip) : clip)
      .play();
    action.paused = cycles.includes(clip.name) || clip.name in moveLength;
    action.weight = 0;
    actions[clip.name] = action;
  }
  const rig = ragdollRig(bones);
  const sample = poseSampler(mixer, bones),
    { plant, release } = footPlacement(bones, p, floor);
  const rotation = new Quaternion(),
    parent = new Quaternion(),
    local = new Quaternion(),
    euler = new Euler();
  function rotate(bone: SceneMesh, x: number, y: number, z: number) {
    bone.parent!.getWorldQuaternion(parent);
    rotation.setFromEuler(euler.set(x, y, z, "YXZ"));
    local.copy(parent).invert().multiply(rotation).multiply(parent);
    bone.quaternion.premultiply(local);
  }

  const contacts = actorContacts(bones, limbSolver(), rotate);
  const kneel = crouchPose(bones, rotate);
  const layers = moveLayers(mixer, actions, bones.hips);
  const flight = flightState(p);
  const rising = gettingUp(bones);
  let previousSpeed = p.speed,
    previousAngle = p.angle,
    walk = 0,
    gait = 0,
    wave = 0,
    look = 0,
    riding: ReturnType<typeof limeMotion> | null = null,
    turn = 0,
    pitch = 0,
    pivot = 0,
    settle = 0,
    phase = 0,
    stance = 0,
    leap = 0,
    guardTime = 0,
    guard = 0,
    crouch = 0,
    sawTime = 0,
    bite = 0,
    bars: Player["bars"] | null = null,
    grip = 0,
    fallen = false;

  function stepGuard(dt: number, speed: number) {
    if (p.action === "punch") guardTime = 2.2;
    if (p.action === "react" || p.action === "stagger") guardTime = 0;
    guardTime = Math.max(p.fighting ? 0.3 : 0, guardTime - dt);
    const up = guardTime > 0 && p.state !== "jump" && speed < 3.6;
    guard = damp(guard, up ? 1 : 0, 9, dt);
  }

  // What a person does who stands and has nothing else to do.
  function stepIdle(dt: number, sit: number) {
    const free = p.state === "idle" && !p.action && !p.tap && !sit;
    wave = damp(wave, free && p.waving > 0 ? 1 : 0, 10, dt);
    const around = free && p.time > 5 && p.time % 12 < 5 && wave < 0.001;
    look = damp(look, around ? 1 : 0, 4, dt);
    p.waving = Math.max(0, (p.waving || 0) - dt);
    if (wave < 0.001) {
      wave = 0;
      actions.wave.time = 0;
    }
  }

  // Go limp at the start of a fall. Returns the body that now gets up.
  function stepFall() {
    if (p.state !== "down") {
      rising.stop();
      fallen = false;
      p.limp?.end();
    } else if (!fallen && rig) {
      fallen = true;
      rising.stop();
      if (p.time < 0.5) p.limp = new Ragdoll(rig, p);
    }
    const left = p.down || Player.downTime - p.time;
    if (!p.limp || left > moveLength.get_up) return null;
    const waking = p.limp;
    p.limp = null;
    return waking;
  }

  // Weigh the locomotion clips with the share that the moves leave.
  function stepCycles(dt: number, speed: number, rest: number) {
    // Complete the last swing as the body settles over the supporting leg.
    settle = damp(settle, speed < 0.09 ? 0.115 * walk : 0, 12, dt);
    phase = (p.stride + settle) % 1;
    // Stretch the planted part of a step into the faster pace without
    // changing playback speed abruptly when a foot leaves the ground.
    if (speed > 4.6) {
      const step = phase % 0.5;
      const extra = Player.strideLength(speed) / Player.sprintStride - 1;
      const lift = contactEnd[3] / (1 + extra);
      const swing = smoothstep((step - lift) / (0.5 - lift));
      phase += extra * (step - 0.5 * swing);
    }
    stance = 0;
    for (let i = 0; i < cycles.length; ++i) {
      const action = actions[cycles[i]];
      const weight = Math.max(0, 1 - Math.abs(gait - i));
      action.time = phase * action.getClip().duration;
      action.weight = weight * walk * rest;
      stance += weight * contactEnd[i];
    }
    actions.wave.weight = wave * (1 - walk) * rest;
    actions.look_around.weight = look * (1 - walk) * (1 - wave) * rest;
    actions.idle.weight = (1 - walk) * (1 - wave) * (1 - look) * rest;
  }

  // Lean into a turn, a start and a stop.
  function lean(dt: number, speed: number, sit: number) {
    const yaw = dt ? delta(previousAngle, p.angle) / dt : 0;
    const accel = dt ? (speed - previousSpeed) / dt : 0;
    const carried = p.board || sit;
    previousAngle = p.angle;
    previousSpeed = speed;
    turn = damp(turn, carried ? 0 : clamp(yaw, -9, 9), 13, dt);
    pitch = damp(
      pitch,
      carried ? 0 : clamp(accel * 0.011, -0.135, 0.132),
      11,
      dt,
    );
    pivot = damp(
      pivot,
      clamp((Math.abs(turn) - 1.5) / 5, 0, 1) * clamp(1 - speed / 2, 0, 1),
      17,
      dt,
    );
    const bank = clamp(-0.006 * turn * speed, -0.176, 0.176);
    // Relax one shoulder while waiting, without moving planted feet.
    const restSide =
      p.state === "idle" && !p.action ? (p.stance ?? 0) * (1 - walk) : 0;
    rotate(
      bones.spine,
      pitch,
      turn * 0.014 + restSide * 0.13,
      bank + restSide * 0.08,
    );
    rotate(
      bones.neck,
      -pitch * 0.58,
      turn * 0.024 - restSide * 0.18,
      -bank * 0.51 - restSide * 0.06,
    );
    if (actions.sprint.weight > 0.01 && !p.action && !p.reach && !holding(p))
      contacts.sprint(phase, actions.sprint.weight);
    const thrust = layers.levelOf("push_upper");
    if (thrust) {
      rotate(bones.upperarm_L, 0.5 * thrust, 0, 0);
      rotate(bones.upperarm_R, 0.5 * thrust, 0, 0);
    }
  }

  function duck(dt: number, sit: number) {
    const upright =
      p.board ||
      sit ||
      p.state === "down" ||
      p.state === "vault" ||
      p.state === "jump";
    crouch = damp(crouch, upright ? 0 : clamp(p.crouch ?? 0, 0, 1), 14, dt);
    if (crouch > 0.001) kneel(crouch, walk);
  }

  // Put the body on its seat, its board or its feet.
  function support(dt: number, sit: number, rest: number) {
    riding = p.board ? limeMotion(riding, p, dt) : null;
    let planted = false;
    if (sit || p.steps) contacts.sit(p, sit);
    else if (riding) contacts.ride(body, p, riding);
    else if (p.state !== "down" && p.state !== "vault") {
      leap = damp(leap, p.state === "jump" ? 1 : 0, 22, dt);
      if (leap < 0.5 && rest > 0.5 && !p.seated) {
        plant(dt, phase, stance, walk, turn, pivot);
        planted = true;
      }
      if (p.tap) contacts.tap(p);
      if (p.serve) contacts.serve(p.serve);
    }
    if (!planted) release();
  }

  function holdSaw(bite: number, time: number, loose: boolean) {
    p.saw ??= { position: new Vector3(), quaternion: new Quaternion() };
    contacts.saw(p.saw, bite, time, loose);
  }
  // Put the hands on what they hold.
  function hands(dt: number) {
    if (holding(p)) {
      sawTime += dt;
      bite = damp(bite, p.cutting ? 1 : 0, 7, dt);
      holdSaw(bite, sawTime, p.state === "down");
    } else bite = 0;
    if (p.bars) bars = p.bars;
    grip = damp(grip, p.bars ? 1 : 0, 12, dt);
    if (bars && grip > 0.01)
      contacts.bars(bars.points, grip, p.bars ? bars.effort : 0);
    if (p.reach)
      contacts.hold(p.reach.side, p.reach.point, p.reach.w, 0.7, p.reach.prop);
  }

  return (dt: number) => {
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    const sit = p.seated ? clamp(p.seatBlend ?? 1, 0, 1) : 0;
    const { state } = p;
    const still =
      p.board ||
      sit ||
      state === "down" ||
      state === "jump" ||
      state === "vault";
    const speed = p.gaitSpeed ?? (still ? 0 : p.speed);
    flight.step(p, dt);
    walk = damp(walk, clamp(speed / 1.1, 0, 1), 17, dt);
    gait = damp(gait, Player.gait(speed), 14, dt);
    stepGuard(dt, speed);
    stepIdle(dt, sit);

    const waking = stepFall();
    chooseMoves(layers, p, flight, walk, guard, sit);
    if (waking) layers.snap("get_up");
    const rest = layers.blend(dt);
    stepCycles(dt, speed, rest);
    sample(dt);
    if (p.limp) {
      release();
      p.limp.pose(dt);
      if (holding(p)) holdSaw(0, 0, true);
      updateBounds?.(bones);
      return null;
    }
    if (waking) {
      rising.start(waking);
      previousAngle = p.angle;
      previousSpeed = speed;
    }
    rising.step(dt);

    lean(dt, speed, sit);
    duck(dt, sit);
    support(dt, sit, rest);
    hands(dt);
    updateBounds?.(bones);
    return riding;
  };
}
