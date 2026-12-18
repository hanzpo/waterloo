import type { Vector3 } from "three";
import type {
  Athlete,
  PickupGame,
  ShotInAir,
  Spot,
} from "./basketball-game.ts";
import {
  palmTracks,
  rebound,
  releaseTracks,
  tracks,
} from "./basketball-tracks.ts";

const { random, hypot, abs, min, max, sin, cos, sign, sqrt } = Math;
const clamp = (x: number, lo: number, hi: number) => max(lo, min(hi, x));
const gap = (a: Spot, b: Spot) => hypot(a.x - b.x, a.z - b.z);
const between = (lo: number, hi: number) => lo + random() * (hi - lo);
const normal = () =>
  sqrt(-2 * Math.log(1 - random())) * cos(2 * Math.PI * random());
const pace = (p: Pick<Athlete, "vx" | "vz">) => hypot(p.vx, p.vz);
const toward = (a: Spot, b: Spot, length: number) => {
  const d = gap(a, b) || 1;
  return {
    x: a.x + ((b.x - a.x) * length) / d,
    z: a.z + ((b.z - a.z) * length) / d,
  };
};

// What a CPU player sees of another player.
interface Seen extends Spot {
  vx: number;
  vz: number;
  mode: string;
  clip: string;
  t: number;
  seq: number;
}
interface Foe extends Seen {
  q: Athlete;
}
interface Place extends Spot {
  cost: number;
}

interface Mind {
  p: Athlete;
  // The times of the next decision and the next steering input.
  think: number;
  steer: number;
  // The habits of this player, drawn once for each game.
  reaction: number;
  touch: number;
  attack: number;
  range: number;
  patience: number;
  cushion: number;
  gamble: number;
  bite: number;
  hops: number;
  mood: number;
  plan: string;
  until: number;
  goal: Spot | null;
  run: boolean;
  hard: boolean;
  slow: number;
  heading: number | null;
  rushed: number;
  stall: number;
  spot: Spot | null;
  cutUntil: number;
  cutSide: number;
  nextCut: number;
  nextMove: number;
  pull: boolean;
  frozen: number;
  seen: number | null;
  act: { key: string; at: number; target: Spot } | null;
  release: number | null;
  caught: number;
  gave: Athlete | null;
  out: Spot | null;
  drift: number;
  read: Spot;
  foes: Foe[];
}

const memory = 30;
const refresh = 0.05;
const noSight: Seen = {
  x: 0,
  z: 0,
  vx: 0,
  vz: 0,
  mode: "",
  clip: "ready",
  t: 0,
  seq: 0,
};
const jumpTimes = [0.3, 0.4, 0.5, 0.6, 0.7];
const jumpers = new Set(["jumper", "pullup", "turnShot"]);

function reboundReach(t: number) {
  const keys = rebound.palm;
  const i = min(Math.round(t * 30), keys.length / 3 - 1) * 3;
  return [keys[i] / 1000, keys[i + 1] / 1000, keys[i + 2] / 1000];
}

function swipe(side: "L" | "R") {
  const keys = palmTracks["reach" + side].palm;
  return [0.2, 0.27, 0.34, 0.41].map((t) => {
    const i = Math.round(t * 30) * 3;
    return [t, keys[i] / 1000, keys[i + 1] / 1000, keys[i + 2] / 1000];
  });
}

const swipes = { L: swipe("L"), R: swipe("R") };
const reaches = jumpTimes.map((t) => [t, ...reboundReach(t)]);

function mind(p: Athlete): Mind {
  return {
    p,
    think: random() * 0.2,
    steer: random() * refresh,
    reaction: between(0.17, 0.27),
    touch: between(0.9, 1.35),
    attack: between(-0.1, 0.14),
    range: between(-0.06, 0.26),
    mood: 0,
    patience: between(0.75, 1.3),
    cushion: between(-0.12, 0.22),
    gamble: between(0.6, 1.5),
    bite: between(0.14, 0.32),
    hops: between(0.35, 1),
    plan: "",
    until: 0,
    goal: null,
    run: false,
    hard: false,
    slow: 1,
    heading: null,
    rushed: 0,
    stall: 0,
    spot: null,
    cutUntil: 0,
    cutSide: 1,
    nextCut: between(2, 6),
    nextMove: 0,
    pull: false,
    frozen: 0,
    seen: null,
    act: null,
    release: null,
    caught: 0,
    gave: null,
    out: null,
    foes: [],
    drift: 1,
    read: { x: 0, z: 0 },
  };
}

export class CourtCPU {
  history: { time: number; players: Seen[] }[] = [];
  cursor = 0;
  elapsed = 0;
  marks = new Map<Athlete, Athlete>();
  nextMarks = 0;
  nextSpots = [0, 0];
  nextCut = [0, 0];
  shot: ShotInAir | null = null;
  holder: Athlete | null = null;
  ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  game: PickupGame;
  teams: Athlete[][];
  rims: Vector3[];
  minds: Mind[];
  byPlayer: Map<Athlete, Mind>;
  constructor(game: PickupGame) {
    this.game = game;
    this.teams = [0, 1].map((team) =>
      game.players.filter((p) => p.team === team),
    );
    this.rims = [0, 1].map((team) => game.rim(team));
    this.minds = game.players.filter((p) => p.id < 0).map(mind);
    this.byPlayer = new Map(this.minds.map((m) => [m.p, m]));
  }

