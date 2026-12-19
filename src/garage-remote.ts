import type { Player } from "./motion.ts";
import type { Car } from "./types.ts";
import { settle, stance, touch } from "./car-contact.ts";
import { maxSteer } from "./car-layout.ts";
import { changeGear } from "./driving.ts";
import { delta } from "./motion.ts";
import { clamp } from "./scalar.ts";
import { afloat } from "./afloat.ts";

const braking = 1,
  reversing = 2;

// Puts a car where another driver's game has it, `gap` seconds after the last
// time, and reads its speed and its lean from the way it came. Returns whether
// its collider has to move too.
export function trace(
  car: Car,
  p: Player,
  steer: number,
  flags: number,
  gap: number,
) {
  const moved =
    car.x !== p.x || car.z !== p.z || car.angle !== p.angle || !car.edge;
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle);
  const along = (p.x - car.x) * s + (p.z - car.z) * c,
    across = (p.x - car.x) * c - (p.z - car.z) * s,
    swing = delta(car.angle, p.angle);
  car.travel += along;
  if (Math.abs(along) > 6) car.velocity = car.slide = car.yaw = 0;
  else if (gap > 0) {
    const rate = Math.min(1, gap * 8);
    car.velocity +=
      (clamp(along / gap, -42, (car.spec?.limit ?? 41) + 1) -
        (car.velocity ?? 0)) *
      rate;
    car.yaw = (car.yaw ?? 0) + (clamp(swing / gap, -4, 4) - car.yaw) * rate;
    const slide = across / gap - car.yaw * car.wheelbase * 0.5;
    car.slide =
      (car.slide ?? 0) + (clamp(slide, -20, 20) - (car.slide ?? 0)) * rate;
  }
  car.slip = Math.abs(car.slide ?? 0);
  changeGear(car, Math.abs(car.velocity), gap);
  car.x = p.x;
  car.y = p.y;
  car.z = p.z;
  car.angle = p.angle;
  car.steer = steer * maxSteer;
  car.brake = !!(flags & braking);
  car.reverse = !!(flags & reversing);
  if (!moved && car.body?.calm !== false) return false;
  // The height comes from the driver's game. The lean follows from what
  // the car touches here.
  const roll = Math.abs(along);
  const ground = afloat(car, gap);
  const on = touch(car, car, along < 0 ? -1 : 1, ground);
  const before =
    car.body && roll < 6 ? car.body : stance({ ...car, body: null }, ground);
  const h = car.y - car.clearance;
  const next = settle(
    car,
    { ...before, h, vh: 0 },
    car,
    on,
    roll,
    Math.max(gap, 1 / 240),
    car.velocity,
  );
  car.slope = next.slope;
  car.body = { ...next.body, h };
  return true;
}
