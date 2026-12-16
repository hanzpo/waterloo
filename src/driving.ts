import type { Matrix4 } from "three";
import type { CarState } from "./garage.ts";
import type { WallEdge } from "./motion.ts";
import type { Car } from "./types.ts";
import type { Player, Walls } from "./motion.ts";
import { maxSteer } from "./car-layout.ts";
import { clamp, damp, groundY } from "./motion.ts";
import { excess, settle, stance, touch } from "./car-contact.ts";
import { stepY } from "./stair-steps.ts";
import { cityExtent } from "./city-extent.ts";

// Forward is local +Z, driver is on local +X. The tyre angle is in
// radians. Travel is signed and only accumulates accepted movement.
// Velocity is along the body and slide is across the rear axle.
export const topSpeed = 34;
export const reverseSpeed = 6;
export const halfWidth = 0.908;

export interface CarPoint {
  x: any;
  y: any;
  z: number;
  angle?: number;
  dark?: number;
}

export function carPoint(car: any, across: number, along: number) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  return {
    x: car.x + c * across + s * along,
    y: car.y,
    z: car.z - s * across + c * along,
  } as CarPoint;
}

export function parkCollider(walls: Walls, car: any) {
  const end = car.length * 0.5 - halfWidth;
  // On a slope one end is lower than the middle and the other is higher.
  const n = car.slope?.elements;
  const lean = n
    ? Math.abs((n[4] * Math.sin(car.angle) + n[6] * Math.cos(car.angle)) / n[5])
    : 0;
  const reach = lean > 0.1 ? lean * end : 0;
  const a = carPoint(car, 0, -end);
  const b = carPoint(car, 0, end);
  const edge = walls
    .between((car.y as number) - 0.38 - reach, (car.y as number) + 1.76 + reach)
    .add([a.x, a.z], [b.x, b.z], halfWidth);
  edge.vehicle = true;
  edge.owner = car;
  return edge;
}

export function clearRoad(
  car: Car | { x: number; z: number; angle: number; length: number },
  walls: Walls,
  skip?: any,
) {
  const end = car.length * 0.5 - halfWidth;
  // Five overlapping discs leave under 8 cm between the test envelope
  // and the straight side of the body. Keep within the 1 m cell padding.
  for (let i = -2; i <= 2; i++) {
    const probe = carPoint(car, 0, (i * end) / 2);
    const [x0, z0, x1, z1] = cityExtent;
    if (
      probe.x < x0 + halfWidth ||
      probe.x > x1 - halfWidth ||
      probe.z < z0 + halfWidth ||
      probe.z > z1 - halfWidth
    )
      return false;
    for (const s of walls.near(probe.x, probe.z))
      if (s !== skip && overlap(car, probe, s)) return false;
  }
  return true;
}

// How far the body is inside walls, over all its discs.
function sunk(
  car: Car | { x: number; z: number; angle: number; length: number },
  walls: Walls,
) {
  const end = car.length * 0.5 - halfWidth;
  let sum = 0;
  for (let i = -2; i <= 2; i++) {
    const p = carPoint(car, 0, (i * end) / 2);
    for (const s of walls.near(p.x, p.z)) sum += overlap(car, p, s)?.depth ?? 0;
  }
  return sum;
}

// A car that nothing lets out, forwards or backwards, goes back the way it
// came. `trail` has the last places it stood, about a third of a metre apart.
function backOut(
  car: Car,
  body: ReturnType<typeof touch>,
  walls: Walls,
  dt: number,
  sample: (x: any, z: any, height: any) => any,
) {
  const to = car.trail.at(-1);
  const dx = (to as any).x - car.x,
    dz = (to as any).z - car.z,
    turn = Math.atan2(
      Math.sin((to as any).angle - car.angle),
      Math.cos((to as any).angle - car.angle),
    );
  const share = Math.min(
    1,
    (1.4 * dt) / Math.max(Math.hypot(dx, dz), Math.abs(turn), 1e-6),
  );
  const pose = {
    x: car.x + dx * share,
    z: car.z + dz * share,
    angle: car.angle + turn * share,
  };
  if (share === 1) car.trail.pop();
  const on = touch(car, pose, -1, sample);
  Object.assign(car, settle(car, body, pose, on, 1.4 * dt, dt, 0));
  if (car.trail.length) return;
  const spot =
    Math.hypot(car.x - car.jam.x, car.z - car.jam.z) < 0.6 &&
    refuge(car, body, walls, sample);
  if (spot) car.trail.push(spot as any);
  else car.jam = null;
}