  remember(dt: number) {
    const { game, ball } = this;
    this.elapsed += dt;
    if (this.elapsed < 0.008) return;
    let frame = this.history[this.cursor];
    if (!frame) {
      frame = { time: 0, players: game.players.map(() => ({ ...noSight })) };
      this.history[this.cursor] = frame;
    }
    frame.time = game.time;
    for (let i = 0; i < game.players.length; i++) {
      const p = game.players[i],
        q = frame.players[i];
      q.x = p.x;
      q.z = p.z;
      q.vx = p.vx;
      q.vz = p.vz;
      q.mode = p.mode;
      q.clip = p.clip;
      q.t = p.t;
      q.seq = p.seq;
    }
    this.cursor = (this.cursor + 1) % memory;
    const { x, y, z } = game.ball;
    ball.vx = (x - ball.x) / this.elapsed;
    ball.vy = (y - ball.y) / this.elapsed;
    ball.vz = (z - ball.z) / this.elapsed;
    Object.assign(ball, { x, y, z });
    this.elapsed = 0;
  }
  // Opponents are seen as they were one reaction time ago.
  look(m: Mind) {
    const { history, cursor, game } = this;
    const at = game.time - m.reaction;
    for (let i = 1; i <= history.length; i++) {
      const frame = history[(cursor - i + memory) % memory];
      if (!frame) break;
      if (frame.time <= at) return frame.players;
    }
    return history[history.length < memory ? 0 : cursor].players;
  }
  foes(m: Mind) {
    const seen = this.look(m);
    const lead = m.reaction * 0.8;
    const list: Foe[] = [];
    this.game.players.forEach((q, i) => {
      if (q.team === m.p.team) return;
      const s = seen[i];
      list.push({
        ...s,
        q,
        x: s.x + s.vx * lead,
        z: s.z + s.vz * lead,
      });
    });
    return list;
  }
  predict(t: number) {
    const b = this.ball;
    let y = b.y + b.vy * t - 4.905 * t * t;
    if (y < 0.119) y = 0.119 + 0.55 * (0.119 - y);
    return { x: b.x + b.vx * t, y, z: b.z + b.vz * t };
  }

  step(dt: number) {
    const { game } = this;
    this.remember(dt);
    if (game.phase !== "live") {
      if (game.phase !== "end") this.reset();
      return;
    }
    const holder = game.owner ?? game.flight?.to ?? null;
    if (holder !== this.holder) {
      this.holder = holder;
      this.nextMarks = 0;
      this.nextSpots[0] = this.nextSpots[1] = 0;
      const m = holder && this.byPlayer.get(holder);
      if (m) {
        m.plan = "";
        m.caught = game.time;
        m.mood = between(-0.12, 0.3);
        m.heading = m.spot = null;
        m.cutUntil = 0;
      }
      if (holder && game.flight?.from)
        for (const q of this.minds)
          if (q.p.team !== holder.team)
            q.think = max(q.think, game.time + between(0.14, 0.4));
    }
    const shot = game.flight && !game.flight.to ? game.flight : null;
    if (shot !== this.shot) {
      this.shot = shot;
      for (const m of this.minds)
        m.read = { x: 0.11 * normal(), z: 0.11 * normal() };
    }
    if (game.time >= this.nextMarks) {
      this.nextMarks = game.time + 0.24;
      this.assign();
    }
    for (const m of this.minds) {
      this.trigger(m, dt);
      if (game.time >= m.think) {
        m.think = game.time + between(0.12, 0.2);
        this.decide(m);
      }
      if (game.time >= m.steer) {
        m.steer = game.time + refresh;
        this.walk(m);
        if (shot && !shot.scored) this.leap(m);
      }
    }
  }
  reset() {
    this.holder = this.shot = null;
    this.marks.clear();
    this.nextMarks = 0;
    for (const m of this.minds) {
      m.plan = "";
      m.goal = m.spot = m.heading = m.act = m.release = m.seen = null;
      m.cutUntil = m.frozen = 0;
    }
  }

  trigger(m: Mind, dt: number) {
    const { game } = this,
      { p, act } = m;
    if (act && game.time >= act.at) {
      m.act = null;
      if (act.key !== "jump" || gap(p, act.target) < 2.6)
        game.input(p.id, act.key);
    }
    const a = p.action;
    if (p.mode !== "shot" || !a || a.sent || a.error !== null) {
      m.release = null;
      return;
    }
    if (m.release === null) {
      const d = gap(p, this.rims[p.team]);
      const strain = 1 + 0.07 * max(0, d - 4.2) + 0.35 * m.rushed;
      const steady = jumpers.has(p.clip) ? 1 : 0.9;
      const error = normal() * a.half * m.touch * strain * steady;
      m.release = a.cue + clamp(error, -0.2, 0.08);
    }
    if (p.t + dt / 2 >= m.release) game.input(p.id, "release");
  }

  go(m: Mind, goal: Spot, run = false, hard = false) {
    const { width, length, near } = this.game.court;
    m.goal = {
      x: clamp(goal.x, 0.45 - width, width - 0.45),
      z: clamp(goal.z, near + 0.45, length - 0.45),
    };
    m.run = run;
    m.hard = hard;
    m.slow = 1;
  }
  walk(m: Mind) {
    const { game } = this,
      { p, goal } = m;
    if (!goal || game.time < m.frozen)
      return game.input(p.id, "move", 0, 0, false);
    let x = goal.x - p.x,
      z = goal.z - p.z;
    const d = hypot(x, z);
    const still = pace(p) < 0.3;
    if (!m.hard && d < (still ? 0.42 : 0.16))
      return game.input(p.id, "move", 0, 0, false);
    x /= d || 1;
    z /= d || 1;
    if (p !== game.owner) {
      let ax = 0,
        az = 0;
      for (const q of game.players) {
        if (q === p) continue;
        const qx = q.x - p.x,
          qz = q.z - p.z,
          near = hypot(qx, qz);
        if (near > 1.5 || near > d + 0.2 || near < 0.01) continue;
        if ((qx * x + qz * z) / near < 0.45) continue;
        const side = qx * z - qz * x > 0 ? -1 : 1;
        const w = 1.25 * (1 - near / 1.6);
        ax += side * z * w;
        az -= side * x * w;
      }
      x += ax;
      z += az;
      const r = hypot(x, z) || 1;
      x /= r;
      z /= r;
    }
    const speed = m.run ? 5.65 : 3.8;
    const amount = m.hard ? 1 : clamp(d / (speed * 0.16), 0.3, 1) * m.slow;
    const turning = pace(p) < 0.6 && x * sin(p.angle) + z * cos(p.angle) < -0.2;
    game.input(p.id, "move", x * amount, z * amount, m.run && !turning);
  }

