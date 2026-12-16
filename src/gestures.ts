import type { Car } from "./types.ts";
import type { Player, Walls } from "./motion.ts";
import { gestureTiming } from "./gesture-timing.ts";

// A transient gesture has a wind-up, one contact sample and a recovery.
// Keep it separate from locomotion so the feet stay in their current stride.
export function startGesture(p: any, kind: string, side: number, delay = 0) {
  if (
    p.seated ||
    p.board ||
    p.ion ||
    p.bus ||
    p.down ||
    (kind === "punch" && (p.action || p.air)) ||
    p.action === "react"
  )
    return false;
  p.action = kind;
  p.actionTime = -delay;
  p.actionSide = side;
  p.waving = 0;
  return true;
}
export function tickGesture(p: Player, dt: number) {
  if (!p.action) return false;
  const timing = gestureTiming[p.action];
  const time = p.actionTime;
  p.actionTime += dt;
  const contact = time < timing.contact! && p.actionTime >= timing.contact!;
  const interrupted = p.board || p.seated;
  if (interrupted || p.actionTime >= timing.duration) p.action = null;
  return !interrupted && contact;
}
// Only a person on the same floor, directly in front and visible through
// the current collision layout can react. A closed moving leaf counts.
export function inReach(
  actor: Player,
  target: any,
  walls: Walls,
  reach = 1.124,
) {
  if (
    !target ||
    target.seated ||
    target.board ||
    target.ion ||
    target.bus ||
    target.down ||
    target.state === "down" ||
    Math.abs(target.y - actor.y) > 0.48
  )
    return false;
  const dx = target.x - actor.x,
    dz = target.z - actor.z;
  const d2 = dx * dx + dz * dz;
  if (d2 > reach ** 2 || d2 < 0.09 ** 2) return false;
  const si = Math.sin(actor.angle),
    co = Math.cos(actor.angle);
  const front = si * dx + co * dz;
  if (
    front <= 0 ||
    front * front < d2 * 0.54 ||
    Math.abs(dx * co - dz * si) > 0.445
  )
    return false;
  const probe = { x: 0, y: actor.y, z: 0 };
  for (let i = 1; i < 13; i++) {
    probe.x = actor.x + (dx * i) / 13;
    probe.z = actor.z + (dz * i) / 13;
    if (walls.resolve(probe, 0.052, true)) return false;
  }
  return true;
}
// The nearest visible person directly ahead, other than any `skip` rejects.
function nearestAhead(
  actor: Player,
  people: {
    x: number;
    y: number;
    z: number;
    object: { visible: boolean };
    action: string | null;
    react: () => number;
    stumble: (side: any, actor: any, strength: any) => number;
  }[],
  walls: Walls,
  skip?: (person: any) => boolean,
  reach?: number,
) {
  let d = Infinity,
    target!: {
      x: number;
      y: number;
      z: number;
      object: { visible: boolean };
      action: string | null;
      react: () => number;
      stumble: (side: any, actor: any, strength: any) => number;
    };
  for (const person of people) {
    if (
      !person.object?.visible ||
      skip?.(person) ||
      !inReach(actor, person, walls, reach)
    )
      continue;
    const dist = (actor.x - person.x) ** 2 + (actor.z - person.z) ** 2;
    if (dist < d) {
      d = dist;
      target = person;
    }
  }
  return target;
}
export function touchNearest(
  actor: any,
  people: {
    x: number;
    y: number;
    z: number;
    object: { visible: boolean };
    action: string | null;
    react: () => number;
    stumble: (side: any, actor: any, strength: any) => number;
  }[],
  walls: Walls,
) {
  const target = nearestAhead(
    actor,
    people,
    walls,
    (person: any) => person.action === "react",
    1.3,
  );
  return !!(target as any)?.react(-actor.actionSide, 25, actor);
}
// Like GTA's melee lock-on: the person a punch is meant for, the nearest
// one in a forward cone, weighted toward the middle of it.
export function lockOn(
  actor:
    | Player
    | {
        angle?: number;
        down?: number;
        state?: string;
        x: number;
        z: number;
        y: number;
      },
  people: any[],
  range = 2.4,
) {
  let best: {
      angle?: number;
      down?: number;
      state?: string;
      x: number;
      z: number;
      y: number;
    } | null = null,
    score = Infinity;
  for (const person of people) {
    if (
      person.down ||
      person.seated ||
      person.board ||
      person.car ||
      person.state === "down" ||
      person.state === "drive" ||
      Math.abs(person.y - actor.y) > 0.48
    )
      continue;
    const dx = person.x - actor.x,
      dz = person.z - actor.z,
      d = Math.hypot(dx, dz);
    if (d > range || d < 0.1) continue;
    const turn = Math.atan2(dx, dz) - actor.angle!;
    const off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    if (off > 1.05 || d + off * 1.5 >= score) continue;
    score = d + off * 1.5;
    best = person;
  }
  return best;
}
// Turn to face the target and step in to striking distance.
export function closeIn(
  actor: any,
  target: {
    angle?: number;
    down?: number;
    state?: string;
    x: number;
    z: number;
    y: number;
    vx?: any;
    vz?: any;
  },
  lead = gestureTiming.punch.contact,
) {
  const dx = target.x + (target.vx ?? 0) * lead! - actor.x,
    dz = target.z + (target.vz ?? 0) * lead! - actor.z,
    d = Math.hypot(dx, dz);
  if (d < 1e-6) return;
  actor.angle = Math.atan2(dx, dz);
  const gap = Math.min(1.6, Math.max(0, d - 0.78));
  const rate = 7 / (1 - Math.exp(-7 * lead!));
  actor.pushX = (dx / d) * gap * rate;
  actor.pushZ = (dz / d) * gap * rate;
}
// The person a shove or shoulder meets.
export function shoveNearest(
  actor: any,
  people: {
    x: number;
    y: number;
    z: number;
    object: { visible: boolean };
    action: string | null;
    react: () => number;
    stumble: (side: any, actor: any, strength: any) => number;
  }[],
  walls: Walls,
  strength: number,
  deliberate: boolean,
) {
  const target = nearestAhead(actor, people, walls);
  return !!(target as any)?.stumble?.(
    -actor.actionSide,
    actor,
    strength,
    deliberate,
  );
}