// The nearest level place that the car fits in.
function refuge(
  car: Car,
  body: ReturnType<typeof touch>,
  walls: Walls,
  sample: (x: any, z: any, height: any) => any,
) {
  for (let r = 1; r <= 6; r += 0.5)
    for (let i = 0; i < 12; i++)
      for (const turn of [0, 0.4, -0.4]) {
        const way = car.angle + (i * Math.PI) / 6;
        const pose = {
          ...car,
          x: car.x + r * Math.sin(way),
          z: car.z + r * Math.cos(way),
          angle: car.angle + turn,
          p: 0,
        };
        const on = touch(car, pose, 1, sample);
        pose.y = on.h + car.clearance;
        if (
          on.step < 0.1 &&
          on.warp < 0.05 &&
          Math.abs(on.h - body.h) < 0.8 &&
          clearRoad(pose, walls)
        )
          return { x: pose.x, z: pose.z, angle: pose.angle };
      }
}

// Count how long the car has pushed without success each way. Returns whether
// it is wedged.
function jammed(
  car: Car,
  body: ReturnType<typeof touch>,
  throttle: number,
  walls: Walls,
  dt: number,
  sample: (x: any, z: any, height: any) => any,
) {
  const { jam } = car;
  if (jam && Math.hypot(car.x - jam.x, car.z - jam.z) > jam.reach)
    car.jam = null;
  if (car.jam?.out) return car.trail.length > 0 && !!throttle;
  if (!throttle || (!car.stall && Math.abs(car.velocity) > 0.4)) return false;
  car.jam ??= { x: car.x, z: car.z, ahead: 0, back: 0, reach: 0.6 };
  car.jam[throttle > 0 ? "ahead" : "back"] += dt;
  if (car.jam.ahead < 0.5 || car.jam.back < 0.5) return false;
  if (!car.trail?.length) {
    const spot = refuge(car, body, walls, sample);
    if (!spot) {
      car.jam = null;
      return false;
    }
    car.trail = [spot as any];
  }
  Object.assign(car.jam, { out: true, reach: 1.6 });
  return true;
}

function follow(car: Car) {
  const last = (car.trail ??= []).at(-1);
  const far = last
    ? Math.hypot(car.x - (last as any).x, car.z - (last as any).z) +
      Math.abs(car.angle - (last as any).angle)
    : 1;
  if (far < 0.3) return;
  if (far > 3) car.trail.length = 0;
  car.trail.push({ x: car.x, z: car.z, angle: car.angle });
  if (car.trail.length > 16) car.trail.shift();
}

// Where one disc of the body meets a wall. The body has the height it has at
// the wall: on stairs the nose can be under a rail that the middle is over.
function overlap(
  car: any,
  p: { x: number; y: number; z: number },
  s: WallEdge,
) {
  const t = clamp(
    ((p.x - s.x) * s.dx + (p.z - s.z) * s.dz) /
      (s.dx * s.dx + s.dz * s.dz || 1),
    0,
    1,
  );
  const x = s.x + s.dx * t,
    z = s.z + s.dz * t;
  const dx = p.x - x,
    dz = p.z - z,
    d = Math.hypot(dx, dz);
  const depth = halfWidth + s.r - d;
  if (depth <= 0) return null;
  const y =
    car.y +
    (car.p ?? 0) *
      ((x - car.x) * Math.sin(car.angle) + (z - car.z) * Math.cos(car.angle));
  if (y > s.highY || Math.max(y, car.y) < s.lowY) return null;
  return { dx, dz, d, depth };
}

export function accessDistance(person: any, car: Car, walls: Walls) {
  const dx = person.x - car.x,
    dz = person.z - car.z;
  if (
    Math.abs(dx) > 2.8 ||
    Math.abs(dz) > 2.8 ||
    person.y - car.y > 0.75 ||
    car.y - person.y > 1.3
  )
    return Infinity;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const across = c * dx - s * dz,
    along = s * dx + c * dz;
  const side = Math.sign(across);
  const d = Math.hypot(Math.abs(across) - halfWidth, along - 0.16);
  if (Math.abs(across) < 0.74 || d > 1.44) return Infinity;
  const door = carPoint(car, side * halfWidth, 0.16);
  for (let k = 0.2; k <= 1; k += 0.2) {
    if (
      walls.blocked(
        {
          x: person.x * (1 - k) + door.x * k,
          y: person.y,
          z: person.z * (1 - k) + door.z * k,
        },
        0.1,
        car.edge!,
      )
    )
      return Infinity;
  }
  // In a tight row, prefer the doorway the character is facing over
  // one a few centimetres closer directly behind their back.
  const look =
    (door.x - person.x) * Math.sin(person.angle) +
    (door.z - person.z) * Math.cos(person.angle);
  return d - (0.42 * look) / Math.max(d, 0.1);
}

