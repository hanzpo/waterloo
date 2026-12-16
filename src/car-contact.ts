import type { Car } from "./types.ts";
import { Matrix4, Quaternion, Vector3 } from "three";
import { clamp } from "./motion.ts";

// How a car body stands on the ground. Its height, its rise per metre
// ahead and its rise per metre to the driver's side follow from what the
// tyres, the floor and the bumpers touch. On smooth ground that is the plane
// through the four tyres. On stairs, kerbs and ledges the body has weight: it
// rests on what holds it up and falls when nothing does.
const track = 0.786;
const gravity = 18;
const up = new Vector3(0, 1, 0);
// Across and ahead, in the order of the tyre heights.
const corners = [
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, -1],
];
// Points under the bumpers and the floor between the wheels.
const floor = [
  [-0.7, 0.475],
  [0.7, 0.475],
  [-0.7, -0.475],
  [0.7, -0.475],
  [-0.6, 0.04],
  [0.6, -0.04],
  [0.6, 0.11],
  [-0.6, -0.11],
  [-0.6, 0.19],
  [0.6, -0.19],
  [0, 0],
];
const arc = [-0.92, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 0.92];

const tyre = (car: any) => car.mesh?.radius ?? 0.34;
const at = (
  body:
    | ReturnType<typeof touch>
    | {
        h: number;
        p: number;
        q: number;
        vh: number;
        vp: number;
        vq: number;
        calm: boolean;
        air: boolean;
      }
    | Next,
  a: number,
  l: number,
) => body.h + body.p * l + body.q * a;

export function tilt(angle: number, p: number, q: number) {
  const s = Math.sin(angle),
    c = Math.cos(angle);
  const normal = new Vector3(-c * q - s * p, 1, s * q - c * p).normalize();
  return new Matrix4().makeRotationFromQuaternion(
    new Quaternion().setFromUnitVectors(up, normal),
  );
}

// What lies under a car at a pose: the height each tyre would roll at, the
// steepest step at the front of a tyre, and the ground under the floor.
export function touch(
  car:
    | Car
    | {
        x: number;
        y: number;
        z: number;
        angle: number;
        length: number;
        clearance: number;
        wheelbase: number;
      },
  { x, z, angle }: { x: number; z: number; angle: number },
  dir: number,
  sample: (x: any, z: any, height: any) => any,
) {
  const s = Math.sin(angle),
    c = Math.cos(angle);
  const r = tyre(car),
    half = car.wheelbase / 2;
  const ground = (a: number, l: number) =>
    sample(x + c * a + s * l, z - s * a + c * l, car.y);
  let step = 0;
  const raw: any[] = [];
  const wheels = corners.map(([i, j]) => {
    const a = i * track,
      l = j * half;
    const middle = ground(a, l),
      ahead = ground(a, l + 0.85 * r),
      behind = ground(a, l - 0.85 * r);
    raw.push(middle);
    if (Math.abs(ahead + behind - 2 * middle) < 0.02) return middle;
    const near = ground(a, l + dir * 0.42 * r);
    step = Math.max(step, near - middle, (dir > 0 ? ahead : behind) - near);
    let top = middle;
    for (const k of arc)
      top = Math.max(
        top,
        ground(a, l + k * r) - r * (1 - Math.sqrt(1 - k * k)),
      );
    return top;
  });
  const [lf, rf, lr, rr] = wheels;
  return {
    half,
    wheels,
    raw,
    step,
    under: floor.map(([a, l]) => ground(a, l * car.length)),
    h: (lf + rf + lr + rr) / 4,
    p: (lf + rf - lr - rr) / (4 * half),
    q: (rf + rr - lf - lr) / (4 * track),
    warp: Math.abs(lf + rr - lr - rf) / 4,
  };
}
const grade = (on: ReturnType<typeof touch>) => Math.hypot(on.p, on.q);

// The body as it was left, or freshly set on its tyres after the car was
// placed somewhere else.
export function stance(car: Car, sample: (x: any, z: any, height: any) => any) {
  const { body } = car;
  if (
    body &&
    body.x === car.x &&
    body.y === car.y &&
    body.z === car.z &&
    body.angle === car.angle
  )
    return body;
  const on = touch(car, car, 1, sample);
  const set = {
    ...on,
    bed: on.h,
    grade: grade(on),
    vh: 0,
    vp: 0,
    vq: 0,
    calm: true,
    air: false,
  };
  const n = car.slope?.elements;
  if (!n) return set;
  // A car that was left on steps starts from the way it was standing.
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const h = car.y - car.clearance,
    p = -(n[4] * s + n[6] * c) / n[5],
    q = -(n[4] * c - n[6] * s) / n[5];
  const off = Math.abs(h - on.h) + Math.abs(p - on.p) + Math.abs(q - on.q);
  return off < 0.05 || Math.abs(h - on.h) > 0.6
    ? set
    : { ...set, h, p, q, calm: false };
}

const sinks = (
  car:
    | Car
    | {
        x: number;
        y: number;
        z: number;
        angle: number;
        length: number;
        clearance: number;
        wheelbase: number;
      },
  body: ReturnType<typeof touch>,
  on: ReturnType<typeof touch>,
  slack: number,
) => {
  const lift = 0.5 * tyre(car) - slack;
  return floor.some(
    ([a, l], i) => on.under[i] > at(body, a, l * car.length) + lift,
  );
};
const even = (
  body: ReturnType<typeof touch>,
  on: ReturnType<typeof touch>,
  slack: number,
) =>
  corners.every(
    ([i, j], k) =>
      Math.abs(on.wheels[k] - at(body, i * track, j * on.half)) < slack,
  );

