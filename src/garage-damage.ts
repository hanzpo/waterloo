import type { Car, Knock } from "./types.ts";
import { dent, wear } from "./car-damage.ts";

// The game that uses the garage sets these.
export interface GarageEvents {
  dent(id: number, dents: number[]): void;
  shunt(car: Car): void;
  hit(other: Car, hit: Knock): void;
  crash(car: Car, hit: Knock, own: boolean, marks: boolean): void;
  damaged(car: Car, more: number): void;
  // The player had to swim out of their car.
  sunk(): void;
}

const depth = (dents: number[] = []) =>
  dents.reduce((n, v, i) => n + (i % 5 === 4 ? v : 0), 0);

// Keeps the dents of every car, and tells the other games about the ones that
// this game decides.
export function carDamage(on: GarageEvents) {
  const marked = new Set<Car>();
  let markedAt = 0;
  function hurt(car: Car, list?: number[]) {
    car.dents = list?.length ? list : undefined;
    const { power, bent, engine, fumeEnd } = wear(car.dents!, car.spec?.layout);
    car.fumeEnd = fumeEnd;
    car.power = power;
    car.bent = bent;
    car.smoke = engine;
  }
  return {
    marked,
    repair(car: Car) {
      marked.delete(car);
      hurt(car);
    },
    // What everyone else's game says about a car's damage.
    reported(car: Car, list: number[], quiet: boolean) {
      if (marked.has(car) || list.join() === car.dents?.join()) return;
      const more = depth(list) - depth(car.dents);
      hurt(car, list);
      if (more > 0 && !quiet) on.damaged(car, more);
    },
    // Turns the knocks of the last step into dents.
    feel(car: Car, own: boolean) {
      const list = car.knocks;
      if (!list?.length) return;
      car.knocks = [];
      for (const hit of list) {
        const next = dent(car.dents, hit);
        const marks = next.length > 0 && next !== car.dents;
        if (marks) {
          hurt(car, next);
          marked.add(car);
        }
        on.crash(car, hit, own, marks);
        if (own && (hit.other as Car | undefined)?.driver)
          on.hit(hit.other as Car, hit);
      }
    },
    share(now: number) {
      if (!marked.size || now - markedAt <= 250) return;
      markedAt = now;
      for (const car of marked) on.dent(car.id, car.dents!);
      marked.clear();
    },
  };
}
