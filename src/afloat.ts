import type { Car } from "./types.ts";
import type { Sample } from "./car-contact.ts";
import { clamp } from "./scalar.ts";
import { stepY } from "./stair-steps.ts";
import { bedY, waterAt } from "./water.ts";

// A car in deep water floats for a moment, then its cabin fills and it goes
// down by the nose. `car.soak` is how long it has been in.
const hull = 0.62,
  floating = 1.6,
  rate = 0.42;

// The ground for a car that nothing holds up in the water.
export const wheelY: Sample = (x, z, height) => bedY(x, z, height, stepY);

const waterOver = (car: { x: number; y: number; z: number }) => {
  const water = waterAt(car.x, car.z, car.y);
  return water ? water.top - car.y : -Infinity;
};
// Whether the roof is under the surface.
export const isSunk = (car: { x: number; y: number; z: number }) =>
  waterOver(car) > 1.3;
// The deepest water over the floor of the car, at its middle and its ends.
function dip(car: Car) {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle),
    rise = car.body?.p ?? 0;
  let most = 0;
  for (const along of [0, 0.42 * car.length, -0.42 * car.length]) {
    const water = waterAt(car.x + s * along, car.z + c * along, car.y);
    if (water) most = Math.max(most, water.top - car.y - rise * along);
  }
  return most;
}
export const isFlooded = (car: Car) => (car.soak ?? 0) > 0.6 && dip(car) > 0.4;

// Slows a car in the water by its depth, and returns what its tyres and floor
// stand on for this step: the bed, or the water while the car still floats.
export function afloat(car: Car, dt: number): Sample {
  const depth = clamp(dip(car) / 0.8, 0, 1);
  if (!depth) {
    car.soak = 0;
    return wheelY;
  }
  const keep = Math.exp(-2.3 * depth * dt);
  car.velocity *= keep;
  if (car.slide) car.slide *= keep;
  if (depth > 0.5) car.soak = (car.soak ?? 0) + dt;
  const soak = car.soak ?? 0;
  const keel = hull + Math.max(0, soak - floating) * rate,
    nose = Math.min(0.42, soak * 0.14),
    bob = 0.035 * Math.sin(soak * 2.6);
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle),
    half = car.length / 2;
  const { x: cx, z: cz } = car;
  const water = waterAt(cx, cz, car.y);
  if (car.body && (!water || water.top - keel > water.bed))
    car.body.calm = false;
  return (x, z, height) => {
    const at = waterAt(x, z, height);
    if (!at) return stepY(x, z, height);
    const ahead = ((x - cx) * s + (z - cz) * c) / half;
    return Math.max(at.bed, at.top - keel - nose * ahead + bob);
  };
}