// How far the ground at a pose is past what the car can climb, coming from
// where its body is now. The car can be there when this is zero.
export function excess(
  car: Car,
  body: any,
  on: ReturnType<typeof touch>,
  roll: number,
) {
  const r = tyre(car);
  const reach = 0.75 * r + 0.04;
  let most = on.step - reach;
  for (const [k, [i, j]] of corners.entries())
    most = Math.max(
      most,
      on.raw[k] - at(body, i * track, j * on.half) - reach - 0.35 * roll,
    );
  // A bumper stops at a step that is higher than the gap under it.
  for (let i = 0; i < 4; i++) {
    const [a, l] = floor[i];
    const under = at(body, a, l * car.length) + 0.5 * r;
    most = Math.max(
      most,
      Math.min(
        on.under[i] - under - 0.08,
        on.under[i] - body.under[i] - 0.2 - 0.55 * roll,
      ),
    );
  }
  return Math.max(0, most);
}

// Where the body is after dt at a pose it can be at.
export interface Next {
  h: any;
  p: number;
  q: number;
  vh?: number;
  vp?: number;
  vq?: number;
  calm?: boolean;
  air?: boolean;
}

export function settle(
  car:
    | Car
    | {
        x: number;
        y: number;
        z: number;
        angle: number;
        length: number;
        clearance: number;
        wheelbase: number;
      },
  body: any,
  pose: {
    x: number;
    z: number;
    angle: number;
    blocked?: boolean;
    length?: number;
    on?: ReturnType<typeof touch>;
    roll?: number;
  },
  on: ReturnType<typeof touch>,
  roll: number,
  dt: number,
  speed = 0,
) {
  const { half } = on;
  const r = tyre(car);
  const slack = 0.02 + 0.6 * roll;
  const keep = (
    next:
      | {
          h: number;
          p: number;
          q: number;
          vh: number;
          vp: number;
          vq: number;
          calm: boolean;
          air: boolean;
        }
      | Next,
  ) => {
    const y = next.h + car.clearance;
    return {
      x: pose.x,
      y,
      z: pose.z,
      angle: pose.angle,
      slope: tilt(pose.angle, next.p, next.q),
      body: {
        ...next,
        x: pose.x,
        y,
        z: pose.z,
        angle: pose.angle,
        under: on.under,
        bed: on.h,
        grade: grade(on),
        warp: on.warp,
        drop: corners.map(([i, j], k) =>
          clamp(on.wheels[k] - at(next, i * track, j * half), -0.1, 0.12),
        ),
      },
    };
  };
  const { h, p, q } = on;
  if (even(body, on, slack) && even(on, on, 0.12) && !sinks(car, on, on, 0.06))
    return keep({ h, p, q, vh: 0, vp: 0, vq: 0, calm: true, air: false });

  const next: Next = { h: body.h, p: body.p, q: body.q };
  const vh = body.vh - gravity * dt;
  next.h += vh * dt;
  next.p += body.vp * dt;
  next.q += body.vq * dt;
  const contacts: any[] = [];
  const hold = (a: number, l: number, height: number, soft: number) => {
    const gap = height - at(next, a, l);
    if (gap <= 0) return;
    const ease = 1 - Math.exp(-soft * dt);
    contacts.push([
      a,
      l,
      at(next, a, l) + Math.max(0, gap - 0.1) + Math.min(gap, 0.1) * ease,
    ]);
  };
  corners.forEach(([i, j], k) => hold(i * track, j * half, on.wheels[k], 22));
  floor.forEach(([a, l], i) =>
    hold(a, l * car.length, on.under[i] - 0.45 * r, 90),
  );
  for (let n = 0; n < 8; n++)
    for (const [a, l, height] of contacts) {
      const gap = height - at(next, a, l);
      if (gap <= 0) continue;
      const k = gap / (1 + 0.7 * l * l + 2.2 * a * a);
      next.h += k;
      next.p += k * 0.7 * l;
      next.q += k * 2.2 * a;
    }
  next.p = clamp(next.p, -1, 1);
  next.q = clamp(next.q, -0.8, 0.8);
  const held = contacts.length > 0;
  const fade = Math.exp(-(held ? 9 : 1) * dt);
  const rate = (a: number, b: number) =>
    clamp(((b - a) / dt) * fade, -2.4, 2.4);
  next.vh = (next.h - body.h) / dt;
  if (held) next.vh = Math.min(next.vh, Math.max(0, speed * next.p));
  next.vp = rate(body.p, next.p);
  next.vq = rate(body.q, next.q);
  next.calm = false;
  next.air = !held;
  return keep(next);
}

// How a car that nobody drives comes to stand at a place.
export function rest(
  car:
    | Car
    | {
        x: number;
        y: number;
        z: number;
        angle: number;
        length: number;
        clearance: number;
        wheelbase: number;
      },
  sample: (x: any, z: any, height: any) => any,
) {
  let state = stance({ ...car, body: null, slope: null! } as any, sample);
  const on = touch(car, car, 1, sample);
  const pose = { x: car.x, z: car.z, angle: car.angle };
  let out!: {
    x: number;
    y: any;
    z: number;
    angle: number;
    slope: Matrix4;
    body: any;
  };
  for (let i = 0; i < 90; i++) {
    out = settle(car, state, pose, on, 0, 1 / 45);
    state = out.body;
    if (state.calm) break;
  }
  return out;
}
