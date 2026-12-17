import { Matrix4, Vector3 } from "three";
import { clamp } from "./scalar.ts";
import { smoothstep } from "./ease.ts";
import { stepY } from "./stair-steps.ts";

const ankle = 0.09;
const stepTime = 0.26;
const reachDown = 0.24;
const home = { across: 0.3, along: -0.02 };

// One foot of a cyclist: on its pedal at "down" 0, on the ground at 1.
// A foot on the ground stays at x, z until it is lifted for the next step.
export interface BikeFoot {
  side: number;
  down: number;
  step: number;
  x: number;
  z: number;
  fromX: number;
  fromZ: number;
  settled: boolean;
  point: Vector3;
}
export interface Straddle {
  feet: [right: BikeFoot, left: BikeFoot];
  side: number;
  slow: boolean;
  walking: number;
  // How far the rider has moved from the saddle to stand over the frame.
  stand: number;
}

const foot = (side: number): BikeFoot => ({
  side,
  down: 0,
  step: 1,
  x: 0,
  z: 0,
  fromX: 0,
  fromZ: 0,
  settled: false,
  point: new Vector3(side * home.across, ankle, home.along),
});
export const straddle = (stopped: boolean, side: number): Straddle => {
  const feet: Straddle["feet"] = [foot(-1), foot(1)];
  if (stopped) feet[side > 0 ? 1 : 0].down = 1;
  return { feet, side, slow: stopped, walking: 0, stand: stopped ? 1 : 0 };
};

const inverse = new Matrix4();
export function stepFeet(
  s: Straddle,
  {
    x,
    z,
    heading,
    y,
    bike,
    flat,
    pace,
    yaw,
    axle,
    state,
    dt,
  }: {
    x: number;
    z: number;
    heading: number;
    y: number;
    // The bike in the frame that x and z are in.
    bike: Matrix4;
    flat: boolean;
    pace: number;
    yaw: number;
    axle: number;
    state: string;
    dt: number;
  },
) {
  const sin = Math.sin(heading),
    cos = Math.cos(heading);
  const boarding = state === "mount" || state === "dismount",
    pedalling = state === "ride";
  if (boarding) s.slow = true;
  else if (pedalling) s.slow = s.slow && pace < 0.45;
  else s.slow = pace < (s.slow ? 0.9 : 0.55);
  const moving =
    !boarding &&
    !pedalling &&
    ((Math.abs(pace) > 0.06 && pace < 0.3) || Math.abs(yaw) > 0.12);
  s.walking = s.slow && moving ? 0.4 : Math.max(0, s.walking - dt);
  const onGround = s.feet.some((f) => f.down > 0.3);
  s.stand += ((onGround ? 1 : 0) - s.stand) * (1 - Math.exp(-9 * dt));

  inverse.copy(bike).invert();
  for (const f of s.feet) {
    const other = s.feet[f.side > 0 ? 0 : 1];
    const want = s.slow && (f.side === s.side || (s.walking > 0 && !boarding));
    f.down = clamp(f.down + ((want ? 1 : -1) * dt) / reachDown, 0, 1);
    const across = f.side * home.across,
      { along } = home;
    const hx = x + across * cos + along * sin,
      hz = z - across * sin + along * cos;
    // How fast the resting place of this foot moves over the ground.
    const vx = pace * sin + yaw * (axle * cos - across * sin + along * cos),
      vz = pace * cos - yaw * (axle * sin + across * cos + along * sin);
    const speed = Math.hypot(vx, vz),
      lead = stepTime * 0.55;
    if (f.down < 1 || !f.settled) {
      f.x = hx + vx * lead;
      f.z = hz + vz * lead;
      f.step = 1;
      f.settled = f.down === 1;
    } else if (f.step >= 1) {
      const dx = hx - f.x,
        dz = hz - f.z,
        gap = Math.hypot(dx, dz);
      const behind =
        speed > 0.05
          ? (dx * vx + dz * vz) / speed > speed * stepTime * 0.5
          : gap > 0.1;
      if ((behind && other.step >= 1) || gap > 0.36) {
        f.step = 0;
        f.fromX = f.x;
        f.fromZ = f.z;
      }
    }
    if (f.step < 1) {
      f.step = Math.min(1, f.step + dt / stepTime);
      const t = smoothstep(f.step);
      f.x = f.fromX + (hx + vx * lead - f.fromX) * t;
      f.z = f.fromZ + (hz + vz * lead - f.fromZ) * t;
    }
    const ground = flat ? y : stepY(f.x, f.z, y);
    const level = Math.abs(ground - y) < 0.3 ? ground : y;
    const lift = 0.06 * Math.sin(Math.PI * f.step);
    f.point.set(f.x, level + ankle + lift, f.z).applyMatrix4(inverse);
  }
}