  decide(m: Mind) {
    const { game, shot, holder } = this,
      { p } = m;
    if (shot) return this.board(m, shot);
    if (!holder) return;
    m.foes = this.foes(m);
    if (holder === p) {
      if (game.owner === p) this.handle(m);
      else this.receive(m);
    } else if (holder.team === p.team) this.support(m);
    else this.defend(m);
  }

  nearest(foes: Foe[], at: Spot): [gap: number, foe: Foe | null] {
    let d = Infinity,
      found: Foe | null = null;
    for (const q of foes) {
      const g = gap(q, at);
      if (g < d) {
        d = g;
        found = q;
      }
    }
    return [d, found];
  }
  need() {
    const t = this.game.clock;
    return t > 13
      ? 1
      : t > 6
        ? 0.66 + (0.34 * (t - 6)) / 7
        : max(0, 0.165 * (t - 2));
  }
  worth(m: Mind, at: Spot, foes: Foe[], closing = 1.3) {
    const { game } = this;
    const rim = this.rims[m.p.team];
    const d = gap(at, rim);
    if (d > game.court.arc + 1.5) return 0.1;
    const finish = d <= 3.6 && (rim.z - at.z) * sign(rim.z) > 0.12;
    const [near] = this.nearest(foes, at);
    const contest =
      clamp((1.8 - max(0.75, near - closing)) / 1.35, 0, 1) * 1.05;
    const skill = 1.15 - m.touch;
    const three = game.outsideArc({ x: at.x, z: at.z, team: m.p.team });
    const lean = finish ? 0 : m.range + m.mood;
    const chance = finish
      ? (0.94 - 0.04 * d) * (1 - 0.5 * contest)
      : (0.8 - 0.052 * d + 0.18 * skill) * (1 - 0.72 * contest);
    return chance * (three ? 3 : 2) + lean;
  }
  lane(from: Spot, to: Spot, foes: Foe[]) {
    const d = gap(from, to) || 1;
    const x = (to.x - from.x) / d,
      z = (to.z - from.z) / d;
    let risk = 0;
    for (const q of foes) {
      const s = (q.x - from.x) * x + (q.z - from.z) * z;
      if (s < 0.5 || s > d + 0.5) continue;
      const off = abs((q.x - from.x) * z - (q.z - from.z) * x);
      const spread = 0.55 + 0.1 * min(s, 6);
      risk = max(risk, clamp((spread + 0.35 - off) / 0.7, 0, 1));
    }
    return risk;
  }
  outlet(m: Mind, foes: Foe[]) {
    const { game } = this,
      { p } = m;
    const rim = this.rims[p.team];
    let best: { q: Athlete; v: number; near: number; risk: number } | null =
        null,
      value = -Infinity;
    for (const q of this.teams[p.team]) {
      if (q === p || q.mode) continue;
      const d = gap(p, q);
      if (d < 1.9 || d > 12) continue;
      const time = 0.5 + d / 11;
      const at = { x: q.x + q.vx * time * 0.8, z: q.z + q.vz * time * 0.8 };
      const risk = this.lane(p, at, foes);
      if (risk > 0.5) continue;
      const mate = this.byPlayer.get(q) ?? m;
      const [near] = this.nearest(foes, at);
      const here = gap(p, rim),
        there = gap(at, rim);
      let v = this.worth(mate, at, foes, 2) * (1 - risk) - risk * 0.8;
      if (here > game.court.arc + 2 && there < here - 2 && near > 1.6)
        v = max(v, 0.85 + 0.03 * (here - there));
      if (game.clear && game.outsideArc(q)) v = max(v, 1);
      if (near < 1.1) v -= 0.25;
      if (q === m.gave && game.time - m.caught < 1.6) v -= 0.3;
      if (v > value) {
        value = v;
        best = { q, v, near, risk };
      }
    }
    return best;
  }
  give(m: Mind, q: Athlete) {
    const { game } = this;
    game.input(m.p.id, "pass", q.number);
    if (!m.p.queue) return false;
    const mate = this.byPlayer.get(q);
    if (mate) mate.gave = m.p;
    m.plan = "";
    if (random() < 0.45) {
      m.cutUntil = game.time + 2;
      m.cutSide = sign(q.x - m.p.x) || 1;
    }
    return true;
  }
  fire(m: Mind, key = "shoot") {
    const [near] = this.nearest(m.foes, m.p);
    m.rushed = clamp((1.9 - near) / 1.2, 0, 1);
    m.plan = "shot";
    this.game.input(m.p.id, key);
  }

