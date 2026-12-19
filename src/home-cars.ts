import type { LotPlan } from "./city-buildings.ts";
import type { Bay } from "./driveway.ts";
import type { Car } from "./types.ts";
import { isSunk } from "./afloat.ts";
import { stock } from "./car-mods.ts";
import { ownedCars } from "./car-dealer.ts";
import { carLot } from "./directory.ts";
import { clearRoad } from "./driving.ts";
import { game, p } from "./game.ts";
import { groundY } from "./ground-height.ts";
import { driveBays, lots } from "./lots.ts";
import { funds } from "./my-account.ts";
import { myCars } from "./my-vehicle.ts";
import { homeCars, ownCars } from "./own-cars.ts";
import { isSpare } from "./spare-cars.ts";
import { freshCar } from "./summon.ts";

const reach = 220,
  shy = 30,
  every = 1500,
  patience = 60000;
let last = -Infinity;
const sent = new Map<string, number>(),
  wait = new Map<string, number>();

const atBase = (car: Car) =>
  car.x === car.origin.x && car.z === car.origin.z && !car.driver && !car.held;

// The player's own car of this kind, if it is somewhere in the world.
export function outCar(kind: string) {
  const car = game.world.fleet.cars[myCars.get(kind) ?? -1];
  return car && !car.locked && !atBase(car) ? car : undefined;
}

export const styleOf = (kind: string) => funds.held?.mods?.[kind] ?? stock();

// The best cars stand outside.
export const kindsOwned = () => {
  const owned = ownedCars();
  return carLot
    .filter(({ kind }) => owned.includes(kind))
    .sort((a, b) => b.cost - a.cost)
    .map(({ kind }) => kind);
};

export function myHomes() {
  const held = funds.held?.lots ?? {},
    homes: LotPlan[] = [];
  for (const id in held) {
    const lot = held[id].use === "home" && lots.get(id);
    if (lot && Math.hypot(lot.entry[0] - p.x, lot.entry[1] - p.z) < reach)
      homes.push(lot);
  }
  return homes;
}

export function openBay(home: LotPlan, gap: number) {
  const { fleet, walls } = game.world;
  return driveBays(home).find((bay) => {
    if (Math.hypot(bay.x - p.x, bay.z - p.z) < gap) return false;
    for (const peer of game.network.everyone.values())
      if (Math.hypot(bay.x - peer.x, bay.z - peer.z) < 3) return false;
    for (const car of fleet.nearby(bay, 6))
      if (Math.hypot(bay.x - car.x, bay.z - car.z) < 4) return false;
    const y = groundY(bay.x, bay.z, home.datum + 0.5) + 0.04;
    return clearRoad({ ...bay, y, length: 4.7 }, walls);
  });
}

function stow(car: Car, kind: string) {
  const style = styleOf(kind);
  homeCars.add(car);
  sent.set(kind, performance.now());
  if (game.network.online())
    game.network.stow(car, [car.origin.x, car.origin.z], style);
}

// Puts an own car that is not in the world, or one that nobody uses, at a
// place near the home.
export function putCar(kind: string, spot: Bay, near: number) {
  const { fleet } = game.world,
    own = fleet.cars[myCars.get(kind) ?? -1],
    car = own && !own.locked && !own.driver && !own.held ? own : freshCar(kind);
  if (!car) return undefined;
  const y = groundY(spot.x, spot.z, near + 0.5) + car.clearance;
  fleet.dress(car.id, styleOf(kind));
  car.locked = false;
  ownCars.add(car);
  myCars.set(kind, car.id);
  fleet.parkAt([car.id, spot.x, spot.z, spot.angle, y]);
  stow(car, kind);
  return car;
}

const still = (car: Car) => !car.driver && !car.held && !car.loose;

function settle(kind: string, homes: LotPlan[], now: number) {
  const car = outCar(kind);
  if (car) {
    const parked =
      still(car) &&
      isSpare(car.id) &&
      !isSunk(car) &&
      homes.some((home) =>
        driveBays(home).some((b) => Math.hypot(b.x - car.x, b.z - car.z) < 4),
      );
    if (!parked) return;
    const style = styleOf(kind);
    if (homeCars.has(car) && String(car.style) === String(style)) return;
    game.world.fleet.dress(car.id, style);
    return stow(car, kind);
  }
  // The server had no place for it.
  if (now - (sent.get(kind) ?? -Infinity) < 2 * every)
    return void wait.set(kind, now + patience);
  if (now < (wait.get(kind) ?? 0)) return;
  for (const home of homes) {
    const bay = openBay(home, shy);
    if (bay) return void putCar(kind, bay, home.datum);
  }
}

// The cars of a player stand on the driveways of their homes.
export function stepHomes(now: number) {
  if (now - last < every) return;
  last = now;
  for (const car of homeCars)
    if (!still(car) || atBase(car)) homeCars.delete(car);
  if (!game.network.ready() || !funds.held) return;
  const homes = myHomes();
  if (homes.length)
    for (const kind of kindsOwned()) settle(kind, homes, now);
}
