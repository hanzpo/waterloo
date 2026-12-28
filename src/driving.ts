import { clamp } from "./scalar.ts";
import type { Struck, WallEdge, Walls } from "./motion.ts";
import type { Car, CarBody } from "./types.ts";
import { maxSteer } from "./car-layout.ts";
import { damp } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import type { Sample } from "./car-contact.ts";
import type { Matrix4 } from "three";
import { excess, settle, stance, touch } from "./car-contact.ts";
import { stepY } from "./stair-steps.ts";
import { cityExtent } from "./city-extent.ts";

// Forward is local +Z, driver is on local +X. The tyre angle is in
// radians. Travel is signed and only accumulates accepted movement.
// Velocity is along the body and slide is across the rear axle.
export const topSpeed = 34;
export const reverseSpeed = 6;
export const halfWidth = 0.908;

// Where a car or a place for one is.
interface Placed {
  x: number;
  y?: number;
  z: number;
  angle: number;
  length: number;
}
type Touch = ReturnType<typeof touch>;

interface CarPoint {
  x: number;
  y: number;
  z: number;
  angle?: number;
  dark?: number;
}

export function carPoint(
  car: { x: number; y?: number | undefined; z: number; angle: number },
  across: number,
  along: number,
) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  return {
    x: car.x + c * across + s * along,
    y: car.y!,
    z: car.z - s * across + c * along,
  } satisfies CarPoint;
}

export function parkCollider(
  walls: Walls,
  car: Placed & { y: number; slope?: Matrix4 },
) {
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
    .between(car.y - 0.38 - reach, car.y + 1.76 + reach)
    .add([a.x, a.z], [b.x, b.z], halfWidth);
  edge.vehicle = true;
  edge.owner = car as Car;
  return edge;
}

export function clearRoad(car: Placed, walls: Walls, skip?: WallEdge | null) {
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
function sunk(car: Placed, walls: Walls) {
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
  body: CarBody,
  walls: Walls,
  dt: number,
  sample: Sample,
) {
  const to = car.trail.at(-1);
  const dx = to!.x - car.x,
    dz = to!.z - car.z,
    turn = Math.atan2(
      Math.sin(to!.angle - car.angle),
      Math.cos(to!.angle - car.angle),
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
    Math.hypot(car.x - car.jam!.x, car.z - car.jam!.z) < 0.6 &&
    refuge(car, body, walls, sample);
  if (spot) car.trail.push(spot);
  else car.jam = null;
}

// The nearest level place that the car fits in.
function refuge(car: Car, body: CarBody, walls: Walls, sample: Sample) {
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
  return undefined;
}

// Count how long the car has pushed without success each way. Returns whether
// it is wedged.
function jammed(
  car: Car,
  body: CarBody,
  throttle: number,
  walls: Walls,
  dt: number,
  sample: Sample,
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
    car.trail = [spot];
  }
  Object.assign(car.jam, { out: true, reach: 1.6 });
  return true;
}

function follow(car: Car) {
  const last = (car.trail ??= []).at(-1);
  const far = last
    ? Math.hypot(car.x - last.x, car.z - last.z) +
      Math.abs(car.angle - last.angle)
    : 1;
  if (far < 0.3) return;
  if (far > 3) car.trail.length = 0;
  car.trail.push({ x: car.x, z: car.z, angle: car.angle });
  if (car.trail.length > 16) car.trail.shift();
}

// Where one disc of the body meets a wall. The body has the height it has at
// the wall: on stairs the nose can be under a rail that the middle is over.
function overlap(
  car: Placed & { p?: number },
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
    car.y! +
    (car.p ?? 0) *
      ((x - car.x) * Math.sin(car.angle) + (z - car.z) * Math.cos(car.angle));
  if (y > s.highY || Math.max(y, car.y!) < s.lowY) return null;
  return { dx, dz, d, depth };
}

export function accessDistance(
  person: { x: number; y: number; z: number; angle: number },
  car: {
    x: number;
    y?: number | undefined;
    z: number;
    angle: number;
    edge?: Car["edge"] | undefined;
  },
  walls: Walls,
  speed = 0,
) {
  const dx = person.x - car.x,
    dz = person.z - car.z;
  if (
    Math.abs(dx) > 3.6 ||
    Math.abs(dz) > 3.6 ||
    person.y - car.y! > 0.75 ||
    car.y! - person.y > 1.3
  )
    return Infinity;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const across = c * dx - s * dz,
    along = s * dx + c * dz;
  const side = Math.sign(across);
  // Let the player reach for a passing door just before it draws level.
  const lead = clamp(speed * 0.12, -1.1, 1.1);
  const gap = along - 0.16;
  const d = Math.hypot(
    Math.abs(across) - halfWidth,
    gap - clamp(gap, Math.min(0, lead), Math.max(0, lead)),
  );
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
  return (
    d -
    (0.42 * look) / Math.max(Math.hypot(Math.abs(across) - halfWidth, gap), 0.1)
  );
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
          const { x, y, z } = spot;
          return { x, y, z, angle: car.angle + (side * Math.PI) / 2 };
        }
      }
    }
  return undefined;
}