  throwIn(m: Mind) {
    const { game } = this,
      { p } = m;
    m.goal = null;
    const { ready, since } = game.inbound!;
    if (!ready || p.mode || p.queue) return;
    const waited = game.time - since;
    if (waited < 0.35) return;
    let best = -Infinity,
      to: Athlete | null = null;
    for (const q of this.teams[p.team]) {
      if (q === p || q.mode) continue;
      const [near] = this.nearest(m.foes, q);
      const value =
        min(near, 3) - 2.4 * this.lane(p, q, m.foes) - 0.16 * gap(p, q);
      if (value > best) {
        best = value;
        to = q;
      }
    }
    if (to && (best > 1.1 || waited > 2)) this.give(m, to);
  }
  outletSpot(p: Athlete, from: Spot) {
    const side = sign(p.x - from.x || 1);
    const end = sign(from.z || 1);
    return {
      x: from.x * 0.4 + side * 1.4,
      z: from.z - end * 4.2,
    };
  }

  receive(m: Mind) {
    const { game } = this,
      { p } = m;
    const rim = this.rims[p.team];
    const f = game.flight;
    m.goal = null;
    if (!f?.from) {
      if (gap(p, rim) > game.court.arc + 2) this.go(m, toward(p, rim, 2));
      return;
    }
    if (p.queue || game.clear || f.t < f.flight.duration * 0.35) return;
    const d = gap(p, rim);
    if (
      d < game.court.arc + 0.9 &&
      this.worth(m, p, m.foes, 1.5 + 3 * (f.flight.duration - f.t)) >
        this.need() + between(-0.08, 0.12)
    )
      this.fire(m);
    else if (d > 2 && random() < 0.3) this.go(m, toward(p, rim, 2));
  }

