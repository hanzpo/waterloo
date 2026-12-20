import { activity, boards, game, p } from "./game.ts";
import { groundY } from "./ground-height.ts";
import { carLot } from "./directory.ts";
import { call, mine, myCars } from "./my-vehicle.ts";
import { bringCar, bringing } from "./chauffeur.ts";
import { stock } from "./car-mods.ts";
import { funds } from "./my-account.ts";
import { routeTo } from "./road-route.ts";
import { ownCars } from "./own-cars.ts";
import { isSunk } from "./afloat.ts";
import { sparesOf } from "./spare-cars.ts";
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
  return undefined;
}

function ready() {
  if (!game.network.ready()) return "Connecting to the server";
  if (activity() !== "foot") return "Stand on your feet first";
  if (isIndoors(p)) return "Go outside first";
  if (performance.now() - last < gap)
    return "Wait a moment before you call again";
  return undefined;
}

// A new car of this kind, one that waits out of the world.
export function freshCar(kind: string) {
  const { cars } = game.world.fleet;
  return sparesOf(kind)
    .map((id) => cars[id])
    .find(
      (car) =>
        car &&
        !car.driver &&
        !car.held &&
        !car.locked &&
        car.x === car.origin.x &&
        car.z === car.origin.z,
    );
}

// The player's own car of this kind if it is free, or a new one. A driver
// brings it along the streets to the nearest curb.
export async function summonCar(kind: string) {
  const problem = ready();
  if (problem) return notify(problem);
  if (bringing()) return notify("Your driver is on the way");
  const title = carLot.find((car) => car.kind === kind)!.title.toLowerCase(),
    { fleet } = game.world,
    own = fleet.cars[myCars.get(kind) ?? -1],
    free = own && !own.driver && !own.loose && !own.locked,
    car = free ? own : freshCar(kind);
  if (!car) return notify("Every " + title + " is in use");
  last = performance.now();
  const found = await routeTo(p.x, p.z, p);
  if (!found) {
    last = -gap;
    return notify("Walk closer to a road");
  }
  const { route, stop } = found,
    style = funds.held?.mods?.[kind] ?? stock();
  if (
    free &&
    String(car.style) === String(style) &&
    car.x !== car.origin.x &&
    !isSunk(car) &&
    Math.hypot(car.x - stop.x, car.z - stop.z) < 30
  )
    return notify("Your " + title + " is already here");
  if (car.driver || bringing() || activity() !== "foot") return;
  const y = groundY(stop.x, stop.z, p.y + 2) + car.clearance,
    online = game.network.online();
  fleet.dress(car.id, style);
  ownCars.add(car);
  myCars.set(kind, car.id);
  if (online)
    game.network.summon(
      [car.id, stop.x, stop.z, stop.angle, y],
      [car.origin.x, car.origin.z],
      style,
    );
  if (!bringCar(car, route, title, online))
    return notify("There is no room for a car here");
  tone(523, 0.12, 0.03);
  notify("Your driver is bringing your " + title);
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
