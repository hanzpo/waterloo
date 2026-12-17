import type { Player } from "./motion.ts";
import type { busSignals } from "./bus-crossings.ts";
import type { BusRoute } from "./bus-line.ts";
import type {
  Bus,
  BusLine,
  BusModel,
  LineBus,
  Obstacle,
} from "./road-types.ts";
import type { createBus } from "./bus-model.ts";
import type { busShare } from "./bus-share.ts";
import { busGuide } from "./bus-guide.ts";
import { joinQueue, yieldBuses } from "./bus-yield.ts";
import { busLine } from "./bus-line.ts";
import { lfs } from "./bus-model.ts";
import { busCode } from "./ride-code.ts";

const size = 208;
const cell = (x: number, z: number) => (x + 128) * 256 + z;
// Farther away than any bus is drawn.
const hidden = 155;
const mod = (x: number, n: number) => ((x % n) + n) % n;

// Only the time ranges crossing the nine cells around a player are queried.
// Each active duty keeps its own identity when the destination changes.
interface Span {
  from: number;
  to: number;
  step: number;
  cars: LineBus[];
}

export interface BusData {
  lines: BusRoute[];
  names: Record<string, string>;
}

type Place = { x: number; z: number };

// A bus that is not on the road yet. Its line puts it in place.
const newBus = (line: BusLine, code: number, phase: number): LineBus => ({
  ...lfs,
  kind: "bus",
  code,
  line,
  phase,
  delay: 0,
  active: false,
  index: 0,
  x: 0,
  z: 0,
  angle: 0,
  dx: 0,
  dz: 0,
  steer: 0,
  v: 0,
  travel: 0,
  brake: false,
  open: 0,
  hold: 0,
  dwell: 0,
  served: false,
  stop: null,
  next: line.stops[0],
  route: line.stops[0].route,
  destination: line.stops[0].destination,
  last: 0,
  rate: 1,
  step: 0,
  nominal: 0,
  cap: Infinity,
  blocked: Infinity,
  poses: [],
  distances: [],
  reach: 0,
  n: 0,
});
type Signal = ReturnType<typeof busSignals>;

