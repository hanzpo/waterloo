import { MathUtils, Vector3 } from "three";
export const ballRadius = 0.119;

const gravity = 9.81,
  elasticity = 0.766;
const up = new Vector3(0, 1, 0);
const boardGap = 0.375;
const ring = 0.227;
const gauge = 0.011;

type Spot = Pick<Vector3, "x" | "z">;
export interface FlightEvent {
  time: number;
  type: string;
  speed?: number;
}
export interface Flight {
  duration: number;
  // When the ball goes through the rim. Null is a miss.
  score?: number | null;
  events: FlightEvent[];
  sample(out: Vector3, t: number): Vector3;
}

const flatDistance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

function arc(
  out: Vector3,
  from: Vector3,
  to: Vector3,
  t: number,
  duration: number,
) {
  const u = MathUtils.clamp(t / duration, 0, 1);
  out.lerpVectors(from, to, u);
  out.y += 0.5 * gravity * duration * duration * u * (1 - u);
  return out;
}

export function passDuration(type: string, d: number) {
  const speed = type === "overhead" ? 8.3 : type === "bounce" ? 8.8 : 11.4;
  return Math.max(type === "overhead" ? 0.455 : 0.26, d / speed);
}

export function passFlight(type: string, from: Vector3, to: Vector3): Flight {
  const duration = passDuration(type, flatDistance(from, to));
  if (type !== "bounce")
    return {
      duration,
      events: [],
      sample: (out, t) => arc(out, from, to, t, duration),
    };
  // Match the downward speed just before impact to the speed required
  // to reach the receiver's palms after the loss of energy at the floor.
  let lo = 0,
    hi = duration;
  const vertical = (height: number, t: number) =>
    (height - ballRadius) / t + (gravity * t) / 2;
  for (let i = 0; i < 22; i++) {
    const t = (lo + hi) / 2;
    if (elasticity * vertical(from.y, t) > vertical(to.y, duration - t)) lo = t;
    else hi = t;
  }
  const hit = (lo + hi) / 2;
  const bounce = from
    .clone()
    .lerp(to, hit / (hit + 0.855 * (duration - hit)))
    .setY(ballRadius);
  return {
    duration,
    events: [{ time: hit, type: "floor", speed: vertical(from.y, hit) }],
    sample(out, t) {
      return t < hit
        ? arc(out, from, bounce, t, hit)
        : arc(out, bounce, to, t - hit, duration - hit);
    },
  };
}

export function shotWindow(type: string, d: number) {
  return (
    MathUtils.clamp(0.047 - d * 0.0026, 0.019, 0.046) *
    (type === "pullup" ? 0.88 : 1)
  );
}

// Draw a single pair of normal deviates per attempt. A release can change
// the aim before launch, but scrubbing that same attempt never re-rolls it.
export function shotAim(
  type: string,
  from: Vector3,
  rim: Vector3,
  live: boolean,
) {
  const d = flatDistance(from, rim);
  const half = shotWindow(type, d);
  const radius = live ? Math.sqrt(-2 * Math.log(1 - Math.random())) : 0;
  const angle = live ? Math.random() * 2 * Math.PI : 0;
  const forward = rim.clone().sub(from).setY(0).normalize();
  const side = up.clone().cross(forward);
  const target = live ? 0.029 : 0;
  const spread = (0.026 + 0.0049 * d) * (type === "pullup" ? 1.16 : 1);
  return {
    half,
    offset(error: number) {
      const timing = error / half;
      const sigma = spread * (1 + 0.39 * Math.abs(timing));
      return forward
        .clone()
        .multiplyScalar(
          target + 0.076 * timing + sigma * radius * Math.sin(angle),
        )
        .addScaledVector(side, sigma * radius * Math.cos(angle));
    },
  };
}

