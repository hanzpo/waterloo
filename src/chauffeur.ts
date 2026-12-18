import type { Car } from "./types.ts";
import type { Route } from "./road-route.ts";
import { randomLook } from "./appearance.ts";
import { maxSteer } from "./car-layout.ts";
import { game, p } from "./game.ts";
import { groundY } from "./ground-height.ts";
import { Player, delta } from "./motion.ts";
import { human } from "./people.ts";
import { clamp } from "./scalar.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

const cruise = 14,
  slowing = 2.6,
  walkSpeed = 1.35;

interface Trip {
  car: Car;
  title: string;
  points: Route["points"];
  lengths: number[];
  i: number;
  time: number;
  stuck: number;
  waiting: number;
  walked: number;
  online: boolean;
}

let trip: Trip | null = null,
  rig: {
    driver: Player;
    pose: ReturnType<typeof human>;
    actor: ReturnType<typeof game.cast.make>;
    look: number;
  } | null = null;

export const bringing = () => !!trip;

function driverRig() {
  if (rig) return rig;
  const driver = new Player(),
    look = randomLook(),
    actor = game.cast.make(look, true);
  rig = { driver, actor, look, pose: human(game.scene, actor, driver, []) };
  return rig;
}

// A driver starts a few streets away with the car and parks it at `stop`.
export function bringCar(
  car: Car,
  route: Route,
  title: string,
  online: boolean,
) {
  const { points } = route,
    [a, b] = points,
    angle = Math.atan2(b.x - a.x, b.z - a.z),
    y = groundY(a.x, a.z, p.y + 20) + car.clearance;
  const { driver } = driverRig();
  if (!game.world.fleet.bring(driver, car.id, { x: a.x, z: a.z, angle, y }))
    return false;
  const lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(
      lengths[i - 1] +
        Math.hypot(
          points[i].x - points[i - 1].x,
          points[i].z - points[i - 1].z,
        ),
    );
  trip = {
    car,
    title,
    points,
    lengths,
    i: 0,
    time: 0,
    stuck: 0,
    waiting: 0,
    walked: 0,
    online,
  };
  return true;
}

export function cancelCar(id: number) {
  if (trip?.car.id !== id) return;
  const { driver } = driverRig();
  if (driver.car) game.world.fleet.leave(driver, true);
  finish();
}

function finish() {
  trip = null;
  if (rig) rig.pose.root.visible = false;
}

function nearestIndex(t: Trip) {
  const { car, points } = t;
  let best = t.i,
    d = Infinity;
  for (let i = t.i; i < Math.min(points.length, t.i + 30); i++) {
    const e = Math.hypot(points[i].x - car.x, points[i].z - car.z);
    if (e < d) {
      d = e;
      best = i;
    }
  }
  return best;
}

function pointAt(t: Trip, s: number) {
  const { points, lengths } = t;
  let i = t.i;
  while (i < points.length - 1 && lengths[i + 1] < s) i++;
  return points[i];
}

// How far the car can go before it reaches a vehicle or a person in its
// path.
function room(car: Car) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  let free = Infinity;
  const look = (o: { x: number; z: number }, size: number) => {
    const dx = o.x - car.x,
      dz = o.z - car.z,
      along = dx * s + dz * c,
      across = dz * s - dx * c;
    if (along <= 0 || along > 40 || Math.abs(across) > 1.2 + size * 0.5) return;
    free = Math.min(free, along - car.length / 2 - size - 2);
  };
  for (const o of game.early("town")?.obstacles() ?? []) look(o, o.length / 2);
  for (const o of game.traffic.obstacles())
    look(o, ((o as { length?: number }).length ?? 4.5) / 2);
  for (const other of game.world.fleet.moving())
    if (other !== car) look(other, other.length / 2);
  for (const peer of game.network.peers.values()) look(peer, 0.4);
  look(p, 0.4);
  return free;
}