  handle(m: Mind): void {
    const { game } = this,
      { p } = m;
    if (game.inbound) return this.throwIn(m);
    const rim = this.rims[p.team];
    const { arc } = game.court;
    const d = gap(p, rim);
    const foes = m.foes;
    const free = !p.queue && (!p.mode || p.mode === "receive");
    const held = game.time - m.caught;
    const [near, guard] = this.nearest(foes, p);
    if (p.mode === "shot" || p.mode === "pass") {
      m.goal = p.mode === "shot" ? toward(p, rim, max(0, d - 1.1)) : null;
      return;
    }
    if (p.queue) {
      if (m.plan === "shot" && d < 4) {
        this.go(
          m,
          { x: 0.35 * sign(p.x), z: rim.z - 0.85 * sign(rim.z) },
          m.run,
        );
        if (d < 1.5) m.slow = 0.5;
      }
      return;
    }
    if (game.clear) return this.clearOut(m, near, free, held);
    const need = this.need() + m.attack * -0.4;
    if (free && game.clock < 2.1 && d < arc + 4) return this.fire(m);
    const out = free && held > 0.3 ? this.outlet(m, foes) : null;
    if (d > arc + 1.5) {
      m.plan = "bring";
      if (
        out &&
        out.v > 0.95 &&
        out.near > 1.8 &&
        gap(out.q, rim) < d - 2.5 &&
        random() < 0.3
      )
        if (this.give(m, out.q)) return;
      const ahead = foes.some((q) => gap(q, rim) < d - 0.3);
      this.probeLane(
        m,
        ahead && d < arc + 5 ? 0.85 : 1,
        !ahead || game.clock < 12,
      );
      return;
    }
    if (m.plan !== "drive" && m.plan !== "probe") {
      m.plan = "probe";
      m.drift = random() < 0.5 ? -1 : 1;
      m.until =
        game.time +
        (gap(p, rim) < arc - 1.6 ? 0 : between(0.5, 2.3) * m.patience);
      const behind = guard && gap(guard, rim) > d - 0.15;
      const rushing =
        guard && near < 3 && pace(guard) > 3 && held < 0.6 && d < arc + 1;
      if (
        (pace(p) > 2.8 && (behind || this.blocked(p, rim, foes, d) < 0.2)) ||
        (rushing && random() < 0.6)
      )
        this.drive(m);
    }
    const rush = guard
      ? max(0, guard.vx * (p.x - guard.x) + guard.vz * (p.z - guard.z)) / near
      : 0;
    const shot = this.worth(m, p, foes, d < 3.6 ? 0.7 : 1.3 + 0.4 * rush);
    if (m.plan === "drive") {
      const layup = d < 3.55 && (rim.z - p.z) * sign(rim.z) > 0.25;
      if (free && layup) {
        const path = this.blocked(p, rim, foes, d);
        const kick = out && out.v > shot + 0.2 && path > 0.45 && random() < 0.6;
        if (kick && this.give(m, out.q)) return;
        const open = path < 0.3;
        if (open && m.hops > 0.68 && pace(p) > 3) {
          if (d < 3.1) return this.fire(m, "dunk");
        } else if (d < 3.3 || near < 1.3 || path > 0.5) {
          if (shot > need - 0.28 || d < 1.9) return this.fire(m, "layup");
        }
      }
      if (
        free &&
        !layup &&
        d < min(5.9, arc - 0.7) &&
        near > (m.pull ? 1.05 : 1.5) &&
        shot > need - (m.pull ? 0.35 : 0.1) &&
        (m.pull || this.blocked(p, rim, foes, d) > 0.4) &&
        random() < 0.45
      )
        return this.fire(m, "pullup");
      const score = this.probeLane(m, 1, true);
      m.stall = score < 0.16 ? m.stall + 1 : max(0, m.stall - 1);
      if (
        free &&
        guard &&
        pace(p) > 1.5 &&
        near < 1.25 &&
        score < 0.4 &&
        game.time > m.nextMove &&
        random() < 0.16
      ) {
        m.nextMove = game.time + between(2.5, 5);
        game.input(p.id, "skill");
        return;
      }
      if (m.stall > 2 || game.time > m.until) {
        if (free && out && out.v > need - 0.2 && this.give(m, out.q)) return;
        if (free && shot > need - 0.22)
          return this.fire(m, d > 3.7 ? "pullup" : "shoot");
        m.plan = "probe";
        m.stall = 0;
        m.until = game.time + between(0.4, 1.1) * m.patience;
      }
      return;
    }
    if (free && held > 0.15) {
      if (shot > need + (near > 2.3 ? -0.06 : 0.04)) return this.fire(m);
      if (
        out &&
        (out.v > max(shot, need) + 0.08 ||
          (held > 1.2 * m.patience && out.v > 0.58 && random() < 0.2) ||
          (held > 0.5 && out.risk < 0.2 && out.v > 0.5 && random() < 0.14) ||
          (near < 1 && out.v > 0.6 && random() < 0.2)) &&
        this.give(m, out.q)
      )
        return;
    }
    const beside = guard
      ? abs(
          (guard.x - p.x) * ((rim.z - p.z) / d) -
            (guard.z - p.z) * ((rim.x - p.x) / d),
        )
      : 0;
    const opening = near < 1.35 || beside > 0.55 || near > 2.8;
    if (game.time > m.until || (opening && random() < 0.07 + 0.4 * m.attack)) {
      this.drive(m);
      return this.handle(m);
    }
    if (free && p.clip !== "hold" && game.time > m.nextMove && near < 3.2) {
      const roll = random();
      if (roll < 0.2) {
        m.nextMove = game.time + between(1.1, 2.6);
        game.input(
          p.id,
          roll < 0.13 ? "skill" : roll < 0.17 ? "switch" : "wrap",
        );
        if (random() < 0.5) m.until = min(m.until, game.time + 0.45);
        return;
      }
    }
    this.sway(m, rim, d, near);
  }
  drive(m: Mind) {
    m.plan = "drive";
    m.stall = 0;
    m.heading = null;
    m.until = this.game.time + between(1.5, 2.6);
    m.pull = random() < 0.34 + m.range + m.mood;
  }
  sway(m: Mind, rim: Spot, d: number, near: number) {
    const { p } = m,
      { arc, width } = this.game.court;
    if (p.clip === "hold" && this.game.time - m.caught < 0.7) {
      m.goal = null;
      return;
    }
    const end = sign(rim.z);
    const radius = clamp(d + (near < 1.1 ? 0.7 : 0), min(4.8, arc), arc + 0.45);
    const angle = Math.atan2(p.x - rim.x, (rim.z - p.z) * end);
    if (abs(angle) > 1 || abs(p.x) > width - 1.3) m.drift = -sign(angle);
    else if (random() < 0.07) m.drift = -m.drift;
    const next = angle + (m.drift * 1.15) / radius;
    this.go(m, {
      x: rim.x + sin(next) * radius,
      z: rim.z - cos(next) * radius * end,
    });
    m.slow = near < 1.6 ? 0.82 : 0.52;
  }
  clearOut(m: Mind, near: number, free: boolean, held: number) {
    const { game } = this,
      { p } = m;
    const rim = this.rims[p.team];
    const { arc, width } = game.court;
    const end = sign(rim.z);
    if (free && held > 0.35 && (near < 1.6 || held > 1.4)) {
      const out = this.outlet(m, m.foes);
      if (out && out.v > 0.9 && random() < 0.4 && this.give(m, out.q)) return;
    }
    const side = min(width - 0.75, arc) + 0.2;
    const spots = [
      { x: side, z: clamp(p.z, -rim.z * 2, rim.z) },
      { x: -side, z: clamp(p.z, -rim.z * 2, rim.z) },
      ...[-2, 0, 2].map((x) => ({
        x,
        z: rim.z - end * (sqrt(arc * arc - x * x) + 0.35),
      })),
    ];
    let best = Infinity,
      next: Spot = spots[0];
    for (const s of spots) {
      const cost =
        gap(p, s) +
        1.6 * this.blocked(p, s, m.foes, gap(p, s)) -
        (m.out && gap(m.out, s) < 1 ? 0.9 : 0);
      if (cost < best) {
        best = cost;
        next = s;
      }
    }
    m.out = next;
    m.plan = "clear";
    this.go(m, next, near < 2.2, true);
  }
  blocked(from: Spot, to: Spot, foes: Spot[], reach: number) {
    const d = gap(from, to) || 1;
    const x = (to.x - from.x) / d,
      z = (to.z - from.z) / d;
    let total = 0;
    for (const q of foes) {
      const s = (q.x - from.x) * x + (q.z - from.z) * z;
      if (s < -0.15 || s > reach) continue;
      const off = abs((q.x - from.x) * z - (q.z - from.z) * x);
      total +=
        clamp((1.15 - off) / 0.8, 0, 1) *
        (1 - (0.6 * max(0, s)) / (reach + 0.5));
    }
    return total;
  }
  probeLane(m: Mind, amount: number, run: boolean) {
    const { p, foes } = m;
    const rim = this.rims[p.team];
    const { width, length, near } = this.game.court;
    const d = gap(p, rim);
    const reach = min(2.5, d);
    const aim = Math.atan2(rim.x - p.x, rim.z - p.z);
    let best = -Infinity,
      heading = aim;
    for (let k = -5; k <= 5; k++) {
      const h = aim + k * 0.27;
      const at = { x: p.x + sin(h) * reach, z: p.z + cos(h) * reach };
      const wall =
        max(0, abs(at.x) - width + 0.6) +
        max(0, at.z - length + 0.6, near + 0.6 - at.z);
      const score =
        (d - gap(at, rim)) / reach -
        1.25 * this.blocked(p, at, foes, reach + 0.3) -
        wall +
        (m.heading === null ? 0 : 0.24 * cos(h - m.heading));
      if (score > best) {
        best = score;
        heading = h;
      }
    }
    m.heading = heading;
    this.go(
      m,
      {
        x: p.x + sin(heading) * 2.5,
        z: p.z + cos(heading) * 2.5,
      },
      run,
      true,
    );
    if (amount < 1) {
      m.hard = false;
      m.slow = amount;
    }
    return best;
  }

