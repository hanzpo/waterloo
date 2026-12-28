import type { Player } from "./motion.ts";
import type { SceneMesh } from "./types.ts";
import { Quaternion, Vector2, Vector3 } from "three";
import { damp } from "./motion.ts";
import { limbSolver } from "./pose-limbs.ts";
import { smoothstep } from "./ease.ts";

// All targets are in the unrotated avatar frame. The baked clips already
// transfer heel to toe at their measured stride lengths. Constrain the ball
// of the shoe while the character changes heading, blends gaits or climbs.
interface Leg {
  hip: SceneMesh;
  knee: SceneMesh;
  ankle: SceneMesh;
  toe: SceneMesh;
  pole: Vector3;
  anchor: Vector2;
  offset: Vector2;
  pressure: number;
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
  const legs = ["L", "R"].map((side, i): Leg => ({
    hip: bones["thigh_" + side],
    knee: bones["calf_" + side],
    ankle: bones["foot_" + side],
    toe: bones["toe_" + side],
    pole: new Vector3(i ? -0.095 : 0.095, 0, 1),
    anchor: new Vector2(),
    offset: new Vector2(),
    pressure: 0,
    elevation: 0,
  }));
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
  function release() {
    for (const leg of legs) {
      leg.pressure = leg.elevation = 0;
      leg.offset.set(0, 0);
    }
  }
  function plant(
    dt: number,
    phase: number,
    stance: number,
    walk: number,
    yaw: number,
    pivot: number,
  ) {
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
      const height = floor(wx, wz, p.y) - p.y;
      // A different storey across a wall, parapet or bridge is not a step.
      leg.elevation = damp(
        leg.elevation,
        Math.abs(height) < 0.19 ? height : 0,
        21,
        dt,
      );
      const t = (phase + i * 0.5) % 1;
      if (t > 0.045 && t < stance - 0.015 && walk > 0.12 && pivot < 0.4) {
        if (leg.pressure < 1)
          leg.anchor
            .set(wx, wz)
            .addScaledVector(leg.offset, smoothstep(leg.pressure));
        leg.offset
          .set(leg.anchor.x - wx, leg.anchor.y - wz)
          .clampLength(0, 0.12);
        leg.pressure = 1;
      } else leg.pressure = Math.max(0, leg.pressure - dt * 9);
      const lock = smoothstep(leg.pressure);
      const dx = leg.offset.x * lock,
        dz = leg.offset.y * lock;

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
      if (
        Math.abs(rise) < 0.0005 &&
        Math.abs(dx) + Math.abs(dz) < 0.0005 &&
        pivot < 0.001
      )
        continue;
      target.x += dx * cos - dz * sin;
      target.z += dx * sin + dz * cos;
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
  }
  return { plant, release };
}