// Test the whole path out of each door. A free spot behind a fence is
// unsuitable even when it is less than a metre from the seat.
export function alight(car: Car, walls: Walls, sample = groundY) {
  for (const drop of [0.4, 1.2])
    for (const along of [0.16, -0.94]) {
      for (const side of [1, -1]) {
        for (const distance of [1.47, 1.28]) {
          const spot = carPoint(car, side * distance, along);
          spot.y = sample(spot.x, spot.z, car.y);
          if (
            spot.y - car.y > 0.4 ||
            car.y - spot.y > drop ||
            walls.blocked(spot, 0.328, car.edge!) ||
            walls.blocked(carPoint(car, side * 1.07, along), 0.205, car.edge!)
          )
            continue;
          spot.angle = car.angle + (side * Math.PI) / 2;
          return spot;
        }
      }
    }
}

// Metres a second where each gear ends, and how the pull of the engine
// falls through it. The gears set the sound and the short cut at a shift.
const gears = [0, 8.5, 14, 20, 27, 40];
const shiftTime = 0.16;
const grip = 11.4;
const drag = 97 / topSpeed ** 3;

export function engineSpeed(car: Car) {
  const speed = Math.abs(car.velocity ?? 0);
  const n = car.cog ?? 1;
  const turn = speed / gears[n];
  return clamp(Math.max(turn, 0.16 + 0.3 * (car.burn ?? 0)), 0.16, 1.05);
}
function engine(car: Car, speed: number, throttle: number, dt: number) {
  if (throttle < 0) return 3.8 * (1 - (speed / 7.5) ** 2);
  car.cog ??= 1;
  car.shifting = Math.max(0, (car.shifting ?? 0) - dt);
  if (!car.shifting) {
    if (car.cog < 5 && speed > gears[car.cog] * 0.97) {
      car.cog++;
      car.shifting = shiftTime;
    } else while (car.cog > 1 && speed < gears[car.cog - 1] * 0.82) car.cog--;
  }
  const pull = Math.min(6.9, 105 / Math.max(speed, 1)) - drag * speed * speed;
  return pull * (car.shifting ? 0.45 : 1) * (car.power ?? 1);
}

// How much of its grip a tyre uses at a slip angle. It peaks near seven
// degrees, then lets go a little and keeps sliding.
const hold = (slip: number) => Math.sin(1.42 * Math.atan(15 * slip));

// A drift that the driver holds. Space and the wheel start it, and the gas
// keeps it going. The wheel sets the angle: into the turn opens it, against
// the turn closes it and swings the car over to the other side. Returns the
// new speed along the body, rear slide and yaw.
function powerslide(
  car: Car,
  input: { x: number; y: number; brake?: boolean; locked?: boolean },
  throttle: number,
  push: number,
  dt: number,
): null | [number, number, number] {
  const h = car.wheelbase / 2;
  const across = car.slide + car.yaw * h,
    speed = Math.hypot(car.velocity, across),
    lag = Math.atan2(across, car.velocity);
  const hand = input.brake && Math.abs(input.x) > 0.2;
  const able =
    !input.locked && car.velocity > 0 && speed > 6.5 && Math.abs(lag) < 1.3;
  if (!car.drift) {
    if (!able || car.skid < 0.35 || lag * car.yaw >= 0 || Math.abs(lag) < 0.06)
      return null;
    car.turning = Math.sign(car.yaw);
  }
  let into = -clamp(input.x, -1, 1) * car.turning,
    open = -lag * car.turning;
  if (open < 0.03 && into < -0.3 && car.drift > 0.2) {
    car.turning *= -1;
    into = -into;
    open = -open;
  }
  const held = able && into > 0.15 && (throttle > 0.2 || hand);
  const fade = !able ? 4 : throttle > 0.2 && into < -0.3 ? 0.7 : 1.3;
  car.drift = clamp(car.drift + (held ? 5 : -fade) * dt, 0, 1);
  if (!car.drift) return null;
  const angle = clamp(0.08 + 0.5 * into + (hand ? 0.22 : 0), 0, 0.85);
  const curve =
    ((8.2 * clamp(open / 0.34, -1, 1) * (0.8 + 0.2 * into)) /
      Math.max(speed, 7)) *
    car.turning;
  const want = clamp(curve + 3.6 * (angle - open) * car.turning, -2.4, 2.4);
  const yaw = damp(car.yaw, want, 8, dt);
  const gain =
    push * 0.8 - 1.4 - 6.4 * Math.sin(Math.abs(open)) - (hand ? 3 : 0);
  const v = Math.max(0, speed + gain * dt),
    way = lag + (curve - (yaw + car.yaw) / 2) * dt;
  return [v * Math.cos(way), v * Math.sin(way) - yaw * h, yaw];
}

