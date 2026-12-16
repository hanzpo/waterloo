import type { Trip } from "./ion-riders.ts";
import type {
  Lane,
  Person,
  RiderState,
  WaitingSpot,
  WalkerSlot,
} from "./types.ts";
import type { CommuterPool } from "./commuter-pool.ts";
import type { crowdLevel } from "./class-change.ts";
import type { CommuterRoutes } from "./commuter-routes.ts";
import { far, pick } from "./commuter-pool.ts";
import { journey, stand } from "./commuter-lanes.ts";
import { location, length as islandLength } from "./island.ts";
import {
  alightAt,
  boardAt,
  canBoard,
  carFloor,
  doorStations,
  doorsWarn,
  gatherLast,
  gatherLead,
  inside,
  keepOnDeck,
  nextService,
  platformPoint,
  trackFacing,
  waitingSpots,
  walkLane,
} from "./ion-riders.ts";

const rand = Math.random;

interface Side {
  direction: number;
  spots: WaitingSpot[];
  face: number;
  key: number | null;
  alight: number;
  alighted: number;
  gather: number;
}

type Level = ReturnType<typeof crowdLevel>;

interface RiderOptions {
  pool: CommuterPool;
  routes: CommuterRoutes;
  trips: Trip[];
  phone: boolean;
  most: number;
}

