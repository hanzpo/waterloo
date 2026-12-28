import type { Trip } from "./ion-riders.ts";
import type { Building, Lane, LanePose, Person } from "./types.ts";
import type { Player, Walls } from "./motion.ts";
import { davisLine } from "./davis-line.ts";
import { teaLine } from "./tea-line.ts";
import { crowdLevel } from "./class-change.ts";
import { commuterPool } from "./commuter-pool.ts";
import { commuterRoutes } from "./commuter-routes.ts";
import { platformRiders } from "./commuter-riders.ts";
import { streetWalkers } from "./commuter-streets.ts";
import { campusWalkers } from "./commuter-walkers.ts";

export interface OptionsParts {
  paths: [string, number[][]][];
  buildings: Building[];
  streetLane: (value0: number[], height: number) => Lane;
  trips?: Trip[];
  clock?: () => number;
  phone: boolean;
  people: Player[];
  walls?: Walls;
  visibleStart?: (point: LanePose) => boolean;
  openDoor?: (n: { x: number; y?: number | undefined; z: number }) => unknown;
}

export function commuters({
  paths,
  buildings,
  streetLane,
  trips = [],
  clock = () => Date.now() / 1000,
  phone,
  people,
  openDoor = () => {},
  walls,
  visibleStart = () => false,
}: OptionsParts) {
  const routes = commuterRoutes(paths, buildings);
  const pool = commuterPool(people);
  const { slots, free, count, start, release } = pool;
  const ridersMax = phone ? Math.min(6, people.length >> 1) : 14;
  const walkersMax = people.length - ridersMax;
  const riders = platformRiders({
    pool,
    routes,
    trips,
    phone,
    most: ridersMax,
  });
  const walkers = campusWalkers(pool, routes, openDoor, visibleStart);
  const streets = streetWalkers(
    pool,
    streetLane,
    phone,
    openDoor,
    visibleStart,
    walls,
  );
  let level = { base: 0, surge: 0, level: 0, activity: 0 },
    lastX = Infinity,
    lastZ = Infinity,
    sampled = -Infinity,
    spawnWait = 0,
    elapsed = 0;
  const tea = teaLine({
    phone,
    free,
    start: (slot, _, lane) => start(slot, "tea", lane),
    release,
    openDoor,
  });
  // Borrow from the same bounded pool as the outdoor foot traffic. A
  // distant walker hidden outside DC can yield its place at class change.
  function counterSlot(player: Person) {
    const slot =
      free() ??
      slots.find(
        ({ kind, n }) =>
          kind === "walker" &&
          n.free!() &&
          !n.down &&
          !n.seen &&
          Math.hypot(n.x - player.x, n.z - player.z) > 45,
      );
    if (slot?.on) release(slot);
    return slot;
  }
  const counter = davisLine({
    phone,
    free: counterSlot,
    start: (slot, _, lane) => start(slot, "coffee", lane),
    release,
  });
  function update(dt: number, player: Person) {
    elapsed += dt;
    if (elapsed - sampled >= 1) {
      sampled = elapsed;
      level = crowdLevel(update.time ?? clock());
    }
    for (const slot of slots) {
      if (!slot.on || slot.kind === "tea" || slot.kind === "coffee") continue;
      const { n } = slot,
        range = Math.hypot(n.x - player.x, n.z - player.z);
      if (riders.settle(slot)) continue;
      walkers.arrive(slot);
      if (slot.lane!.done || range > 92) release(slot);
    }
    riders.update(dt, player, level);
    tea(dt, player);
    const reserved = counter(dt, player);
    streets(player, dt, level.activity);
    const campus = level.base + 0.12 + 0.26 * level.activity;
    const target = Math.min(
      people.length - reserved,
      Math.round((campus + (1 - campus) * level.surge) * walkersMax),
    );
    // A new arrival can already see people midway through their walk.
    if ((player.x - lastX) ** 2 + (player.z - lastZ) ** 2 > 180 ** 2) {
      for (let i = 0; i < Math.min(target, phone ? 3 : 6); i++) {
        const slot = free();
        if (!slot || !walkers.spawn(slot, player, level.surge, true)) break;
      }
    }
    lastX = player.x;
    lastZ = player.z;
    spawnWait -= dt;
    if (spawnWait <= 0 && count("walker") < target) {
      const slot = free();
      spawnWait = level.surge > 0.3 ? 0.32 : 0.62;
      if (slot && !walkers.spawn(slot, player, level.surge)) spawnWait = 0.8;
    }
  }
  update.active = pool.active;
  update.slots = slots;
  update.level = () => level;
  update.time = null as number | null;
  return update;
}