function launch(
  type: string,
  from: Vector3,
  rim: Vector3,
  normal: Vector3,
  offset: Vector3,
  offGlass: boolean,
) {
  const aim = rim.clone().add(offset),
    d = flatDistance(from, rim);
  if (type === "dunk") {
    const duration = 0.07;
    return aim
      .sub(from)
      .divideScalar(duration)
      .addScaledVector(up, (gravity * duration) / 2);
  }
  const bank = offGlass || (type === "layup" && d < 3);
  if (bank) {
    const reach = boardGap - ballRadius;
    aim.addScaledVector(normal, reach + reach / 0.72);
  }
  const peak =
    Math.max(from.y, aim.y) +
    (bank && type === "layup" ? 0.49 : 0.6 + 0.15 * d);
  const duration =
    Math.sqrt((2 * (peak - from.y)) / gravity) +
    Math.sqrt((2 * (peak - aim.y)) / gravity);
  return aim
    .sub(from)
    .divideScalar(duration)
    .addScaledVector(up, (gravity * duration) / 2);
}

// Integrate once at release. Sampling is independent of the display rate and
// works in either direction when reviewing a take.
export function shotFlight(
  type: string,
  from: Vector3,
  rim: Vector3,
  normal: Vector3,
  offset = new Vector3(),
  offGlass = false,
  loose = false,
  deflection: Vector3 | null = null,
): Flight {
  const velocity =
    deflection?.clone() ?? launch(type, from, rim, normal, offset, offGlass);
  const right = up.clone().cross(normal);
  const p = from.clone(),
    delta = new Vector3(),
    contact = new Vector3();
  const events: FlightEvent[] = [];
  const hz = 180,
    dt = 1 / hz;
  const points = [p.clone()];
  let time = 0,
    score: number | null = null,
    landing: number | null = null;
  const hit = (
    kind: string,
    n: Vector3,
    restitution: number,
    depth: number,
  ) => {
    p.addScaledVector(n, depth);
    const approach = velocity.dot(n);
    if (approach >= 0) return;
    velocity.addScaledVector(n, -(1 + restitution) * approach);
    events.push({ time, type: kind, speed: -approach });
  };
  while (
    time < (loose ? 6 : 3.5) &&
    (loose || landing === null || time < landing + 0.48)
  ) {
    const previousY = p.y;
    time += dt;
    p.addScaledVector(velocity, dt);
    p.y -= 0.5 * gravity * dt * dt;
    velocity.y -= gravity * dt;
    delta.subVectors(p, rim);
    const depth = delta.dot(normal);
    if (
      depth > boardGap - ballRadius &&
      depth < boardGap &&
      Math.abs(delta.dot(right)) < 0.894 + ballRadius &&
      delta.y > -0.134 - ballRadius &&
      delta.y < 0.898 + ballRadius
    ) {
      hit(
        "glass",
        contact.copy(normal).negate(),
        0.72,
        depth - boardGap + ballRadius,
      );
    }
    const r = flatDistance(p, rim);
    if (
      Math.abs(delta.y) < ballRadius + gauge &&
      Math.abs(r - ring) < ballRadius + gauge
    ) {
      contact.copy(p).sub(rim).setY(0).setLength(ring).add(rim);
      contact.subVectors(p, contact);
      const gap = ballRadius + gauge - contact.length();
      if (gap > 0) hit("rim", contact.normalize(), 0.64, gap);
    }
    if (score === null && previousY >= rim.y && p.y < rim.y && r < ring) {
      score = time;
      events.push({ time, type: "net" });
      const along = velocity.y;
      velocity.multiplyScalar(0.24).setY(along * 0.86);
    }
    if (p.y < ballRadius) {
      landing ??= time;
      hit("floor", up, elasticity, ballRadius - p.y);
      velocity.x *= 0.875;
      velocity.z *= 0.875;
    }
    points.push(p.clone());
  }
  return {
    duration: time,
    score,
    events,
    sample(out, t) {
      const at = MathUtils.clamp(t * hz, 0, points.length - 1);
      const i = Math.min(points.length - 2, Math.floor(at));
      return out.lerpVectors(points[i], points[i + 1], at - i);
    },
  };
}
