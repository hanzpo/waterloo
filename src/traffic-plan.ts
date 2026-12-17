import type { LoopVehicle, Obstacle } from "./road-types.ts";
import type { Berth } from "./traffic-timetable.ts";
import { lfs } from "./bus-model.ts";
import { clamp } from "./scalar.ts";
import {
  crossings,
  lane,
  laneOffset,
  mod,
  ringRoad,
  signed,
  smooth,
} from "./traffic-road.ts";
import { timetable } from "./traffic-timetable.ts";

// The Davis Centre stop: bus centre beside the shelter, with the bay
// taper inside the painted BUS ONLY lane.
const busStop: [number, number] = [288.27, -68.53];

const roadHalf = 4.2;
const stuckLimit = 30;
const comfort = 2.6,
  hardest = 8.5;

const paints = [0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc];

interface Size {
  width: number;
  length: number;
  height: number;
  front: number;
  rear: number;
  cruise: number;
  accel: number;
}
const kinds = {
  car: {
    width: 1.85,
    cruise: 10.5,
    accel: 1.5,
    front: 1.4,
    rear: -1.4,
    height: 1.6,
  },
  bus: {
    ...lfs,
    cruise: 10.5,
    accel: 0.9,
  },
};

interface Seen extends Obstacle {
  s: number;
  lat: number;
  vlat: number;
  vs: number;
  face: number;
}

export interface RoadEvent {
  car: LoopVehicle;
  type: string;
  stop?: number;
  for?: Seen;
}

// What the player can see of a vehicle, now and at station u.
interface View {
  near: (car: LoopVehicle) => boolean;
  far: (car: LoopVehicle, u: number) => boolean | "snap";
  unseen: (car: LoopVehicle, u: number) => boolean;
}

interface TrafficPlan {
  road: ReturnType<typeof ringRoad>;
  lanes: ReturnType<typeof lane>[];
  vehicles: LoopVehicle[];
  stopU: number;
  stops: Berth[];
  bay: (u: number) => number;
  step: (
    dt: number,
    clock: number,
    obstacles?: Obstacle[],
    near?: View["near"],
    far?: View["far"],
    unseen?: View["unseen"],
  ) => RoadEvent[];
  pose: (car: LoopVehicle) => {
    x: number;
    z: number;
    angle: number;
    steer: number;
  };
  settle: (car: LoopVehicle, clock: number) => void;
  tables: {
    car: ReturnType<typeof timetable>;
    back: ReturnType<typeof timetable>;
    bus: ReturnType<typeof timetable>;
  };
  lane: (car: LoopVehicle) => ReturnType<ReturnType<typeof lane>["at"]>;
}

