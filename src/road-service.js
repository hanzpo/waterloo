import { busGuide } from "./bus-guide.js";
import { decide, joinQueue, keepClear, locked, settle, steer, watchRoad } from "./driver.js";
import { busLine } from "./bus-line.js";
import { lfs } from "./bus-model.js";
import { busCode, carCode } from "./ride-code.js";
import { torontoTime } from "./class-change.js";

const size = 208;
const cell = (x, z) => (x + 128) * 256 + z;
// Farther away than any bus is drawn.
const hidden = 155;
const mod = (x, n) => ((x % n) + n) % n;
const rise = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

// The cars of the town. They look alike from a distance, so the pool of
// models is small, and each car keeps one look.
const sizes = [
  { length: 4.62, width: 1.85, front: 1.4, rear: -1.4, height: 1.6 },
  { length: 4.78, width: 1.9, front: 1.4, rear: -1.4, height: 1.75 },
];

// Only the time ranges crossing the nine cells around a player are queried.
// Each active duty keeps its own identity when the destination changes. Away
// from the players a vehicle is only its timetable. Near one it gets a driver.
export function roadService(data, { active, make, release, signal, share, walls, most = 30 }) {
  const cells = new Map(),
    fleet = new Map();
  const guide = busGuide();
  const due = { delay: 0 };
  let now = 0,
    seen = null,
    busy = 1,
    looked = -Infinity,
    counted;
  // A late bus put back on its timetable here would appear further along.
  function returns(bus, clock, focus) {
    if (!bus.delay || share?.follow(bus.code, clock) !== undefined)
      return false;
    due.phase = bus.phase;
    bus.line.sample(due, clock);
    return Math.hypot(due.x - focus.x, due.z - focus.z) <= size;
  }
  for (const [index, row] of data.lines.entries()) {
    const line = busLine(row, data.names);
    guide.add(line, enlist(line, "bus", (i) => busCode(index, i)));
  }
  function enlist(line, kind, codeOf) {
    const cars = Array.from({ length: line.count }, (_, i) => {
      const code = codeOf(i);
      return {
        ...(kind === "bus" ? lfs : sizes[(code * 7) % 3 ? 0 : 1]),
        kind,
        code,
        line,
        phase: line.offset + i * line.interval,
        delay: 0,
        v: 0,
        side: 0,
        yaw: 0,
        odo: 0,
        active: false,
      };
    });
    for (const bus of cars) fleet.set(bus.code, bus);
    let key, span;
    for (let i = 0; i < line.time.length; i++) {
      const next = cell(
        Math.floor(line.x[i] / size),
        Math.floor(line.z[i] / size),
      );
      if (key !== next) {
        key = next;
        span = { from: line.time[i], cars, step: line.interval };
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(span);
      }
      span.to = line.time[i + 1] ?? line.lap;
    }
    return cars;
  }
  const available = [];
  const stolen = new Map();
  // Where the player who has a bus has it now, or null for our own.
  function told(bus, clock) {
    const delay = share?.follow(bus.code, clock);
    if (delay === undefined) return null;
    const { line, phase, code, kind } = bus;
    const real = (bus.real ??= { ...lfs, kind, code, line, phase });
    real.delay = delay;
    real.length = bus.length;
    real.width = bus.width;
    line.sample(real, clock);
    real.side = share.side(code);
    real.yaw = 0;
    settle(real);
    real.v *= 1 - share.rate(code);
    real.step = bus.step;
    real.cap = real.stop ? 0 : signal(real, clock);
    return real;
  }
  const away = (o, focus) => Math.hypot(o.x - focus.x, o.z - focus.z);
  function start(bus, clock) {
    bus.active = bus.fresh = true;
    bus.last = clock;
    bus.y = undefined;
    bus.odo = bus.idle = bus.backing = bus.yaw = 0;
    bus.side = share?.side(bus.code) ?? 0;
    bus.plan = bus.halt = null;
    settle(bus);
    active.push(bus);
  }
  // A bus that another player has can be near here at any time of its lap.
  function arrivals(clock, focus) {
    for (const code of share.records.keys()) {
      const bus = fleet.get(code);
      if (!bus || bus.active || gone(bus, clock)) continue;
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
  function follow(bus, real, focus, rider) {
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
    const least = share.rate(bus.code) > 1 ? -4 : 0;
    let rate = Math.max(least, Math.min(1 - eased / step, bus.stop ? 1.8 : 1.4));
    if (nominal > 0.04) {
      // Wait a short time for something that is only in the way here.
      if (late > -0.8) rate = Math.min(rate, bus.blocked / nominal);
      rate = Math.max(
        Math.min(rate, (bus.v + step * 2.2) / nominal),
        (bus.v - step * 4.5) / nominal,
        least,
      );
    }
    bus.rate = rate;
  }
  // A stolen car comes back on its next lap, when nobody sees it.
  const gone = (bus, clock) => {
    if (!stolen.has(bus.code)) return false;
    if (clock < stolen.get(bus.code)) return true;
    stolen.delete(bus.code);
    return false;
  };
  function retire(bus) {
    const { mesh } = bus;
    release(bus);
    if (bus.kind === "bus" && mesh) {
      available.push(mesh);
      bus.mesh = null;
    }
    share?.free(bus.code);
    bus.active = false;
    bus.delay = bus.side = bus.yaw = 0;
    bus.plan = bus.base = null;
    active.splice(active.indexOf(bus), 1);
  }
  // The distance to the next stop ahead, and from the last one behind.
  function stopGaps(bus) {
    const { line } = bus;
    if (bus.kind !== "bus") {
      bus.stopGap = bus.sinceStop = Infinity;
      return;
    }
    const { arc, length } = line;
    bus.stopGap = mod(arc[bus.next.sample] - bus.travel, length);
    const last = line.stops[(line.stops.indexOf(bus.next) + line.stops.length - 1) % line.stops.length];
    bus.sinceStop = mod(bus.travel - arc[last.sample], length);
  }
  function tick(clock, player, objects) {
    if (clock < now - 0.5 || clock - now > 0.4) {
      const restart = !share || clock < now || clock - now > 3;
      for (const bus of active) {
        if (!bus.line) continue;
        const delay = share?.follow(bus.code, clock);
        bus.delay = delay ?? (restart ? 0 : bus.delay);
        bus.line.sample(bus, clock);
        if (delay !== undefined) continue;
        if (!bus.stop) signal.enter?.(bus, clock);
        joinQueue(bus, active, clock);
      }
    }
    now = clock;
    const rider = player.bus?.car;
    const focus = rider?.line ? rider : player;
    if (share) arrivals(clock, focus);
    const jumped = !seen || away(seen, focus) > 60;
    seen = { x: focus.x, z: focus.z };
    if (!(Math.abs(clock - counted) < 30)) {
      counted = clock;
      const hour = torontoTime(clock).minutes / 60;
      busy = 0.3 + 0.7 * rise(hour, 5.5, 8) * (1 - rise(hour, 18.5, 23.5));
    }
    let cars = 0;
    for (const bus of active) if (bus.line && bus.kind === "car") cars++;
    const cx = Math.floor(focus.x / size),
      cz = Math.floor(focus.z / size);
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        const spans = cells.get(cell(x, z));
        if (!spans) continue;
        for (const span of spans) {
          const { cars: duty, from, to, step } = span;
          const t = clock - duty[0].phase;
          const last = Math.floor((t - from) / step);
          for (let i = Math.floor((t - to) / step) + 1; i <= last; i++) {
            const bus = duty[mod(i, duty.length)];
            if (bus.active || share?.records.has(bus.code)) continue;
            if (
              bus.kind === "car" &&
              (cars >= most || (bus.code * 0.618034) % 1 > busy || gone(bus, clock))
            )
              continue;
            bus.delay = 0;
            bus.line.sample(bus, clock);
            // A car comes in from the edge, never out of the air.
            if (bus.kind === "car" && !jumped && away(bus, focus) < hidden) continue;
            if (away(bus, focus) > size) {
              bus.late = false;
              continue;
            }
            // It was late somewhere else. Let it come in from the edge.
            if (bus.late) continue;
            if (!bus.stop) signal.enter?.(bus, clock);
            if (!joinQueue(bus, active, clock)) continue;
            start(bus, clock);
            if (bus.kind === "car") cars++;
          }
        }
      }
    }
    for (const bus of active) {
      if (!bus.line) continue;
      const elapsed = clock - bus.last;
      bus.last = clock;
      bus.rate = 1;
      bus.step = elapsed > 0 && elapsed <= 0.4 ? elapsed : 0;
      bus.told = told(bus, clock);
      bus.lit = bus.told ? Infinity : bus.stop ? 0 : signal(bus, clock);
      bus.cap = bus.lit;
    }
    // The drivers look at the road twenty times a second, and steer by what
    // they saw in between.
    const look = !(clock >= looked && clock - looked < 0.045) || active.some((bus) => bus.fresh);
    if (look) {
      looked = clock;
      watchRoad(active, objects, clock);
      for (const bus of active) bus.road = bus.cap;
    } else for (const bus of active) bus.cap = Math.min(bus.cap, bus.road);
    for (const bus of active) {
      if (!bus.line) continue;
      stopGaps(bus);
      if (!bus.told) keepClear(bus);
      if (!bus.told) decide(bus, active, objects, walls, clock);
      if (bus.halt > clock) {
        const slower = Math.max(0, bus.v - 8 * bus.step);
        bus.cap = Math.min(bus.cap, slower);
        bus.blocked = Math.min(bus.blocked, slower);
      }
      if (bus.told) {
        follow(bus, bus.told, focus, rider);
      } else if (bus.fresh && bus.v > 0) {
        bus.rate = Math.min(1, bus.cap / bus.v);
      } else if (!bus.fresh && bus.step && bus.nominal > 0.04) {
        const car = bus.kind === "car";
        const passing = bus.plan && bus.odo > bus.plan.from - 8;
        const top = passing ? (car ? 8 : 6) : Infinity;
        bus.rate =
          bus.backing > 0
            ? Math.max(-4, -Math.min(1.3, Math.abs(Math.min(0, bus.v)) + bus.step) / bus.nominal)
            : Math.max(
                Math.min(
                  (Math.max(0, bus.v) + bus.step * (car ? 2.2 : 1.35)) / bus.nominal,
                  Math.min(top, bus.cap) / bus.nominal,
                  1 + Math.min(car ? 0.14 : 0.095, bus.delay / 1.6),
                ),
                // Brake as hard as the gap needs, up to what the tyres can do.
                (bus.v -
                  bus.step *
                    Math.min(car ? 8 : 6.5, Math.max(bus.lit < bus.v ? 4.5 : 2.6, 1.15 * bus.need))) /
                  bus.nominal,
                0,
              );
      } else if (bus.stop && bus.dwell > 1.6 && bus.hold - bus.dwell > 2) {
        // A late bus keeps its doors open for less time.
        bus.rate = 1 + Math.min(0.8, bus.delay / 40);
      }
    }
    for (let i = active.length - 1; i >= 0; i--) {
      const bus = active[i];
      if (!bus.line) continue;
      bus.delay += bus.step * (1 - bus.rate);
      if (!bus.told) {
        if (bus.delay < -1) bus.delay += bus.line.lap;
        bus.delay = Math.max(0, bus.delay);
      }
      bus.fresh = false;
      const from = bus.travel;
      bus.line.sample(bus, clock);
      const { length } = bus.line;
      let ds = bus.step ? bus.travel - from : 0;
      ds -= length * Math.round(ds / length);
      bus.nominal = bus.v;
      bus.brake ||= bus.rate < 0.93;
      bus.v *= bus.rate;
      bus.reverse = bus.rate < 0;
      if (bus.backing > 0) bus.backing = Math.max(0, bus.backing + Math.min(0, ds));
      if (bus.told) bus.plan = null;
      steer(bus, ds, bus.told?.side);
      settle(bus);
      if (
        bus.kind === "car" &&
        bus.idle > 25 &&
        away(bus, focus) > (bus.idle > 50 ? 35 : 80) &&
        locked(bus)
      ) {
        stolen.set(bus.code, clock + 240);
        retire(bus);
        continue;
      }
      const margin = bus.delay > 0 ? 40 : 5;
      if (
        bus !== rider &&
        Math.hypot(bus.x - focus.x, bus.z - focus.z) > size + margin &&
        !returns(bus, clock, focus)
      ) {
        retire(bus);
        continue;
      }
      if (bus.kind !== "bus") continue;
      bus.mesh ??= available.pop() ?? make();
      if (
        bus.mesh.route !== bus.route ||
        bus.mesh.destination !== bus.destination
      ) {
        bus.mesh.setRoute(bus.route, bus.destination);
        bus.mesh.route = bus.route;
        bus.mesh.destination = bus.destination;
      }
    }
  }
  tick.add = (line, index) => enlist(line, "car", (i) => carCode(index, i));
  tick.steal = (code, clock) => {
    const bus = fleet.get(code);
    if (!bus) return;
    stolen.set(code, clock + 240);
    share?.records.delete(code);
    if (bus.active) retire(bus);
  };
  tick.restore = (code) => stolen.delete(code);
  tick.routes = guide.routes;
  tick.label = (player) => guide.label(player, now);
  return tick;
}
