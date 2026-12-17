import type { Bone, Object3D, Scene } from "three";
import type { GameFrame, PlayerRow } from "./basketball-protocol.ts";
import type { Court } from "./basketball-courts.ts";
import type { Peer } from "./multiplayer.ts";
import {
  Vector3,
  Quaternion,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  InstancedMesh,
  CircleGeometry,
  RingGeometry,
  Color,
  MathUtils,
} from "three";
import {
  loadBasketball,
  copyPose,
  blendPose,
  type Dribble,
  type Library,
  type Move,
  type Pose,
} from "./basketball-motion.ts";
import { basketballMesh } from "./basketball-mesh.ts";
import { basketballSound } from "./basketball-sound.ts";
import { transition } from "./basketball-blend.ts";
import { followBounce, impactSpeed } from "./basketball-dribble.ts";
import { steps } from "./basketball-steps.ts";
import { courtById } from "./basketball-courts.ts";

const { clamp, lerp, smoothstep } = MathUtils;
const gold = new Color(0xfed34c),
  blue = new Color(0x80adff);

// A body that the view poses: this player, a peer or a CPU player.
export interface Body {
  root: Object3D;
  avatar: Object3D;
  bounds?: ((joints: Record<string, Object3D>) => void) | undefined;
}
export interface CourtRig extends Body {
  detail: (distance: number) => void;
  slot?: number;
}
type Play = (type: string, speed?: number) => void;
type Actor = ReturnType<typeof dancer>;
type State = ReturnType<typeof unpack>;
type Snapshot = Omit<GameFrame, "players"> & { players: State[] };
interface View {
  ball: Mesh;
  markers: InstancedMesh;
  shadow: Mesh<CircleGeometry, MeshBasicMaterial>;
  court: Court;
  actors: Map<number, Actor>;
  cpus: Map<number, CourtRig>;
  clock: number;
  previous?: Snapshot;
  latest?: Snapshot;
  at: number;
  mine: boolean;
  owner: number | null;
  blend: number;
}

function blendTime(clip: Move, mode: string) {
  if (mode === "jump" || mode === "reach") return 0.14;
  if (mode === "pass" || mode === "receive") return 0.195;
  if (mode === "shot" || mode === "handle") return 0.225;
  if (clip.planted) return 0.33;
  return clip.speed || clip.travel ? 0.21 : 0.28;
}

// A bounce must keep moving while the feet change from running to planted.
function carryDribble(
  from: State,
  t: number,
  source: Move & Dribble,
  next: Move & Dribble,
) {
  const marks = source.contacts;
  const i = marks.findIndex(([time]) => time > from.t);
  if (i < 1) return null;
  const start = marks[i - 1][0];
  const length = marks[i][0] - start;
  const rate = length / next.contacts[1][0];
  const offset = from.t - t * rate;
  return { source, flip: from.flip, angle: from.angle, rate, offset };
}

