import type { Group, Object3D } from "three";
import type { ContactLimb } from "./actor-contacts.ts";
import type { limbSolver } from "./pose-limbs.ts";
import type { Player } from "./motion.ts";
import type { Roll } from "./lime-rider.ts";
import type { SceneMesh } from "./types.ts";
import { Quaternion, Vector3 } from "three";
import { bikeLayout, bikePedal } from "./bike-model.ts";
import { besideBike, bikeOffset } from "./bike-layout.ts";
import { lerp, smoothstep } from "./ease.ts";

const across = new Vector3(1, 0, 0);
const ankle = 0.09;
// Where the ankle of the leg that goes over the saddle passes, for a rider on
// the left: the part of the mount, then across, up and along.
const swing = [
  [0, besideBike - 0.09, ankle, -0.02],
  [0.2, 0.31, 0.2, -0.34],
  [0.38, 0.2, 0.78, -0.62],
  [0.5, -0.02, 1.1, -0.56],
  [0.62, -0.24, 0.84, -0.34],
];
const landed = 0.86;

// Passes smoothly through the points, and comes to rest at both ends.
function along(keys: number[][], t: number, out: Vector3) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const slope = (k: number, axis: number) =>
    k === 0 || k === keys.length - 1
      ? 0
      : (keys[k + 1][axis] - keys[k - 1][axis]) /
        (keys[k + 1][0] - keys[k - 1][0]);
  const [a, b] = [keys[i], keys[i + 1]],
    h = b[0] - a[0],
    u = Math.min(1, Math.max(0, (t - a[0]) / h));
  const at = (axis: number) =>
    (2 * u ** 3 - 3 * u * u + 1) * a[axis] +
    (u ** 3 - 2 * u * u + u) * h * slope(i, axis) +
    (3 * u * u - 2 * u ** 3) * b[axis] +
    (u ** 3 - u * u) * h * slope(i + 1, axis);
  return out.set(at(1), at(2), at(3));
}
const bump = (t: number, from: number, to: number) =>
  Math.sin(Math.PI * Math.min(1, Math.max(0, (t - from) / (to - from))));

// Keeps a cyclist's hands on the grips and each foot on its pedal or on the
// ground, and swings a leg over the saddle to get on and off.
export function bikeRider(
  bones: Record<string, SceneMesh>,
  limbs: ContactLimb[],
  reach: ReturnType<typeof limbSolver>["reach"],
  rotate: (bone: SceneMesh, x: number, y: number, z: number) => void,
  gripBar: (
    arm: ContactLimb,
    steer: number,
    brake: number,
    w: number,
    seat: Roll["seat"],
  ) => void,
) {
  const target = new Vector3(),
    pedal = new Vector3(),
    pole = new Vector3(),
    point = new Vector3(),
    sway = new Quaternion(),
    q = new Quaternion(),
    parent = new Quaternion();
  let leg = 0,
    drop = 0;
  function measure() {
    const [{ thigh, knee, foot }] = limbs;
    thigh.getWorldPosition(target);
    bones.hips.getWorldPosition(point);
    drop = point.y - target.y;
    knee.getWorldPosition(point);
    leg =
      target.distanceTo(point) + point.distanceTo(foot.getWorldPosition(pole));
  }

  function hipsOn({ straddle }: Roll, out: Vector3) {
    const [, seat, back] = bikeLayout.saddle,
      [, cy, cz] = bikeLayout.crank,
      [, py, pz] = bikeLayout.pedals[0];
    const low = cy - Math.hypot(py, pz) + 0.075,
      reachable = Math.sqrt(
        Math.max(0, (leg * 0.97) ** 2 - (back + 0.04 - cz) ** 2),
      );
    const standing =
      ankle + Math.sqrt((leg * 0.975) ** 2 - 0.22 ** 2) + drop - 0.015;
    const { stand } = straddle!;
    return out.set(
      0,
      lerp(Math.min(seat + 0.09, low + reachable), standing, stand) +
        0.05 * Math.sin(Math.PI * stand),
      lerp(back - 0.02, -0.04, stand),
    );
  }

  function footOn(limb: ContactLimb, s: Roll, out: Vector3) {
    const { side } = limb,
      foot = s.straddle!.feet[side > 0 ? 1 : 0],
      w = smoothstep(foot.down);
    bikePedal(side, s.crank, pedal);
    pedal.y += 0.075;
    pedal.z -= 0.06;
    out.lerpVectors(pedal, foot.point, w);
    out.x += side * 0.08 * Math.sin(Math.PI * w);
    out.y += 0.05 * Math.sin(Math.PI * w);
    return out;
  }

  return (body: Group | Object3D, p: Player, s: Roll) => {
    if (!bikeLayout.ready || !s.straddle) return;
    const { straddle, seat, steer, brake, crank } = s,
      { side, stand } = straddle;
    const boarding = p.state === "mount" || p.state === "dismount",
      t = boarding ? p.ride : 1,
      hold = smoothstep(t / 0.12);
    if (p.state === "dismount") body.position.x = side * bikeOffset(t);
    if (!leg) measure();
    if (!hold) return;
    for (const limb of limbs) limb.foot.getWorldPosition(limb.sole);
    const over = boarding ? bump(t, 0.16, 0.7) : 0,
      rise = bones.hips.position.y;

    hipsOn(s, target);
    if (boarding) {
      const k = smoothstep((t - 0.3) / 0.5);
      target.x = side * bikeOffset(t - 0.08);
      target.y = lerp(rise, target.y, k) + 0.03 * over;
      target.z = lerp(-0.02, target.z, k);
    }
    if (seat) target.applyMatrix4(seat);
    target.sub(body.position);
    bones.hips.position.lerp(target, hold);

    const pushing = s.effort * (1 - stand);
    rotate(
      bones.hips,
      0.16 * over,
      -0.42 * side * over,
      -0.2 * side * over + 0.035 * Math.sin(crank) * pushing,
    );
    rotate(
      bones.spine,
      (lerp(0.3 - 0.06 * brake + 0.06 * pushing, 0.1, stand) + 0.2 * over) *
        hold,
      (0.12 * steer + 0.3 * side * over) * hold,
      0.1 * side * over,
    );
    rotate(bones.neck, -0.2 * (1 - 0.6 * stand) * hold, 0.21 * steer * hold, 0);

    for (const limb of limbs) {
      const near = limb.side === side;
      footOn(limb, s, target);
      if (boarding && near) {
        const k = smoothstep((t - 0.74) / 0.22);
        point.set(side * (besideBike + 0.09), ankle, 0);
        target.lerp(point, 1 - k);
        target.y += 0.05 * Math.sin(Math.PI * k);
      } else if (boarding && t < landed) {
        const end = [landed, side * target.x, target.y, target.z];
        along([...swing, end], t, target);
        target.x *= side;
      }
      if (seat) target.applyMatrix4(seat);
      target.lerp(limb.sole, 1 - hold);
      pole.set(limb.side * 0.2, 0.3, 1);
      if (!near) pole.x += limb.side * 0.9 * over;
      reach(limb.thigh, limb.knee, limb.foot, target, pole, 1);
      limb.knee.getWorldQuaternion(parent).invert();
      sway.setFromAxisAngle(across, near ? 0 : 0.7 * over);
      q.copy(limb.soleRotation).premultiply(sway).premultiply(parent);
      limb.foot.quaternion.slerp(q, hold);
      limb.toe.quaternion.slerp(limb.toeRotation, hold);
      const grab = boarding ? smoothstep((t - (near ? 0.02 : 0.08)) / 0.18) : 1;
      gripBar(limb, steer, brake, grab, seat);
    }
  };
}