export function busService(
  data: BusData,
  active: Bus[],
  make: () => ReturnType<typeof createBus>,
  release: (car: Bus) => void,
  signal: Signal,
  share: ReturnType<typeof busShare>,
) {
  const cells = new Map<number, Span[]>(),
    fleet = new Map<number, LineBus>();
  const guide = busGuide();
  const due = { delay: 0 } as LineBus;
  let now = 0;
  // A late bus put back on its timetable here would appear further along.
  function returns(bus: LineBus, clock: number, focus: Place) {
    if (!bus.delay || share?.follow(bus.code, clock) !== undefined)
      return false;
    due.phase = bus.phase;
    bus.line.sample(due, clock);
    return Math.hypot(due.x - focus.x, due.z - focus.z) <= size;
  }
  for (const [index, row] of data.lines.entries()) {
    const line = busLine(row, data.names);
    const cars = Array.from({ length: line.count }, (_, i) =>
      newBus(line, busCode(index, i), line.offset + i * line.interval),
    );
    guide.add(line, cars);
    for (const bus of cars) fleet.set(bus.code, bus);
    let key!: number, span!: Span;
    for (let i = 0; i < line.time.length; i++) {
      const next = cell(
        Math.floor(line.x[i] / size),
        Math.floor(line.z[i] / size),
      );
      if (key !== next) {
        key = next;
        span = { from: line.time[i], cars, step: line.interval } as Span;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push(span);
      }
      span.to = line.time[i + 1] ?? line.lap;
    }
  }
  const available: BusModel[] = [];
  // Where the player who has a bus has it now, or null for our own.
  function told(bus: LineBus, clock: number) {
    const delay = share?.follow(bus.code, clock);
    if (delay === undefined) return null;
    const { line, phase, code } = bus;
    const real = (bus.real ??= newBus(line, code, phase));
    real.delay = delay;
    line.sample(real, clock);
    real.v *= 1 - share.rate(code);
    real.step = bus.step;
    real.cap = real.stop ? 0 : signal(real, clock);
    return real;
  }
  const away = (o: Place, focus: Place) =>
    Math.hypot(o.x - focus.x, o.z - focus.z);
  function start(bus: LineBus, clock: number) {
    bus.active = true;
    bus.last = clock;
    active.push(bus);
  }
  // A bus that another player has can be near here at any time of its lap.
  function arrivals(clock: number, focus: Place) {
    for (const code of share.records.keys()) {
      const bus = fleet.get(code);
      if (!bus || bus.active) continue;
      const delay = share.follow(code, clock);
      bus.delay = delay ?? 0;
      if (delay === undefined) {
        share.records.delete(code);
        bus.late = true;
        continue;
      }
      bus.line.sample(bus, clock);
      if (away(bus, focus) <= size) start(bus, clock);
    }
  }
  // Drive to where the player who has the bus says it is. It speeds up,
  // slows down or waits, and only moves at once where nobody sees it.
  function follow(
    bus: LineBus,
    real: LineBus,
    focus: Place,
    rider: Bus | undefined,
  ) {
    const { delay } = real;
    const { lap } = bus.line;
    bus.delay += lap * Math.round((delay - bus.delay) / lap);
    const { step, nominal } = bus;
    const late = delay - bus.delay;
    const unseen =
      bus !== rider && away(bus, focus) > hidden && away(real, focus) > hidden;
    if (!step || (unseen && Math.abs(late) > 1.5)) {
      if (unseen) bus.delay = delay;
      bus.rate = 1 - share.rate(bus.code);
      return;
    }
    const change = share.rate(bus.code) * step;
    const eased = change + (late - change) * (1 - Math.exp(-2.6 * step));
    let rate = Math.max(0, Math.min(1 - eased / step, bus.stop ? 1.8 : 1.4));
    if (nominal > 0.04) {
      // Wait a short time for something that is only in the way here.
      if (late > -0.8) rate = Math.min(rate, bus.blocked / nominal);
      rate = Math.max(
        Math.min(rate, (bus.v + step * 2.2) / nominal),
        (bus.v - step * 4.5) / nominal,
        0,
      );
    }
    bus.rate = rate;
  }
  // The session clock jumped. Put each bus where it must be at the new time.
  function resync(clock: number) {
    const back = clock < now - 0.5;
    if (!back && clock - now <= 0.4) return;
    const restart = !share || clock < now || clock - now > 3;
    for (const bus of active) {
      // These are times on the old clock. They could be hours ahead now.
      if (back) bus.halt = bus.honk = undefined;
      if (!bus.line) continue;
      const delay = share?.follow(bus.code, clock);
      bus.delay = delay ?? (restart ? 0 : bus.delay);
      bus.line.sample(bus, clock);
      if (delay !== undefined) continue;
      if (!bus.stop) signal.enter?.(bus, clock);
      joinQueue(bus, active, clock);
    }
  }
  function admit(bus: LineBus, clock: number, focus: Place) {
    if (bus.active || share?.records.has(bus.code)) return;
    bus.line.sample(bus, clock);
    if (away(bus, focus) > size) {
      bus.late = false;
      return;
    }
    // It was late somewhere else. Let it come in from the edge.
    if (bus.late) return;
    if (!bus.stop) signal.enter?.(bus, clock);
    if (joinQueue(bus, active, clock)) start(bus, clock);
  }
  // The buses that the timetable brings to the nine cells around the player.
  function scheduled(clock: number, focus: Place) {
    const cx = Math.floor(focus.x / size),
      cz = Math.floor(focus.z / size);
    for (let x = cx - 1; x <= cx + 1; x++)
      for (let z = cz - 1; z <= cz + 1; z++) {
        const spans = cells.get(cell(x, z));
        if (!spans) continue;
        for (const { cars, from, to, step } of spans) {
          const t = clock - cars[0].phase;
          const last = Math.floor((t - from) / step);
          for (let i = Math.floor((t - to) / step) + 1; i <= last; i++)
            admit(cars[mod(i, cars.length)], clock, focus);
        }
      }
  }
  // How fast each bus goes through its timetable: 1 is on time, 0 stands.
  function pace(bus: LineBus, focus: Place, rider: Bus | undefined) {
    if (bus.told) follow(bus, bus.told, focus, rider);
    else if (!bus.mesh && bus.v > 0) bus.rate = Math.min(1, bus.cap / bus.v);
    else if (bus.step && bus.nominal > 0.04)
      bus.rate = Math.min(
        (bus.v + bus.step * 1.35) / bus.nominal,
        bus.cap / bus.nominal,
        1 + Math.min(0.095, bus.delay / 1.6),
      );
    else if (bus.stop && bus.dwell > 1.6 && bus.hold - bus.dwell > 2)
      // A late bus keeps its doors open for less time.
      bus.rate = 1 + Math.min(0.8, bus.delay / 40);
  }
  function advance(bus: LineBus, clock: number) {
    bus.delay += bus.step * (1 - bus.rate);
    if (!bus.told) {
      if (bus.delay < -1) bus.delay += bus.line.lap;
      bus.delay = Math.max(0, bus.delay);
    }
    bus.line.sample(bus, clock);
    bus.nominal = bus.v;
    bus.brake ||= bus.rate < 0.93;
    bus.v *= bus.rate;
  }
  function retire(bus: LineBus) {
    if (bus.mesh) {
      release(bus);
      available.push(bus.mesh);
      bus.mesh = null;
    }
    share?.free(bus.code);
    bus.active = false;
    bus.y = undefined;
    bus.delay = 0;
  }
  function dress(bus: LineBus) {
    const mesh: BusModel = (bus.mesh ??= available.pop() ?? make());
    if (mesh.route === bus.route && mesh.destination === bus.destination)
      return;
    mesh.setRoute(bus.route, bus.destination);
    mesh.route = bus.route;
    mesh.destination = bus.destination;
  }
  function tick(clock: number, player: Player, objects: Obstacle[]) {
    resync(clock);
    now = clock;
    const rider = player.bus?.car;
    const focus = rider?.line ? rider : player;
    if (share) arrivals(clock, focus);
    scheduled(clock, focus);
    for (const bus of active) {
      if (!bus.line) continue;
      const elapsed = clock - bus.last;
      bus.last = clock;
      bus.rate = 1;
      bus.step = elapsed > 0 && elapsed <= 0.4 ? elapsed : 0;
      bus.told = told(bus, clock);
      bus.cap = bus.told ? Infinity : bus.stop ? 0 : signal(bus, clock);
    }
    yieldBuses(active, objects);
    for (const bus of active) {
      if (!bus.line) continue;
      if (bus.halt! > clock) {
        const slower = Math.max(0, bus.v - 8 * bus.step);
        bus.cap = Math.min(bus.cap, slower);
        bus.blocked = Math.min(bus.blocked, slower);
      }
      pace(bus, focus, rider);
    }
    for (let i = active.length - 1; i >= 0; i--) {
      const bus = active[i];
      if (!bus.line) continue;
      advance(bus, clock);
      const margin = bus.delay > 0 ? 40 : 5;
      if (
        bus !== rider &&
        away(bus, focus) > size + margin &&
        !returns(bus, clock, focus)
      ) {
        retire(bus);
        active.splice(i, 1);
      } else dress(bus);
    }
  }
  tick.routes = guide.routes;
  tick.label = (player: Player) => guide.label(player, now);
  return tick;
}