function dancer(lib: Library, rig: Body) {
  const bones: Record<string, Object3D> = {};
  rig.avatar.traverse((o: Object3D) => {
    if ((o as Bone).isBone) bones[o.name] = o;
  });
  const write = lib.bind(bones),
    mix = transition(lib),
    plant = steps(lib);
  const pose = lib.makePose(),
    previous = lib.makePose(),
    reserve = lib.makePose();
  const oldBall = new Vector3(),
    targetBall = new Vector3(),
    horizontal = new Vector3();
  const firstArm = lib.bones.indexOf("shoulder_L"),
    lastArm = lib.bones.indexOf("hand_R");
  const rightArm = lib.bones.indexOf("shoulder_R");
  let pressure = 0;
  function protect(state: State, players: State[], dt: number) {
    const { x, z, angle, clip, t, team } = state;
    if (!/^(drive|run)[LR]$/.test(clip)) {
      pressure = 0;
      return;
    }
    const left = clip.endsWith("L");
    const c = Math.cos(angle),
      s = Math.sin(angle);
    let threat = 0;
    for (const q of players) {
      if (q.team === team) continue;
      const dx = q.x - x,
        dz = q.z - z;
      const distance = Math.hypot(dx, dz);
      if (distance >= 2.12) continue;
      const side = (dx * c - dz * s) * (left ? -1 : 1);
      const ahead = dx * s + dz * c;
      threat = Math.max(
        threat,
        (1 - smoothstep(distance, 1.02, 2.12)) *
          smoothstep(ahead, -0.68, 0.1) *
          smoothstep(side, -0.7, 0.14),
      );
    }
    pressure +=
      (threat - pressure) * (1 - Math.exp(-dt * (threat > pressure ? 14 : 9)));
    if (pressure < 0.008) return;
    const guard = lib.clips.get(left ? "protectL" : "protect")!;
    lib.sample(reserve, guard, t % guard.duration);
    for (
      let i = left ? rightArm : firstArm;
      i <= (left ? lastArm : rightArm - 1);
      i++
    )
      pose.joints[i].slerp(reserve.joints[i], pressure * 0.92);
  }
  const running = lib.clips.get("runFree")!,
    standing = lib.clips.get("ready")!,
    base = lib.makePose(),
    firstLeg = lib.bones.indexOf("thigh_L"),
    turn = new Quaternion(),
    pelvis = new Quaternion();
  function stride(state: State, held: boolean, clip: Move) {
    const { step = 0, heading = 0, speed = 0 } = state;
    if (clip === running && speed >= 3.15) return;
    const w = smoothstep(
      speed,
      clip.speed === running.speed ? 0.2 : 0.55,
      3.15,
    );
    const stopping = clip.speed === running.speed && w < 1;
    if (!w && !stopping) return;
    const yaw = heading - state.angle;
    const hips =
      state.angle +
      clamp(Math.atan2(Math.sin(yaw), Math.cos(yaw)), -1.13, 1.13);
    lib.sample(reserve, running, step % running.duration, false, null, hips);
    if (stopping) {
      lib.sample(base, standing, 0, false, null, state.angle);
      blendPose(reserve, base, 1 - w);
    }
    const weight =
      (stopping ? 1 : w) *
      (entering && blend ? smoothstep(elapsed, 0, blend) : 1);
    const q = pose.joints;
    const ground = weight < 1 ? mix.ground(pose) : 0;
    // Keep the chest and hands facing the pass as the hips follow the cut.
    pelvis.copy(q[0]).slerp(reserve.joints[0], weight);
    turn.copy(pelvis).invert().multiply(q[0]);
    q[1].premultiply(turn);
    q[0].copy(pelvis);
    for (let i = firstLeg; i < q.length; i++)
      q[i].slerp(reserve.joints[i], weight);
    let lift = weight * (reserve.root.y - pose.root.y);
    if (w < 1 || weight < 1) {
      const floor = Math.max(
        0,
        Math.min(ground, 0.07) * (1 - weight) +
          mix.ground(reserve) * w * weight,
      );
      lift = floor - mix.ground(pose);
    }
    pose.root.y += lift;
    if (held) pose.ball.y += lift * smoothstep(pose.ball.y, 0.13, 0.6);
  }
  function center(out: Pose, data: Move, t: number, angle: number) {
    if (data.speed) {
      horizontal
        .set(Math.sin(angle), 0, Math.cos(angle))
        .multiplyScalar(t * data.speed);
    } else horizontal.copy(out.root).setY(0);
    out.root.sub(horizontal);
    out.ball.sub(horizontal);
  }
  let last: State | undefined,
    outgoing: ReturnType<typeof carryDribble> = null,
    impact = Infinity,
    blend = 0,
    elapsed = 0,
    footwork = false,
    pushOff = false,
    entering = false;
  return {
    rig,
    finishBounce(ball: Vector3, state: State) {
      ball.x -= state.x;
      ball.z -= state.z;
      if (state.step != null && ball.y < 1.15) mix.clear(pose, ball);
      pose.ball.copy(ball);
      ball.x += state.x;
      ball.z += state.z;
    },
    update(
      dt: number,
      state: State,
      court: Court,
      held: boolean,
      sound: Play,
      players: State[],
    ) {
      const { x, z, clip, t, flip, mode } = state;
      const clipData = lib.clips.get(clip)!;
      const { speed: pace = 0 } = state;
      const { receive = NaN, landing = NaN } = clipData;
      const angle = state.angle - (clipData.facing ?? 0);
      const changed = last?.seq !== state.seq;
      if (changed) {
        entering = last?.step == null && state.step != null;
        copyPose(previous, pose);
        oldBall.copy(pose.ball);
        const source = last && lib.clips.get(last.clip);
        outgoing =
          held &&
          !mode &&
          !last?.mode &&
          elapsed >= blend &&
          last &&
          source?.contacts &&
          source.contacts.length > 1 &&
          clipData.contacts &&
          clipData.contacts.length > 1
            ? carryDribble(last, t, source, clipData)
            : null;
        footwork =
          (state.step == null || pace < 0.4) &&
          !clipData.speed &&
          !clipData.travel &&
          !(clipData.spin && source?.speed) &&
          mode !== "jump";
        pushOff = !!last && !footwork && (mode !== "jump" || last.step != null);
        if (last && pushOff) plant.pushOff(previous, last.x, last.z);
        impact = clipData.bounces?.find((time) => time >= t) ?? Infinity;
        blend = last ? blendTime(clipData, mode) : 0;
        if (mode === "receive" || mode === "recover")
          blend = Math.min(blend, Math.max(0.06, receive - t - 0.035));
        if (
          held &&
          (mode === "handle" || last?.mode === "handle") &&
          !clipData.spin
        )
          blend = Math.min(blend, Math.max(0.09, (impact - t) * 0.56));
        elapsed = 0;
      }
      lib.sample(pose, clipData, Math.max(0, t), flip, null, angle);
      if (
        clipData.speed ||
        clipData.release ||
        clipData.receive ||
        clipData.travel ||
        clipData.spin ||
        (mode === "handle" && clip.startsWith("102_")) ||
        mode === "jump" ||
        mode === "board"
      )
        center(pose, clipData, t, angle);
      if (mode === "receive" && !held && t < receive - 0.2) {
        const base = state.step == null ? standing : running;
        const phase = state.step == null ? 0 : state.step % base.duration;
        lib.sample(reserve, base, phase, false, null, state.heading ?? angle);
        center(reserve, base, phase, state.heading ?? angle);
        blendPose(pose, reserve, smoothstep(receive - t, 0.2, 0.49));
      }
      if (clipData.rebound && !held && t > landing) {
        const release = smoothstep(t - landing, 0, 0.31);
        lib.sample(reserve, standing, t);
        for (let i = firstArm; i <= lastArm; i++)
          pose.joints[i].slerp(reserve.joints[i], release);
      }
      if (elapsed < blend) {
        const weight = 1 - smoothstep(elapsed, 0, blend);
        if (held) {
          if (outgoing) {
            const { source, rate, offset, flip, angle } = outgoing;
            const time =
              (offset + t * rate + source.duration) % source.duration;
            const prior = source.speed ? reserve : previous;
            lib.sample(prior, source, time, flip, null, angle);
            if (source.speed || source.travel)
              center(prior, source, time, angle);
            oldBall.copy(prior.ball);
          }
          mix(
            pose,
            previous,
            targetBall.copy(pose.ball),
            oldBall,
            weight,
            footwork ? plant : blendPose,
            Math.min(weight, smoothstep(impact - t, 0, 0.155)),
          );
          pose.ball.copy(targetBall);
        } else if (footwork) plant(pose, previous, weight);
        else blendPose(pose, previous, weight);
        elapsed += dt;
      }
      if (held && last && !changed && clipData.spin && clipData.bounces) {
        for (let i = 0; i < clipData.bounces.length; i++) {
          const b = clipData.bounces[i];
          if (b <= t && (b > last.t || last.t > t))
            sound("floor", clipData.impacts[i]);
        }
      }
      if (state.step != null) stride(state, held, clipData);
      const grounded =
        !!last &&
        !clipData.speed &&
        !clipData.travel &&
        (!mode || mode === "gather" || mode === "receive") &&
        Math.abs(x - last.x) + Math.abs(z - last.z) < 0.001 &&
        !changed &&
        (!blend || elapsed >= blend * 0.75);
      const pivot = plant.pivot(
        pose,
        grounded ? state.angle - last!.angle : 0,
        dt,
        grounded,
      );
      const blending = blend > 0 && elapsed <= blend + dt;
      if (
        pivot ||
        blending ||
        (mode === "receive" && !held) ||
        (state.step != null && pace < 3.15)
      )
        plant.separate(
          pose,
          state,
          blending && pushOff ? dt : 0,
          blending ? elapsed / blend : 1,
        );
      if (held) protect(state, players, dt);
      else pressure = 0;
      last = state;
      const [wx, wz] = court.point(x, z);
      rig.root.position.set(wx, court.y, wz);
      rig.root.rotation.set(0, court.angle, 0);
      rig.avatar.visible = true;
      write(pose);
      rig.bounds?.(bones);
      return pose.ball;
    },
  };
}