  places(team: number) {
    const { arc, width } = this.game.court;
    const rim = this.rims[team],
      end = sign(rim.z);
    const r = arc + 0.35;
    const corner = min(width - 0.6, r);
    return [
      [0, r, 0],
      [0.74 * r, 0.68 * r, 0],
      [-0.74 * r, 0.68 * r, 0],
      [corner, 0.55, 0.25],
      [-corner, 0.55, 0.25],
      [2.5, 0.75, 1.5],
      [-2.5, 0.75, 1.5],
      [0, 4.3, 2.2],
    ].map(([x, u, cost]) => ({
      x: clamp(x, 0.6 - width, width - 0.6),
      z: rim.z - u * end,
      cost,
    }));
  }
  space(team: number) {
    const { game } = this,
      holder = this.holder!;
    const rim = this.rims[team];
    const ball =
      gap(holder, rim) > game.court.arc + 2
        ? toward(rim, holder, game.court.arc + 0.4)
        : holder;
    const free: Mind[] = [],
      taken: Spot[] = [];
    for (const q of this.teams[team]) {
      if (q === holder) continue;
      const m = this.byPlayer.get(q);
      if (!m) taken.push(q);
      else if (m.cutUntil < game.time) free.push(m);
    }
    const places = this.places(team);
    while (free.length) {
      let best = Infinity,
        pick: [Mind, Place] = [free[0], places[0]];
      for (const m of free)
        for (const s of places) {
          let cost =
            s.cost + 0.3 * gap(m.p, s) + 1.7 * max(0, 3.6 - gap(s, ball));
          for (const q of taken) cost += 2.2 * max(0, 3 - gap(s, q));
          if (m.spot && gap(m.spot, s) < 0.5) cost -= 1.1;
          if (cost < best) {
            best = cost;
            pick = [m, s];
          }
        }
      const [m, s] = pick;
      free.splice(free.indexOf(m), 1);
      taken.push(s);
      if (!m.spot || gap(m.spot, s) > 0.5)
        m.spot = { x: s.x + between(-0.4, 0.4), z: s.z + between(-0.25, 0.25) };
    }
  }
  support(m: Mind) {
    const { game } = this,
      { p } = m,
      holder = this.holder!;
    const team = p.team,
      rim = this.rims[team],
      { arc } = game.court;
    if (game.time >= this.nextSpots[team]) {
      this.nextSpots[team] = game.time + between(0.7, 1.3);
      this.space(team);
    }
    if (game.inbound?.p === holder) {
      const mates = this.order(team, holder).filter((q) => q !== holder);
      if (mates.find((q) => this.byPlayer.has(q)) === p) {
        const spot = this.outletSpot(p, holder);
        return this.go(m, spot, gap(p, spot) > 3);
      }
    }
    const front = { x: 0.75 * (m.cutSide ?? 1), z: rim.z - 0.9 * sign(rim.z) };
    if (game.time < m.cutUntil) {
      if (gap(p, front) < 0.9) m.cutUntil = 0;
      else {
        m.spot = null;
        return this.go(m, front, true, true);
      }
    }
    if (!m.spot) {
      this.nextSpots[team] = 0;
      this.space(team);
    }
    const set = gap(holder, rim) < arc + 2 && !game.clear;
    const driving = this.byPlayer.get(holder)?.plan === "drive";
    const [near, guard] = this.nearest(m.foes, p);
    if (
      set &&
      !driving &&
      game.time > this.nextCut[team] &&
      game.time > m.nextCut &&
      gap(p, rim) > 3.4
    ) {
      const overplayed =
        guard && near < 1.7 && gap(guard, rim) > gap(p, rim) - 0.45;
      const lost = near > 2.6 && this.blocked(p, rim, m.foes, 3.5) < 0.35;
      const crowded = this.teams[team].some(
        (q) => q !== p && gap(q, rim) < 2.6,
      );
      if (!crowded && random() < (overplayed ? 0.4 : lost ? 0.16 : 0.035)) {
        m.cutUntil = game.time + 2;
        m.cutSide = sign(holder.x - p.x) || 1;
        m.nextCut = game.time + between(4, 8);
        this.nextCut[team] = game.time + between(1.8, 3.5);
        return this.go(m, front, true, true);
      }
    }
    let goal = m.spot!;
    if (set && near < 1.4 && guard && !driving && gap(p, goal) < 0.7) {
      const away = toward(p, guard, -0.9);
      goal = { x: goal.x * 0.6 + away.x * 0.4, z: goal.z * 0.6 + away.z * 0.4 };
    }
    this.go(m, goal, gap(p, goal) > 3.2 || (driving && gap(p, goal) > 1.5));
  }

