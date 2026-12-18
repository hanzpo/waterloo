import type { Car } from "./types.ts";
import { activity, boards, game, p } from "./game.ts";
import { carPoint, clearRoad, halfWidth } from "./driving.ts";
import { groundY } from "./ground-height.ts";
import { carLot } from "./directory.ts";
import { call, keepCar, mine } from "./my-vehicle.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import { isIndoors } from "./whereabouts.ts";

const gap = 10000;
let last = -gap;

interface Spot {
  x: number;
  z: number;
  angle: number;
  y: number;
}

// Points around the player, nearest first and from behind them, where a
// person could walk in a straight line.
function* around(radii: number[]) {
  for (const r of radii)
    for (let i = 0; i < 16; i++) {
      const turn = (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8,
        bearing = p.angle + Math.PI + turn,
        x = p.x + Math.sin(bearing) * r,
        z = p.z + Math.cos(bearing) * r;
      if (open(x, z)) yield { x, z, bearing };
    }
}
function open(x: number, z: number) {
  const steps = Math.ceil(Math.hypot(x - p.x, z - p.z));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      at = { x: p.x + (x - p.x) * t, z: p.z + (z - p.z) * t, y: p.y };
    if (game.world.walls.blocked(at, 0.3)) return false;
  }
  return !isIndoors({ x, y: p.y, z });
}
const level = (points: { x: number; z: number }[], y: number, most: number) =>
  points.every(({ x, z }) => Math.abs(groundY(x, z, p.y) - y) < most);

function carSpot(car: Car): Spot | undefined {
  for (const { x, z, bearing } of around([7, 10, 13, 17, 22, 28]))
    for (const angle of [bearing + Math.PI / 2, bearing]) {
      const y = groundY(x, z, p.y),
        place = { x, z, y, angle, length: car.length },
        ends = car.length / 2;
      if (Math.abs(y - p.y) > 1.2) continue;
      const corners = [-1, 1].flatMap((side) =>
        [-1, 1].map((end) => carPoint(place, side * halfWidth, end * ends)),
      );
      if (
        level(corners, y, 0.3) &&
        clearRoad(place, game.world.walls, car.edge)
      )
        return { x, z, angle, y: y + car.clearance };
    }
}

function bikeSpot(): Spot | undefined {
  const angle = p.angle;
  for (const { x, z } of around([1.6, 2.4, 3.4, 4.6])) {
    const y = groundY(x, z, p.y),
      ends = [-0.8, 0.8].map((along) => ({
        x: x + Math.sin(angle) * along,
        z: z + Math.cos(angle) * along,
      }));
    if (
      Math.abs(y - p.y) < 0.5 &&
      level(ends, y, 0.25) &&
      ends.every((end) => !game.world.walls.blocked({ ...end, y }, 0.3))
    )
      return { x, z, angle, y };
  }
}

function ready() {
  if (!game.network.ready()) return "Connecting to the server";
  if (activity() !== "foot") return "Stand on your feet first";
  if (isIndoors(p)) return "Go outside first";
  if (performance.now() - last < gap)
    return "Wait a moment before you call again";
}

export const kindOf = (car: Car) =>
  car.model.scenes?.[2]?.userData.layout as string | undefined;

// The car this player called last, if it is free, or else a free one of the
// same kind that nobody can see go.
function pick(kind: string) {
  const { cars } = game.world.fleet,
    free = (car?: Car) =>
      !!car && !car.driver && !car.held && !car.loose && kindOf(car) === kind;
  const last = cars[mine.cars[kind]];
  if (free(last)) return last;
  const watchers = [p, ...game.network.everyone.values()];
  let found: Car | undefined;
  for (const car of cars) {
    if (!free(car)) continue;
    found = car;
    if (watchers.every((o) => Math.hypot(o.x - car.x, o.z - car.z) > 160))
      break;
  }
  return found;
}

export function summonCar(kind: string) {
  const problem = ready();
  if (problem) return notify(problem);
  const title = carLot.find((car) => car.kind === kind)!.title.toLowerCase(),
    car = pick(kind);
  if (!car) return notify("Every " + title + " is in use");
  if (Math.hypot(car.x - p.x, car.z - p.z) < 30)
    return notify("Your " + title + " is already here");
  const spot = carSpot(car);
  if (!spot) return notify("There is no room for a car here");
  last = performance.now();
  keepCar(kind, car.id);
  call(
    [car.id, spot.x, spot.z, spot.angle, spot.y],
    [car.origin.x, car.origin.z],
  );
  tone(659, 0.16, 0.03);
  notify("Your " + title + " is here");
}

export function summonBike() {
  const problem = ready();
  if (problem) return notify(problem);
  const bike = boards.get(mine.bike);
  if (!bike)
    return notify("You have no bike yet. The last bike you ride is yours.");
  if (bike.held) return notify("Someone else has it");
  if (!bike.aboard && Math.hypot(bike.x - p.x, bike.z - p.z) < 8)
    return notify("Your bike is already here");
  const spot = bikeSpot();
  if (!spot) return notify("There is no room for a bike here");
  last = performance.now();
  call(
    [bike.code!, spot.x, spot.z, spot.angle, spot.y],
    [bike.home!.x, bike.home!.z],
  );
  tone(659, 0.16, 0.03);
  notify("Your bike is here");
}

