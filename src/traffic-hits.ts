import type { Spot } from "./types.ts";
import type { Player } from "./motion.ts";

type Person = Pick<Player, "x" | "y" | "z" | "vx" | "vz" | "react" | "stumble">;

interface Body {
  width: number;
  length: number;
  y?: number | undefined;
  v: number;
}

export interface HitOptions {
  hit: (from: { x: number; z: number }, speed: number, side: number) => void;
  alarm: (x: number, z: number) => void;
  impact: (at: { x: number; z: number }, speed: number) => void;
}

// A moving vehicle that runs into someone with its front. The same person is
// not hit again for a moment.
export function roadHits({ hit, alarm, impact }: HitOptions) {
  const struck = new WeakMap<Person, number>();
  return (
    car: Body,
    pose: Spot,
    target: Person,
    who: "self" | "walker" | "peer",
  ) => {
    const s = Math.sin(pose.angle),
      c = Math.cos(pose.angle);
    const dx = target.x - pose.x,
      dz = target.z - pose.z;
    const dir = car.v < 0 ? -1 : 1;
    const along = dir * (dx * s + dz * c),
      across = dx * c - dz * s;
    if (
      Math.abs(across) > car.width / 2 + 0.32 ||
      along < 0 ||
      along > car.length / 2 + 0.35
    )
      return;
    if (Math.abs((target.y ?? 0) - (car.y ?? 0)) > 1.6) return;
    const closing =
      Math.abs(car.v) - dir * ((target.vx ?? 0) * s + (target.vz ?? 0) * c);
    if (closing < 1.3) return;
    const now = performance.now();
    if (now - (struck.get(target) ?? -1e9) < 1500) return;
    struck.set(target, now);
    const side = Math.sign(across) || 1;
    const from = { x: pose.x, z: pose.z };
    if (who === "self") hit?.(from, closing, side);
    else {
      impact?.(target, closing);
      if (who === "peer") return;
      if (closing > 4.5) target.react?.(side, 100, from, closing);
      else target.stumble?.(side, from, 2 + closing * 0.4, false);
    }
    alarm?.(target.x, target.z);
  };
}
