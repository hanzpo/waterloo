import type { Peer } from "./multiplayer.ts";
import { riding } from "./activity.ts";
import { bodyImpact } from "./crash-feel.ts";
import { atFence } from "./fence-work.ts";
import { activity, game, p } from "./game.ts";
import { closeIn, lockOn, startGesture } from "./gestures.ts";
import { accepted, funds } from "./my-account.ts";
import { delta, type Player } from "./motion.ts";
import { standUp } from "./pads.ts";
import { limpBodies } from "./ragdoll.ts";
import { holding } from "./session.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

// What the player and the people around them do to each other.
const walkers = () => game.world.group.pedestrians!;
const shownPeers = () =>
  [...game.network.peers.values()].filter(
    (o) => !o.aboard && o.pose?.root.visible,
  );

export function wave() {
  if (riding(p) || p.down) return;
  p.waving = 3.5;
  let best: Player | null = null,
    nearest = 7;
  for (const n of walkers()) {
    const dx = n.x - p.x,
      dz = n.z - p.z,
      d = Math.hypot(dx, dz);
    const facing = (dx * Math.sin(p.angle) + dz * Math.cos(p.angle)) / (d || 1);
    if (d < nearest && facing > 0.3 && Math.abs(n.y - p.y) < 1) {
      best = n;
      nearest = d;
    }
  }
  best?.greet!();
}

export function jump() {
  if (activity() !== "foot") return;
  standUp();
  if (p.jump()) tone(200, 0.08, 0.03, "triangle");
}

let hand = 1;
export function punch() {
  if (activity() !== "foot" || holding(p) || atFence()) return;
  if (!startGesture(p, "punch", hand)) return;
  const target = lockOn(p, [
    ...walkers().filter((n) => n.object?.visible),
    ...shownPeers(),
  ]);
  if (target) closeIn(p, target);
  game.network.gesture(hand);
  hand *= -1;
}

export function feed() {
  if (p.action || p.air || !p.bread) return;
  if (funds.trouble) return notify(funds.trouble);
  if (!startGesture(p, "toss", 1)) return;
  void accepted(funds.feed());
  game.flock.toss(p);
  game.network.gesture(3);
}

// Moves the player out of someone. Returns the side that was hit, or 0.
function pushFrom(o: Player | Peer, r: number) {
  if (Math.abs(o.y - p.y) > 0.9) return 0;
  const dx = p.x - o.x,
    dz = p.z - o.z,
    d = Math.hypot(dx, dz);
  // Peer positions arrive rounded to millimetres. At the same spawn both
  // clients would push in the same direction on every packet.
  if (d >= r || d < 0.001) return 0;
  p.x = o.x + (dx / d) * r;
  p.z = o.z + (dz / d) * r;
  return Math.sign(dx * Math.cos(o.angle) - dz * Math.sin(o.angle)) || 1;
}

let pressing = 0,
  shoveWait = 0;
export function separate(dt: number) {
  shoveWait = Math.max(0, shoveWait - dt);
  let leaning = false,
    touched = limpBodies.size > 0;
  const shove = (kind: string, side: number) =>
    !shoveWait && !p.action && !p.air && startGesture(p, kind, side);
  for (const n of walkers()) {
    if (n.range! > 2 || n.down || !n.object?.visible) continue;
    const side = pushFrom(n, 0.52);
    if (!side) continue;
    touched = true;
    const ahead =
      Math.cos(delta(p.angle, Math.atan2(n.x - p.x, n.z - p.z))) > 0.55;
    if (!ahead) continue;
    if (p.speed > 3 && shove("barge", side)) {
      shoveWait = 1;
      n.stumble!(side, p, 2.6, false);
      game.network.gesture(5 * side);
      tone(150, 0.09, 0.04, "triangle");
    } else if (p.speed > 0.15) leaning = true;
  }
  pressing = leaning ? pressing + dt : 0;
  if (pressing > 0.08 && shove("shove", 1)) {
    pressing = 0;
    shoveWait = 1.4;
    game.network.gesture(4);
  }
  for (const peer of game.network.peers.values())
    if (!peer.aboard && peer.pose?.root.visible && peer.state !== "down")
      touched = !!pushFrom(peer, 0.55) || touched;
  if (touched) game.world.walls.resolve(p, 0.31);
}

export function struck(knocked: boolean, speed?: number) {
  if (speed !== undefined) bodyImpact(p, speed);
  else tone(knocked ? 70 : 120, knocked ? 0.35 : 0.12, 0.06, "triangle");
  if (knocked) notify("Knocked down");
  game.early("walkers")?.alarm(p.x, p.z, 10);
}
function takeHit(
  from: { x: number; z: number },
  side: number,
  force: number,
  harm: number,
  speed?: number,
) {
  if (startGesture(p, "react", side)) game.network.gesture(2 * side);
  p.knock(from.x, from.z, force);
  struck(p.hurt(harm), speed);
}
export function hitByVehicle(
  from: { x: number; z: number },
  speed: number,
  side: number,
) {
  const now = activity();
  if (now === "board") {
    if (speed <= 4.5) return;
    p.fallOff();
    game.network.flush();
  } else if (now !== "foot") return;
  takeHit(
    from,
    side,
    1.6 + speed * 0.45,
    speed > 4.5 ? 100 : 10 + speed * 8,
    speed,
  );
}
export function hitByPedestrian(side: number, from: Player) {
  if (activity() === "foot") takeHit(from, side, 1.7, 15);
}