  assign() {
    const { game, holder } = this;
    const offense =
      holder?.team ?? (this.shot?.scored ? 1 - game.side : game.side);
    const rim = this.rims[offense];
    const attackers = this.teams[offense].slice();
    const defenders = this.teams[1 - offense].slice();
    const old = this.marks;
    this.marks = new Map();
    const set = (q: Athlete, o: Athlete) => {
      this.marks.set(q, o);
      defenders.splice(defenders.indexOf(q), 1);
      attackers.splice(attackers.indexOf(o), 1);
    };
    if (holder && defenders.length) {
      const stop = toward(holder, rim, min(1.3, gap(holder, rim)));
      const mine = defenders.find((q) => old.get(q) === holder);
      const cost = (q: Athlete) =>
        gap(q, stop) + (gap(q, rim) > gap(holder, rim) + 0.2 ? 1.1 : 0);
      let best = mine ?? defenders[0];
      for (const q of defenders)
        if (cost(q) + (best === mine ? 1.15 : 0) < cost(best)) best = q;
      set(best, holder);
    }
    while (defenders.length && attackers.length) {
      let best = Infinity,
        pick: [Athlete, Athlete] = [defenders[0], attackers[0]];
      for (const q of defenders)
        for (const o of attackers) {
          const cost = gap(q, toward(o, rim, 1)) - (old.get(q) === o ? 1.6 : 0);
          if (cost < best) {
            best = cost;
            pick = [q, o];
          }
        }
      set(...pick);
    }
  }
  guard(m: Mind, mark: Athlete, offense: number) {
    const { game, holder } = this,
      { p } = m;
    const rim = this.rims[offense];
    const seen = this.look(m)[game.players.indexOf(mark)];
    const lead = m.reaction + 0.16;
    const at = { x: seen.x + seen.vx * lead, z: seen.z + seen.vz * lead };
    const d = gap(at, rim);
    const on = mark === holder;
    const deep = game.court.arc + 3.5;
    const closing =
      (seen.vx * (rim.x - at.x) + seen.vz * (rim.z - at.z)) / (d || 1);
    const room = clamp(0.4 * (d - 1.6), 0.55, 1.2 + 0.45 * max(0, closing));
    if (d > deep && !(on && closing > 4 && gap(p, at) < 5)) {
      const back = toward(rim, at, deep - (on ? 2.4 : 4));
      return this.go(m, back, gap(p, back) > 2.4);
    }
    if (!on) {
      const ball = holder ?? mark;
      if (holder && this.helper(p, offense) === p)
        return this.go(m, toward(rim, holder, 1.25), true);
      const far = clamp((gap(mark, ball) - 3) / 6, 0, 1);
      const sag = clamp(0.9 + 0.2 * d * (0.5 + far), 0.8, 2.6);
      const goal = toward(at, rim, min(sag, d * 0.7));
      const pull = 0.1 + 0.14 * far;
      goal.x += (ball.x - goal.x) * pull * 0.6;
      goal.z += (ball.z - goal.z) * pull * 0.35;
      const off = gap(p, goal);
      this.go(m, goal, off > 1.6 || (off > 0.9 && pace(seen) > 3.2));
      return;
    }
    const { arc } = game.court;
    const speed = pace(seen);
    let space =
      d > arc + 2.2 || game.clear
        ? 2.1
        : d > arc - 0.5
          ? 1.8 + m.cushion
          : d > 3.2
            ? 1.5 + m.cushion
            : 1.05;
    if (seen.clip === "hold") space = min(space, 1.05);
    if (speed > 3) space += 0.3;
    const goal = toward(at, rim, min(space, max(0.4, d - 0.35)));
    const off = gap(p, goal);
    const front = gap(p, rim) < d - 0.7 && this.blocked(at, rim, [p], d) > 0.55;
    if (closing > (d > 4 ? 1.1 : 2.4) && front)
      return this.go(m, toward(at, rim, room), true, true);
    if (closing > 2.6 && d > 1.2) {
      const block = this.cutOff(p, at, rim, speed, d);
      return this.go(m, block, true, gap(p, block) > 0.5);
    }
    const beaten = gap(p, rim) > d + 0.1;
    this.go(m, goal, beaten || off > 1.1 || (off > 0.4 && speed > 2.4));
  }
  cutOff(p: Athlete, at: Spot, rim: Spot, speed: number, d: number) {
    let block = at;
    for (let t = 0.1; t < 1.2; t += 0.1) {
      const along = min(speed * t, d - 0.9);
      block = toward(at, rim, along + 0.55);
      if (gap(p, block) < 5.5 * t - 0.05 || along >= d - 0.95) break;
    }
    return block;
  }
  helper(p: Athlete, offense: number) {
    const { game } = this,
      holder = this.holder!;
    const rim = this.rims[offense];
    const d = gap(holder, rim);
    const closing =
      (holder.vx * (rim.x - holder.x) + holder.vz * (rim.z - holder.z)) /
      (d || 1);
    if (game.owner !== holder || d > 5.6 || closing < 2) return null;
    let found: Athlete | null = null,
      best = 3.6;
    for (const [q, o] of this.marks) {
      if (o === holder) {
        if (gap(q, rim) < d - 0.45 && this.blocked(holder, rim, [q], d) > 0.4)
          return null;
        continue;
      }
      if (q.team !== p.team) continue;
      const far = gap(q, toward(rim, holder, 1.25));
      if (far < best) {
        best = far;
        found = q;
      }
    }
    return found;
  }
  defend(m: Mind) {
    const { game } = this,
      { p } = m,
      holder = this.holder!;
    const mark = this.marks.get(p) ?? holder;
    this.guard(m, mark, holder.team);
    const i = game.players.indexOf(holder);
    const seen = this.look(m)[i];
    const near = gap(p, seen);
    if (seen.mode === "shot" && tracks[seen.clip].release && near < 3.6) {
      this.challenge(m, seen, near);
      return;
    }
    if (mark !== holder || game.owner !== holder || p.mode) return;
    if (seen.mode === "handle" && seen.seq !== m.seen && near < 2.6) {
      m.seen = seen.seq;
      if (random() < m.bite) m.frozen = game.time + between(0.12, 0.34);
    }
    const front =
      gap(p, this.rims[holder.team]) < gap(seen, this.rims[holder.team]);
    if (
      game.time > p.rest &&
      near < 1.45 &&
      seen.mode !== "receive" &&
      seen.clip !== "hold" &&
      random() < 0.34 * m.gamble * (front ? 0.7 : 1) &&
      this.exposed(p)
    )
      game.input(p.id, "reach");
  }
  exposed(p: Athlete) {
    const { ball } = this;
    const c = cos(p.angle),
      s = sin(p.angle);
    const side = (ball.x - p.x) * c - (ball.z - p.z) * s > 0 ? "L" : "R";
    return swipes[side].some(([t, x, y, z]) => {
      const b = this.predict(t);
      return (
        hypot(
          p.x + c * x + s * z - b.x + 0.1 * normal(),
          y - b.y + 0.1 * normal(),
          p.z + c * z - s * x - b.z + 0.1 * normal(),
        ) < 0.33
      );
    });
  }
  challenge(m: Mind, seen: Seen, near: number) {
    const { game } = this,
      { p } = m;
    const left = releaseTracks[seen.clip].release - seen.t - m.reaction;
    const rim = this.rims[1 - p.team];
    if (!jumpers.has(seen.clip))
      this.go(m, toward(rim, seen, min(0.9, gap(seen, rim) * 0.6)), true);
    else if (near > 1.45) this.go(m, toward(seen, rim, 1.15), near > 2.7);
    else m.goal = null;
    if (
      p.mode ||
      m.act ||
      game.time < p.rest ||
      left < -0.1 ||
      m.seen === seen.seq
    )
      return;
    if (near > 2.3) return;
    m.seen = seen.seq;
    const late = jumpers.has(seen.clip) ? 0.42 : 0.2;
    if (random() < late) return;
    m.act = {
      key: "jump",
      at: game.time + max(0, left - 0.45) + abs(0.07 * normal()),
      target: { x: seen.x, z: seen.z },
    };
  }

