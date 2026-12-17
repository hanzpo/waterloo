import { MathUtils, Vector3 } from "three";
import {
  copyPose,
  blendPose,
  type Library,
  type Move,
  type Pose,
} from "./basketball-motion.ts";
import { steps } from "./basketball-steps.ts";
import { transition } from "./basketball-blend.ts";
import {
  shotAim,
  shotFlight,
  passFlight,
  type Flight,
  type FlightEvent,
} from "./basketball-flight.ts";

type Spot = Pick<Vector3, "x" | "z">;
type Take = ReturnType<typeof take>;
// What a key or a button asks for. A cut is the time when it starts.
interface Request {
  id: string;
  flip?: boolean | undefined;
  timed?: boolean;
  bank?: boolean;
  automatic?: boolean;
  early?: boolean;
  cut?: number;
}
interface Action extends Request {
  from: Vector3;
  to: Vector3;
  angle?: number;
  spot?: Vector3;
  start?: number;
  catchId?: string | undefined;
}
interface Setup {
  id: string;
  from: Vector3;
  to: Vector3;
  angle: number;
  flip?: boolean | undefined;
  rim: Vector3;
  normal: Vector3;
  start?: number;
  live: boolean;
  end: number;
  bank?: boolean | undefined;
  catchId?: string | undefined;
}
// A clip on the court. A pass has a receiver and a shot has a cue.
export interface Play {
  clip: Move;
  passer: Take;
  start: number;
  end: number;
  events: FlightEvent[];
  receiver?: Take;
  flight?: Flight;
  arrival?: number;
  catchStart?: number;
  halfWindow?: number;
  cue?: number;
  error?: number;
  shoot?(error: number): void;
}
export interface Result {
  made: boolean;
  error: number;
  halfWindow: number;
}

const { smoothstep, clamp } = MathUtils;
const up = new Vector3(0, 1, 0);
const yaw = (from: Spot, to: Spot) => Math.atan2(to.x - from.x, to.z - from.z);
const ground = (p: Vector3) => p.clone().setY(0);
const opposite = (side: string) => (side === "R" ? "L" : "R");

function take(
  library: Library,
  clip: Move,
  origin: Vector3,
  angle: number,
  flip?: boolean,
  start = 0,
) {
  const pose = library.makePose();
  const shift = new Vector3();
  const sample = (out: Pose, t: number) => {
    library.sample(out, clip, t, flip, origin, angle);
    if (shift.lengthSq() > 0) {
      const u = smoothstep(t, start, clip.release!);
      out.root.addScaledVector(shift, u);
      out.ball.addScaledVector(shift, u);
    }
    return out;
  };
  const offset = ground(sample(pose, start).root).sub(origin);
  origin.sub(offset);
  return {
    clip,
    origin,
    angle,
    flip,
    shift,
    sample,
    at: (t: number) => sample(pose, t),
  };
}

function receiveStance(at: Spot, passer: Spot, rim: Spot, mirror?: boolean) {
  const face = yaw(at, passer);
  const diff = face - yaw(at, rim);
  const flip = mirror ?? Math.sin(diff) < 0;
  return { flip, angle: face + (flip ? 0.56 : -0.56) };
}

function makePlay(
  library: Library,
  {
    id,
    from,
    to,
    angle,
    flip,
    rim,
    normal,
    start = 0,
    live,
    end,
    bank,
    catchId,
  }: Setup,
) {
  const clip = library.clips.get(id)!;
  const passer = take(library, clip, from.clone(), angle, flip, start);
  const play: Play = { clip, passer, start, end, events: [] };
  clip.bounces?.forEach((t, i) => {
    if (t > start && t <= end)
      play.events.push({ time: t, type: "floor", speed: clip.impacts![i] });
  });
  if (!clip.release) return play;
  const type = clip.finish ?? id;
  if (type === "dunk") {
    const reach = passer.at(clip.release).ball;
    passer.shift.copy(rim).sub(reach).setY(0);
  }
  const launch = passer.at(clip.release).ball.clone();
  play.events.push({ time: clip.release, type: "release" });
  if (clip.group === "Passing") {
    const receive = library.clips.get(
      catchId ?? (id === "bounce" ? "catchLow" : "catch"),
    )!;
    const stance = receiveStance(to, from, rim, live ? undefined : !flip);
    const receiver = take(
      library,
      receive,
      to.clone(),
      stance.angle,
      stance.flip,
    );
    const hands = receiver.at(receive.receive!).ball.clone();
    play.receiver = receiver;
    play.flight = passFlight(id, launch, hands);
    play.arrival = clip.release + play.flight.duration;
    play.catchStart = play.arrival - receive.receive!;
    play.end = play.catchStart + receive.duration;
    for (const e of play.flight.events)
      play.events.push({ ...e, time: e.time + clip.release });
    play.events.push({ time: play.arrival, type: "catch" });
  } else {
    const aim = shotAim(
      type,
      launch,
      rim,
      live && (type === "jumper" || type === "pullup"),
    );
    play.halfWindow = aim.half;
    const release = clip.release;
    play.cue = release - 0.095;
    play.shoot = (error) => {
      play.error = error;
      play.flight = shotFlight(
        type,
        launch,
        rim,
        normal,
        aim.offset(error),
        bank,
      );
      play.end = release + play.flight.duration;
      play.events.length = 1;
      for (const e of play.flight.events)
        play.events.push({ ...e, time: e.time + release });
    };
    play.shoot(0);
  }
  return play;
}