// Integrate the rear axle, then recover the body centre. Turning in
// reverse swings the nose around the rear wheels.
export interface Place2 {
  blocked: boolean;
  x: number;
  z: number;
  angle: number;
  length: number;
  on?: any;
  roll?: any;
}

export interface Place {
  on: ReturnType<typeof touch>;
  roll: number;
  x: number;
  z: number;
  angle: number;
  length: number;
  blocked?: any;
}

export interface PoseState {
  x: number;
  z: number;
  angle: number;
  length: number;
  y?: any;
  p?: any;
}

function place(
  car: Car,
  u: number,
  v: number,
  yaw: number,
  t: number,
  walls: Walls,
  sample: (x: any, z: any, height: any) => any,
  body: any,
  loose: boolean,
  shift?: { x: number; z: number } | null,
  ease?: { deep: number; high: number },
) {
  const turn = yaw * t;
  const angle = car.angle + turn;
  const mid = car.angle + turn / 2;
  const h = car.wheelbase * 0.5;
  const s = Math.sin(mid),
    c = Math.cos(mid);
  const x =
    car.x + t * (u * s + v * c) + h * (Math.sin(angle) - Math.sin(car.angle));
  const z =
    car.z + t * (u * c - v * s) + h * (Math.cos(angle) - Math.cos(car.angle));
  const pose: PoseState = {
    x: x + (shift?.x ?? 0),
    z: z + (shift?.z ?? 0),
    angle,
    length: car.length,
  };
  const roll = t * (Math.hypot(u, v) + Math.abs(yaw) * 2.5);
  const on = touch(car, pose, u < 0 ? -1 : 1, sample);
  const flying = !body.calm;
  const stand = flying ? body : on;
  pose.y = stand.h + car.clearance;
  pose.p = stand.p;
  const rising = on.h > body.bed + 1e-4;
  const grade = Math.hypot(on.p, on.q);
  if (
    (!loose &&
      rising &&
      (grade > Math.max(0.5, body.grade + 1e-6) ||
        on.warp > Math.max(0.25, body.warp + 1e-6))) ||
    excess(car, body, on, roll) > (ease?.high ?? 0) ||
    !Number.isFinite(pose.y) ||
    (ease?.deep ? sunk(pose, walls) > ease.deep : !clearRoad(pose, walls))
  )
    return { ...pose, blocked: true } as Place2;
  return { ...pose, on, roll } as Place;
}

// The outward push from every wall the body discs overlap, and the
// point of deepest contact on the body.
function impact(
  walls: Walls | { near: () => [WallEdge | null] },
  pose:
    | Car
    | {
        blocked?: boolean;
        x: number;
        z: number;
        angle: number;
        length: number;
        on?: ReturnType<typeof touch>;
        roll?: number;
      },
) {
  const end = pose.length * 0.5 - halfWidth;
  let nx = 0,
    nz = 0,
    deepest = 0,
    point!: { x: number; z: number },
    edge!: WallEdge | null;
  for (let i = -2; i <= 2; i++) {
    const p = carPoint(pose, 0, (i * end) / 2);
    for (const s of walls.near(p.x, p.z)) {
      const hit = overlap(pose, p, s!);
      if (!hit || hit.d < 1e-6) continue;
      const { dx, dz, d, depth } = hit;
      nx += (dx / d) * depth;
      nz += (dz / d) * depth;
      if (depth > deepest) {
        deepest = depth;
        edge = s;
        point = {
          x: p.x - (dx / d) * halfWidth,
          z: p.z - (dz / d) * halfWidth,
        };
      }
    }
  }
  const n = Math.hypot(nx, nz);
  return n > 1e-9 && { nx: nx / n, nz: nz / n, point, depth: deepest, edge };
}

function spring(
  car: Car,
  key: string,
  rate: string,
  target: number,
  dt: number,
) {
  (car as any)[rate] +=
    (90 * (target - (car as any)[key]) - 10.5 * (car as any)[rate]) * dt;
  (car as any)[key] = clamp(
    (car as any)[key] + (car as any)[rate] * dt,
    -0.07,
    0.07,
  );
}

