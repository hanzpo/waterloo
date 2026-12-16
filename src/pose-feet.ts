import type { Player } from "./motion.ts";
import type { SceneMesh } from "./types.ts";
import { Quaternion, Vector3 } from "three";
import { damp } from "./motion.ts";
import { limbSolver } from "./pose-limbs.ts";
import { clamp } from "./scalar.ts";

// All targets are in the unrotated avatar frame. The baked clips already
// transfer heel to toe at their measured stride lengths. Constrain the ball
// of the shoe while the character changes heading, blends gaits or climbs.
interface Leg {
  hip: SceneMesh;
  knee: SceneMesh;
  ankle: SceneMesh;
  toe: SceneMesh;
  pole: Vector3;
  anchor: { x: number; z: number } | null;
  elevation: number;
  heel?: Vector3;
  tip?: Vector3;
}

export function footPlacement(
  bones: Record<string, SceneMesh>,
  p: Player,
  floor: (x: number, z: number, height?: number) => number,
) {
  const { reach } = limbSolver();
  const legs = ["L", "R"].map(
    (side, i) =>
      ({
        hip: bones["thigh_" + side],
        knee: bones["calf_" + side],
        ankle: bones["foot_" + side],
        toe: bones["toe_" + side],
        pole: new Vector3(i ? -0.095 : 0.095, 0, 1),
        anchor: null,
        elevation: 0,
      }) as Leg,
  );
  // Store the two ends of each sole relative to their actual bind joints.
  for (const leg of legs) {
    const { ankle, toe } = leg;
    const heel = ankle.getWorldPosition(new Vector3());
    const tip = toe.getWorldPosition(new Vector3());
    heel.y = 0;
    heel.z -= 0.073;
    tip.y = 0.004;
    tip.z += 0.071;
    leg.heel = ankle.worldToLocal(heel);
    leg.tip = toe.worldToLocal(tip);
  }
  const ball = new Vector3(),
    target = new Vector3(),
    probe = new Vector3(),
    orientation = new Quaternion(),
    parent = new Quaternion();
  let turnPhase = 0;
  return (
    dt: number,
    phase: number,
    stance: number,
    walk: number,
    yaw: number,
    pivot: number,
  ) => {
    const sin = Math.sin(p.angle),
      cos = Math.cos(p.angle);
    turnPhase = (turnPhase + (Math.abs(yaw) * dt) / 2.5) % 1;
    for (let i = 0; i < 2; ++i) {
      const leg = legs[i],
        { hip, knee, ankle, toe, pole } = leg;
      ankle.getWorldPosition(target);
      toe.getWorldPosition(ball);
      const wx = p.x + ball.x * cos + ball.z * sin,
        wz = p.z - ball.x * sin + ball.z * cos;
      const height = p.indoor ? 0 : floor(wx, wz, p.y) - p.y;
      // A different storey across a wall, parapet or bridge is not a step.
      leg.elevation = damp(
        leg.elevation,
        Math.abs(height) < 0.19 ? height : 0,
        21,
        dt,
      );
      const t = (phase + i * 0.5) % 1;
      if (t > 0.045 && t < stance && walk > 0.37 && pivot < 0.4) {
        if (!leg.anchor) leg.anchor = { x: wx, z: wz };
        const dx = leg.anchor.x - wx,
          dz = leg.anchor.z - wz;
        const envelope = clamp(
          Math.min((t - 0.045) * 19, (stance - t) * 11),
          0,
          1,
        );
        const lock = envelope * Math.min(1, 0.09 / (Math.hypot(dx, dz) || 1));
        target.x += (dx * cos - dz * sin) * lock;
        target.z += (dx * sin + dz * cos) * lock;
      } else leg.anchor = null;

      // During a pivot, lift and replace alternate shoes. The loaded foot
      // stays down as the other leg steps around the turning centre.
      const step = (turnPhase + i * 0.5) % 1;
      const lift = pivot * Math.max(0, Math.sin(step * 2 * Math.PI));
      let rise = leg.elevation + 0.071 * lift;
      rise += Math.max(
        0,
        -probe.copy(leg.heel!).applyMatrix4(ankle.matrixWorld).y,
        -probe.copy(leg.tip!).applyMatrix4(toe.matrixWorld).y,
        0.021 - ball.y,
      );
      if (Math.abs(rise) < 0.0005 && !leg.anchor && pivot < 0.001) continue;
      target.y += rise;
      target.z +=
        pivot *
        (i ? 1 : -1) *
        Math.sign(yaw) *
        Math.cos(step * 2 * Math.PI) *
        0.054;
      ankle.getWorldQuaternion(orientation);
      reach(hip, knee, ankle, target, pole, 1);
      knee.getWorldQuaternion(parent);
      ankle.quaternion.copy(parent.invert().multiply(orientation));
    }
  };
}