export interface Scene {
  rim: Vector3;
  normal: Vector3;
  home: Vector3;
  partner: Vector3;
  defenders?: Spot[];
  onEvent?: (type: string, speed?: number) => void;
}

export class Basketball {
  lib: Library;
  transition: ReturnType<typeof transition>;
  step: ReturnType<typeof steps>;
  rim: Vector3;
  normal: Vector3;
  home: Vector3[];
  defenders: Spot[];
  onEvent: Scene["onEvent"];
  players: Pose[];
  previous: Pose[];
  ball: Vector3;
  beforeBall: Vector3;
  ready: Move;
  waitClock: number;
  // The sections of each dribble that played last.
  repeats: Map<string, number[]>;
  reserve: Pose;
  live!: boolean;
  picked!: boolean;
  intent!: string;
  owner!: number;
  next!: Request | null;
  result!: Result | null;
  play!: Play;
  spot!: Vector3;
  target!: Vector3;
  plant!: boolean | number | undefined;
  partner!: number;
  recovery!: number;
  clock!: number;
  timed!: boolean;
  showPartner!: boolean;
  blendTime!: number;
  constructor(
    library: Library,
    { rim, normal, home, partner, defenders = [], onEvent }: Scene,
  ) {
    this.lib = library;
    this.transition = transition(library);
    this.step = steps(library);
    this.rim = rim;
    this.normal = normal;
    this.home = [home, partner];
    this.defenders = defenders;
    this.onEvent = onEvent;
    this.players = [library.makePose(), library.makePose()];
    this.previous = [library.makePose(), library.makePose()];
    this.ball = new Vector3();
    this.beforeBall = new Vector3();
    this.ready = library.clips.get("ready")!;
    this.waitClock = 0;
    this.repeats = new Map();
    this.reserve = library.makePose();
    this.reset();
  }

  get clip() {
    return this.play.clip;
  }
  get duration() {
    return this.play.end - this.play.start;
  }
  get time() {
    return this.clock - this.play.start;
  }
  get carrier() {
    return this.play.arrival! <= this.clock ? 1 - this.owner : this.owner;
  }
  get hand() {
    let side = this.clip.contacts?.[0]?.[1] ?? "R";
    for (const [time, hand] of this.clip.contacts ?? []) {
      if (time > this.clock + 1e-6) break;
      side = hand;
    }
    return this.play.passer.flip ? opposite(side) : side;
  }

  get dribble() {
    if (!this.defenders.length) return this.intent;
    const p = this.players[this.owner].root;
    let d = Infinity;
    for (const opponent of this.defenders)
      d = Math.min(d, Math.hypot(opponent.x - p.x, opponent.z - p.z));
    // Release pressure a little farther out to avoid alternating at the boundary.
    const id = this.clip.base ?? this.clip.id;
    if (d < (id === "protect" ? 1.85 : 1.55)) return "protect";
    if (d < (id === "idle" ? 3 : 3.35)) return "sizeup";
    return "idle";
  }

  reset(flip = false) {
    this.live = true;
    this.picked = false;
    this.intent = "idle";
    this.owner = 0;
    this.next = null;
    this.result = null;
    this.begin(
      { id: "idle", flip, from: this.home[0], to: this.home[1] },
      false,
    );
  }

