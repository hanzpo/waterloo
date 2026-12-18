import { Vector3 } from "three";
import type {
  GameFrame,
  PlayerRow,
  Sound,
} from "../src/basketball-protocol.ts";
import { attackEnd, type Court } from "../src/basketball-courts.ts";
import {
  pushBall,
  bounceAt,
  type Dribbler,
} from "../src/basketball-dribble.ts";
import {
  shotWindow,
  shotAim,
  shotFlight,
  passDuration,
  passFlight,
  type Flight,
} from "../src/basketball-flight.ts";
import {
  catchTracks,
  dribbleTracks,
  handTracks,
  jumpTracks,
  palmTracks,
  releaseTracks,
  retreat,
  runFree,
  shotTracks,
  tracks,
  type Track,
} from "./basketball-tracks.ts";
import { readTurn, steer, turnRate, type Runner } from "./basketball-stride.ts";
import { CourtCPU } from "./basketball-cpu.ts";

export interface Spot {
  x: number;
  z: number;
}
interface Wish {
  dx: number;
  dz: number;
  run: boolean;
  until: number;
}
// A key that waits until the ball is in the hand.
interface Queued {
  key: string;
  to: Athlete | null;
  pressed: number;
  at: number;
  early?: boolean;
  angle?: number;
}
interface Cut {
  id: string;
  i: number;
  beat: number[];
  left: boolean;
  duration: number;
}
interface Act {
  turn: number;
  facing: number;
  start: number;
  plant: number;
  sent: boolean;
  end: number;
  left: boolean;
  entry: number;
  auto: boolean;
  to: Athlete | null;
  running: boolean;
  cue: number;
  delay: number;
  half: number;
  error: number | null;
  bank: boolean;
  dx: number;
  dz: number;
  points: number;
}
const noAction: Act = {
  // The turn to the basket or to the receiver.
  turn: 0,
  facing: 0,
  start: 0,
  plant: 0,
  sent: false,
  // A dribble move.
  end: 0,
  left: false,
  entry: 0,
  auto: false,
  // A pass.
  to: null,
  running: false,
  // A shot. The error is null until the player lets go.
  cue: 0,
  delay: 0,
  half: 0,
  error: null,
  bank: false,
  dx: 0,
  dz: 0,
  points: 2,
};
const act = (part: Partial<Act>): Act => ({ ...noAction, ...part });

export interface Athlete extends Runner, Dribbler, Wish {
  id: number;
  team: number;
  number: number;
  seq: number;
  angle: number;
  vx: number;
  vz: number;
  dx: number;
  dz: number;
  rest: number;
  heading: number;
  moving: boolean;
  movingSince: number;
  driveUntil: number;
  nextCut: number;
  cutUntil: number;
  previousCut: Cut | null;
  clip: string;
  flip: boolean;
  mode: string;
  left: boolean;
  queue: Queued | null;
  action: Act | null;
  bounce: number[] | null;
  bounceRate: number;
  spot: Spot | null;
  // The last direction that the player asked for during a restart.
  want: Wish | null;
  // Outside the lines with the ball.
  out: boolean;
}

interface Reach extends Spot {
  clip: string;
  angle: number;
}
interface PassInAir {
  flight: Flight;
  t: number;
  to: Athlete;
  from: Athlete | null;
  facing: number;
  lead: (Spot & { target: Spot; total: number }) | null;
  scored?: undefined;
}
export interface ShotInAir {
  flight: Flight;
  t: number;
  to?: undefined;
  from: Athlete;
  points?: number | undefined;
  loose?: boolean;
  scored?: boolean;
}
export interface Recruit {
  id: number;
  team: number;
}

const clamp = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, x));
const round = (x: number) => Math.round(x * 1000) / 1000;
const gap = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);
const face = (a: Spot, b: Spot) => Math.atan2(b.x - a.x, b.z - a.z);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const finite = (v: unknown): v is number => Number.isFinite(v);
const speedOf = (p: Pick<Athlete, "vx" | "vz">) => Math.hypot(p.vx, p.vz);
const stride = tracks.runFree.duration;
const gaitTime = (clip: string, t: number) =>
  t + (clip.endsWith("R") ? stride / 2 : 0);
const passes = ["pass", "chest", "bounce", "overhead"];
const gatherLead = 0.25;
const apron = 0.4;
const dunkRange = 5.2;
const slowReach = (t: number) => (1 - Math.exp(-14 * t)) / 14;
const handles = ["skill", "quick", "switch", "wrap", "split", "102_11"];
const shots = ["shoot", "bank", "layup", "dunk", "pullup"];

function strideRate(track: Track, speed: number) {
  if (track.beats && track.speed) return clamp(speed / track.speed, 0.88, 1.23);
  return track.speed ? clamp(speed / track.speed, 0.26, 1.36) : 1;
}

function inHand(p: Athlete) {
  if (p.bounce) return false;
  const { contacts, beats } = tracks[p.clip];
  return (
    !contacts ||
    contacts.some(
      ([t], i) => p.t >= t - 0.045 && p.t <= (beats?.[i]?.[0] ?? t + 0.065),
    )
  );
}

function contactRate(p: Athlete) {
  return p.bounce ? p.bounceRate : strideRate(tracks[p.clip], speedOf(p));
}

const crosses: Cut[] = ["quick", "split", "102_14", "102_16"].flatMap((id) => {
  const { contacts, beats } = tracks[id];
  return beats!.flatMap((beat, i) =>
    contacts![i][1] === contacts![i + 1][1]
      ? []
      : [
          {
            id,
            i,
            beat,
            left: contacts![i][1] === "L",
            duration: contacts![i + 1][0] - contacts![i][0],
          },
        ],
  );
});

function matchCut(p: Athlete, pressure: number) {
  const track = tracks[p.clip];
  const beat = track.beats?.find((b) => b[0] >= p.t) ?? track.beats?.[0];
  const speed = speedOf(p);
  const duration = pressure < 1.85 ? 0.33 : speed > 2.6 ? 0.45 : 0.54;
  let best = crosses[0],
    min = Infinity;
  for (const option of crosses) {
    if (p.left !== option.left) continue;
    const b = option.beat;
    const reach = beat
      ? Math.hypot(b[2] - beat[2], b[3] - beat[3], b[4] - beat[4])
      : 0;
    const feet = beat ? Math.abs(b[10] - beat[10]) : 0;
    const cost =
      1.7 * Math.abs(duration - option.duration) +
      0.56 * reach +
      0.32 * feet +
      (p.previousCut === option ? 0.18 : 0);
    if (cost < min) {
      min = cost;
      best = option;
    }
  }
  p.previousCut = best;
  return best;
}

const stance = (p: Athlete) => tracks[p.clip].base ?? p.clip;
const dribble = (id: string, left: boolean) => (left && tracks[id].left) || id;