export function unpack(row: PlayerRow) {
  const [
    id,
    team,
    number,
    x,
    z,
    angle,
    clip,
    t,
    flip,
    mode,
    seq,
    step,
    heading,
    speed,
  ] = row;
  return {
    id,
    team,
    number,
    x,
    z,
    angle,
    clip,
    t,
    flip: !!flip,
    mode,
    seq,
    step,
    heading,
    speed,
  };
}

export async function courtView(
  scene: Scene,
  audio: () => AudioContext | undefined,
  cpuRig: (team: number, number: number) => CourtRig,
) {
  const lib = await loadBasketball();
  const runFree = lib.clip("runFree", "speed");
  const template = basketballMesh();
  const ring = new RingGeometry(0.39, 0.431, 32).rotateX(-Math.PI / 2);
  const circle = new CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const swatch = new MeshBasicMaterial({ toneMapped: false });
  const matrix = new Matrix4(),
    local = new Vector3(),
    offset = new Vector3();
  const games = new Map<string, View>();
  const spares = new Map<number, CourtRig[]>();
  function opponent(view: View, player: State, observer: Body) {
    let rig = view.cpus.get(player.id);
    if (!rig) {
      const slot = player.team * 5 + player.number;
      rig = spares.get(slot)?.pop() ?? cpuRig(player.team, player.number);
      rig.slot = slot;
      view.cpus.set(player.id, rig);
      scene.add(rig.root);
    }
    rig.detail(rig.root.position.distanceTo(observer.root.position));
    return rig;
  }
  function releaseCPUs(view: View) {
    for (const rig of view.cpus.values()) {
      scene.remove(rig.root);
      const slot = rig.slot!;
      if (!spares.has(slot)) spares.set(slot, []);
      spares.get(slot)!.push(rig);
    }
    view.cpus.clear();
  }
  const contact = lib.makePose();
  function handAt(clip: Move, time: number, from: State, to: State) {
    const u = clamp((time - from.t) / (to.t - from.t || 1), 0, 1);
    lib.sample(contact, clip, time, to.flip, null, to.angle);
    contact.ball.x += lerp(from.x, to.x, u) - contact.root.x;
    contact.ball.z += lerp(from.z, to.z, u) - contact.root.z;
    return contact.ball;
  }
  let soundEffect: Play | undefined;
  function sound(type: string, speed?: number) {
    const ctx = audio();
    if (ctx?.state === "running")
      (soundEffect ??= basketballSound(ctx))(type, speed);
  }
  function start(court: Court): View {
    const ball = template.clone();
    const markers = new InstancedMesh(ring, swatch, 10);
    markers.frustumCulled = false;
    const shadow = new Mesh(
      circle,
      new MeshBasicMaterial({
        color: 0x261608,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(ball, markers, shadow);
    return {
      ball,
      markers,
      shadow,
      court,
      actors: new Map(),
      cpus: new Map(),
      clock: 0,
      at: 0,
      mine: false,
      owner: null,
      blend: 0,
    };
  }
  function clear(id: string) {
    const view = games.get(id);
    if (!view) return;
    releaseCPUs(view);
    scene.remove(view.ball, view.markers, view.shadow);
    view.shadow.material.dispose();
    view.markers.dispose();
    games.delete(id);
  }
  function push(frame: GameFrame, now: number, mine: boolean) {
    const id = frame.court;
    if (!games.has(id)) games.set(id, start(courtById.get(id)!));
    const view = games.get(id)!;
    const prior = view.latest;
    const fresh =
      !prior || frame.time <= prior.time || frame.time - prior.time > 0.22;
    if (fresh) {
      releaseCPUs(view);
      view.actors.clear();
      view.clock = frame.time;
    }
    const next: Snapshot = { ...frame, players: frame.players.map(unpack) };
    for (const [i, p] of next.players.entries()) {
      if (p.clip !== "runFree") continue;
      const from = fresh ? undefined : prior.players[i];
      p.step = p.t;
      p.heading = p.angle;
      p.speed =
        from && from.id === p.id
          ? Math.hypot(p.x - from.x, p.z - from.z) / (frame.time - prior!.time)
          : runFree.speed;
    }
    view.previous = fresh ? next : prior;
    view.latest = next;
    view.at = now;
    view.mine = mine;
    if (mine) for (const [type, speed] of frame.sounds) sound(type, speed);
  }
  function update(
    dt: number,
    now: number,
    me: number,
    pose: Body,
    peers: Map<number, Peer>,
  ) {
    for (const [id, view] of games) {
      if (now - view.at > 900) {
        clear(id);
        continue;
      }
      const a = view.previous!,
        b = view.latest!;
      const { actors, court, ball, shadow, markers, mine } = view;
      const u = clamp(
        (now - view.at) / Math.max(16, (b.time - a.time) * 1000),
        0,
        1,
      );
      const time = lerp(a.time, b.time, u);
      let count = 0,
        visible = false,
        dribbling = false,
        airborne = !!b.ball;
      if (b.ball) {
        local.fromArray(b.ball);
        if (a.ball) local.lerp(offset.fromArray(a.ball), 1 - u);
        visible = true;
      }
      for (let i = 0; i < b.players.length; i++) {
        const to = b.players[i],
          from = a.players[i];
        const rig =
          to.id < 0
            ? opponent(view, to, pose)
            : to.id === me
              ? pose
              : peers.get(to.id)?.pose;
        if (!rig?.root.visible) continue;
        let actor = actors.get(to.id);
        if (!actor || actor.rig !== rig) {
          actor = dancer(lib, rig);
          actors.set(to.id, actor);
        }
        const state = { ...to };
        if (from?.id === to.id) {
          state.x = lerp(from.x, to.x, u);
          state.z = lerp(from.z, to.z, u);
          const delta = to.angle - from.angle;
          state.angle =
            from.angle + u * Math.atan2(Math.sin(delta), Math.cos(delta));
          if (to.step != null) {
            if (from.step != null) {
              const loop = lib.clips.get("runFree")!.duration;
              const phase = to.step - from.step;
              state.step =
                from.step + (phase - Math.round(phase / loop) * loop) * u;
              if (state.step < 0) state.step += loop;
              state.speed = lerp(from.speed!, to.speed!, u);
              const yaw = to.heading! - from.heading!;
              state.heading =
                from.heading! + u * Math.atan2(Math.sin(yaw), Math.cos(yaw));
            } else if (from.seq === to.seq) state.speed! *= u;
          } else if (from.step != null && from.seq === to.seq) {
            state.step = from.step;
            state.heading = from.heading;
            state.speed = from.speed! * (1 - u);
          }
          if (from.seq === to.seq) {
            if (to.t >= from.t) state.t = lerp(from.t, to.t, u);
            else {
              const length = lib.clips.get(to.clip)!.duration;
              state.t = lerp(from.t, to.t + length, u) % length;
            }
          } else if (to.t > 0) {
            state.t = Math.max(0, to.t - (b.time - a.time) * (1 - u));
          }
        }
        const throwing = a.owner === to.id && !!b.ball && from?.seq === to.seq;
        const catching =
          a.pass === to.id &&
          b.owner === to.id &&
          a.ball &&
          from?.seq === to.seq;
        const clip = lib.clips.get(to.clip)!;
        const { release = NaN, receive = NaN } = clip;
        const held = to.id === b.owner || (throwing && state.t <= release);
        const hand = actor.update(
          dt,
          state,
          court,
          held,
          mine ? sound : quiet,
          b.players,
        );
        // A release or catch can fall between two server frames. Split the
        // interval at the palm instead of easing the first part of the flight.
        if (catching && state.t < receive && from.t < receive) {
          local
            .fromArray(a.ball!)
            .lerp(
              handAt(clip, receive, from, to),
              (state.t - from.t) / (receive - from.t),
            );
          airborne = visible = true;
        } else if (held) {
          airborne = false;
          dribbling = !!clip.bounces?.length;
          local.copy(hand);
          local.x += state.x;
          local.z += state.z;
          const bounce =
            b.bounce && time >= b.bounce[0]
              ? b.bounce
              : a.owner === to.id
                ? a.bounce
                : null;
          if (dribbling && bounce) {
            const hit = bounce[1];
            if (mine && view.clock < hit && time >= hit)
              sound("floor", impactSpeed(bounce[4], hit - bounce[0]));
            followBounce(local, offset, bounce, time);
            actor.finishBounce(local, state);
          }
          visible = true;
        } else if (throwing && to.t > release) {
          local.lerp(
            handAt(clip, release, from, to),
            (to.t - state.t) / (to.t - release),
          );
        }
        if (mine) {
          const pos = rig.root.position,
            r = to.id === me ? 1.17 : 0.92;
          matrix.makeScale(r, 1, r).setPosition(pos.x, pos.y + 0.027, pos.z);
          markers.setMatrixAt(count, matrix);
          markers.setColorAt(count++, to.team ? blue : gold);
        }
      }
      view.clock = time;
      markers.count = count;
      markers.visible = !!count;
      if (count) {
        markers.instanceMatrix.needsUpdate = true;
        markers.instanceColor!.needsUpdate = true;
      }
      shadow.visible = ball.visible = visible;
      if (!visible) continue;
      const [x, z] = court.point(local.x, local.z);
      const y = court.y;
      const target = offset.set(x, y + local.y, z);
      if (view.owner !== b.owner) {
        view.owner = b.owner;
        view.blend = b.ball || a.pass === b.owner ? 0 : 0.086;
      }
      if (view.blend > 0 && ball.position.distanceToSquared(target) < 6) {
        ball.position.lerp(target, Math.min(1, dt / view.blend));
        view.blend -= dt;
      } else {
        ball.position.copy(target);
        view.blend = 0;
      }
      if (airborne || dribbling) {
        ball.rotation.x += dt * (airborne ? -10 : 3.1);
        ball.rotation.z += dt * 1.9;
      }
      shadow.position.set(ball.position.x, y + 0.014, ball.position.z);
      shadow.scale.setScalar(0.127 + local.y * 0.043);
      shadow.material.opacity = 0.34 / (1 + 1.86 * local.y);
    }
  }
  return {
    push,
    update,
    clear,
    reset() {
      for (const id of games.keys()) clear(id);
    },
  };
}
function quiet() {}