  review(id: string, flip = false) {
    this.live = false;
    this.owner = this.lib.clips.get(id)!.receive ? 1 : 0;
    this.next = null;
    this.result = null;
    const clip = this.lib.clips.get(id)!;
    const from = ground(this.rim).addScaledVector(this.normal, -7.35);
    const to = from.clone().addScaledVector(this.normal, 6.1);
    if (clip.group === "Passing") {
      from.addScaledVector(this.normal, -2.4);
      to.addScaledVector(this.normal, -2.4);
    } else if (clip.release) {
      const distances: Record<string, number> = {
        jumper: 4.25,
        pullup: 6.85,
        layup: 3.32,
        dunk: 2.34,
        strideLeft: 3.02,
        strideRight: 3.16,
        insideLeft: 1.4,
        insideRight: 2.2,
        turnShot: 4.8,
      };
      const d = distances[id];
      from.copy(this.rim).setY(0).addScaledVector(this.normal, -d);
      if ((clip.finish ?? id) === "layup")
        from.addScaledVector(
          new Vector3().crossVectors(up, this.normal),
          flip ? 0.52 : -0.52,
        );
    }
    this.begin(
      {
        id:
          id === "catchLow" || id === "scoop"
            ? "bounce"
            : clip.receive
              ? "chest"
              : id,
        catchId: clip.receive ? id : undefined,
        from,
        to,
        angle: Math.atan2(this.normal.x, this.normal.z),
        flip,
      },
      false,
    );
  }

  begin(action: Action, blend = true) {
    const { from, to, timed = false } = action;
    const left =
      this.live && action.flip && this.lib.clips.get(action.id)!.left;
    const id = left || action.id;
    const flip = !left && action.flip;
    if (blend) {
      this.players.forEach((pose, i) => copyPose(this.previous[i], pose));
      this.beforeBall.copy(this.ball);
    }
    const clip = this.lib.clips.get(id)!;
    const angle =
      action.angle ?? yaw(from, clip.group === "Passing" ? to : this.rim);
    let start = action.start ?? 0,
      end = clip.duration;
    if (this.live && clip.sections) {
      const recent = this.repeats.get(id) ?? [];
      const options = clip.sections
        .slice(0, -1)
        .filter((s) => !recent.includes(s));
      start = options[Math.floor(Math.random() * options.length)];
      end = clip.sections[clip.sections.indexOf(start) + 1];
      this.repeats.set(
        id,
        clip.sections.length >= 5 ? [start, recent[0]] : [start],
      );
    }
    if (clip.travel && this.live) {
      const room = ground(from).distanceTo(ground(this.rim)) - 0.85;
      const travel = clip.travel;
      end =
        clip.contacts!.findLast(
          ([t]) => t > 0 && (travel * t) / clip.duration <= room,
        )?.[0] ?? clip.contacts![1][0];
    }
    const caught = blend && this.play.receiver;
    // A pivot shifts the hips without moving the player's spot on court.
    if (caught) this.spot = this.target;
    else if (!blend || !this.clip.loop) this.spot = action.spot ?? from;
    const walk = blend && (this.clip.travel || clip.travel);
    const set =
      clip.loop || id === "jumper" || clip.travel || clip.group === "Passing";
    this.plant =
      blend && set && (this.clip.loop || this.clip.travel || !!caught);
    if ((caught && (clip.loop || id === "jumper")) || (walk && this.plant)) {
      const previous = this.previous[this.owner];
      const left = this.lib.point(new Vector3(), previous, "toe_L");
      const right = this.lib.point(new Vector3(), previous, "toe_R");
      const supportLeft = clip.travel
        ? !flip
        : caught
          ? caught.flip
          : left.y <= right.y;
      const side = supportLeft ? "toe_L" : "toe_R";
      const pivot = supportLeft ? left : right;
      const pose = take(this.lib, clip, from.clone(), angle, flip, start).at(
        start,
      );
      const nextToe = this.lib.point(new Vector3(), pose, side);
      from.add(pivot.sub(nextToe).setY(0));
    }

    const rotation = blend
      ? Math.acos(Math.cos(angle - this.play.passer.angle))
      : 0;
    this.play = makePlay(this.lib, {
      id,
      from,
      to,
      angle,
      flip,
      rim: this.rim,
      normal: this.normal,
      live: this.live,
      bank: action.bank,
      catchId: action.catchId,
      start,
      end,
    });
    if (action.early) this.play.shoot?.(-0.24);
    this.target = to;
    this.partner = yaw(to, from);
    if (this.play.receiver) this.recovery = yaw(this.spot, to);
    this.clock = start;
    this.timed = timed;
    this.showPartner = this.live || Boolean(this.play.receiver);
    const firstBounce =
      this.play.events.find((e) => e.type === "floor")?.time ?? Infinity;
    const turn =
      caught || walk
        ? 0.3
        : clip.group === "Passing"
          ? 0.21 + 0.105 * smoothstep(rotation, 0.5, 1.45)
          : clip.release || id === "wrap"
            ? 0.17
            : 0.141;
    this.blendTime = blend ? Math.min(turn, firstBounce - start - 0.008) : 0;
    this.render();
  }