// The car's own record of a knock: where on the body, which way it pushed
// in, how hard, and whether it was a scrape along the side.
export function knock(
  car: Car,
  { point, nx, nz, edge }: any,
  speed: number,
  along = 0,
) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const dx = point.x - car.x,
    dz = point.z - car.z;
  const low = Math.max(edge?.lowY ?? -Infinity, car.y),
    high = Math.min(edge?.highY ?? Infinity, car.y + 1.3);
  (car.knocks ??= []).push({
    x: c * dx - s * dz,
    y: clamp((low + high) / 2 - car.y, 0.25, 0.8),
    z: s * dx + c * dz,
    nx: c * nx - s * nz,
    nz: s * nx + c * nz,
    speed,
    along,
    other: edge?.owner,
    at: [point.x, point.z, nx, nz],
  });
}

// Something moved into the car. Ease it out by the shortest way.
function escape(car: Car, walls: Walls) {
  const hit = impact(walls, car);
  if (!hit) return;
  const step = Math.min(hit.depth + 0.004, 0.12);
  const x = car.x + hit.nx * step,
    z = car.z + hit.nz * step;
  const next = impact(walls, { ...car, x, z });
  if (next && next.depth >= hit.depth) return;
  car.x = x;
  car.z = z;
  if (car.body) {
    car.body.x = x;
    car.body.z = z;
  }
}

