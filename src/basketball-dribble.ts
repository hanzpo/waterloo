import { MathUtils, type Vector3 } from "three";
import { ballRadius } from "./basketball-flight.ts";

const { clamp, lerp, smoothstep } = MathUtils;
const gravity = 9.81;
const loss = 0.766;

// A player as the dribble sees one, in court axes.
export interface Dribbler {
  x: number;
  z: number;
  vx: number;
  vz: number;
  t: number;
  angle: number;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

export function impactSpeed(height: number, seconds: number) {
  return (height - ballRadius) / seconds + (gravity * seconds) / 2;
}

// Solve a single impulse at the end of the push. The rising ball has to
// meet the next palm after the floor absorbs some of its speed.
export function pushBall(
  player: Dribbler,
  beat: number[],
  now: number,
  rate: number,
) {
  const [down, up, ax, ay, az, bx, bz, cx, cy, cz] = beat;
  const span = (up - down) / rate;
  const elapsed = (player.t - down) / rate;
  const start = now - elapsed;
  const cos = Math.cos(player.angle),
    sin = Math.sin(player.angle);
  const speed = Math.hypot(player.vx, player.vz);
  const scale = Math.min(1, 5.65 / (speed || 1));
  const vx = player.vx * scale,
    vz = player.vz * scale;
  const x = (a: number, b: number, t: number) =>
    player.x + a * cos + b * sin + vx * (t - elapsed);
  const z = (a: number, b: number, t: number) =>
    player.z + b * cos - a * sin + vz * (t - elapsed);
  let lo = 0,
    hi = span;
  for (let i = 0; i < 12; i++) {
    const t = (lo + hi) / 2;
    if (loss * impactSpeed(ay, t) > impactSpeed(cy, span - t)) lo = t;
    else hi = t;
  }
  const hit = (lo + hi) / 2;
  const lead = hit + 0.045 * span;
  return [
    start,
    start + hit,
    start + span,
    x(ax, az, 0),
    ay,
    z(ax, az, 0),
    x(bx, bz, lead),
    z(bx, bz, lead),
    x(cx, cz, span),
    cy,
    z(cx, cz, span),
  ].map(round);
}

export function bounceAt(out: Vector3, b: number[], time: number) {
  const [start, hit, end, ax, ay, az, bx, bz, cx, cy, cz] = b;
  const down = time < hit;
  const span = down ? hit - start : end - hit;
  const u = clamp((time - (down ? start : hit)) / span, 0, 1);
  const y = down ? lerp(ay, ballRadius, u) : lerp(ballRadius, cy, u);
  return out.set(
    down ? lerp(ax, bx, u) : lerp(bx, cx, u),
    y + 0.5 * gravity * span * span * u * (1 - u),
    down ? lerp(az, bz, u) : lerp(bz, cz, u),
  );
}

// A sudden change of heading can take the next hand outside the reach
// of a free bounce. Let the player recover it over the last part of the beat.
export function followBounce(
  out: Vector3,
  point: Vector3,
  bounce: number[] | null | undefined,
  time: number,
) {
  if (!bounce || time < bounce[0] || time > bounce[2]) return;
  bounceAt(point, bounce, time);
  const w =
    smoothstep(time - bounce[0], 0, Math.min(0.095, bounce[1] - bounce[0])) *
    smoothstep(bounce[2] - time, 0, Math.min(0.14, bounce[2] - bounce[1]));
  const dx = point.x - out.x,
    dz = point.z - out.z;
  const limit = w * Math.min(1, 0.27 / (Math.hypot(dx, dz) || 1));
  out.x += dx * limit;
  out.z += dz * limit;
  out.y = lerp(out.y, point.y, w);
}
