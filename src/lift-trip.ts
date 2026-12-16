import type { Peer } from "./multiplayer.ts";
import { smoothstep } from "./ease.ts";
import { delta, Player } from "./motion.ts";

// Distances below are measured from the face of the landing door. The
// centre of the car moves in Y only when the landing and car leaves meet.
export function trip(
  u: number,
  v: number,
  from: number,
  to: number,
  exit = 1.41,
) {
  const align = Math.max(0.79, Math.hypot(u - 0.982, v) / 1.861);
  const shut = align + 1.441;
  const start = shut + 0.731;
  const stop = start + 1.008 + Math.abs(from - to) / 4.82;
  // Level at the landing for several fixed steps before opening.
  const unseal = stop + 0.078;
  const leave = unseal + 0.713;
  const end = leave + 1.592;
  const duration = end + 0.676;
  return {
    duration,
    stop,
    at(time: number) {
      const t = smoothstep(time / align),
        step = smoothstep((time - align) / 1.441);
      const out = smoothstep((time - leave) / 1.592);
      const turn = smoothstep((time - shut + 0.172) / 1.02);
      return {
        u: u + (0.982 - u) * t - 2.053 * step + (1.071 + exit) * out,
        v: v * (1 - t),
        y: from + (to - from) * smoothstep((time - start) / (stop - start)),
        origin: smoothstep(time / 0.676) - smoothstep((time - shut) / 0.676),
        destination:
          smoothstep((time - unseal) / 0.676) -
          smoothstep((time - end) / 0.676),
        door:
          smoothstep(time / 0.676) -
          smoothstep((time - shut) / 0.676) +
          smoothstep((time - unseal) / 0.676) -
          smoothstep((time - end) / 0.676),
        heading:
          -Math.PI * 0.5 +
          turn * Math.PI -
          smoothstep((time - leave - 0.18) / 1.962) * 1.322,
        inside:
          smoothstep((time - align + 0.275) / 1.159) -
          smoothstep((time - leave - 0.835) / 1.44),
      };
    },
  };
}

export type LiftSample = ReturnType<ReturnType<typeof trip>["at"]>;

// A lift takes a person who stands on the floor with both hands free.
export const canRide = (p: Player) =>
  !p.board &&
  !p.car &&
  !p.seated &&
  !p.tap &&
  !p.air &&
  !p.leap &&
  !p.hop &&
  !p.down;

export function walkPassenger(
  p: Player,
  dt: number,
  x: number,
  z: number,
  sample: LiftSample,
) {
  p.vx = (x - p.x) / dt;
  p.vz = (z - p.z) / dt;
  p.x = x;
  p.z = z;
  p.y = sample.y;
  p.speed = Math.hypot(p.vx, p.vz);
  p.stride += (p.speed * dt) / Player.strideLength(p.speed);
  p.time += dt;
  p.boost = Math.max(0, p.boost - dt);
  p.pushX = p.pushZ = 0;
  const focus = p.speed > 0.22 ? Math.atan2(p.vx, p.vz) : sample.heading;
  p.angle += delta(p.angle, focus) * (1 - Math.exp(-dt * 12));
  p.change(p.speed > 0.08 ? "walk" : "idle");
}

// Another player's ride runs in their own browser. Open the landing they walk
// through and carry the cabin with them, so nobody passes a shut door here.
export type Tone = (
  pitch: number,
  length: number,
  gain?: number,
  wave?: string,
) => void;
// The menu that a lift opens to ask for a floor.
export type LiftMenu = [
  open: (title: string) => void,
  button: (label: string, press: () => void, gold?: boolean) => void,
  close: () => void,
  tone: Tone,
];

export function followRiders(
  levels: (number | null)[],
  place: (peer: Peer, i: number) => [number, number],
  open: (i: number, b: number) => void,
  cabin: (height: number | null, b: number, c: number) => void,
) {
  const amount = levels.map(() => 0);
  let height: number | null = null;
  function reset() {
    for (let i = 0; i < levels.length; i++) if (amount[i]) open(i, 0);
    amount.fill(0);
    if (height !== null) cabin(null, 0, 0);
    height = null;
  }
  function follow(peers: Peer[], dt: number) {
    let y: number | null = null,
      landing = -1;
    for (const peer of peers) {
      const i = levels.findIndex((h) => Math.abs(peer.y - h!) < 0.06);
      const [u, v] = place(peer, i);
      if (u < -2.2 || u > 0.95 || Math.abs(v) > 0.6) continue;
      if (
        peer.y < Math.min(...(levels as number[])) - 0.1 ||
        peer.y > Math.max(...(levels as number[])) + 0.1
      )
        continue;
      if (u > 0.25 && (Math.abs(v) > 0.15 || peer.speed < 0.4)) continue;
      y = peer.y;
      landing = i;
    }
    if (y === null && height === null) return;
    if (y !== null) height = y;
    let widest = 0;
    for (let i = 0; i < levels.length; i++) {
      const step = dt / 0.676;
      const next =
        i === landing
          ? Math.min(1, amount[i] + step)
          : Math.max(0, amount[i] - step);
      if (next !== amount[i]) open(i, smoothstep(next));
      amount[i] = next;
      widest = Math.max(widest, next);
    }
    if (y === null && !widest) height = null;
    cabin(height, smoothstep(widest), amount.indexOf(widest));
  }
  return { follow, reset };
}

export interface LiftRide {
  from: number;
  to: number;
  path: ReturnType<typeof trip>;
  tone: Tone;
}

// A lift is free, or it carries this player. A free lift follows the rides of
// other players. `pose` draws one moment of the ride and `shut` ends it.
export function liftRide<R extends LiftRide>(
  chime: [pitch: number, length: number],
  pose: (ride: R, sample: LiftSample, p: Player, dt: number) => void,
  shut: (ride: R) => void,
  shafts: ReturnType<typeof followRiders>[],
) {
  let ride: R | null = null,
    time = 0,
    camera: LiftSample | undefined;
  function cancel() {
    if (!ride) return;
    shut(ride);
    ride = null;
    camera = undefined;
  }
  // Nobody may lie in the shaft. Put a person who goes down past the door on
  // the closer landing.
  function drop(p: Player, dt: number) {
    if (ride && camera?.inside) {
      const { state, time: since } = p;
      const { path } = ride;
      p.limp?.end();
      pose(ride, path.at(time < path.stop / 2 ? 0 : path.duration), p, dt);
      p.speed = p.vx = p.vz = 0;
      Object.assign(p, { state, time: since });
    }
    cancel();
  }
  return {
    cancel,
    start(p: Player, next: R, pitch: number, length: number) {
      for (const shaft of shafts) shaft.reset();
      ride = next;
      time = 0;
      p.speed = p.vx = p.vz = p.lean = p.waving = 0;
      p.change("idle");
      next.tone(pitch, length);
    },
    advance(p: Player, dt: number) {
      if (!ride) return;
      if (p.down) return drop(p, dt);
      const before = time;
      time += dt;
      const { path, tone } = ride;
      if (before < path.stop && time >= path.stop) tone(...chime);
      camera = path.at(time);
      pose(ride, camera, p, dt);
      if (time >= path.duration) cancel();
    },
    watch(peers: Peer[], dt: number) {
      if (!ride) for (const shaft of shafts) shaft.follow(peers, dt);
    },
    get ride() {
      return ride;
    },
    get camera() {
      return camera;
    },
  };
}