export function drive(
  car: Car,
  input: { x: number; y: number; brake?: boolean; locked?: boolean },
  walls: Walls,
  dt: number,
  sample = stepY,
) {
  if (car.rig !== car.mesh || car.slide === undefined)
    Object.assign(car, {
      rig: car.mesh,
      slide: 0,
      spin: 0,
      yaw: 0,
      skid: 0,
      drift: 0,
      pitch: 0,
      roll: 0,
      nod: 0,
      sway: 0,
      load: 0,
      burn: 0,
      heave: 0,
      sink: 0,
    });
  const body = stance(car, sample);
  const { air } = body;
  car.pushing = !!input.y && !input.brake;
  const throttle = air ? 0 : clamp(input.y, -1, 1);
  const start = car.velocity;
  const speed = Math.abs(start);
  const L = car.wheelbase,
    h = L / 2;
  const drift = start > 4 ? Math.atan2(car.slide, start) : 0;
  // At parking speed the front wheels can reach full lock. At road speed the
  // same input traces a wider arc. In a slide the wheels turn into it, as a
  // driver's hands do.
  const limit =
    maxSteer / (1 + 0.021 * speed * speed) + 0.07 * Math.min(1, speed / 12);
  const counter = Math.abs(drift) > 0.07 ? 0.75 * drift : 0;
  car.steer = damp(
    car.steer,
    clamp(
      -clamp(input.x, -1, 1) * limit * (1 - 0.7 * (car.drift ?? 0)) +
        counter +
        (car.bent ?? 0),
      -maxSteer,
      maxSteer,
    ),
    input.x ? 8 : 11,
    dt,
  );
  const want = Math.sign(throttle);
  car.gear ??= start < 0 ? -1 : 1;
  if (want && want !== car.gear && (speed < 0.05 || start * want > 0)) {
    car.gear = want;
    if (speed < 0.05) car.shift = 0.12;
  }
  const reversing = want !== 0 && (want !== car.gear || start * want < 0);
  car.brake = !!input.brake || reversing || car.shift > 0;
  car.shift = Math.max(0, car.shift - dt);
  // Space stops the car in a straight line. With the wheel turned it locks
  // the rear tyres and the tail comes round.
  const tail = input.locked
    ? 1
    : input.brake && speed > 3
      ? clamp(Math.abs(input.x) * 1.3 + Math.abs(drift) * 3, 0, 1)
      : 0;
  car.skid = air ? 0 : damp(car.skid, tail, tail > car.skid ? 14 : 5, dt);

  // Forces along the body, in metres a second squared.
  let push = 0,
    stop = 0;
  if (!air) {
    if (car.brake || !throttle)
      stop = Math.max(
        input.brake ? 11 * (1 - car.skid) : 0,
        reversing ? 10.5 : 0,
        0.6 + 0.055 * speed,
      );
    else push = engine(car, speed, throttle, dt) * throttle;
  }
  // Hills pull the car back or let it run on. Rolling resistance holds it
  // still on a gentle grade, and the brake holds it on any grade.
  const pull = (-6 * body.p) / Math.hypot(1, body.p);
  const hill =
    !air && !car.brake && (throttle || speed > 0.5 || Math.abs(pull) > 1.2)
      ? pull
      : 0;

  // Each axle carries half of the mass. Weight moves to the rear when the
  // car pulls away and to the front when it brakes.
  const turn = Math.tan(car.steer) / L;
  let yaw = car.yaw + car.spin;
  car.spin = 0;
  let u = start,
    v = car.slide;
  const a = yaw * dt,
    ca = Math.cos(a),
    sa = Math.sin(a);
  const side = v + yaw * h;
  const across = side * ca - u * sa;
  u = u * ca + side * sa;
  let front = across + yaw * h;
  v = across - yaw * h;
  car.burn = 0;
  const slide =
    !air && powerslide(car, input, throttle, Math.max(0, push) + hill, dt);
  const held = slide ? Math.min(1, car.drift * 3) : 0;
  if (!air) {
    const rear = clamp(0.5 + 0.012 * car.load, 0.4, 0.6);
    // The nose gives way a little before the tail, and slides along a wall
    // just after it touched one.
    car.glance = Math.max(0, (car.glance ?? 0) - dt);
    const limitF = grip * (1 - rear) * (car.glance ? 0.2 : 0.95),
      limitR = grip * rear * 1.08;
    const launch = want > 0 && !car.brake ? push * 0.62 : 0;
    const used = clamp(Math.abs(launch) / limitR, 0, 1);
    car.burn = throttle > 0.6 && speed < 7 ? clamp((used - 0.45) * 3, 0, 1) : 0;
    if (car.skid > 0.02 || input.locked) {
      const total = Math.hypot(u, v) || 1;
      const bite = Math.min(0.72 * limitR * car.skid * dt, total);
      u -= (u / total) * bite;
      v -= clamp((v / total) * 2 * bite, -Math.abs(v), Math.abs(v));
    }
    if (input.locked) {
      const total = Math.hypot(u, front) || 1;
      const bite = Math.min(0.72 * limitF * dt, total);
      u -= (u / total) * bite;
      front -= clamp(
        (front / total) * 2 * bite,
        -Math.abs(front),
        Math.abs(front),
      );
    } else {
      const cs = Math.cos(car.steer),
        sn = Math.sin(car.steer);
      const slip = front * cs - u * sn;
      const roll = Math.max(Math.abs(u * cs + front * sn), 1.5);
      const force =
        clamp(
          2 * limitF * hold(Math.atan2(Math.abs(slip), roll)) * dt,
          0,
          Math.abs(slip),
        ) * Math.sign(slip);
      front -= force * cs;
      u += force * sn * 0.5;
    }
    const free =
      Math.sqrt(Math.max(0.12, 1 - used * used)) * (1 - 0.94 * car.skid);
    const slide = Math.atan2(Math.abs(v), Math.max(Math.abs(u), 1.5));
    v -=
      clamp(2 * limitR * free * hold(slide) * dt, 0, Math.abs(v)) *
      Math.sign(v);
    u += (push + hill) * dt;
    if (stop) u = Math.sign(u) * Math.max(0, Math.abs(u) - stop * dt);
    const least = -reverseSpeed * (hill < 0 ? 1.5 : 1),
      most = topSpeed * (hill > 0 ? 1.15 : 1);
    if (u > most) u = Math.max(most, u - 6 * dt);
    if (u < least && start <= 0) u = Math.min(least, u + 8 * dt);
  }
  yaw = (front - v) / L;
  // A slide stops growing at an angle that the driver can still hold. With
  // the handbrake on at low speed the car may come all the way round.
  const over = Math.abs(drift) - 0.42;
  if (!air && over > 0 && yaw * drift < 0 && !(car.skid > 0.5 && speed < 17))
    yaw *= Math.exp(-Math.min(40, 70 * over) * dt);
  if (slide) {
    u += (slide[0] - u) * held;
    v += (slide[1] - v) * held;
    yaw += (slide[2] - yaw) * held;
  }
  if (Math.abs(v) < 1e-3) v = 0;
  if (Math.abs(yaw) < 1e-4 || (!u && !v && Math.abs(yaw) < 0.05)) yaw = 0;
  const surge = (u - start) / dt;
  car.load = damp(car.load, clamp(surge, -11, 8), 9, dt);
  if (u || v || yaw || !body.calm) {
    const loose =
      (car.stall ?? 0) > 1 && (body.grade > 0.5 || body.warp > 0.25);
    let pose = place(car, u, v, yaw, dt, walls, sample, body, loose),
      stuck: {
        blocked?: boolean;
        x: number;
        z: number;
        angle: number;
        length: number;
        on?: ReturnType<typeof touch>;
        roll?: number;
      } | null = null,
      moved = 1,
      ease!: { deep: number; high: number };
    if (pose.blocked) {
      // A car that is already in a wall or a step may make any move that does
      // not take it deeper.
      const deep = sunk(car, walls),
        high = excess(car, body, touch(car, car, u < 0 ? -1 : 1, sample), 0);
      if (deep || high) {
        ease = { deep: deep && deep + 1e-4, high: high && high + 1e-4 };
        pose = place(
          car,
          u,
          v,
          yaw,
          dt,
          walls,
          sample,
          body,
          loose,
          null,
          ease,
        );
      }
    }
    if (pose.blocked) {
      let lo = 0,
        hi = 1;
      stuck = pose;
      pose = null!;
      // Slide along what the body touches. Only a move that still does not
      // fit is cut short.
      const shift = { x: 0, z: 0 };
      for (let i = 0, at = stuck; i < 2 && at.blocked; i++) {
        const hit = impact(walls, at);
        if (!hit || hit.depth > 0.25) break;
        shift.x += hit.nx * (hit.depth + 0.002);
        shift.z += hit.nz * (hit.depth + 0.002);
        at = place(car, u, v, yaw, dt, walls, sample, body, loose, shift, ease);
        if (
          !at.blocked &&
          (at.x - car.x) * (u * Math.sin(car.angle) + v * Math.cos(car.angle)) +
            (at.z - car.z) *
              (u * Math.cos(car.angle) - v * Math.sin(car.angle)) >
            0.15 * (u * u + v * v) * dt
        )
          pose = at as any;
      }
      for (let i = 0; i < 5 && (!pose || lo); i++) {
        const mid = (lo + hi) / 2;
        const test = place(
          car,
          u,
          v,
          yaw,
          dt * mid,
          walls,
          sample,
          body,
          loose,
          null,
          ease,
        );
        if (test.blocked) [hi, stuck] = [mid, test];
        else [lo, pose] = [mid, test];
      }
      moved = lo || (pose ? 1 : 0);
    }
    car.stall = throttle && (!pose || moved < 0.05) ? (car.stall ?? 0) + dt : 0;
    const fall = body.vh;
    if (pose || !body.calm) {
      const spot = pose ?? { x: car.x, z: car.z, angle: car.angle };
      const on = pose?.on ?? touch(car, spot, 1, sample);
      Object.assign(car, settle(car, body, spot, on, pose?.roll ?? 0, dt, u));
      if (pose) car.travel += u * dt * moved;
    }
    const landed = car.body ? Math.max(0, Math.min(0, car.body.vh) - fall) : 0;
    if (landed > 1.2) {
      car.sink -= landed * 0.4;
      if (landed > 5)
        knock(car, { point: { x: car.x, z: car.z }, nx: 0, nz: 0 }, landed - 3);
    }
    if (stuck) {
      const hit = impact(walls, stuck);
      const before = u;
      const q = hit && bounce(car, [u, v, yaw], car.skid, hit);
      if (q) {
        [u, v, yaw] = q;
        car.glance = 0.3;
        car.drift = 0;
      } else if (!pose) {
        if (!hit && Math.abs(u) > 2.5) {
          // A step that the wheels cannot climb stops the car at its bumper.
          const way = Math.sign(u);
          const nose = carPoint(car, 0, (way * car.length) / 2);
          const n = {
            nx: -way * Math.sin(car.angle),
            nz: -way * Math.cos(car.angle),
          };
          knock(
            car,
            { point: nose, ...n, edge: { highY: car.y + 0.3 } },
            Math.abs(u),
          );
        }
        u = v = yaw = 0;
        car.brake = true;
        if (!car.jam?.out) escape(car, walls);
      }
      car.nod -= clamp(u - before, -9, 9) * 0.03;
    }
  } else car.stall = 0;
  if (jammed(car, body, throttle, walls, dt, sample)) {
    backOut(car, body, walls, dt, sample);
    u = v = yaw = 0;
  } else if (!car.stall) follow(car);
  car.velocity = u;
  car.slide = v;
  car.yaw = yaw;
  car.reverse = car.gear < 0;
  car.slip = air ? 0 : Math.abs(v) + Math.abs(car.skid * u) * 0.5;
  car.sink += (-150 * car.heave - 13 * car.sink) * dt;
  car.heave = clamp(car.heave + car.sink * dt, -0.09, 0.05);
  spring(car, "pitch", "nod", clamp(-0.0045 * surge, -0.04, 0.04), dt);
  spring(car, "roll", "sway", clamp(0.0042 * u * yaw, -0.045, 0.045), dt);
}