  board(m: Mind, shot: ShotInAir) {
    const { game } = this,
      { p } = m;
    m.plan = "";
    m.cutUntil = 0;
    const team = p.team;
    if (shot.scored) {
      if (game.checks) {
        m.goal = null;
        return;
      }
      if (shot.from.team === team) {
        const mark = this.marks.get(p);
        if (mark) return this.guard(m, mark, 1 - team);
        return this.go(m, toward(this.rims[1 - team], p, 3), true);
      }
      const first = this.order(team, game.ball)[0] === p;
      if (first) return this.go(m, game.ball);
      const rim = this.rims[team];
      const places = this.places(team);
      const spot = places[(p.number * 2 + 1) % 5];
      return this.go(m, spot, gap(p, rim) > 8);
    }
    const struck =
      shot.loose || shot.flight.events.some((e) => e.time <= shot.t);
    const rim = this.rims[shot.from.team];
    const count = this.teams[team].length;
    if (!struck) {
      const defending = shot.from.team !== team;
      const rank = this.order(team, rim).indexOf(p);
      if (
        !defending &&
        !game.court.single &&
        count > 2 &&
        rank >= Math.ceil(count / 2)
      )
        return this.go(m, { x: p.x * 0.5, z: -rim.z * 0.1 }, true);
      const mark = this.marks.get(p);
      if (defending && mark && gap(mark, rim) < 4.5)
        return this.go(
          m,
          toward(mark, rim, min(0.8, gap(mark, rim) * 0.5)),
          gap(p, mark) > 1.6,
        );
      const far = { x: -sign(shot.from.x || 1), z: -sign(rim.z) };
      const spots = [
        { x: far.x * 1.2, z: rim.z + far.z * 0.9 },
        { x: -far.x * 1.1, z: rim.z + far.z * 1.1 },
        { x: 0.2, z: rim.z + far.z * 2.2 },
      ];
      return this.go(m, spots[min(rank, 2)], gap(p, rim) > 3.5);
    }
    const target = this.landing(m);
    const order = this.order(team, target);
    const rank = order.indexOf(p);
    if (rank < (count > 3 ? 2 : 1))
      return this.go(m, target, true, gap(p, target) > 0.6);
    if (gap(p, target) < 1.8) return this.go(m, toward(target, p, 1.9));
    if (shot.from.team !== team && !game.court.single) {
      const away = this.places(team)[(p.number * 2) % 5];
      return this.go(m, { x: away.x, z: away.z * 0.1 }, false);
    }
    this.go(m, toward(this.rims[1 - team], p, 4.5));
  }
  order(team: number, at: Spot) {
    return this.teams[team].slice().sort((a, b) => gap(a, at) - gap(b, at));
  }
  landing(m: Mind) {
    const { p, read } = m;
    let at = this.predict(0);
    for (let t = 0.08; t < 1.5; t += 0.08) {
      at = this.predict(t);
      if (at.y < 1.5 && gap(p, at) < 4.8 * t + 0.4) break;
    }
    return { x: at.x + read.x, z: at.z + read.z };
  }
  leap(m: Mind) {
    const { game } = this,
      { p, read } = m;
    const shot = this.shot!;
    if (p.mode || game.time < p.rest || gap(p, game.ball) > 2.4) return;
    if (!shot.loose && !shot.flight.events.some((e) => e.time <= shot.t))
      return;
    const c = cos(p.angle),
      s = sin(p.angle);
    for (const [t, x, y, z] of reaches) {
      const b = this.predict(t);
      if (b.y < 1.75) continue;
      const glide = min(t, 0.3);
      const px = p.x + p.vx * glide + c * x + s * z,
        pz = p.z + p.vz * glide + c * z - s * x;
      if (hypot(b.x + read.x - px, b.y - y, b.z + read.z - pz) > 0.34) continue;
      if (random() < 0.55) game.input(p.id, "jump");
      return;
    }
  }
}