  canRequest(id: string) {
    const clip = this.lib.clips.get(id);
    if (!clip?.ball || clip.receive) return false;
    if (this.picked) return clip.group === "Passing" || id === "jumper";
    if (id === "hold" && this.clip.held) return false;
    if (id === "walk") {
      const p =
        this.players[this.play.receiver ? 1 - this.owner : this.owner].root;
      return Math.hypot(p.x - this.rim.x, p.z - this.rim.z) > 1.82;
    }
    return true;
  }

  // Change action in the palm, never by speeding up a falling ball.
  request(
    id: string,
    {
      flip,
      timed = false,
      bank = false,
      automatic = false,
    }: Omit<Request, "id"> = {},
  ) {
    if (!this.live) this.reset();
    if (!this.canRequest(id)) return;
    const clip = this.lib.clips.get(id)!;
    const action = {
      id,
      flip,
      automatic,
      bank,
      timed: timed && clip.group === "Finishing",
    };
    const move = this.clip;
    if (move.release) {
      this.next = action;
      return;
    }
    const now = this.clock;
    const held =
      move.held ||
      move.id === "102_29" ||
      ((move.id === "102_20" || move.id === "102_21") && now < 1.95);
    if (held) return this.startAction(action);
    const min = Math.max(this.play.start + (move.loop ? 0 : 0.23), now);
    let cut = this.play.end;
    for (const [i, [t]] of (move.contacts ?? []).entries()) {
      const [receive, push] = move.touch![i];
      if (t + 0.52 * push < min || t > this.play.end) continue;
      cut = Math.max(min, t - receive * 0.65);
      break;
    }
    if (cut <= now + 0.001) this.startAction(action);
    else this.next = { ...action, cut };
  }

  startAction(action: Request) {
    const from = ground(this.players[this.owner].root);
    const to = this.play.receiver ? this.spot : this.target;
    const goal = ground(this.rim);
    const d = from.distanceTo(goal);
    const id = action.automatic ? this.dribble : action.id;
    const clip = this.lib.clips.get(id)!;
    this.next = null;
    if (this.play.receiver) {
      this.picked = false;
      this.intent = "idle";
    }
    if (clip.release) this.picked = false;
    if (clip.sections && !action.automatic && !this.defenders.length)
      this.intent = id;
    if (
      (clip.held || id === "102_29") &&
      !this.play.receiver &&
      !this.clip.held &&
      this.clip.id !== "102_29"
    )
      this.picked = true;
    const flip =
      action.flip ??
      ((clip.loop || id === "walk") &&
        this.hand !== (clip.contacts?.[0]?.[1] ?? "R"));
    if (id === "layup" || id === "dunk") {
      const distance = id === "dunk" ? 2.34 : 3.32;
      if (d > distance + 0.57) {
        const run = this.lib.clips.get("102_05")!;
        const sample = take(
          this.lib,
          run,
          from.clone(),
          yaw(from, this.rim),
          flip,
        );
        let cut = 0.12;
        while (
          cut < run.duration &&
          ground(sample.at(cut).root).distanceTo(goal) > distance
        )
          cut += 1 / run.fps;
        this.begin({ id: run.id, from, to, flip });
        this.next = { ...action, cut };
        return;
      }
    }
    let start = 0;
    if (id === "dunk" || id === "layup") {
      const approach = take(
        this.lib,
        clip,
        from.clone(),
        yaw(from, this.rim),
        flip,
      );
      const reach = id === "dunk" ? 2.34 : 3.32;
      while (
        start < clip.release! - 0.31 &&
        ground(approach.at(start).root).distanceTo(from) < reach - d - 0.06
      )
        start += 1 / clip.fps;
    }
    this.begin({ ...action, id, from, to, flip, start });
  }

  get meter() {
    if (!this.timed) return null;
    return clamp(
      (this.clock - this.play.start) / (this.play.cue! - this.play.start),
      0,
      1.18,
    );
  }

  releaseShot() {
    if (this.next?.timed) {
      this.next.timed = false;
      this.next.early = true;
      return;
    }
    const { shoot, clip } = this.play;
    if (!this.timed || !shoot || this.clock >= clip.release!) return;
    this.timed = false;
    shoot(clamp(this.clock - this.play.cue!, -0.24, 0.16));
  }