// One contact in a car's own terms: speed along the body, rear axle slide and
// yaw about the rear axle. Gripping rear tyres resist a sideways shove, so a
// glancing nose hit turns the car along the wall instead of stopping it.
function contact(
  car: Car,
  skid: number,
  point: Car | { x: number; z: number } | undefined,
) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle),
    h = car.wheelbase * 0.5;
  const lx = point!.x - car.x + h * s,
    lz = point!.z - car.z + h * c;
  const mobility = [1, 0.2 + 0.8 * skid, 1 / 4.1];
  return (x: number, z: number) => {
    const r = [s * x + c * z, c * x - s * z, lz * x - lx * z];
    return {
      r,
      k: r.reduce((sum, e, i) => sum + e * e * mobility[i], 0),
      speed: (q: number[]) => r.reduce((sum, e, i) => sum + e * q[i], 0),
      add(q: number[], j: number) {
        for (let i = 0; i < 3; i++) q[i] += j * r[i] * mobility[i];
      },
    };
  };
}

// What a wall edge stands for when another car owns it. A parked car takes
// its share of the hit and slides. One that someone else drives only lends
// its weight here: their own game moves it.
const motion = (o: any) => [o.velocity ?? o.v ?? 0, o.slide ?? 0, o.yaw ?? 0];