export function trafficPlan({
  road = ringRoad(),
  cars = 3,
  buses = 2,
  dwell = 14,
}: {
  road?: ReturnType<typeof ringRoad>;
  cars?: number;
  buses?: number;
  dwell?: number;
} = {}): TrafficPlan {
  const L = road.length;
  const ahead = lane(road, 1),
    back = lane(road, -1);
  // Body centres at the curbs, not the GTFS flag or the shelter roof. The
  // steering axle enters first.
  const stops: Berth[] = [];
  function berth(
    id: number,
    point: [number, number],
    [enter, level, leave, end]: number[],
  ) {
    const site = road.locate(...point);
    if (!site) return;
    stops.push({
      id,
      u: ahead.param(site.s),
      depth: site.lat - laneOffset,
      enter,
      level,
      leave,
      end,
    });
  }
  berth(1123, busStop, [-40, -20, 9, 24]);
  berth(2515, [158.175, 373.9], [-28, -4, 4, 20.7]);
  berth(2516, [-131.24, 332.92], [-25, -7, 11, 29]);
  berth(2530, [-51.482, 27.708], [-22.5, -1.5, 2.25, 22]);
  berth(2518, [-200.586, -322.057], [-20, -4, 0, 16]);
  berth(2519, [4.07, -368.455], [-20, -2.94, 11, 42]);
  const stopU = stops[0]?.u;
  const bay = (u: number) => {
    for (const stop of stops) {
      const d = signed(u - stop.u, L);
      if (d < stop.enter || d > stop.end) continue;
      const { depth, level, enter, leave, end } = stop;
      if (d < level) return depth * smooth((d - enter) / (level - enter));
      if (d > leave) return depth * smooth((end - d) / (end - leave));
      return depth;
    }
    return 0;
  };
  function nearby(u: number) {
    return stops.find((stop) => Math.abs(signed(stop.u - u, L)) < 150);
  }
  ahead.bay = bay;
  const carTable = timetable(ahead, kinds.car);
  const backTable = timetable(back, kinds.car);
  const busTable = timetable(ahead, { ...kinds.bus, stops, dwell, bay });
  const lanes = [ahead, back];
  for (const track of lanes)
    track.crossings = crossings
      .map(([x, z, half]) => {
        const at = road.locate(x, z);
        return at && { u: track.param(at.s), half };
      })
      .filter(Boolean) as { u: number; half: number }[];
  const vehicles: LoopVehicle[] = [];
  const ready = (
    { length, ...size }: Size,
    track: ReturnType<typeof lane>,
    table: ReturnType<typeof timetable>,
    phase: number,
  ) => ({
    ...size,
    length,
    id: vehicles.length,
    lane: track,
    table,
    phase,
    x: 0,
    z: 0,
    angle: 0,
    steer: 0,
    open: 0,
    hold: 0,
    u: 0,
    v: 0,
    offset: 0,
    travel: 0,
    wait: 0,
    stuck: 0,
    gone: false,
    dwell: 0,
    served: false,
    brake: false,
    hard: false,
    started: false,
  });
  function addCar(
    track: ReturnType<typeof lane>,
    table: ReturnType<typeof timetable>,
    i: number,
    late: number,
    long: number,
  ) {
    const length = 4.62 + 0.16 * long;
    vehicles.push({
      ...ready(
        { ...kinds.car, length },
        track,
        table,
        ((i + late) / cars) * table.lap,
      ),
      kind: "car",
      paint: paints[vehicles.length % paints.length],
      label: length > 4.7 ? "SUV" : "sedan",
    });
  }
  for (let i = 0; i < cars; i++) addCar(ahead, carTable, i, 0.37, i % 2);
  for (let i = 0; i < cars; i++) addCar(back, backTable, i, 0.12, (i + 1) % 2);
  for (let i = 0; i < buses; i++)
    vehicles.push({
      ...ready(kinds.bus, ahead, busTable, (i / buses) * busTable.lap),
      kind: "bus",
    });

  function settle(car: LoopVehicle, clock: number) {
    const s = car.table.sample(clock + car.phase);
    car.u = mod(s.u, L);
    car.v = s.v;
    car.offset = car.kind === "bus" ? bay(car.u) : 0;
    if (car.kind !== "bus") return;
    const berth = nearby(car.u);
    const past = berth && signed(car.u - berth.u, L);
    car.served = past! >= 0 && past! < 60 && s.waiting === undefined;
    car.dwell = s.waiting ?? 0;
    car.hold = dwell;
    car.open = 0;
  }
  // Cars and buses have different lap times. At join time their two
  // timetable samples can coincide. Start in the widest gap, then work
  // back through each queue, including a queue straddling station zero.
  function startFleet(clock: number) {
    for (const car of vehicles) {
      settle(car, clock);
      car.started = true;
    }
    for (const lane of lanes) {
      const queue = vehicles
        .filter((car) => car.lane === lane)
        .sort((a, b) => a.u - b.u || a.id - b.id);
      const count = queue.length;
      if (count < 2) continue;
      let first = count - 1;
      let largest = L + queue[0].u - queue[first].u;
      for (let i = 0; i < count - 1; i++) {
        const space = queue[i + 1].u - queue[i].u;
        if (space > largest) {
          largest = space;
          first = i;
        }
      }
      let lead = queue[first],
        position = lead.u;
      for (let k = 1; k < count; k++) {
        const car = queue[mod(first - k, count)];
        const target = car.u - (k > first ? L : 0);
        const limit = position - (lead.length + car.length) / 2 - 2.4;
        position = target;
        if (
          car.served ||
          lead.served ||
          Math.abs(car.offset - lead.offset) <
            (car.width + lead.width) / 2 + 0.3
        ) {
          position = Math.min(target, limit);
          car.u = mod(position, L);
          if (car.kind === "bus") {
            car.offset = bay(car.u);
            if (position < target) {
              car.dwell = 0;
              car.served = false;
            }
          }
          car.v = Math.min(
            car.v,
            Math.sqrt(lead.v ** 2 + 2 * comfort * (limit - position)),
          );
        }
        lead = car;
      }
    }
  }
  // Where a body stands: front and rear axles follow the lane, and the
  // centre sits between them, so a long bus cuts inside a bend.
  function pose(car: LoopVehicle) {
    const { lane: track } = car;
    const off = (u: number) => (car.kind === "bus" ? (track.bay?.(u) ?? 0) : 0);
    const f = track.at(car.u + car.front, off(car.u + car.front)),
      r = track.at(car.u + car.rear, off(car.u + car.rear));
    const dx = f.x - r.x,
      dz = f.z - r.z,
      l = Math.hypot(dx, dz) || 1;
    const angle = Math.atan2(dx, dz);
    // The front tyres follow the bend of the pull-out, even on a
    // straight road. A positive lane offset points to the vehicle's right.
    const axle = car.u + car.front;
    const turn =
      Math.atan2(f.fx, f.fz) - Math.atan(off(axle + 0.5) - off(axle - 0.5));
    return {
      x: r.x - (dx / l) * car.rear,
      z: r.z - (dz / l) * car.rear,
      angle,
      steer: Math.atan2(Math.sin(turn - angle), Math.cos(turn - angle)),
    };
  }
  function survey(list: Obstacle[]) {
    const found: Seen[] = [];
    for (const o of list) {
      const at = road.locate(o.x, o.z);
      if (!at) continue;
      const vx = o.vx ?? 0,
        vz = o.vz ?? 0;
      found.push({
        ...o,
        s: at.s,
        lat: at.lat,
        vlat: vx * -at.tz + vz * at.tx,
        vs: vx * at.tx + vz * at.tz,
        face:
          o.angle === undefined
            ? 0
            : Math.sin(o.angle) * -at.tz + Math.cos(o.angle) * at.tx,
      });
    }
    return found;
  }
  function limit(car: LoopVehicle, free: number, lead = 0) {
    return Math.sqrt(
      Math.max(0, 2 * comfort * free + lead * lead * (comfort / 3.5)),
    );
  }
  interface Sight {
    safe: number;
    blocker: LoopVehicle | Seen | null;
    urgent: boolean;
  }
  function watch(car: LoopVehicle, others: LoopVehicle[], seen: Seen[]): Sight {
    const { lane: track } = car,
      dir = track.dir;
    let safe = Infinity,
      blocker: LoopVehicle | Seen | null = null,
      urgent = false;
    const look = Math.max(20, (car.v * car.v) / (2 * comfort) + 16);
    const centreLat = laneOffset + car.offset;
    const take = (
      v: number,
      who: LoopVehicle | Seen | null,
      sudden: boolean,
    ) => {
      if (v < safe) {
        safe = v;
        blocker = who;
        urgent = sudden;
      }
    };
    for (const o of others) {
      if (o === car || o.gone || o.lane !== track) continue;
      const gap = mod(o.u - car.u, L);
      if (gap > look + 20 || gap <= 0) continue;
      // Once a bus starts merging out of its bay, reserve the through
      // lane for both its leader and its follower, including on clock join.
      const side = o.served ? 0 : o.offset;
      if (
        Math.abs(side - (car.served ? 0 : car.offset)) >
        (o.width + car.width) / 2 + 0.3
      )
        continue;
      const free = gap - (o.length + car.length) / 2 - 2.4;
      take(limit(car, free, o.v), o, false);
    }
    for (const o of seen) {
      const u = track.param(o.s),
        along = signed(u - car.u, L),
        lat = dir * o.lat,
        vlat = dir * o.vlat;
      if (along < -car.length / 2 || along > look) continue;
      // Someone standing on the platform just outside a closed door
      // isn't in the lane. Keep the extra buffer for a person stepping in.
      const atPlatform =
        car.kind === "bus" &&
        car.offset > 1 &&
        lat > centreLat &&
        o.still &&
        !o.car;
      const half = car.width / 2 + o.r + (atPlatform ? 0 : 0.35);
      const reach = clamp(
        (along - car.length / 2) / Math.max(car.v, 2),
        0,
        1.8,
      );
      const lo = Math.min(lat, lat + vlat * reach),
        hi = Math.max(lat, lat + vlat * reach);
      if (hi > centreLat - half && lo < centreLat + half) {
        const free = along - car.length / 2 - o.r - (o.car ? 2.2 : 1.5);
        const lead = o.car ? Math.max(0, dir * o.vs) : 0;
        take(limit(car, free, lead), o, true);
      }
      if (o.car) continue;
      for (const c of track.crossings) {
        const ahead = mod(c.u - car.u, L) - car.length / 2;
        if (ahead < -0.5 || ahead > look + 6) continue;
        if (Math.abs(signed(u - c.u, L)) > c.half + 0.9) continue;
        const side = Math.sign(lat) || 1,
          edge = Math.abs(lat);
        const onRoad = edge < roadHalf;
        const stepping =
          edge < roadHalf + 2.3 &&
          (side * vlat < -0.25 ||
            (o.still && edge < roadHalf + 1.3 && side * dir * o.face < -0.5));
        if (!onRoad && !stepping) continue;
        const free = ahead - c.half - 1.2;
        if (free < (car.v * car.v) / (2 * 6) - 0.5 && !onRoad) continue;
        take(limit(car, Math.max(0, free)), o, false);
      }
    }
    if (car.kind === "bus" && !car.served) {
      const berth = nearby(car.u);
      const gap = berth && signed(berth.u - car.u, L);
      if (gap! > -0.6 && gap! < 140)
        take(car.dwell > 0 ? 0 : limit(car, Math.max(0, gap!)), null, false);
    }
    return { safe, blocker, urgent };
  }
  function clearBehind(bus: LoopVehicle) {
    for (const o of vehicles) {
      if (o === bus || o.gone || o.lane !== bus.lane || o.offset > 1.5)
        continue;
      const d = signed(o.u - bus.u, L);
      if (d > -24 && d < 9) return false;
    }
    return true;
  }
  interface Intent extends Sight {
    goal: number;
    waiting?: number | undefined;
  }
  // The speed that the timetable and the road ahead ask for. One that left the
  // road comes back where nobody can see it.
  function intend(
    car: LoopVehicle,
    clock: number,
    seen: Seen[],
    { near, far, unseen }: View,
  ): Intent | null {
    const s = car.table.sample(clock + car.phase);
    if (car.gone) {
      if (unseen(car, s.u)) {
        settle(car, clock);
        car.gone = false;
        car.stuck = 0;
      }
      return null;
    }
    let e = signed(s.u - car.u, L);
    const remote = far(car, s.u);
    if (remote === "snap" && Math.abs(e) > 40) {
      settle(car, clock);
      e = 0;
    }
    const here = car.table.speed(car.u);
    const top = remote ? 1.7 * here + 1 : Math.min(13, 1.2 * here + 0.6);
    const goal = clamp(s.v + 0.3 * e, 0.6 * here, top);
    const view = watch(car, vehicles, near(car) ? seen : []);
    return { goal, waiting: s.waiting, ...view };
  }
  function drive(car: LoopVehicle, { goal, safe, urgent }: Intent, dt: number) {
    const before = car.v,
      target = Math.min(goal, safe);
    if (target >= car.v) car.v = Math.min(target, car.v + car.accel * dt);
    else {
      const rate = safe <= goal ? (urgent ? hardest : 5) : comfort;
      car.v = Math.max(target, car.v - rate * dt);
    }
    car.hard = before - car.v > 4.2 * dt;
    car.brake = before - car.v > 1.2 * dt || car.v < 0.3;
    car.u = mod(car.u + car.v * dt, L);
    car.travel += car.v * dt;
    car.offset = car.kind === "bus" ? bay(car.u) : 0;
  }
  // A bus drives up to its stop, opens, holds, closes and waits for a gap.
  // Then the stop is served until the bus is well past it.
  function serve(
    bus: LoopVehicle,
    waiting: number | undefined,
    dt: number,
    events: RoadEvent[],
  ) {
    const berth = nearby(bus.u);
    const gap = berth && signed(bus.u - berth.u, L);
    if (bus.served || !(Math.abs(gap!) < 0.7) || bus.v >= 0.2) {
      bus.dwell = 0;
      bus.open = 0;
      if (bus.served && (!berth || gap! > 60 || gap! < -1)) bus.served = false;
      return;
    }
    bus.v = 0;
    // Hold to the clock when on time. Recover a delay by trimming
    // the wait, never by skipping the opening and closing cycle.
    if (!bus.dwell) bus.hold = Math.max(dwell * 0.6, dwell - (waiting ?? 0));
    bus.dwell += dt;
    // Set the parking brake, hold the entrance, then let the leaves
    // settle against the seals before releasing the brake. Waiting for
    // a traffic gap after that must never restart the opening cycle.
    const release = bus.hold;
    const phase = clamp(
      Math.min((bus.dwell - 0.32) / 1.12, (release - 0.32 - bus.dwell) / 1.28),
      0,
      1,
    );
    bus.open = smooth(phase);
    if (bus.dwell >= release && clearBehind(bus)) {
      bus.served = true;
      bus.dwell = 0;
      events.push({ car: bus, type: "depart", stop: berth!.id });
    }
  }
  // Honk at a person in the way. One that nothing lets through leaves the road.
  function lose(
    car: LoopVehicle,
    blocker: Sight["blocker"],
    dt: number,
    events: RoadEvent[],
  ) {
    if (blocker && "player" in blocker && blocker.player && car.v < 0.4) {
      car.wait += dt;
      if (car.wait > 1.7) {
        car.wait = -1.3;
        events.push({ car, type: "horn", for: blocker });
      }
    } else car.wait = 0;
    car.stuck = car.v < 0.3 && !car.dwell ? car.stuck + dt : 0;
    if (car.stuck <= stuckLimit) return;
    car.gone = true;
    car.v = 0;
    car.brake = false;
    events.push({ car, type: "gone" });
  }
  function step(
    dt: number,
    clock: number,
    obstacles: Obstacle[] = [],
    near: View["near"] = () => true,
    far: View["far"] = () => false,
    unseen: View["unseen"] = () => true,
  ) {
    const seen = survey(obstacles);
    const events: RoadEvent[] = [];
    if (vehicles.length && !vehicles[0].started) startFleet(clock);
    const view = { near, far, unseen };
    const intents = vehicles.map((car) => intend(car, clock, seen, view));
    for (let i = 0; i < vehicles.length; i++) {
      const car = vehicles[i],
        intent = intents[i];
      if (!intent) continue;
      drive(car, intent, dt);
      if (car.kind === "bus") serve(car, intent.waiting, dt, events);
      lose(car, intent.blocker, dt, events);
    }
    return events;
  }
  return {
    road,
    lanes,
    vehicles,
    stopU,
    stops,
    bay,
    step,
    pose,
    settle,
    lane: (car) => car.lane.at(car.u, car.offset),
    tables: { car: carTable, back: backTable, bus: busTable },
  };
}