// The motion of a car that stands still.
export const atRest = {
  slide: 0,
  spin: 0,
  yaw: 0,
  skid: 0,
  slip: 0,
  drift: 0,
  stall: 0,
  glance: 0,
  pitch: 0,
  roll: 0,
  nod: 0,
  sway: 0,
  load: 0,
  burn: 0,
  heave: 0,
  sink: 0,
};

// Metres a second where each gear ends, and how the pull of the engine
// falls through it. The gears set the sound and the short cut at a shift.
const standardGears = [0, 8.5, 14, 20, 27, 40];
const shiftTime = 0.16;
const grip = 11.4;
const drag = 97 / topSpeed ** 3;
// A tuned engine also raises the top speed a little.
const reach = (car: Car) => Math.cbrt(car.tune ?? 1);

export function engineSpeed(car: Car) {
  const speed = Math.abs(car.velocity ?? 0);
  if (car.spec?.layout === "electric")
    return clamp(speed / car.spec.limit, 0, 1);
  const gears = car.spec?.gears ?? standardGears;
  const n = car.cog ?? 1;
  const turn = speed / gears[n];
  return clamp(Math.max(turn, 0.16 + 0.3 * (car.burn ?? 0)), 0.16, 1.05);
}
export function changeGear(car: Car, speed: number, dt: number) {
  const gears = car.spec?.gears ?? standardGears;
  car.cog ??= 1;
  car.shifting = Math.max(0, (car.shifting ?? 0) - dt);
  if (!car.shifting) {
    if (car.cog < gears.length - 1 && speed > gears[car.cog] * 0.97) {
      car.cog++;
      car.shifting = car.spec?.shift ?? shiftTime;
    } else while (car.cog > 1 && speed < gears[car.cog - 1] * 0.82) car.cog--;
  }
}
function engine(car: Car, speed: number, throttle: number, dt: number) {
  if (throttle < 0) return 3.8 * (1 - (speed / 7.5) ** 2);
  changeGear(car, speed, dt);
  const spec = car.spec;
  if (spec) {
    const torque = Math.min(spec.launch, spec.power / Math.max(speed, 1));
    const taper = clamp((spec.limit * reach(car) - speed) / 3, 0, 1);
    const cut = car.shifting ? (spec.layout === "supercar" ? 0.68 : 0.45) : 1;
    return (
      (torque - spec.drag * speed * speed) *
      taper *
      cut *
      (car.power ?? 1) *
      (car.tune ?? 1)
    );
  }
  const pull = Math.min(6.9, 105 / Math.max(speed, 1)) - drag * speed * speed;
  return pull * (car.shifting ? 0.45 : 1) * (car.power ?? 1) * (car.tune ?? 1);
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
  input: Pedals,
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

// A place that a car tries. Without contacts it does not fit there.
interface Place extends Placed {
  p?: number;
  blocked?: boolean;
  on?: Touch;
  roll?: number;
}

// Integrate the rear axle, then recover the body centre. Turning in
// reverse swings the nose around the rear wheels.
function place(
  car: Car,
  u: number,
  v: number,
  yaw: number,
  t: number,
  walls: Walls,
  sample: Sample,
  body: CarBody,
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
  const pose: Place = {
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
    return { ...pose, blocked: true } satisfies Place;
  return { ...pose, on, roll } satisfies Place;
}

// The outward push from every wall the body discs overlap, and the
// point of deepest contact on the body.
function impact(walls: Walls | { near: () => [WallEdge | null] }, pose: Place) {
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
  key: "pitch" | "roll",
  rate: "nod" | "sway",
  target: number,
  dt: number,
) {
  car[rate] += (90 * (target - car[key]) - 10.5 * car[rate]) * dt;
  car[key] = clamp(car[key] + car[rate] * dt, -0.07, 0.07);
}

interface Hit {
  point: { x: number; z: number };
  nx: number;
  nz: number;
  edge?:
    | { lowY?: number; highY?: number; owner?: Struck | undefined }
    | null
    | undefined;
}

// The car's own record of a knock: where on the body, which way it pushed
// in, how hard, and whether it was a scrape along the side.
export function knock(
  car: Car,
  { point, nx, nz, edge }: Hit,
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

interface Pedals {
  x: number;
  y: number;
  brake?: boolean;
  locked?: boolean;
}

// The velocity of the car in the step at hand: speed along the body, rear
// axle slide and yaw. `force` has what acts along the body, in metres a second
// squared. Every step fills both again.
const flow = { u: 0, v: 0, yaw: 0 };
const force = { push: 0, stop: 0, hill: 0 };
const setFlow = (u: number, v: number, yaw: number) => {
  flow.u = u;
  flow.v = v;
  flow.yaw = yaw;
};

// At parking speed the front wheels can reach full lock. At road speed the
// same input traces a wider arc. In a slide the wheels turn into it, as a
// driver's hands do.
function steer(car: Car, hand: number, drift: number, dt: number) {
  const speed = Math.abs(car.velocity);
  const limit =
    maxSteer / (1 + 0.021 * speed * speed) + 0.07 * Math.min(1, speed / 12);
  const counter = Math.abs(drift) > 0.07 ? 0.75 * drift : 0;
  car.steer = damp(
    car.steer,
    clamp(
      -clamp(hand, -1, 1) * limit * (1 - 0.7 * (car.drift ?? 0)) +
        counter +
        (car.bent ?? 0),
      -maxSteer,
      maxSteer,
    ),
    (car.spec?.steering ?? 8) + (hand ? 0 : 3),
    dt,
  );
}

// Change between forward and reverse when the car is slow enough. Returns
// whether the driver brakes to go the other way.
function changeDirection(car: Car, want: number, brake: boolean, dt: number) {
  const { velocity } = car,
    speed = Math.abs(velocity);
  car.gear ??= velocity < 0 ? -1 : 1;
  if (want && want !== car.gear && (speed < 0.05 || velocity * want > 0)) {
    car.gear = want;
    if (speed < 0.05) car.shift = 0.12;
  }
  const reversing = want !== 0 && (want !== car.gear || velocity * want < 0);
  car.brake = brake || reversing || car.shift > 0;
  car.shift = Math.max(0, car.shift - dt);
  return reversing;
}

// Space stops the car in a straight line. With the wheel turned it locks
// the rear tyres and the tail comes round.
function lockRear(
  car: Car,
  input: Pedals,
  drift: number,
  air: boolean,
  dt: number,
) {
  const tail = input.locked
    ? 1
    : input.brake && Math.abs(car.velocity) > 3
      ? clamp(Math.abs(input.x) * 1.3 + Math.abs(drift) * 3, 0, 1)
      : 0;
  car.skid = air ? 0 : damp(car.skid, tail, tail > car.skid ? 14 : 5, dt);
}

function setForce(
  car: Car,
  body: CarBody,
  throttle: number,
  brake: boolean,
  reversing: boolean,
  dt: number,
) {
  force.push = force.stop = force.hill = 0;
  if (body.air) return;
  const speed = Math.abs(car.velocity);
  const regen = car.spec?.layout === "electric" && !throttle && !car.brake;
  if (car.brake || !throttle)
    force.stop = Math.max(
      brake ? (car.spec?.brake ?? 11) * (1 - car.skid) : 0,
      reversing ? (car.spec?.brake ?? 10.5) : 0,
      regen ? Math.min(2.65, 0.92 * speed) : 0,
      0.6 + 0.055 * speed,
    );
  else force.push = engine(car, speed, throttle, dt) * throttle;
  // Hills pull the car back or let it run on. Rolling resistance holds it
  // still on a gentle grade, and the brake holds it on any grade.
  const pull = (-6 * body.p) / Math.hypot(1, body.p);
  if (!car.brake && (throttle || speed > 0.5 || Math.abs(pull) > 1.2))
    force.hill = pull;
  if (regen && speed > 1.7) car.brake = true;
}

// Turn the velocity into the axes that the body has after this step. Returns
// the sideways speed of the front axle.
function turnFrame(car: Car, dt: number) {
  const yaw = car.yaw + car.spin,
    h = car.wheelbase / 2;
  car.spin = 0;
  const a = yaw * dt,
    ca = Math.cos(a),
    sa = Math.sin(a);
  const side = car.slide + yaw * h;
  const across = side * ca - car.velocity * sa;
  setFlow(car.velocity * ca + side * sa, across - yaw * h, yaw);
  return across + yaw * h;
}

// What the four tyres do to the velocity. Takes and returns the sideways
// speed of the front axle.
function rollTyres(
  car: Car,
  input: Pedals,
  throttle: number,
  front: number,
  dt: number,
) {
  const start = car.velocity;
  const { stop, hill } = force;
  let push = force.push;
  let { u, v } = flow;
  const spec = car.spec;
  const rear = clamp(
    (spec?.rear ?? 0.5) + 0.012 * car.load * (spec?.lean ?? 1),
    0.4,
    spec ? 0.66 : 0.6,
  );
  // The nose gives way a little before the tail, and slides along a wall
  // just after it touched one.
  car.glance = Math.max(0, (car.glance ?? 0) - dt);
  const traction = spec?.grip ?? grip;
  const limitF = traction * (1 - rear) * (car.glance ? 0.2 : 0.95),
    limitR = traction * rear * 1.08;
  let bias = spec?.drive ?? 0.62;
  if (spec && push > 0 && car.skid < 0.02) {
    // A tight turn needs some of the front tyres' grip to steer. The AWD
    // cars can shift torque to the rear as the lateral demand rises.
    const demand = Math.min(
      1,
      (Math.abs(car.steer) * u * u) / (car.wheelbase * traction),
    );
    bias += (1 - bias) * 0.45 * demand;
    push *= 1 - 0.28 * demand * demand;
    if (spec.drive === 1) {
      const slip = Math.abs(v) / Math.max(4, Math.abs(u));
      push *= 1 - 0.68 * clamp((slip - 0.09) / 0.18, 0, 1);
    }
  }
  const launch = throttle > 0 && !car.brake ? Math.abs(push) : 0;
  const used = clamp((launch * bias) / limitR, 0, 1);
  const frontUse = spec ? (launch * (1 - bias)) / limitF : 0;
  car.burn =
    throttle > 0.6 && Math.abs(start) < 7
      ? clamp((used - (spec ? 0.81 : 0.45)) * 3, 0, 1)
      : 0;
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
    const turn =
      clamp(
        2 *
          limitF *
          Math.sqrt(Math.max(0.12, 1 - frontUse * frontUse)) *
          hold(Math.atan2(Math.abs(slip), roll)) *
          dt,
        0,
        Math.abs(slip),
      ) * Math.sign(slip);
    front -= turn * cs;
    u += turn * sn * 0.5;
  }
  const free =
    Math.sqrt(Math.max(0.12, 1 - used * used)) * (1 - 0.94 * car.skid);
  const slide = Math.atan2(Math.abs(v), Math.max(Math.abs(u), 1.5));
  v -=
    clamp(2 * limitR * free * hold(slide) * dt, 0, Math.abs(v)) * Math.sign(v);
  u += (push + hill) * dt;
  if (stop) u = Math.sign(u) * Math.max(0, Math.abs(u) - stop * dt);
  const least = -reverseSpeed * (hill < 0 ? 1.5 : 1),
    most = spec
      ? spec.limit * reach(car) + (hill > 0 ? 1 : 0)
      : topSpeed * reach(car) * (hill > 0 ? 1.15 : 1);
  if (u > most) u = Math.max(most, u - 6 * dt);
  if (u < least && start <= 0) u = Math.min(least, u + 8 * dt);
  flow.u = u;
  flow.v = v;
  return front;
}

// Fill `flow` with the velocity that the driver, the hill and the tyres give
// the car when nothing is in its way.
function rollFree(
  car: Car,
  input: Pedals,
  throttle: number,
  drift: number,
  air: boolean,
  dt: number,
) {
  let front = turnFrame(car, dt);
  car.burn = 0;
  const slide =
    !air &&
    powerslide(car, input, throttle, Math.max(0, force.push) + force.hill, dt);
  const held = slide ? Math.min(1, car.drift * 3) : 0;
  if (!air) front = rollTyres(car, input, throttle, front, dt);
  flow.yaw = (front - flow.v) / car.wheelbase;
  // A slide stops growing at an angle that the driver can still hold. With
  // the handbrake on at low speed the car may come all the way round.
  const over = Math.abs(drift) - 0.42,
    spinning = car.skid > 0.5 && Math.abs(car.velocity) < 17;
  if (!air && over > 0 && flow.yaw * drift < 0 && !spinning)
    flow.yaw *= Math.exp(-Math.min(40, 70 * over) * dt);
  if (slide) {
    flow.u += (slide[0] - flow.u) * held;
    flow.v += (slide[1] - flow.v) * held;
    flow.yaw += (slide[2] - flow.yaw) * held;
  }
  if (Math.abs(flow.v) < 1e-3) flow.v = 0;
  const still = !flow.u && !flow.v;
  if (Math.abs(flow.yaw) < 1e-4 || (still && Math.abs(flow.yaw) < 0.05))
    flow.yaw = 0;
}

// Find how far a car gets when the whole step does not fit. `pose` is where
// it fits, `stuck` the nearest place where it does not, and `share` how much
// of the step it made.
function squeeze(
  car: Car,
  body: CarBody,
  walls: Walls,
  dt: number,
  sample: Sample,
  loose: boolean,
  stuck: Place,
): { pose: Place | null; stuck: Place | null; share: number } {
  const { u, v, yaw } = flow;
  let ease: { deep: number; high: number } | undefined;
  const attempt = (t: number, shift?: { x: number; z: number }) =>
    place(car, u, v, yaw, t, walls, sample, body, loose, shift, ease);
  // A car that is already in a wall or a step may make any move that does
  // not take it deeper.
  const deep = sunk(car, walls),
    high = excess(car, body, touch(car, car, u < 0 ? -1 : 1, sample), 0);
  if (deep || high) {
    ease = { deep: deep && deep + 1e-4, high: high && high + 1e-4 };
    stuck = attempt(dt);
    if (!stuck.blocked) return { pose: stuck, stuck: null, share: 1 };
  }
  // Slide along what the body touches. Only a move that still does not
  // fit is cut short.
  let pose: Place | null = null;
  const shift = { x: 0, z: 0 };
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  for (let i = 0, at = stuck; i < 2 && at.blocked; i++) {
    const hit = impact(walls, at);
    if (!hit || hit.depth > 0.25) break;
    shift.x += hit.nx * (hit.depth + 0.002);
    shift.z += hit.nz * (hit.depth + 0.002);
    at = attempt(dt, shift);
    const along =
      (at.x - car.x) * (u * s + v * c) + (at.z - car.z) * (u * c - v * s);
    if (!at.blocked && along > 0.15 * (u * u + v * v) * dt) pose = at;
  }
  if (pose) return { pose, stuck, share: 1 };
  let share = 0,
    end = 1;
  for (let i = 0; i < 5; i++) {
    const mid = (share + end) / 2;
    const test = attempt(dt * mid);
    if (test.blocked) {
      end = mid;
      stuck = test;
    } else {
      share = mid;
      pose = test;
    }
  }
  return { pose, stuck, share };
}

// Break the signs that the next pose runs into. Returns the share of its
// speed that the car keeps, or nothing when it hit no sign or was too slow.
function plough(car: Car, walls: Walls, pose: Place) {
  const { u, v } = flow,
    speed = Math.hypot(u, v);
  if (speed < 2.2) return 0;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const x = (u * s + v * c) / speed,
    z = (u * c - v * s) / speed;
  const end = car.length * 0.5 - halfWidth;
  let keep = 0;
  for (let i = -2; i <= 2; i++) {
    const p = carPoint(pose, 0, (i * end) / 2);
    for (const edge of [...walls.near(p.x, p.z)]) {
      const hit = edge.snap && overlap(pose, p, edge);
      if (!hit || hit.dx * x + hit.dz * z > 0) continue;
      if (!edge.snap!(speed, Math.atan2(x, z))) continue;
      const d = Math.max(hit.d, 1e-6),
        nx = hit.dx / d,
        nz = hit.dz / d;
      const point = { x: p.x - nx * halfWidth, z: p.z - nz * halfWidth };
      knock(car, { point, nx, nz, edge }, Math.min(6, 2.4 + 0.16 * speed));
      keep = (keep || 1) * Math.max(0.6, 1 - 0.45 / speed - 0.02);
    }
  }
  return keep;
}

// Change `flow` for what the car ran into.
function collide(car: Car, walls: Walls, stuck: Place, stopped: boolean) {
  const { u, v, yaw } = flow;
  const hit = impact(walls, stuck);
  const q = hit && bounce(car, [u, v, yaw], car.skid, hit);
  if (q) {
    setFlow(q[0], q[1], q[2]);
    car.glance = 0.3;
    car.drift = 0;
  } else if (stopped) {
    if (!hit && Math.abs(u) > 2.5) hitStep(car, u);
    setFlow(0, 0, 0);
    car.brake = true;
    if (!car.jam?.out) escape(car, walls);
  }
  car.nod -= clamp(flow.u - u, -9, 9) * 0.03;
}

// A step that the wheels cannot climb stops the car at its bumper.
function hitStep(car: Car, u: number) {
  const way = Math.sign(u);
  knock(
    car,
    {
      point: carPoint(car, 0, (way * car.length) / 2),
      nx: -way * Math.sin(car.angle),
      nz: -way * Math.cos(car.angle),
      edge: { highY: car.y + 0.3 },
    },
    Math.abs(u),
  );
}

// Move the car as far as it fits, then let the springs and the walls answer.
function advance(
  car: Car,
  body: CarBody,
  throttle: number,
  walls: Walls,
  dt: number,
  sample: Sample,
) {
  const loose = (car.stall ?? 0) > 1 && (body.grade > 0.5 || body.warp > 0.25);
  const { yaw } = flow;
  const attempt = () =>
    place(car, flow.u, flow.v, yaw, dt, walls, sample, body, loose);
  let pose: Place | null = attempt();
  const keep = pose.blocked && plough(car, walls, pose);
  if (keep) {
    flow.u *= keep;
    flow.v *= keep;
    pose = attempt();
  }
  let stuck: Place | null = null,
    share = 1;
  if (pose.blocked)
    ({ pose, stuck, share } = squeeze(
      car,
      body,
      walls,
      dt,
      sample,
      loose,
      pose,
    ));
  car.stall = throttle && (!pose || share < 0.05) ? (car.stall ?? 0) + dt : 0;
  const fall = body.vh;
  if (pose || !body.calm) {
    const spot = pose ?? { x: car.x, z: car.z, angle: car.angle };
    const on = pose?.on ?? touch(car, spot, 1, sample);
    Object.assign(
      car,
      settle(car, body, spot, on, pose?.roll ?? 0, dt, flow.u),
    );
    if (pose) car.travel += flow.u * dt * share;
  }
  const landed = car.body ? Math.max(0, Math.min(0, car.body.vh) - fall) : 0;
  if (landed > 1.2) {
    car.sink -= landed * 0.4;
    if (landed > 5)
      knock(car, { point: { x: car.x, z: car.z }, nx: 0, nz: 0 }, landed - 3);
  }
  if (stuck) collide(car, walls, stuck, !pose);
}

export function drive(
  car: Car,
  input: Pedals,
  walls: Walls,
  dt: number,
  sample = stepY,
) {
  if (car.rig !== car.mesh || car.slide === undefined)
    Object.assign(car, atRest, { rig: car.mesh });
  const body = stance(car, sample);
  const { air } = body;
  car.pushing = !!input.y && !input.brake;
  const throttle = air ? 0 : clamp(input.y, -1, 1);
  const start = car.velocity;
  const drift = start > 4 ? Math.atan2(car.slide, start) : 0;
  steer(car, input.x, drift, dt);
  const brake = !!input.brake;
  const reversing = changeDirection(car, Math.sign(throttle), brake, dt);
  lockRear(car, input, drift, air, dt);
  setForce(car, body, throttle, brake, reversing, dt);

  rollFree(car, input, throttle, drift, air, dt);
  const surge = (flow.u - start) / dt;
  car.load = damp(car.load, clamp(surge, -11, 8), 9, dt);
  if (flow.u || flow.v || flow.yaw || !body.calm)
    advance(car, body, throttle, walls, dt, sample);
  else car.stall = 0;
  if (jammed(car, body, throttle, walls, dt, sample)) {
    backOut(car, body, walls, dt, sample);
    setFlow(0, 0, 0);
  } else if (!car.stall) follow(car);

  const { u, v, yaw } = flow;
  car.velocity = u;
  car.slide = v;
  car.yaw = yaw;
  car.reverse = car.gear < 0;
  car.slip = air ? 0 : Math.abs(v) + Math.abs(car.skid * u) * 0.5;
  car.sink += (-150 * car.heave - 13 * car.sink) * dt;
  car.heave = clamp(car.heave + car.sink * dt, -0.09, 0.05);
  const lean = car.spec?.lean ?? 1;
  spring(car, "pitch", "nod", lean * clamp(-0.0045 * surge, -0.04, 0.04), dt);
  spring(
    car,
    "roll",
    "sway",
    lean * clamp(0.0042 * u * yaw, -0.045, 0.045),
    dt,
  );
}

// One contact in a car's own terms: speed along the body, rear axle slide and
// yaw about the rear axle. Gripping rear tyres resist a sideways shove, so a
// glancing nose hit turns the car along the wall instead of stopping it.
function contact(
  car: Pick<Car, "x" | "z" | "angle" | "wheelbase">,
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
interface Moving {
  velocity?: number;
  v?: number;
  slide?: number;
  yaw?: number;
}
const motion = (o: Moving) => [
  o.velocity ?? o.v ?? 0,
  o.slide ?? 0,
  o.yaw ?? 0,
];

function bounce(car: Car, q: number[], skid: number, hit: Hit) {
  const { nx, nz, point } = hit;
  // Parked cars, driven cars and traffic all answer to these fields.
  let other = hit.edge?.owner as
    (Car & { yield?: (closing: number) => unknown }) | undefined;
  const mine = contact(car, skid, point);
  const normal = mine(nx, nz);
  let closing = -normal.speed(q);
  if (other) {
    const speed = contact(
      { wheelbase: 2.75, ...(other as Partial<Car>) } as Car,
      1,
      point,
    )(nx, nz).speed(motion(other));
    if (closing + speed > 0)
      other = (other.yield?.(closing + speed) as Car | undefined) ?? other;
  }
  const theirs =
    other &&
    contact({ ...other, wheelbase: other.wheelbase ?? 2.75 }, 1, point);
  const reply = theirs?.(nx, nz);
  const o = other && motion(other);
  if (reply) closing += reply.speed(o!);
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
  if (reply) reply.add(o!, -j);
  const tangent = mine(tx, tz),
    drag = theirs?.(tx, tz);
  const rub = tangent.speed(q) - (drag ? drag.speed(o!) : 0);
  const f = clamp(-rub / (tangent.k + (drag?.k ?? 0)), -0.3 * j, 0.3 * j);
  tangent.add(q, f);
  if (drag) drag.add(o!, -f);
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
    [other.velocity, other.slide, other.yaw] = o!;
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
