import { clamp } from "./scalar.ts";
import type { Car } from "./types.ts";
import type { Walls } from "./motion.ts";
import { carPoint, halfWidth } from "./driving.ts";
import { delta, Player } from "./motion.ts";
import { groundY } from "./ground-height.ts";

// How a walker that the game controls stands on the ground and goes round
// what is in the way, by the same rules as a player on foot.
const gravity = 18;
const turns = [0, 0.5, 1, 1.5, 2.1];

// Step up and down stairs, and fall from a ledge.
export function stand(p: Player, floor: number, dt: number) {
  const { up, down } = Player.leg;
  const rise = floor - p.y;
  if (!dt || Math.abs(rise) > 4) {
    p.y = floor;
    p.vy = 0;
    p.air = false;
  } else if (p.air || rise < -down) {
    p.vy = (p.air ? p.vy : 0) - gravity * dt;
    p.y = Math.max(floor, p.y + p.vy * dt);
    p.air = p.y > floor;
    if (!p.air) p.vy = 0;
  } else if (rise <= up) p.y += clamp(rise, -4.8 * dt, 4.8 * dt);
  else p.y = floor;
}

// Where a point is inside the car that this player drives. The other cars
// have edges in the walls.
function inCar(car: Car | null, x: number, z: number, y: number, room = 0.25) {
  if (!car || Math.abs(car.y - y) > 1.6) return null;
  const dx = x - car.x,
    dz = z - car.z,
    s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const across = c * dx - s * dz,
    along = s * dx + c * dz;
  const wide = halfWidth + room - Math.abs(across),
    long = car.length / 2 + room - Math.abs(along);
  if (wide <= 0 || long <= 0) return null;
  return { across, along, wide, long };
}

// A car that touches a walker moves them to its nearest side.
export function pushedBy(car: Car | null, p: Player) {
  const at = inCar(car, p.x, p.z, p.y);
  if (!at) return false;
  const spot =
    at.wide < at.long
      ? carPoint(
          car!,
          at.across + (Math.sign(at.across) || 1) * at.wide,
          at.along,
        )
      : carPoint(
          car!,
          at.across,
          at.along + (Math.sign(at.along) || 1) * at.long,
        );
  p.x = spot.x;
  p.z = spot.z;
  return true;
}

export function byVehicle(
  walls: Walls,
  car: Car | null,
  x: number,
  z: number,
  y: number,
  r = 0.25,
) {
  if (inCar(car, x, z, y, r)) return true;
  for (const s of walls.near(x, z)) {
    if (!s.vehicle || y < s.lowY || y > s.highY) continue;
    const t = clamp(
      ((x - s.x) * s.dx + (z - s.z) * s.dz) / (s.dx * s.dx + s.dz * s.dz || 1),
      0,
      1,
    );
    if (Math.hypot(x - s.x - s.dx * t, z - s.z - s.dz * t) < r + s.r)
      return true;
  }
  return false;
}

// Whether a walker can step from their place to a spot: nothing solid is
// there, and the ground is neither a wall to climb nor a drop.
const probe = { x: 0, y: 0, z: 0 };
export function open(
  p: Player,
  x: number,
  z: number,
  walls: Walls,
  car: Car | null,
  r = 0.25,
  drop = 0.7,
) {
  probe.x = x;
  probe.z = z;
  probe.y = p.y;
  if (walls.blocked(probe, r) || inCar(car!, x, z, p.y, r)) return false;
  const rise = groundY(x, z, p.y) - p.y;
  return rise <= Player.leg.up && rise > -drop;
}

// The heading nearest to the wanted one that has room ahead. The side that
// was free before is tried first, so a walker follows a wall one way.
export function wayRound(
  p: Player,
  heading: number,
  walls: Walls,
  car: Car,
  reach = 0.9,
) {
  const clear = (a: number) => {
    const s = Math.sin(a),
      c = Math.cos(a);
    return (
      open(p, p.x + s * reach * 0.5, p.z + c * reach * 0.5, walls, car) &&
      open(p, p.x + s * reach, p.z + c * reach, walls, car, 0.25, 0.9)
    );
  };
  const side = p.turned || (delta(p.angle, heading) < 0 ? -1 : 1);
  for (const turn of turns)
    for (const way of turn ? [side, -side] : [1]) {
      const a = heading + way * turn;
      if (!clear(a)) continue;
      p.turned = turn ? way : 0;
      return a;
    }
  return null;
}