function bounce(
  car: Car,
  q: number[],
  skid: number,
  hit: {
    nx: number;
    nz: number;
    point: { x: number; z: number } | undefined;
    depth: number;
    edge: any;
  },
) {
  const { nx, nz, point } = hit;
  let other = hit.edge?.owner;
  const mine = contact(car, skid, point);
  const normal = mine(nx, nz);
  let closing = -normal.speed(q);
  if (other) {
    const speed = contact(
      { wheelbase: 2.75, ...other },
      1,
      point,
    )(nx, nz).speed(motion(other));
    if (closing + speed > 0) other = other.yield?.(closing + speed) ?? other;
  }
  const theirs =
    other &&
    contact({ ...other, wheelbase: other.wheelbase ?? 2.75 }, 1, point);
  const reply = theirs?.(nx, nz);
  const o = other && motion(other);
  if (reply) closing += reply.speed(o);
  if (closing <= 0) return null;
  const tx = -nz,
    tz = nx;
  const slip = Math.abs(mine(tx, tz).speed(q));
  const k = normal.k + (reply?.k ?? 0);
  const j =
    ((closing > 2.5 ? 1.16 : 1) * closing +
      (other ? 0 : 0.3 * Math.min(1, slip))) /
    k;
  normal.add(q, j);
  if (reply) reply.add(o, -j);
  const tangent = mine(tx, tz),
    drag = theirs?.(tx, tz);
  const rub = tangent.speed(q) - (drag ? drag.speed(o) : 0);
  const f = clamp(-rub / (tangent.k + (drag?.k ?? 0)), -0.3 * j, 0.3 * j);
  tangent.add(q, f);
  if (drag) drag.add(o, -f);
  q[2] = clamp(q[2], -4, 4);
  const force = closing * (other ? 0.6 : 1);
  if (other) car.met = performance.now();
  if (closing > 0.6)
    knock(
      car,
      { ...hit, edge: other ? { ...hit.edge, owner: other } : hit.edge },
      force,
      Math.abs(rub),
    );
  // Leaning on a parked car does not set it rolling.
  if (other?.shunt && (other.loose || car.pushing || closing > 0.3)) {
    [other.velocity, other.slide, other.yaw] = o;
    other.yaw = clamp(other.yaw, -4, 4);
    if (closing > 0.6)
      knock(
        other,
        { point, nx: -nx, nz: -nz, edge: { owner: car } },
        force,
        Math.abs(rub),
      );
    other.shunt();
  }
  return q;
}

// Another driver's car that ran into this one since the last step.
export function meet(car: Car, other: Car) {
  if (!other.edge || Math.abs(other.y - car.y) > 1.5) return;
  const hit = impact({ near: (): [WallEdge | null] => [other.edge] }, car);
  if (!hit) return;
  const q = [car.velocity, car.slide, car.yaw];
  const out = bounce(car, q, 1, hit);
  if (out) [car.velocity, car.slide, car.yaw] = out;
}

// The other driver's game saw the two cars touch and this one did not.
export function strike(
  car: Car,
  [x, z, nx, nz, closing]: number[],
  other: Car,
) {
  if (performance.now() - (car.met ?? -Infinity) < 700) return;
  car.met = performance.now();
  const point = { x, z };
  const normal = contact(car, 1, point)(nx, nz);
  const q = [car.velocity, car.slide ?? 0, car.yaw ?? 0];
  normal.add(q, (0.58 * closing) / normal.k);
  [car.velocity, car.slide, car.yaw] = q;
  car.yaw = clamp(car.yaw, -4, 4);
  knock(car, { point, nx, nz, edge: { owner: other } }, 0.6 * closing);
}