function dribbleStart(p: Athlete, clip: string) {
  if (
    p.mode === "receive" ||
    p.clip === "catch" ||
    (!tracks[p.clip].speed && p.moving)
  )
    return 0;
  if (tracks[p.clip].speed && tracks[p.clip].speed === tracks[clip].speed)
    return p.t;
  const contacts = tracks[p.clip].contacts;
  const next = tracks[clip].contacts;
  if (!next || !contacts) return 0;
  const i = contacts.findIndex(([t]) => t > p.t);
  if (i <= 0) return 0;
  const start = contacts[i - 1][0];
  return (next[1][0] * (p.t - start)) / (contacts[i][0] - start);
}

function root(id: string, t: number, axis: number) {
  const path = tracks[id].path;
  if (!path) return 0;
  const u = clamp(t * 20, 0, path.length / 2 - 1),
    i = Math.floor(u);
  const a = path[i * 2 + axis];
  return (a + ((path[i * 2 + axis + 2] ?? a) - a) * (u - i)) / 1000;
}

function hand(p: Reach & { flip?: boolean }) {
  const [x, y, z] = handTracks[p.clip].hand;
  return new Vector3(x * (p.flip ? -1 : 1), y, z)
    .applyAxisAngle(up, p.angle)
    .add(new Vector3(p.x, 0, p.z));
}
const up = new Vector3(0, 1, 0);

function play(p: Athlete, clip: string, t = 0, flip = false, mode = "") {
  p.bounce = null;
  p.moving = false;
  p.clip = clip;
  p.t = t;
  p.flip = flip;
  p.mode = mode;
  p.seq++;
}

function carry(p: Athlete, x: number, z: number) {
  const dx = x - p.x,
    dz = z - p.z;
  const length = Math.hypot(dx, dz);
  if (length > 0.0001) {
    p.stride += length / runFree.speed;
    p.heading = Math.atan2(dx, dz);
  }
  p.moving = true;
  p.x = x;
  p.z = z;
}

function leadTime(t: number) {
  return t < 0.55 ? t : 0.55 + 0.24 * (1 - Math.exp(-(t - 0.55) / 0.24));
}

function move(p: Athlete, x: number, z: number, facing = p.angle) {
  const c = Math.cos(facing),
    s = Math.sin(facing);
  p.x += c * x + s * z;
  p.z += c * z - s * x;
}

function squareUp(p: Athlete, target: number) {
  const a = p.action!;
  a.turn = wrap(target - p.angle);
  a.facing = p.angle + a.turn;
  a.start = p.t;
  const track = releaseTracks[p.clip];
  const beforeLift = (track.takeoff ?? track.release) - p.t - 0.04;
  a.plant = Math.min(
    Math.max(0.1, beforeLift),
    Math.max(0.14, (1.5 * Math.abs(a.turn)) / turnRate(a.turn)),
  );
}

function planted(p: Athlete) {
  return p.mode === "receive" || p.mode === "pass" || p.mode === "shot";
}

function jumpHeight(p: Athlete) {
  if (p.mode !== "jump") return 0;
  const { takeoff, landing } = tracks[p.clip];
  const u = (p.t - takeoff!) / (landing! - takeoff!);
  return Math.max(0, 4 * u * (1 - u));
}

function palm(out: Vector3, p: Athlete) {
  const keys = palmTracks[p.clip].palm;
  const u = Math.min(p.t * 30, keys.length / 3 - 1);
  const i = Math.floor(u);
  const value = (k: number) => {
    const n = i * 3 + k;
    return (keys[n] + ((keys[n + 3] ?? keys[n]) - keys[n]) * (u - i)) * 0.001;
  };
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle),
    x = value(0),
    z = value(2);
  return out.set(p.x + c * x + s * z, value(1), p.z + c * z - s * x);
}