  complete() {
    const { arrival, shoot, clip, flight } = this.play;
    if (arrival) this.owner = 1 - this.owner;
    if (shoot) {
      const result = {
        made: flight!.score !== null,
        error: this.play.error!,
        halfWindow: this.play.halfWindow!,
      };
      const next = this.next;
      this.reset();
      this.result = result;
      if (next) this.startAction(next);
    } else {
      this.startAction(
        this.next ?? {
          id: arrival || clip.id === "102_29" ? "hold" : this.dribble,
          flip: arrival ? false : this.hand === "L",
        },
      );
    }
  }

  advance(dt: number) {
    if (dt <= 0) return;
    if (
      this.live &&
      (this.clip.sections || this.clip.travel) &&
      (!this.next || this.next.automatic)
    ) {
      const kind = this.dribble;
      const change = this.clip.sections
        ? kind !== (this.clip.base ?? this.clip.id)
        : this.defenders.length > 0 && kind !== "idle";
      if (!change) this.next = null;
      else if (!this.next) this.request(kind, { automatic: true });
    }
    while (dt > 1e-7) {
      const stop = Math.min(this.next?.cut ?? Infinity, this.play.end);
      const step = Math.max(0, Math.min(stop - this.clock, dt));
      const before = this.clock;
      this.clock += step;
      this.waitClock = (this.waitClock + step) % this.ready.duration;
      if (Math.abs(stop - this.clock) < 1e-7) this.clock = stop;
      dt -= step;
      if (this.timed && this.clock >= this.clip.release!) {
        this.play.shoot!(0.16);
        this.timed = false;
      }
      this.render();
      if (this.onEvent)
        for (const e of this.play.events)
          if (e.time > before && e.time <= this.clock)
            this.onEvent(e.type, e.speed);
      if (this.clock < stop - 1e-7) break;
      if (!this.live) break;
      if (this.next?.cut !== undefined) this.startAction(this.next);
      else if ((this.clip.sections || this.clip.held) && !this.next) {
        const { passer } = this.play;
        this.begin(
          {
            id: this.clip.id,
            from: ground(this.players[this.owner].root),
            to: this.target,
            spot: this.spot,
            angle: passer.angle,
            flip: passer.flip,
          },
          false,
        );
      } else this.complete();
    }
  }

  seek(time: number) {
    this.clock = this.play.start + clamp(time, 0, this.duration);
    this.render();
  }

  render() {
    const { passer, clip, flight, receiver, catchStart, arrival } = this.play;
    const a = this.players[this.owner],
      b = this.players[1 - this.owner];
    const t = this.clock;
    let motionTime = t;
    if (clip.landing && t > clip.landing) {
      // Match the recovery to the rebound without retiming the jump or release.
      const u = (t - clip.landing) / (this.play.end - clip.landing);
      motionTime = MathUtils.lerp(clip.landing, clip.duration, u);
    }
    passer.sample(a, motionTime);
    if (this.showPartner) {
      if (receiver && t > clip.release! + 0.105) {
        this.lib.sample(
          this.reserve,
          this.ready,
          this.live ? this.waitClock : t,
          false,
          this.spot,
          this.recovery,
        );
        const recovery = smoothstep(t, clip.release! + 0.105, this.play.end);
        this.step(a, this.reserve, recovery);
      }
      if (!receiver || t < catchStart! + 0.17) {
        this.lib.sample(
          b,
          this.ready,
          this.live ? this.waitClock : t,
          false,
          this.target,
          this.partner,
        );
      }
      if (receiver && t >= catchStart!) {
        const dt = t - catchStart!;
        if (dt < 0.17) copyPose(this.reserve, b);
        receiver.sample(b, dt);
        if (dt < 0.17) blendPose(b, this.reserve, 1 - smoothstep(dt, 0, 0.17));
      }
    }
    if (!flight || t < clip.release!) this.ball.copy(a.ball);
    else if (receiver && t >= arrival!) this.ball.copy(b.ball);
    else flight.sample(this.ball, t - clip.release!);
    const elapsed = t - this.play.start;
    if (elapsed < this.blendTime) {
      const amount = 1 - smoothstep(elapsed, 0, this.blendTime);
      this.transition(
        a,
        this.previous[this.owner],
        this.ball,
        this.beforeBall,
        amount,
        this.plant ? this.step : blendPose,
      );
      if (this.showPartner) blendPose(b, this.previous[1 - this.owner], amount);
      this.step.separate(a);
    }
    if (this.showPartner) this.step.separate(b);
  }
}