// Follows the lane with a point ahead of the car, and slows for bends, for
// traffic and for the stop.
function steerFor(t: Trip) {
  const { car, points, lengths } = t,
    speed = Math.abs(car.velocity ?? 0);
  t.i = nearestIndex(t);
  const here = lengths[t.i],
    left = lengths[points.length - 1] - here,
    ahead = pointAt(t, here + 2.5 + 0.25 * speed),
    want = Math.atan2(ahead.x - car.x, ahead.z - car.z),
    error = delta(car.angle, want),
    look = Math.max(2, Math.hypot(ahead.x - car.x, ahead.z - car.z)),
    angle = Math.atan((2 * Math.sin(error) * (car.wheelbase ?? 2.75)) / look),
    limit =
      maxSteer / (1 + 0.021 * speed * speed) + 0.07 * Math.min(1, speed / 12);
  const far = pointAt(t, here + 20),
    bend = Math.abs(
      delta(
        Math.atan2(far.x - car.x, far.z - car.z),
        Math.atan2(ahead.x - car.x, ahead.z - car.z),
      ),
    );
  const clear = room(car),
    target = Math.min(
      cruise,
      Math.max(2.5, cruise - bend * 24),
      Math.sqrt(2 * slowing * Math.max(0, left - 0.6)),
      Math.sqrt(2 * 4 * Math.max(0, clear)),
    );
  return {
    left,
    waiting: clear < 1,
    input: {
      x: clamp(-angle / limit, -1, 1),
      y: speed < target - 0.3 ? clamp((target - speed) * 0.5, 0.2, 1) : 0,
      brake: speed > target + 1.2 || left < 0.6 || clear < 0.5,
    },
  };
}

const still = { x: 0, y: 0, brake: true };

export function stepChauffeur(dt: number) {
  if (!trip) return;
  const t = trip,
    { car } = t,
    { driver } = driverRig(),
    { fleet } = game.world;
  t.time += dt;
  if (driver.car === car) {
    game.world.track.ram(car);
    game.traffic.ram(car);
    const { left, input, waiting } = steerFor(t);
    const speed = Math.abs(car.velocity ?? 0);
    t.stuck = speed < 0.4 && left > 2 && !waiting ? t.stuck + dt : 0;
    if (t.stuck > 5 || t.time > 100) return jump(t);
    if (left > 1.2 || speed > 0.3) return fleet.step(driver, input, dt);
    if (!car.entry) {
      t.waiting += dt;
      if (!fleet.leave(driver) && t.waiting > 1.5) fleet.leave(driver, true);
    }
    if (driver.car) fleet.step(driver, still, dt);
    if (!driver.car) arrived(t);
    return;
  }
  if (driver.car) return finish();
  walkAway(t, dt);
}

// A car that cannot get through goes to the stop out of sight.
function jump(t: Trip) {
  const { driver } = driverRig(),
    end = t.points[t.points.length - 1],
    before = t.points[Math.max(0, t.points.length - 4)];
  game.world.fleet.leave(driver, true);
  const angle = Math.atan2(end.x - before.x, end.z - before.z);
  game.world.fleet.parkAt([
    t.car.id,
    end.x,
    end.z,
    angle,
    groundY(end.x, end.z, p.y + 2) + t.car.clearance,
  ]);
  arrived(t);
  finish();
}

function arrived(t: Trip) {
  if (t.online) game.network.shunt(t.car);
  tone(659, 0.16, 0.03);
  notify("Your " + t.title + " is here");
}

function walkAway(t: Trip, dt: number) {
  const { driver } = driverRig(),
    { walls } = game.world;
  const away = Math.atan2(driver.x - p.x, driver.z - p.z);
  driver.angle += delta(driver.angle, away) * Math.min(1, dt * 3);
  const x = driver.x + Math.sin(driver.angle) * walkSpeed * dt,
    z = driver.z + Math.cos(driver.angle) * walkSpeed * dt;
  if (!walls.blocked({ x, z, y: driver.y }, 0.3)) {
    driver.x = x;
    driver.z = z;
    driver.y = groundY(x, z, driver.y + 0.5);
  }
  driver.change("walk");
  driver.speed = walkSpeed;
  driver.stride += (walkSpeed * dt) / Player.strideLength(walkSpeed);
  t.walked += dt;
  const range = Math.hypot(driver.x - p.x, driver.z - p.z);
  if (t.walked > 14 || (t.walked > 6 && range > 22)) finish();
}

export function showChauffeur(dt: number) {
  if (!trip || !rig) return;
  const { driver, pose, actor, look } = rig,
    range = Math.hypot(driver.x - p.x, driver.y - p.y, driver.z - p.z);
  if (driver.car) game.world.fleet.sync(driver.car, range);
  actor.detail(range, look);
  actor.warm(look);
  pose.root.visible = range < 90;
  driver.time += dt;
  pose(dt);
}