export class PickupGame {
  time = 0;
  score = [0, 0];
  ball = new Vector3();
  palm = new Vector3();
  future = new Vector3();
  sounds: Sound[] = [];
  court: Court;
  practice: boolean;
  players: Athlete[];
  // Play restarts with a check, not with a pass from outside.
  checks: boolean;
  cpu?: CourtCPU;
  phase = "check";
  side = 0;
  clock = 24;
  wait = 0;
  clear = false;
  owner: Athlete | null = null;
  flight: PassInAir | ShotInAir | null = null;
  checker: Athlete | null = null;
  receiver: Athlete | null = null;
  checked = false;
  checkAfter = 0;
  inbound: { p: Athlete; spot: Spot; ready: boolean; since: number } | null =
    null;
  message = "";
  hide = 0;
  constructor(court: Court, roster: Recruit[], practice = false) {
    this.court = court;
    this.practice = practice;
    const numbers = [0, 0];
    this.players = roster.map(({ id, team }) => ({
      id,
      team: practice ? 0 : team,
      number: ++numbers[team],
      seq: 0,
      x: 0,
      z: 0,
      angle: 0,
      vx: 0,
      vz: 0,
      dx: 0,
      dz: 0,
      run: false,
      until: 0,
      rest: 0,
      stride: 0,
      heading: 0,
      moving: false,
      movingSince: 0,
      driveUntil: 0,
      nextCut: 0,
      cutUntil: 0,
      previousCut: null,
      sweep: null,
      turnPlan: null,
      clip: "ready",
      t: 0,
      flip: false,
      mode: "",
      left: false,
      queue: null,
      action: null,
      bounce: null,
      bounceRate: 1,
      spot: null,
      want: null,
      out: false,
    }));
    this.checks = !!court.single || this.players.length === 2;
    this.check();
    if (this.players.some((p) => p.id < 0)) this.cpu = new CourtCPU(this);
  }
  rim(team: number) {
    return new Vector3(
      0,
      this.court.height ?? 3.05,
      attackEnd(this.court, team) * this.court.rim,
    );
  }
  outsideArc(p: Spot & { team: number }) {
    return (
      gap(p, this.rim(p.team)) >= this.court.arc ||
      Math.abs(p.x) >= Math.min(this.court.width - 0.75, this.court.arc)
    );
  }
  place(team: number, offense: boolean, i: number) {
    const { arc, rim, single, width } = this.court;
    const end = attackEnd(this.court, team);
    const wing = [0, -0.69, 0.69, -0.76, 0.76][i];
    const top = (single || this.practice ? arc : rim) + 0.9;
    const distance =
      [top, 5.1, 5.1, 1.9, 1.9][i] -
      (offense ? 0 : [2.4, 1.6, 1.6, 0.7, 0.7][i]);
    return {
      x: wing * width * end * (offense ? 1 : 0.77),
      z: (rim - distance) * end,
    };
  }
  check() {
    const team = 0;
    this.side = team;
    this.clear = false;
    this.flight = null;
    this.clock = 24;
    this.phase = "check";
    this.wait = this.practice ? 1 : 3;
    const lead = (side: number) =>
      this.players.find((p) => p.team === side && p.number === 1)!;
    this.owner = lead(team);
    if (!this.practice) {
      this.receiver = this.owner;
      this.owner = this.checker = lead(1 - team);
      this.checkAfter = this.checkDelay();
    }
    const rim = this.rim(team);
    for (const p of this.players) {
      const offense = p.team === team;
      Object.assign(p, this.place(team, offense, p.number - 1));
      p.angle = offense ? face(p, rim) : rim.z > 0 ? Math.PI : 0;
      p.vx = p.vz = 0;
      p.stride = p.heading = 0;
      p.driveUntil = 0;
      p.nextCut = p.movingSince = 0;
      p.turnPlan = p.sweep = null;
      p.queue = p.action = null;
      p.rest = 0;
      p.left = false;
      play(
        p,
        p === this.checker
          ? "hold"
          : p === this.owner
            ? "idle"
            : offense
              ? "ready"
              : "guard",
        p === this.owner ? 0 : p.number * 0.87,
      );
    }
  }
  checkDelay() {
    return this.checker!.id < 0 ? 0.2 + Math.random() * 0.5 : 4;
  }
  regroup() {
    const team = this.side;
    this.phase = "reset";
    this.wait = 5;
    this.receiver = this.players.find(
      (p) => p.team === team && p.number === 1,
    )!;
    this.checker = this.owner ?? this.closest(1 - team, this.ball);
    this.checkAfter = this.checkDelay();
    this.checked = false;
    let slot = 0;
    for (const p of this.players) {
      p.queue = p.turnPlan = p.sweep = null;
      p.spot = this.place(
        team,
        p.team === team,
        p.team === team ? p.number - 1 : p === this.checker ? 0 : ++slot,
      );
    }
    if (!this.owner) this.pass(this.ball.clone(), this.checker, "chest", null);
  }
  marshal(dt: number) {
    this.wait -= dt;
    let settled = this.owner === this.checker;
    for (const p of this.players) {
      const d = this.send(p, p.spot!);
      if (d > 0.5 || p.mode) settled = false;
    }
    if (!settled && (this.wait > 0 || this.owner !== this.checker)) return;
    this.phase = "check";
    this.wait = 0.35;
  }
  send(p: Athlete, spot: Spot) {
    const d = gap(p, spot);
    const pace = d > 0.25 ? Math.min(1, d / 0.9) / d : 0;
    p.dx = (spot.x - p.x) * pace;
    p.dz = (spot.z - p.z) * pace;
    p.run = d > 4.5;
    p.until = this.time + 0.5;
    return d;
  }
  checkUp(dt: number) {
    this.wait -= dt;
    for (const p of this.players) p.dx = p.dz = 0;
    const p = this.checker!;
    if (p !== this.owner || p.mode || p.queue || this.wait > 0) return;
    if (this.checked || this.wait < -this.checkAfter)
      p.queue = {
        key: "chest",
        to: this.receiver,
        pressed: this.time,
        at: this.time,
      };
  }
  begins() {
    this.phase = "live";
    this.checker = this.receiver = null;
    this.checked = false;
    for (const p of this.players)
      if (p.want && p.want.until > this.time) Object.assign(p, p.want);
  }
  closest(team: number, at: Spot) {
    let next: Athlete | undefined;
    for (const p of this.players)
      if (p.team === team && (!next || gap(p, at) < gap(next, at))) next = p;
    return next!;
  }
  throwIn(spot: Spot) {
    const p = this.closest(this.side, this.ball);
    this.inbound = { p, spot, ready: false, since: 0 };
    this.pass(this.ball.clone(), p, "chest", null);
  }
  inboundSpot(scored: boolean | undefined, out: boolean) {
    const { width, length } = this.court;
    const { x, z } = this.ball;
    if (scored || (out && Math.abs(z) > length))
      return {
        x: Math.sign(x || 1) * clamp(Math.abs(x), 1.8, width - 1),
        z: Math.sign(z) * (length + apron),
      };
    return {
      x: Math.sign(x || 1) * (width + apron),
      z: clamp(z, 1 - length, length - 1),
    };
  }
  takeOut(p: Athlete, dt: number) {
    const i = this.inbound!;
    if (p.mode || p.queue) return false;
    p.out = true;
    p.turnPlan = p.sweep = null;
    if (!i.ready) {
      if (this.send(p, i.spot) > 0.3) return false;
      i.ready = true;
      i.since = this.time;
      p.vx = p.vz = p.dx = p.dz = 0;
      play(p, "hold");
    }
    p.t = (p.t + dt) % tracks.hold.duration;
    const turn = wrap(face(p, { x: p.x * 0.4, z: p.z * 0.6 }) - p.angle);
    const bound = turnRate(turn) * dt;
    p.angle += clamp(turn * (1 - Math.exp(-dt * 7)), -bound, bound);
    if (this.time - i.since > 5) {
      const to = this.target(p);
      if (to) p.queue = { key: "pass", to, pressed: this.time, at: this.time };
    }
    return true;
  }
  say(text: string, duration = 1.65) {
    this.message = text;
    this.hide = this.time + duration;
  }
  pass(from: Vector3, to: Athlete, type: string, passer: Athlete | null) {
    const running = passer && speedOf(to) > 0.6;
    const vx = running ? to.vx : 0,
      vz = running ? to.vz : 0;
    const heading = running ? Math.atan2(vx, vz) : face(to, this.rim(to.team));
    const side = wrap(face(to, from) - heading);
    const clip =
      type === "bounce"
        ? "catchLow"
        : running
          ? side > 0.35
            ? "catchLead"
            : "catchRun"
          : side < -0.1 || type === "overhead"
            ? "catchHigh"
            : side > 1.04
              ? "catchTurn"
              : "catch";
    const grip = catchTracks[clip].hand;
    const target: Reach = { clip, x: 0, z: 0, angle: 0 };
    let flight: Flight | undefined;
    // Solve for a point the receiver can reach during the flight. Once
    // released, neither the path nor the meeting point follows the input.
    for (let i = 0; i < (running ? 4 : 2); i++) {
      const lead = leadTime(flight?.duration ?? 0);
      target.x = to.x + vx * lead;
      target.z = to.z + vz * lead;
      this.bound(target);
      const turn = wrap(face(target, from) - heading);
      const chest = wrap(turn - Math.atan2(grip[0], grip[2]));
      target.angle = heading + (running ? clamp(chest, -0.98, 0.98) : chest);
      const delta = wrap(target.angle - to.angle);
      const reach = turnRate(delta) * (flight?.duration ?? 0.38);
      target.angle = to.angle + clamp(delta, -reach, reach);
      flight = passFlight(type, from, hand(target));
    }
    to.queue = to.action = null;
    play(to, clip, 0, false, "receive");
    to.vx = vx;
    to.vz = vz;
    to.t = catchTracks[clip].receive - flight!.duration;
    this.owner = null;
    this.flight = {
      flight: flight!,
      to,
      facing: target.angle,
      from: passer,
      t: 0,
      lead: running
        ? { x: to.x, z: to.z, target, total: leadTime(flight!.duration) }
        : null,
    };
    this.ball.copy(from);
  }
  turnover(reason?: string) {
    if (reason) this.say(reason);
    if (this.owner) {
      const p = this.owner;
      this.ball.set(p.x, 1.08, p.z);
      p.queue = p.action = null;
      play(p, this.checks && !this.practice ? "hold" : "ready");
    }
    if (this.flight?.to) {
      this.flight.to.queue = null;
      play(this.flight.to, "ready");
    }
    this.clock = 24;
    this.clear = false;
    this.inbound = null;
    if (this.practice)
      this.pass(this.ball.clone(), this.closest(0, this.ball), "chest", null);
    else {
      const spot = this.inboundSpot(
        this.flight?.scored,
        reason === "Out of bounds",
      );
      this.side = 1 - this.side;
      this.flight = null;
      if (this.checks) this.regroup();
      else {
        this.owner = null;
        this.throwIn(spot);
      }
    }
  }
  possession(p: Athlete, reason?: string) {
    const started = this.phase === "live";
    const change = started && this.side !== p.team;
    this.flight = null;
    this.owner = p;
    p.turnPlan = p.sweep = null;
    if (p.mode !== "receive") p.queue = null;
    p.action = null;
    if (change || reason === "Rebound")
      this.clock = change || this.practice ? 24 : 14;
    if (change) this.clear = !!this.court.single;
    if (started) this.side = p.team;
    else if (p === this.receiver) this.begins();
    if (this.inbound && this.inbound.p !== p) this.inbound = null;
    if (reason) this.say(reason);
    this.sounds.push(["catch"]);
    if (p.mode === "recover") p.mode = "receive";
    if (p.mode === "receive") return;
    if (p.mode === "jump") {
      if (p.clip === "rebound") p.mode = "board";
      else play(p, "rebound", p.t, false, "board");
    } else {
      play(p, "catch", tracks.catch.receive, false, "receive");
    }
  }
  input(id: number, key: string, a?: unknown, b?: unknown, c?: unknown) {
    const p = this.players.find((p) => p.id === id);
    if (!p || this.phase === "end") return;
    if (
      key === "move" &&
      finite(a) &&
      finite(b) &&
      Math.abs(a) <= 1 &&
      Math.abs(b) <= 1
    ) {
      const r = Math.max(1, Math.hypot(a, b));
      const want = {
        dx: a / r,
        dz: b / r,
        run: c === true,
        until: this.time + 0.72,
      };
      p.want = want;
      if (this.checker || (this.inbound?.p === p && !this.inbound.ready))
        return;
      Object.assign(p, want);
      if (
        this.phase === "live" &&
        p === this.owner &&
        !p.queue &&
        (!p.mode || (p.mode === "handle" && p.action?.auto))
      )
        readTurn(p, this.time);
      else p.sweep = null;
      return;
    }
    if (p === this.checker && this.phase === "check" && passes.includes(key))
      this.checked = true;
    if (this.phase !== "live") return;
    if (this.inbound?.p === p && (!this.inbound.ready || !passes.includes(key)))
      return;
    if (key === "release") {
      if (p.queue && shots.includes(p.queue.key)) p.queue.early = true;
      else if (
        p.mode === "shot" &&
        p.action &&
        !p.action.sent &&
        p.action.error === null
      )
        p.action.error = clamp(p.t - p.action.cue, -0.24, 0.16);
      return;
    }
    const receiving =
      p.mode === "receive" && (p === this.owner || p === this.flight?.to);
    if (p.queue || (p.mode && !receiving && p.mode !== "handle")) return;
    if (p !== this.owner && !receiving) {
      if (this.time < p.rest) return;
      const target = this.owner ?? this.ball;
      const side =
        (target.x - p.x) * Math.cos(p.angle) -
        (target.z - p.z) * Math.sin(p.angle);
      const hand = side > 0 ? "L" : "R";
      if (key === "jump" || key === "shoot") {
        const contest =
          this.owner && p.team !== this.side && gap(p, target) < 2.65;
        const clip = contest ? "contest" + hand : "rebound";
        p.rest = this.time + tracks[clip].duration;
        play(p, clip, 0, false, "jump");
      } else if (key === "reach" || key === "switch") {
        p.rest = this.time + 1.04;
        play(p, "reach" + hand, 0, false, "reach");
      }
      return;
    }
    if (!shots.includes(key) && !passes.includes(key) && !handles.includes(key))
      return;
    p.turnPlan = p.sweep = null;
    if (shots.includes(key) && this.clear) {
      this.say("Take it outside the arc");
      return;
    }
    const to = passes.includes(key) ? this.target(p, a) : null;
    if (passes.includes(key) && !to) {
      this.say("No teammate available");
      return;
    }
    p.queue = {
      key,
      to,
      pressed: this.time,
      at:
        this.time +
        (receiving
          ? Math.max(0, catchTracks[p.clip].receive + 0.085 - p.t)
          : 0),
    };
  }
  target(p: Athlete, number?: unknown) {
    let best = -Infinity,
      result: Athlete | null = null;
    for (const q of this.players) {
      if (q === p || q.team !== p.team || q.mode) continue;
      if (number && q.number === number) return q;
      const d = Math.max(0.01, gap(p, q));
      const weight = ((q.x - p.x) * p.dx + (q.z - p.z) * p.dz) / d - 0.02 * d;
      if (weight > best) {
        best = weight;
        result = q;
      }
    }
    return number ? null : result;
  }
  passAim(p: Athlete, to: Athlete, type: string) {
    if (speedOf(to) <= 0.6) return to;
    const point = { x: to.x, z: to.z };
    for (let i = 0; i < 2; i++) {
      const time =
        releaseTracks[type].release +
        leadTime(passDuration(type, gap(p, point)));
      point.x = to.x + to.vx * time;
      point.z = to.z + to.vz * time;
      this.bound(point);
    }
    return point;
  }
  passType(p: Athlete, to: Spot & { mode?: string }) {
    const d = gap(p, to);
    if (d < 1.6) return "chest";
    const dx = (to.x - p.x) / d,
      dz = (to.z - p.z) / d;
    for (const q of this.players) {
      if (q.team === p.team) continue;
      const x = q.x - p.x,
        z = q.z - p.z;
      const forward = x * dx + z * dz;
      if (
        forward < 0.45 ||
        forward > d - 0.5 ||
        Math.abs(x * dz - z * dx) > 0.77
      )
        continue;
      return d > 5.3 && q.mode !== "jump" ? "overhead" : "bounce";
    }
    return "chest";
  }
  spin(p: Athlete) {
    if (p.left === (p.turnPlan === "102_15")) this.handle(p, p.turnPlan!, 0);
    else this.handle(p, "quick", p.left ? 1 : 0);
  }
  handle(p: Athlete, id: string, i: number, auto = false) {
    const track = dribbleTracks[id];
    const start = track.spin ? 0 : track.contacts[i][0];
    const [end, hand] = track.spin
      ? track.contacts.at(-1)!
      : track.contacts[i + 1];
    play(p, id, start, false, "handle");
    if (track.spin) p.turnPlan = p.sweep = null;
    p.action = act({
      end,
      left: hand === "L",
      entry: Math.min(1, speedOf(p) / 3.72),
      auto,
    });
    p.nextCut = this.time + end - start + 0.29;
  }
  runUp(p: Athlete, rim: Spot) {
    const { key } = p.queue!;
    if (!p.run || p.mode || (key !== "shoot" && key !== "dunk")) return false;
    const d = gap(p, rim);
    const approach = (p.vx * (rim.x - p.x) + p.vz * (rim.z - p.z)) / (d || 1);
    return approach > 2.6 && d > 2.69 && d < dunkRange;
  }
  begin(p: Athlete) {
    const { key, to, early, pressed } = p.queue!;
    const rim = this.rim(p.team);
    if (this.runUp(p, rim)) return;
    let angle = face(p, rim),
      pass = key;
    if (to) {
      let aim: Spot = this.passAim(p, to, key === "pass" ? "chest" : key);
      if (key === "pass") {
        pass = this.passType(p, aim);
        if (pass !== "chest") aim = this.passAim(p, to, pass);
      }
      angle = face(p, aim);
    }
    if (to || shots.includes(key)) {
      const turn = wrap(angle - p.angle);
      if (Math.abs(turn) > 0.76 && (!to || !to.mode)) {
        p.queue!.angle = angle;
        if (p.mode !== "gather") {
          play(p, "hold", 0, false, "gather");
          p.action = null;
        }
        return;
      }
    }
    p.queue = null;
    if (p.mode === "gather") p.mode = "";
    const d = gap(p, rim);
    const dir = attackEnd(this.court, p.team);
    const forward = (rim.z - p.z) * dir;
    if (handles.includes(key)) {
      if (key === "skill" && speedOf(p) < 1.3) {
        if (!p.left) return this.handle(p, p.dx < 0 ? "102_32" : "102_31", 0);
        return this.handle(p, "switch", 1);
      }
      const id =
        key === "102_11" || key === "skill"
          ? p.left
            ? "102_15"
            : "102_11"
          : key;
      const track = dribbleTracks[id];
      const hand = p.left ? "L" : "R";
      const i = track.contacts.findIndex(
        ([, side], j, marks) =>
          side === hand && marks[j + 1] && marks[j + 1][1] !== hand,
      );
      this.handle(p, id, i);
      return;
    }
    if (to) {
      if (to.mode) return;
      play(p, pass, 0, false, "pass");
      p.action = act({
        to,
        running: speedOf(p) > 1.2 && Math.abs(wrap(angle - p.angle)) < 1.6,
      });
      squareUp(p, angle);
      return;
    }
    const pace = speedOf(p);
    const approach = p.vx * Math.sin(angle) + p.vz * Math.cos(angle);
    const sprint = pace > 3 && approach > 1.6;
    const close = forward > 0.12 && d >= 0.58;
    const left = Math.abs(p.x) > 0.58 ? p.x * dir > 0 : p.left;
    let clip = "jumper";
    if (
      close &&
      d <= 2.69 &&
      (key === "dunk" || (sprint && p.run && key === "shoot"))
    )
      clip = "dunk";
    else if (close && d <= 3.7 && key !== "bank") {
      if (d < 1.8 || (!sprint && d < 2.42))
        clip = left ? "insideLeft" : "insideRight";
      else if (left) clip = "strideLeft";
      else clip = sprint || p.clip === "catchLead" ? "strideRight" : "layup";
    } else if ((key === "pullup" || sprint) && d > 4.15 && forward > 1.95)
      clip = "pullup";
    else if (
      p.clip === "catchTurn" ||
      (pace > 1.65 && Math.abs(wrap(angle - p.angle)) > 0.62)
    )
      clip = "turnShot";
    const track = shotTracks[clip];
    const type = track.finish ?? clip;
    let start = 0;
    const release = track.release,
      grip = track.hand;
    const a = act({
      cue: release - 0.095,
      delay: this.time - pressed,
      half: shotWindow(type, Math.max(0, d - root(clip, release, 1) - grip[2])),
      error: clip === "dunk" ? 0 : early ? -0.24 : null,
      bank: key === "bank",
    });
    if (type === "layup" || type === "dunk") {
      const distance = type === "layup" ? Math.max(0.16, d - 0.82) : d;
      while (
        start < release - 0.38 &&
        root(clip, release, 1) - root(clip, start, 1) + grip[2] >
          distance + 0.08
      )
        start += 0.025;
      if (type === "dunk") {
        a.dz =
          distance - grip[2] - root(clip, release, 1) + root(clip, start, 1);
        a.dx = -grip[0] - root(clip, release, 0) + root(clip, start, 0);
      }
    }
    a.start = start;
    play(p, clip, start, false, "shot");
    p.action = a;
    squareUp(p, angle);
  }
  launch(p: Athlete) {
    const a = p.action!;
    a.sent = true;
    const from = hand(p);
    const to = a.to;
    this.owner = null;
    this.sounds.push(["release"]);
    if (to) {
      this.pass(from, to, p.clip, p === this.checker ? null : p);
      if (this.inbound?.p === p) this.inbound = null;
    } else {
      const rim = this.rim(p.team);
      const normal = new Vector3(0, 0, attackEnd(this.court, p.team));
      let contest = 0;
      for (const q of this.players) {
        if (q.team === p.team) continue;
        const distance = gap(q, from);
        const height = jumpHeight(q);
        if (height > 0.28 && palm(this.palm, q).distanceTo(from) < 0.33) {
          this.deflect(q, p, from, a.points);
          return;
        }
        contest = Math.max(
          contest,
          clamp((1.8 - distance) / 1.35, 0, 1) * (0.56 + height),
        );
      }
      const type = tracks[p.clip].finish ?? p.clip;
      const aim = shotAim(type, from, rim, true);
      const error = a.error ?? 0.16;
      const quality = Math.abs(error) / aim.half;
      const timing =
        quality < 1
          ? "Perfect release"
          : (quality < 2 ? "Slightly " : "") + (error < 0 ? "early" : "late");
      if (p.clip !== "dunk")
        this.say(
          timing[0].toUpperCase() +
            timing.slice(1) +
            (contest > 0.42 ? " under pressure" : ""),
        );
      const miss = aim.offset(error);
      miss.multiplyScalar(1 + contest * 1.65);
      if (p.clip === "dunk") miss.multiplyScalar(0.19 + 1.3 * contest);
      const flight = shotFlight(type, from, rim, normal, miss, a.bank, true);
      this.flight = { flight, from: p, points: a.points, t: 0 };
    }
    this.ball.copy(from);
  }
  deflect(defender: Athlete, source: Athlete, at: Vector3, points?: number) {
    const block = points != null;
    const away = at
      .clone()
      .sub(new Vector3(defender.x, 0, defender.z))
      .setY(0);
    if (away.lengthSq() < 0.0001)
      away.set(Math.sin(defender.angle), 0, Math.cos(defender.angle));
    const velocity = away
      .setLength(block ? 4.1 : 2.95)
      .setY(block ? -2.35 : -1.2);
    const normal = new Vector3(0, 0, attackEnd(this.court, source.team));
    const flight = shotFlight(
      "loose",
      at,
      this.rim(source.team),
      normal,
      undefined,
      false,
      true,
      velocity,
    );
    this.flight = { flight, from: source, points, t: 0, loose: true };
    this.owner = null;
    this.ball.copy(at);
    this.sounds.push(["catch"]);
    this.say(block ? "Blocked" : "Loose ball");
  }
  action(p: Athlete, dt: number) {
    const before = p.t;
    p.t += dt;
    const track = tracks[p.clip];
    const a = p.action!;
    if (p.mode === "recover") {
      if (
        this.owner ||
        this.flight?.to ||
        before > catchTracks[p.clip].receive + 0.06
      ) {
        p.mode = "";
        p.action = null;
        this.locomotion(p, dt);
        return;
      }
      const turn = wrap(a.facing - p.angle);
      const rate = turnRate(turn) * dt;
      p.angle += clamp(turn, -rate, rate);
      p.x += slowReach(dt) * p.vx;
      p.z += slowReach(dt) * p.vz;
      p.vx *= Math.exp(-14 * dt);
      p.vz *= Math.exp(-14 * dt);
      return;
    }
    if (p.mode === "jump" || p.mode === "board" || p.mode === "reach") {
      const planted =
        p.mode === "reach" ||
        before < jumpTracks[p.clip].takeoff ||
        before >= jumpTracks[p.clip].landing;
      if (planted) {
        const drag = Math.exp(-dt * (p.mode === "reach" ? 10 : 6.2));
        p.vx *= drag;
        p.vz *= drag;
        const turn = wrap(face(p, this.owner ?? this.ball) - p.angle);
        if (this.owner !== p) p.angle += clamp(turn, -3.6 * dt, 3.6 * dt);
      }
      p.x += dt * p.vx;
      p.z += dt * p.vz;
    }
    if (p.mode === "gather") {
      const turn = wrap(p.queue!.angle! - p.angle);
      const rate = turnRate(turn);
      p.angle += clamp(turn, -rate * dt, rate * dt);
      if (speedOf(p) > 0.05) this.continueRun(p, dt, 0);
      return;
    }
    if (p.mode === "handle" && !track.spin) {
      if (a.entry > 0.15 || p.dx || p.dz)
        this.continueRun(p, dt, p.run ? 4.35 : a.auto ? 3.18 : 2.72);
      const goal = face(p, this.rim(p.team));
      p.angle += clamp(wrap(goal - p.angle), -3.5 * dt, 3.5 * dt);
    }
    if (p.mode === "receive" && (p.moving || p.dx || p.dz)) {
      this.continueRun(p, dt, 3.72);
      if (p.t >= catchTracks[p.clip].receive + 0.125 && (p.dx || p.dz)) {
        p.mode = "";
        p.left = p.vx * Math.cos(p.angle) - p.vz * Math.sin(p.angle) > 0;
        this.locomotion(p, 0);
        return;
      }
    }
    if (p.mode === "shot" || p.mode === "pass" || track.spin) {
      if (!track.spin) {
        const u = clamp((p.t - a.start) / a.plant, 0, 1);
        p.angle = a.facing - a.turn * (1 - u * u * (3 - 2 * u));
      }
      const t = track.release && !a.sent ? Math.min(p.t, track.release) : p.t;
      let dx = root(p.clip, t, 0) - root(p.clip, before, 0);
      let dz = root(p.clip, t, 1) - root(p.clip, before, 1);
      if (a && p.mode === "shot" && !a.sent) {
        const f = (t - before) / (shotTracks[p.clip].release - a.start);
        dx += a.dx * f;
        dz += a.dz * f;
      }
      if (p.mode === "pass" && a.running) {
        this.continueRun(p, dt, 3.85);
      } else if (track.spin) {
        const entry = clamp(t / 0.22, a.entry, 1);
        const exit = p.dx || p.dz ? 1 : clamp((a.end - t) / 0.18, 0, 1);
        const x = p.x,
          z = p.z;
        move(p, dx * entry * exit, dz * entry * exit);
        p.vx = (p.x - x) / dt;
        p.vz = (p.z - z) / dt;
      } else move(p, dx, dz, a.facing);
      if (
        p.mode === "shot" &&
        before < shotTracks[p.clip].takeoff &&
        p.t >= shotTracks[p.clip].takeoff &&
        this.outsideArc(p)
      )
        a.points = 3;
      if (track.release && !a.sent && p.t >= track.release) {
        p.t = track.release;
        this.bound(p);
        this.launch(p);
      }
    }
    if (p.mode === "reach" && p.t >= 0.19 && p.t <= 0.46) {
      const q = this.owner;
      if (q && q.team !== p.team && q.bounce && gap(p, q) < 1.55) {
        const exposed = bounceAt(this.ball, q.bounce, this.time);
        const contact = palm(this.palm, p).distanceTo(exposed);
        if (contact < (stance(q) === "protect" ? 0.23 : 0.31)) {
          q.queue = null;
          q.action = null;
          q.turnPlan = null;
          play(q, "ready");
          this.deflect(p, q, exposed);
          return;
        }
      }
    }
    if (p.mode === "handle" && p.t >= a.end) {
      p.left = a.left;
      p.mode = "";
      if (p.turnPlan) return this.spin(p);
      if (track.spin && speedOf(p) > 0.5) {
        p.heading = Math.atan2(p.vx, p.vz);
        p.stride = p.left ? 0 : stride / 2;
      }
      if (p.dx || p.dz) {
        p.action = null;
        p.driveUntil = this.time + 0.36;
        this.locomotion(p, 0);
        return;
      }
    }
    if (
      (p.mode === "shot" &&
        p.t >=
          shotTracks[p.clip].landing +
            (Math.hypot(p.dx, p.dz) > 0.05 ? 0.12 : 0.62)) ||
      p.t >= track.duration
    ) {
      p.mode = "";
    }
    if (!p.mode) {
      p.action = null;
      if (p.moving && speedOf(p) > 0.55) {
        this.locomotion(p, 0);
        return;
      }
      p.vx = p.vz = 0;
      if (p !== this.owner) this.locomotion(p, 0);
      else if (track.receive || p.clip === "rebound") {
        p.left = false;
        play(p, "hold");
      } else play(p, dribble("idle", p.left));
    }
  }
  continueRun(p: Athlete, dt: number, speed: number) {
    steer(p, dt, speed);
    carry(p, p.x + p.vx * dt, p.z + p.vz * dt);
  }
  locomotion(p: Athlete, dt: number) {
    const own = this.owner === p;
    const aim: Spot =
      p === this.checker
        ? this.receiver!
        : own
          ? this.rim(p.team)
          : (this.owner ?? this.ball);
    let pressure = Infinity;
    if (own)
      for (const q of this.players)
        if (q.team !== p.team) pressure = Math.min(pressure, gap(p, q));
    const squared = p.clip === "guard" || tracks[p.clip].facing !== undefined;
    const guarding =
      !own &&
      this.owner !== null &&
      this.side !== p.team &&
      !p.run &&
      gap(p, aim) < (squared ? 5.05 : 4.5);
    const pushing = p.dx !== 0 || p.dz !== 0;
    const facing = face(p, aim);
    const back = p.clip === "retreat" ? -0.57 : -0.72;
    const retreating =
      guarding &&
      pushing &&
      p.dx * Math.sin(facing) + p.dz * Math.cos(facing) < back;
    if (!pushing) p.movingSince = 0;
    else if (!p.movingSince) p.movingSince = this.time;
    const easingIn =
      own &&
      !p.run &&
      pushing &&
      speedOf(p) < 2.1 &&
      pressure > 3 &&
      this.time - p.movingSince < 0.32 &&
      this.time > p.driveUntil;
    const speed = p.run
      ? 5.65
      : easingIn
        ? 1.62
        : own
          ? 3.72
          : retreating
            ? retreat.speed * 1.23
            : guarding
              ? 2.72
              : 4.12;
    const braking = p.vx * p.dx + p.vz * p.dz < 0;
    if (own && p.turnPlan && !p.queue && inHand(p)) return this.spin(p);
    if (
      own &&
      pushing &&
      !p.queue &&
      p.clip !== "hold" &&
      this.time > p.nextCut
    ) {
      const lateral = p.dx * Math.cos(facing) - p.dz * Math.sin(facing);
      const across = Math.abs(lateral) > 0.55 && lateral > 0 !== p.left;
      if (
        across &&
        (pressure < 2.45 ||
          braking ||
          p.dx * p.vx + p.dz * p.vz < 0.68 * speedOf(p))
      )
        p.cutUntil = this.time + 0.77;
      if (across && this.time < p.cutUntil && inHand(p)) {
        const { id, i } = matchCut(p, pressure);
        p.cutUntil = 0;
        this.handle(p, id, i, true);
        return;
      }
    }
    steer(p, dt, speed, guarding);
    const x = p.x + p.vx * dt,
      z = p.z + p.vz * dt;
    if (own && (speedOf(p) > 0.02 || tracks[p.clip].speed)) carry(p, x, z);
    else {
      p.x = x;
      p.z = z;
      p.moving = false;
    }
    const v = Math.hypot(p.vx, p.vz);
    const travelling = v > 0.55 || pushing;
    let clip = own
      ? p.clip === "hold"
        ? "hold"
        : pressure < (stance(p) === "protect" ? 1.85 : 1.55)
          ? "protect"
          : pressure < (stance(p) === "idle" ? 3 : 3.35)
            ? "sizeup"
            : "idle"
      : guarding
        ? "guard"
        : "ready";
    const angle =
      v > 0.55
        ? Math.atan2(p.vx, p.vz)
        : pushing
          ? Math.atan2(p.dx, p.dz)
          : facing;
    if (travelling) {
      const walk =
        Math.hypot(p.dx, p.dz) * speed < 2.1 &&
        (pushing || stance(p) === "walk");
      if (own && !walk) {
        const cut = p.dx * p.vx + p.dz * p.vz < 0.56 * v;
        if (pushing && (cut || (p.run && v < 4.2)))
          p.driveUntil = this.time + 0.48;
        const close = pressure < (p.clip.startsWith("drive") ? 2.75 : 2.15);
        clip =
          (close || this.time < p.driveUntil ? "drive" : "run") +
          (p.left ? "L" : "R");
      } else clip = own ? "walk" : "runFree";
      if (guarding && Math.cos(facing - angle) < back) clip = "retreat";
      else if (
        guarding &&
        Math.abs(Math.sin(facing - angle)) > (squared ? 0.66 : 0.8)
      )
        clip = Math.sin(facing - angle) > 0 ? "slideR" : "slideL";
    }
    if (own) clip = dribble(clip, p.left);
    if (clip !== p.clip) {
      const change = !own || inHand(p);
      if (change) {
        const moving = p.moving;
        const start =
          clip === "guard" || clip === "ready"
            ? (this.time + p.number * 0.87) % tracks[clip].duration
            : dribbleStart(p, clip);
        play(p, clip, start);
        p.moving = moving;
      }
    }
    const track = tracks[p.clip];
    const delta = angle + (track.facing ?? 0) - p.angle;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const maxTurn = turnRate(turn) * dt;
    p.angle += clamp(
      turn * (1 - Math.exp(-dt * (travelling ? 12 : 7))),
      -maxTurn,
      maxTurn,
    );
    p.t += dt * contactRate(p);
    if (p.t >= track.duration) p.t -= track.duration;
    if (!own && track.speed === tracks.runFree.speed)
      p.stride = gaitTime(clip, p.t) % stride;
    const contact = track.contacts?.findLast(([t]) => t <= p.t);
    if (contact) p.left = p.flip !== (contact[1] === "L");
  }
  bound(p: Spot & { out?: boolean }) {
    const { width, length, near } = this.court;
    const x = clamp(p.x, 0.24 - width, width - 0.24);
    const z = clamp(p.z, near + 0.24, length - 0.24);
    if (p.out && (p.x !== x || p.z !== z)) {
      p.x = clamp(p.x, -width - apron, width + apron);
      p.z = clamp(p.z, -length - apron, length + apron);
      return;
    }
    p.out = false;
    p.x = x;
    p.z = z;
  }
  advanceBall(dt: number) {
    const f = this.flight!;
    const { flight, from, to } = f;
    const y = this.ball.y;
    const last = f.t;
    f.t += dt;
    flight.sample(this.ball, f.t);
    for (const e of flight.events)
      if (e.time > last && e.time <= f.t) this.sounds.push([e.type, e.speed]);
    if (to) {
      to.t = catchTracks[to.clip].receive + f.t - flight.duration;
      const turn = wrap(f.facing - to.angle);
      const yaw = turnRate(turn) * dt;
      to.angle += clamp(turn, -yaw, yaw);
      if (f.lead) {
        const { x, z, target, total } = f.lead;
        const u = Math.min(1, leadTime(f.t) / total);
        const px = to.x,
          pz = to.z;
        carry(to, x + u * (target.x - x), z + u * (target.z - z));
        const step = Math.max(0.001, Math.min(dt, flight.duration - last));
        to.vx = (to.x - px) / step;
        to.vz = (to.z - pz) / step;
      }
      if (from)
        for (const p of this.players) {
          if (p.team === from.team) continue;
          if (p.mode === "reach" || p.mode === "jump") {
            if (palm(this.palm, p).distanceTo(this.ball) > 0.36) continue;
          } else if (p.mode || gap(p, this.ball) > 0.37 || this.ball.y > 1.65)
            continue;
          to.mode = "";
          to.queue = null;
          this.possession(p, "Interception");
          return;
        }
      if (f.t >= flight.duration) this.possession(to);
      return;
    }
    if (!f.loose && f.t < 0.17) {
      for (const q of this.players) {
        if (
          q.team !== from.team &&
          jumpHeight(q) > 0.28 &&
          palm(this.palm, q).distanceTo(this.ball) < 0.33
        ) {
          this.deflect(q, from, this.ball, f.points);
          return;
        }
      }
    }
    if (flight.score != null && f.t >= flight.score) {
      if (!f.scored) {
        f.scored = true;
        this.score[from.team] += f.points!;
        this.say("+" + f.points + " points");
      }
      if (f.t > flight.score + 0.85) {
        if (!this.practice && this.score[from.team] >= 11) {
          this.phase = "end";
          this.wait = 4;
        } else this.turnover();
      }
      return;
    }
    if (
      Math.abs(this.ball.x) > this.court.width + 0.12 ||
      this.ball.z > this.court.length + 0.12 ||
      this.ball.z < this.court.near - 0.12 ||
      f.t >= flight.duration
    ) {
      this.turnover(f.t >= flight.duration ? "Loose ball" : "Out of bounds");
      return;
    }
    if (f.t < 0.24 || (this.ball.y > y && this.ball.y > 1.6)) return;
    let best: Athlete | null = null,
      distance = Infinity;
    let gather: { player: Athlete; facing: number } | null = null,
      miss = Infinity;
    const predicted = flight.sample(this.future, f.t + gatherLead);
    const low =
      predicted.y < 0.61 ? "scoop" : predicted.y < 1.02 ? "catchLow" : "catch";
    const grip = catchTracks[low].hand;
    for (const p of this.players) {
      const jump = jumpHeight(p);
      const d = gap(p, this.ball);
      if (
        p.mode &&
        p.mode !== "jump" &&
        p.mode !== "reach" &&
        p.mode !== "recover" &&
        !(p.mode === "shot" && p.t > shotTracks[p.clip].landing)
      )
        continue;
      let rank: number;
      if (jump > 0 || p.mode === "reach") {
        const contact = palm(this.palm, p).distanceTo(this.ball);
        if (contact > 0.34) continue;
        rank = contact - 0.4;
      } else if (p.mode === "recover") {
        if (p.t < catchTracks[p.clip].receive) continue;
        rank = hand(p).distanceTo(this.ball);
        if (rank > 0.39) continue;
      } else {
        // Reach for the projected bounce. The ball stays live until
        // a hand actually gets there, so a jumper can still win it.
        if (
          p.mode === "jump" ||
          d > 2.45 ||
          predicted.y > 1.46 ||
          f.t + gatherLead >= flight.duration
        )
          continue;
        const target: Reach = {
          angle: 0,
          clip: low,
          x: p.x + p.vx * slowReach(gatherLead),
          z: p.z + p.vz * slowReach(gatherLead),
        };
        if (gap(target, predicted) > 0.85) continue;
        const delta = wrap(
          face(target, predicted) - Math.atan2(grip[0], grip[2]) - p.angle,
        );
        const bound = turnRate(delta) * gatherLead;
        target.angle = p.angle + clamp(delta, -bound, bound);
        const error = hand(target).distanceTo(predicted);
        if (error < 0.34 && error < miss) {
          gather = { player: p, facing: target.angle };
          miss = error;
        }
        continue;
      }
      if (rank >= distance) continue;
      best = p;
      distance = rank;
    }
    if (best)
      this.possession(
        best,
        f.loose && f.points == null ? "Recovery" : "Rebound",
      );
    else if (gather && !this.players.some((p) => p.mode === "recover")) {
      const { player, facing } = gather;
      play(
        player,
        low,
        catchTracks[low].receive - gatherLead,
        false,
        "recover",
      );
      player.action = act({ facing });
    }
  }
  step(dt: number) {
    this.time += dt;
    this.cpu?.step(dt);
    if (this.phase === "reset") this.marshal(dt);
    else if (this.phase === "check" && !this.practice) this.checkUp(dt);
    else if (this.phase !== "live") {
      this.wait -= dt;
      if (this.phase === "end") {
        const flight = this.flight!;
        flight.t += dt;
        flight.flight.sample(this.ball, flight.t);
        this.bound(this.ball);
        for (const p of this.players) if (p.mode) this.action(p, dt);
        return;
      }
      if (this.wait > 0) {
        for (const p of this.players)
          p.t = (p.t + dt) % tracks[p.clip].duration;
        return;
      }
      this.phase = "live";
    }
    if (
      !this.practice &&
      this.phase === "live" &&
      !this.inbound &&
      (!this.flight || (this.flight.to && this.flight.from))
    ) {
      this.clock -= dt;
      if (this.clock <= 0) {
        this.turnover("Shot clock");
        return;
      }
    }
    const lastFlight = this.flight;
    for (const p of this.players) {
      if (p.until < this.time) p.dx = p.dz = 0;
      if (p === this.flight?.to) continue;
      if (
        p === this.owner &&
        p.mode !== "handle" &&
        p.queue &&
        p.queue.at <= this.time &&
        inHand(p)
      )
        this.begin(p);
      if (p === this.owner && p === this.inbound?.p && this.takeOut(p, dt))
        continue;
      if (p.mode) this.action(p, dt);
      else this.locomotion(p, dt);
    }
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      for (const q of this.players.slice(i + 1)) {
        const d = gap(p, q);
        if (d >= 0.71) continue;
        const x = d ? (p.x - q.x) / d : 1,
          z = d ? (p.z - q.z) / d : 0;
        const push = planted(p) ? 0 : planted(q) ? 1 : 0.5;
        p.x += x * (0.71 - d) * push;
        p.z += z * (0.71 - d) * push;
        q.x -= x * (0.71 - d) * (1 - push);
        q.z -= z * (0.71 - d) * (1 - push);
      }
      this.bound(p);
    }
    if (this.clear && this.owner && this.outsideArc(this.owner))
      this.clear = false;
    if (lastFlight && lastFlight === this.flight) this.advanceBall(dt);
    const p = this.owner;
    const beats = p && tracks[p.clip].beats;
    if (p && beats) {
      if (p.bounce && this.time > p.bounce[2]) p.bounce = null;
      if (!p.bounce) {
        const beat = beats.find(([start, end]) => p.t >= start && p.t < end);
        if (beat) {
          p.bounceRate = contactRate(p);
          p.bounce = pushBall(p, beat, this.time, p.bounceRate);
        }
      }
      if (p.bounce) bounceAt(this.ball, p.bounce, this.time);
    }
  }
  frame(): GameFrame {
    const p = this.owner;
    const a = p?.mode === "shot" ? p.action : null;
    return {
      court: this.court.id,
      phase: this.phase,
      wait: round(this.wait),
      time: round(this.time),
      score: [...this.score],
      side: this.side,
      clock: this.practice ? null : Math.ceil(this.clock),
      owner: p?.id ?? null,
      ball: p ? null : this.ball.toArray().map(round),
      bounce: p?.bounce ?? undefined,
      pass: this.flight?.to?.id,
      clear: this.clear,
      half: this.court.near === 0 || undefined,
      check:
        this.phase === "check" && this.wait <= 0 && this.owner === this.checker
          ? this.checker?.id
          : undefined,
      inbound: this.inbound?.p.id,
      note: this.hide > this.time ? this.message : "",
      sounds: this.sounds.splice(0),
      meter:
        a && !a.sent && p!.clip !== "dunk"
          ? [round(a.cue - a.start + a.delay), round(a.half), a.error]
          : null,
      players: this.players.map((q): PlayerRow => [
        q.id,
        q.team,
        q.number,
        round(q.x),
        round(q.z),
        round(q.angle),
        q.clip,
        round(q.t),
        +q.flip,
        q.mode,
        q.seq,
        ...((q.moving
          ? [round(q.stride), round(q.heading), round(speedOf(q))]
          : []) satisfies [number?, number?, number?]),
      ]),
    };
  }
}