// The people who wait for, board and leave the trains at the university stop.
export function platformRiders({
  pool: { slots, free, count, start, release },
  routes: { graph, doors, ends, treeOf },
  trips,
  phone,
  most,
}: RiderOptions) {
  const middle = platformPoint(1, islandLength / 2, 0);
  const sides = new Map<number, Side>(
    [1, -1].map((direction) => [
      direction,
      {
        direction,
        spots: waitingSpots(direction),
        face: trackFacing(direction),
        key: null,
        alight: 0,
        alighted: 0,
        gather: 0,
      },
    ]),
  );
  function spawnWaiter(
    slot: WalkerSlot,
    side: Side,
    player: Person,
    arriving: number,
  ) {
    const spots = side.spots.filter((s) => !s.taken);
    if (!spots.length) return false;
    const spot = pick(spots);
    const n = slot.n;
    const speed = (1.25 + rand() * 0.3) * n.stature!;
    const end = spot.s < islandLength / 2 ? ends[0] : ends[1];
    const platform = [
      platformPoint(side.direction, end.lane, walkLane),
      platformPoint(side.direction, spot.s, walkLane),
      [spot.x, spot.z],
    ];
    const onDeck = Math.abs(end.lane - spot.s) + 2 + 5;
    const budget = (arriving - 14) * speed - onDeck;
    const tree = treeOf(end.node)!;
    const choices: number[] = [];
    for (const i of graph.nodes) {
      const d = tree.dist[i];
      if (d < 10 || d > Math.min(85, budget)) continue;
      const seen = Math.hypot(graph.x[i] - player.x, graph.z[i] - player.z);
      if (seen < 34 || seen > 85) continue;
      choices.push(i);
    }
    let route: number[][] | null;
    if (choices.length) route = graph.toRoot(tree, pick(choices));
    else if (far(end.point, player) > 26) route = [end.point];
    else return false;
    spot.taken = slot;
    start(
      slot,
      "rider",
      journey([...route!, ...platform], speed, {
        offset: 0,
        keep: keepOnDeck,
        rest: route!.length === 1,
        stop: true,
      }),
    );
    slot.side = side;
    slot.spot = spot;
    slot.state = "coming";
    slot.phoneChance = rand() < 0.45;
    return true;
  }

  function spawnAlighter(slot: WalkerSlot, side: Side) {
    const s = pick(doorStations);
    const end = s < islandLength / 2 ? ends[0] : ends[1];
    const homes = doors.filter((d) => {
      const dist = treeOf(end.node)!.dist[d.node];
      return dist > 30 && dist < 320;
    });
    const n = slot.n;
    const tail = homes.length
      ? (() => {
          const home = pick(homes);
          return [
            ...graph.toRoot(treeOf(home.node)!, end.node)!,
            home.landing,
            home.sill,
          ];
        })()
      : [end.point];
    const route = [
      platformPoint(side.direction, s + (rand() - 0.5) * 0.4, inside),
      platformPoint(side.direction, s, walkLane - 0.1 + rand() * 0.2),
      platformPoint(side.direction, end.lane, walkLane),
      ...tail,
    ];
    start(
      slot,
      "rider",
      journey(route, (1.3 + rand() * 0.35) * n.stature!, {
        offset: 0,
        keep: keepOnDeck,
        rest: true,
        floor: carFloor,
      }),
    );
    slot.side = side;
    slot.state = "leaving";
    return true;
  }

  function turn(slot: WalkerSlot, state: RiderState, lane: Lane) {
    slot.state = state;
    slot.lane = lane;
    slot.n.reset!(lane);
  }

  function board(slot: WalkerSlot, side: Side) {
    const n = slot.n;
    const s = slot.spot!.door;
    slot.spot!.taken = null;
    slot.spot = null;
    const lane = journey(
      [
        [n.x, n.z],
        platformPoint(side.direction, s, 1.75),
        platformPoint(side.direction, s, inside + 0.25),
      ],
      1.3 * n.stature!,
      { rest: true, floor: carFloor },
    );
    turn(slot, "boarding", lane);
  }

  // The doors shut while someone was held up on the way through them. Past
  // the door they ride with the train. On the deck they wait for the next one.
  function missTrain(slot: WalkerSlot, side: Side) {
    const { n, state } = slot;
    const [s, r] = location(n.x, n.z);
    if (s > 0 && s < islandLength && Math.abs(r) > 2.1 && Math.abs(r) < 3.5)
      return release(slot);
    if (state !== "boarding" || !n.free!() || n.down) return;
    const spot = pick(side.spots.filter((s) => !s.taken));
    if (!spot) return release(slot);
    spot.taken = slot;
    slot.spot = spot;
    turn(
      slot,
      "coming",
      journey(
        [
          [n.x, n.z],
          [spot.x, spot.z],
        ],
        1.3 * n.stature!,
        { keep: keepOnDeck, rest: true, stop: true },
      ),
    );
  }

  // Send people to the platform, spread over the time until the train comes.
  function gather(
    side: Side,
    mine: WalkerSlot[],
    arriving: number,
    level: Level,
    player: Person,
    dt: number,
  ) {
    side.gather -= dt;
    const want = phone
      ? 2 + Math.round(level.level)
      : 3 + Math.round(4 * level.level);
    const waiting = mine.filter(
      (s) => s.state === "coming" || s.state === "waiting",
    ).length;
    if (side.gather > 0 || waiting >= want || count("rider") >= most) return;
    const slot = free();
    if (slot && spawnWaiter(slot, side, player, arriving))
      side.gather = (arriving - gatherLast - 12) / Math.max(1, want - waiting);
    else side.gather = 1;
  }

  // A few people get off each train, one after the other.
  function alight(
    side: Side,
    trip: Trip,
    dwell: number,
    near: boolean,
    level: Level,
  ) {
    const key = trip.cycle * trips.length + trips.indexOf(trip);
    if (side.key !== key) {
      side.key = key;
      side.alighted = 0;
      side.alight =
        near && dwell < 2
          ? phone
            ? 1 + Math.round(level.level)
            : 1 + Math.round(rand() + 3 * level.level)
          : 0;
    }
    while (side.alighted < side.alight && dwell >= alightAt(side.alighted)) {
      side.alighted++;
      const slot = free();
      if (slot && count("rider") < most) spawnAlighter(slot, side);
    }
  }

  function boardWaiting(side: Side, mine: WalkerSlot[], dwell: number) {
    const ready = mine
      .filter((s) => s.state === "waiting")
      .sort(
        (a, b) =>
          Math.abs(a.spot!.s - a.spot!.door) -
          Math.abs(b.spot!.s - b.spot!.door),
      );
    let order = mine.filter((s) => s.state === "boarding").length;
    for (const slot of ready) {
      if (!slot.n.free!() || slot.n.down) continue;
      if (dwell < boardAt(order)) break;
      const walk = 4 / (1.3 * slot.n.stature!);
      if (!canBoard(dwell, walk)) break;
      board(slot, side);
      order++;
    }
  }

  // Someone who has come to their spot waits there. Returns whether they did.
  function settle(slot: WalkerSlot) {
    const { n } = slot;
    if (slot.state !== "coming" || !slot.lane!.done || !n.free!() || n.down)
      return false;
    const face = slot.side!.face + (rand() - 0.5) * 0.7;
    turn(slot, "waiting", stand(n.x, n.z, n.angle, face));
    n.phoneOut = slot.phoneChance;
    return true;
  }

  function update(dt: number, player: Person, level: Level) {
    const near = far(middle, player) < 135;
    for (const side of sides.values()) {
      const service = nextService(trips, side.direction);
      if (!service) continue;
      const { trip, arriving, dwell } = service;
      const mine = slots.filter((s) => s.on && s.side === side);
      if (dwell === null || (dwell > doorsWarn && !trip.accepting))
        for (const slot of mine)
          if (slot.state === "boarding" || slot.state === "leaving")
            missTrain(slot, side);
      if (dwell !== null) {
        alight(side, trip, dwell, near, level);
        if (trip.accepting) boardWaiting(side, mine, dwell);
      } else if (near && arriving > gatherLast && arriving < gatherLead)
        gather(side, mine, arriving, level, player, dt);
    }
  }
  return { update, settle };
}
