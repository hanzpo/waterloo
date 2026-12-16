import { groundY } from "./motion.js";

// The driver of each bus and car near a player. The line gives the lane and
// the timetable. The driver looks along it, brakes, waits, backs up, and
// steers out of the lane and back when something stays in the way.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);
const halfLength = (v) => v.length / 2 + 0.07;
const halfWidth = (v) => v.width / 2 + 0.04;
const tightest = (v) => (v.kind === "bus" ? 1 / 11.5 : 1 / 5.2);

// How far to the right of its lane the driver wants to be, `ahead` metres on.
export function offsetAt({ plan, odo }, ahead) {
  if (!plan) return 0;
  const { from, ramp, start, side, to, out } = plan;
  const at = odo + ahead;
  if (at <= from) return start;
  if (at < from + ramp) return start + (side - start) * smooth((at - from) / ramp);
  if (at <= to) return side;
  if (at < to + out) return side * (1 - smooth((at - to) / out));
  return 0;
}

// Use the upcoming curve, including both overhangs. A tangent projected
// straight through a turn can strand a bus opposite an unobstructed lane.
function preview(v) {
  const { x, z, angle, arc, length } = v.line;
  const poses = (v.poses ??= []),
    path = (v.path ??= []),
    distance = (v.distances ??= []);
  const bus = v.kind === "bus";
  // Give a vehicle catching up to a queue its full braking distance.
  v.reach = Math.max(bus ? 56 : 34, 6 + (v.v * v.v) / 3.6);
  let n = 1;
  poses[0] = v;
  path[0] = v.base ?? v;
  distance[0] = 0;
  v.dx = Math.sin(v.angle);
  v.dz = Math.cos(v.angle);
  path[0].dx = Math.sin(path[0].angle);
  path[0].dz = Math.cos(path[0].angle);
  let i = v.index;
  for (let j = 1; j < x.length; j++) {
    if (++i === x.length) i = 0;
    const d = arc[i] - v.travel;
    const gap = d >= 0 ? d : d + length;
    if (gap > v.reach) break;
    const q = (path[n] ??= {});
    if (q.index !== i) {
      q.index = i;
      q.x = x[i];
      q.z = z[i];
      q.dx = Math.sin(angle[i]);
      q.dz = Math.cos(angle[i]);
    }
    const p = (poses[n] ??= {});
    const side = v.plan ? offsetAt(v, gap) : 0;
    p.x = q.x - q.dz * side;
    p.z = q.z + q.dx * side;
    p.dx = q.dx;
    p.dz = q.dz;
    distance[n++] = gap;
  }
  v.n = n;
  // The area that the next few seconds of driving can touch.
  let x0 = Infinity,
    x1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;
  for (let k = 0; k < n; k++) {
    const p = poses[k];
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.z < z0) z0 = p.z;
    if (p.z > z1) z1 = p.z;
  }
  const r = v.length / 2 + 1;
  v.x0 = x0 - r;
  v.x1 = x1 + r;
  v.z0 = z0 - r;
  v.z1 = z1 + r;
}

// Brake for something `gap` metres in front of the bumper.
function brake(v, gap, lead = 0) {
  const speed = Math.sqrt(Math.max(0, 3.6 * (gap - 2.7) + lead * lead));
  v.cap = Math.min(v.cap, speed);
  if (speed < v.v)
    v.need = Math.max(v.need, (v.v * v.v - lead * lead) / (2 * Math.max(0.3, gap - 2.2)));
  return speed;
}

// Where a point is along the lane and to the right of it.
const spot = { s: 0, e: 0, dx: 0, dz: 0 };
function locate(v, x, z, wide, far = false) {
  let best = Infinity;
  const { path, distances, n } = v;
  for (let i = 0; i < n; i++) {
    const q = path[i];
    const dx = x - q.x,
      dz = z - q.z;
    const ahead = q.dx * dx + q.dz * dz;
    const last = i === n - 1;
    if (Math.abs(ahead) > 2.6 && !(i === 0 && ahead < 0) && !(far && last && ahead > 0))
      continue;
    const e = dz * q.dx - dx * q.dz;
    if (Math.abs(e) > wide || Math.abs(e) + 0.3 * distances[i] >= best) continue;
    best = Math.abs(e) + 0.3 * distances[i];
    spot.s = distances[i] + ahead;
    spot.e = e;
    spot.dx = q.dx;
    spot.dz = q.dz;
  }
  return best < Infinity ? spot : null;
}

// How long each thing on the road has stood in one place.
const rested = new WeakMap();
function restOf(who, x, z, clock) {
  let at = rested.get(who);
  if (!at) rested.set(who, (at = { x, z, since: clock }));
  if (Math.hypot(at.x - x, at.z - z) > 0.45 || clock < at.since)
    Object.assign(at, { x, z, since: clock });
  return clock - at.since;
}

function look(v, objects, clock) {
  const front = halfLength(v),
    half = halfWidth(v);
  v.seen ??= [];
  v.seen.length = 0;
  v.block = null;
  let nearest = Infinity;
  for (const p of objects) {
    const x = p.x - v.x,
      z = p.z - v.z;
    if (x * x + z * z > (v.reach + 10) ** 2) continue;
    if (p.y != null && v.y != null && Math.abs(p.y - v.y) > 2.1) continue;
    const at = locate(v, p.x, p.z, 9);
    if (!at || at.s < -front - 12) continue;
    const { s, e, dx, dz } = at;
    const vx = p.vx || 0,
      vz = p.vz || 0;
    const along = vx * dx + vz * dz,
      across = vz * dx - vx * dz;
    const still = p.who ? restOf(p.who, p.who.x, p.who.z, clock) : 0;
    const thing = { s, e, along, across, still, r: p.r, car: p.car, player: p.player };
    v.seen.push(thing);
    // Someone level with the cab or farther back is beside it.
    if (s < front * 0.55) continue;
    const gap = s - front - p.r;
    // A person can step out: see where they are when the bumper gets there.
    const time = Math.min(Math.max(0, gap) / Math.max(v.v, 2.5), p.car ? 2.5 : 1.7);
    const then = e + across * time;
    const side = offsetAt(v, s);
    const room = half + p.r + (still > 0.5 || p.car ? 0.04 : 0.4);
    if (Math.max(e, then) <= side - room || Math.min(e, then) >= side + room) continue;
    const speed = brake(v, gap, Math.max(0, along));
    v.blocked = Math.min(v.blocked, speed);
    if (gap < nearest && along < 1) {
      nearest = gap;
      v.block = thing;
    }
  }
}

function overlap(x, z, a, b, p, q) {
  const c = Math.abs(p.dx * q.dx + p.dz * q.dz),
    s = Math.abs(p.dx * q.dz - p.dz * q.dx);
  const la = a.length / 2 + 0.04,
    lb = b.length / 2 + 0.04,
    wa = a.width / 2 + 0.04,
    wb = b.width / 2 + 0.04;
  return (
    Math.abs(x * p.dz - z * p.dx) <= wa + wb * c + lb * s &&
    Math.abs(x * q.dz - z * q.dx) <= wb + wa * c + la * s &&
    Math.abs(x * p.dx + z * p.dz) <= la + lb * c + wb * s &&
    Math.abs(x * q.dx + z * q.dz) <= lb + la * c + wa * s
  );
}

const facing = (v) => {
  v.dx = Math.sin(v.angle);
  v.dz = Math.cos(v.angle);
  return v;
};

// A timetable can put a new vehicle inside a queue. Follow its own path back
// to the first free space before showing it or opening its doors.
export function joinQueue(v, active, clock) {
  const { delay } = v;
  for (let back = 0; back < 56; back += 2) {
    facing(v);
    let occupied = false;
    for (const other of active) {
      if (other === v) break;
      if (!other.line) continue;
      const x = v.x - other.x,
        z = v.z - other.z;
      if (x * x + z * z > 225) continue;
      const wide = { length: v.length + 2, width: v.width };
      if (overlap(x, z, wide, other, v, facing(other))) {
        occupied = true;
        break;
      }
    }
    if (!occupied) return true;
    v.delay += v.dwell + 2 / Math.max(1, v.v);
    v.line.sample(v, clock);
  }
  v.delay = delay;
  return false;
}

// Who goes first stays decided until the two paths are clear again.
const turns = new Map();
function conflict(a, b, clock) {
  const dx = a.x - b.x,
    dz = a.z - b.z;
  if (a.x0 > b.x1 || b.x0 > a.x1 || a.z0 > b.z1 || b.z0 > a.z1) return;
  if (!a.n || !b.n || (a.stop && b.stop)) return;
  if (a.y != null && b.y != null && Math.abs(a.y - b.y) > 3) return;
  const size = (a.length + b.length) / 2 + 1;
  const near = size * size + 9;
  let da = Infinity,
    db = Infinity;
  for (let i = 0; i < a.n; i++) {
    const p = a.poses[i];
    for (let j = 0; j < b.n && b.distances[j] < db; j++) {
      const q = b.poses[j];
      const x = p.x - q.x,
        z = p.z - q.z;
      if (x * x + z * z > near || !overlap(x, z, a, b, p, q)) continue;
      if (da === Infinity) da = a.distances[i];
      db = b.distances[j];
      break;
    }
    if (db === 0) break;
  }
  if (da === Infinity) return;
  // The vehicle already occupying the shared strip clears it first.
  // Otherwise yield to the earlier arrival, even on simultaneous approaches.
  // A crossing vehicle can swing its rear into the gap while moving away.
  const forward = a.dx * b.dx + a.dz * b.dz;
  const across = Math.abs(a.dx * b.dz - a.dz * b.dx);
  // A bus passing in the next lane can still turn across the exit of a bay.
  // Match its speed only once the queue is following the same lane.
  const following =
    Math.abs(dx * a.dz - dz * a.dx) < 2.6 &&
    Math.abs(dx * b.dz - dz * b.dx) < 2.6;
  const alignment = following ? Math.max(0, forward - across) : 0;
  // Allow half a 3 m preview interval for a crossing between samples.
  const margin = 1.5 * across;
  // A vehicle at rest needs a gap in the traffic, unless it has waited long.
  const arrival = (v, d) =>
    d === 0
      ? 0
      : v.cap === 0
        ? Infinity
        : d / Math.max(3, v.v) + (v.v < 2.5 && !(v.idle > 14) ? 2.2 : 0);
  const wait = (v, o, gap, lead) => {
    const speed = brake(v, gap, lead);
    if (following && o.v < 2 && gap < v.queue) v.queue = gap;
    if (speed < 1 && (!v.ahead || gap < v.ahead.gap)) v.ahead = { v: o, gap };
  };
  if (da === 0 && db === 0) {
    if (dx * a.dx + dz * a.dz > 0) wait(b, a, 0);
    else wait(a, b, 0);
    return;
  }
  const key = a.code * 262144 + b.code;
  let turn = turns.get(key);
  const first = turn && clock - turn.at < 0.6 && clock >= turn.at;
  if (!first) {
    if (turns.size > 400) turns.clear();
    turns.set(key, (turn = { a: arrival(a, da) <= arrival(b, db) }));
  }
  turn.at = clock;
  if (da === 0) turn.a = true;
  else if (db === 0) turn.a = false;
  // Nobody can wait for one who is held up by something else.
  else if (turn.a ? a.cap === 0 && b.cap > 0 : b.cap === 0 && a.cap > 0)
    turn.a = !turn.a;
  // When each of them has waited for the other, the first in the list goes.
  else if (a.idle > 5 && b.idle > 5) turn.a = true;
  if (turn.a)
    wait(b, a, db - margin, da ? 0 : a.v * alignment);
  else wait(a, b, da - margin, db ? 0 : b.v * alignment);
}

// Right of way is worked out from where each vehicle really is, `told`, when
// another player has it. The copy drawn here can be a little off.
export function watchRoad(active, objects, clock) {
  for (const v of active) {
    if (!v.line) continue;
    preview(v);
    v.blocked = Infinity;
    v.need = 0;
    v.queue = Infinity;
    v.ahead = null;
    v.block = null;
    if (!v.stop) look(v, objects, clock);
    if (v.told) {
      v.told.plan = null;
      v.told.need = 0;
      v.told.queue = Infinity;
      preview(v.told);
    }
  }
  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    if (!a.line) continue;
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      if (!b.line) continue;
      // Every player must pick the same one to wait, in any list order.
      if (a.code < b.code) conflict(a.told ?? a, b.told ?? b, clock);
      else conflict(b.told ?? b, a.told ?? a, clock);
    }
  }
}

// Wait at the stop line while the road past the junction is full.
export function keepClear(v) {
  const { stripe, queue } = v;
  if (stripe < 40 && queue > stripe && queue - stripe < 23 + v.length)
    v.cap = Math.min(v.cap, Math.sqrt(3.4 * Math.max(0, stripe)));
}

// Whether a vehicle waits for one that, in the end, waits for it.
export function locked(v) {
  let o = v;
  for (let i = 0; i < 12; i++) {
    o = o.ahead?.v;
    if (!o || o.stop || o.idle < 8) return false;
    if (o.code === v.code) return true;
  }
  return false;
}

// Nothing solid and no kerb under a vehicle that leaves its lane.
function paved(v, walls, from, to, sideAt) {
  const half = halfWidth(v) + 0.1;
  let i = 0;
  for (let s = from; s <= to; s += 1.6) {
    while (i < v.n - 2 && v.distances[i + 1] < s) i++;
    const a = v.path[i],
      b = v.path[Math.min(i + 1, v.n - 1)];
    const span = v.distances[Math.min(i + 1, v.n - 1)] - v.distances[i];
    const f = span > 0 ? (s - v.distances[i]) / span : 0;
    if (f > 1.01) return false;
    const x = a.x + (b.x - a.x) * f,
      z = a.z + (b.z - a.z) * f;
    const base = groundY(x, z, v.y ?? 0);
    const side = sideAt(s);
    for (const u of [side - half, side + half]) {
      const px = x - a.dz * u,
        pz = z + a.dx * u;
      if (Math.abs(groundY(px, pz, base) - base) > 0.14 + 0.05 * Math.abs(u)) return false;
      for (const e of walls.near(px, pz)) {
        if (e.vehicle || base + 0.6 < e.lowY || base + 0.3 > e.highY) continue;
        const t = clamp(
          ((px - e.x) * e.dx + (pz - e.z) * e.dz) / (e.dx * e.dx + e.dz * e.dz || 1),
          0,
          1,
        );
        if (Math.hypot(px - e.x - t * e.dx, pz - e.z - t * e.dz) < 0.3 + e.r) return false;
      }
    }
  }
  return true;
}

// Everything that stands in or beside the lane, and what comes towards it.
function around(v, active) {
  const list = v.seen.slice();
  for (const o of active) {
    if (o === v || !o.line) continue;
    if (Math.hypot(o.x - v.x, o.z - v.z) > 130) continue;
    if (v.y != null && o.y != null && Math.abs(o.y - v.y) > 3) continue;
    const s = Math.sin(o.angle),
      c = Math.cos(o.angle),
      r = o.width / 2 + 0.1,
      end = o.length / 2 - r;
    const parked = (o.stop && o.hold - o.dwell > 5) || o.halt > v.now || (o.idle > 12 && !o.ahead);
    for (let k = -2; k <= 2; k++) {
      const at = locate(v, o.x + (s * end * k) / 2, o.z + (c * end * k) / 2, 9, true);
      if (!at) continue;
      const speed = parked ? 0 : Math.max(Math.abs(o.v), 2);
      list.push({
        s: at.s,
        e: at.e,
        along: speed * (s * at.dx + c * at.dz),
        across: 0,
        still: parked ? 60 : 0,
        r,
        car: true,
        agent: o,
      });
    }
  }
  return list;
}

// Find a way past whatever stays in the lane. Returns the plan, or how far
// to back up first, or nothing.
function wayPast(v, block, active, walls) {
  const front = halfLength(v),
    half = halfWidth(v);
  const things = around(v, active);
  const parked = things.filter((o) => o.still > 0.8 || Math.abs(o.along) < 0.4);
  const bend = 0.7 * tightest(v);
  let retreat;
  for (const way of [-1, 1]) {
    const group = new Set([block]);
    let side, near, far;
    for (let tries = 0; tries < 6; tries++) {
      side = way < 0 ? Infinity : -Infinity;
      near = Infinity;
      far = -Infinity;
      for (const o of group) {
        const gap = half + o.r + (o.car ? 0.4 : 0.65);
        side = way < 0 ? Math.min(side, o.e - gap) : Math.max(side, o.e + gap);
        near = Math.min(near, o.s - o.r);
        far = Math.max(far, o.s + o.r);
      }
      const more = parked.filter(
        (o) =>
          !group.has(o) &&
          o.s > near - front - 4 &&
          o.s < far + 2 * front + 4 &&
          Math.abs(o.e - side) < half + o.r + 0.25,
      );
      if (!more.length) break;
      for (const o of more) group.add(o);
    }
    if (side < -4.8 || side > 2.4 || far - near > 40) continue;
    const pace = clamp(v.v, 3, 7);
    const change = Math.abs(side - v.side);
    const ramp = Math.max(Math.sqrt((6 * change) / bend), pace * Math.sqrt((6 * change) / 2.4) * 0.8, 3);
    const room = near - front;
    const from = Math.max(0, room - ramp);
    const to = far + front + 0.8,
      out = Math.max(ramp, 8),
      total = to + out;
    if (v.stopGap < total + 1) continue;
    if (v.lit < Infinity && (v.lit * v.lit) / 3.4 < total) continue;
    const time = total / 4.5 + 1.5;
    const busy = things.some((o) => {
      if (group.has(o) || Math.abs(o.along) < 0.4) return false;
      if (Math.abs(o.e - side) > half + o.r + 0.3) return false;
      return o.along < 0
        ? o.s > -front && o.s < total + -o.along * time
        : o.s < total && o.s + o.along * 3 > -front - 4;
    });
    if (busy) continue;
    const plan = {
      from: v.odo + from,
      ramp,
      start: v.side,
      side,
      to: v.odo + to,
      out,
    };
    const trial = { plan, odo: v.odo };
    const reach = Math.min(total, v.distances[v.n - 1] - 1);
    if (!paved(v, walls, Math.max(from, 0), reach, (s) => offsetAt(trial, s))) continue;
    if (room < 0.82 * ramp) {
      const back = 0.82 * ramp - room + 0.7;
      retreat = Math.min(retreat ?? Infinity, back);
      continue;
    }
    return { plan };
  }
  return { retreat };
}

function clearBehind(v, back, active, objects) {
  const front = halfLength(v),
    half = halfWidth(v);
  const q = v.base ?? v;
  const s = Math.sin(q.angle),
    c = Math.cos(q.angle);
  const behind = (x, z, r) => {
    const along = (x - q.x) * s + (z - q.z) * c,
      across = (z - q.z) * s - (x - q.x) * c;
    return (
      along < 0 &&
      along > -front - back - 2.5 - r &&
      Math.abs(across - v.side) < half + r + 0.5
    );
  };
  if (v.sinceStop < back + 2) return false;
  for (const p of objects) if (behind(p.x, p.z, p.r)) return false;
  for (const o of active) {
    if (o === v || !o.line) continue;
    for (const k of [-1, 0, 1])
      if (
        behind(
          o.x + (Math.sin(o.angle) * o.length * k) / 2.2,
          o.z + (Math.cos(o.angle) * o.length * k) / 2.2,
          o.width / 2,
        )
      )
        return false;
  }
  return true;
}

// The slow decisions: pass, back up, sound the horn.
export function decide(v, active, objects, walls, clock) {
  v.now = clock;
  v.idle = !v.stop && Math.abs(v.v) < 0.25 ? (v.idle ?? 0) + v.step : 0;
  if (v.plan && v.odo > v.plan.to + v.plan.out) v.plan = null;
  if (v.stop || v.halt > clock) {
    v.backing = 0;
    return;
  }
  let { block } = v;
  const ahead = v.ahead?.v;
  if (!block && ahead && (ahead.stop ? ahead.hold - ahead.dwell > 5 : ahead.halt > clock || (ahead.idle > 12 && !ahead.ahead))) {
    const at = locate(v, ahead.x, ahead.z, 4);
    if (at && at.s > 0 && at.dx * Math.sin(ahead.angle) + at.dz * Math.cos(ahead.angle) > 0.8)
      block = {
        s: at.s - ahead.length / 2 + ahead.width / 2,
        e: at.e,
        r: ahead.width / 2,
        still: 60,
        car: true,
        along: 0,
      };
  }
  if (!block) {
    v.backing = 0;
    return;
  }
  if (!block.car && v.idle > 1.8 && !(v.honked > clock)) {
    v.honked = clock + 3.5 + ((v.code * 7) % 5) * 0.6;
    v.honk = clock;
  }
  if (v.backing > 0 || clock < (v.thought ?? 0)) return;
  v.thought = clock + 0.45;
  if (block.still < (block.car ? 0.8 : 2.6) || block.s > 45) return;
  const { plan, retreat } = wayPast(v, block, active, walls);
  if (plan) v.plan = plan;
  else if (retreat && v.idle > 2.2 && retreat < 14 && clearBehind(v, retreat, active, objects))
    v.backing = retreat;
}

// Turn the wheels toward the wanted line and roll `ds` metres along the lane.
export function steer(v, ds, wanted) {
  v.side ??= 0;
  v.yaw ??= 0;
  v.odo = (v.odo ?? 0) + ds;
  const plain = !v.plan && !wanted && Math.abs(v.side) < 1e-3 && Math.abs(v.yaw) < 1e-3;
  if (plain) {
    v.side = v.yaw = v.wheel = 0;
    return;
  }
  const bus = v.kind === "bus";
  const pull = bus ? 0.05 : 0.15,
    hold = bus ? 0.45 : 0.78,
    most = 0.9 * tightest(v);
  const steps = Math.ceil(Math.abs(ds) / 0.4);
  const h = ds / (steps || 1);
  for (let i = 0; i < steps; i++) {
    const at = h * (i + 1) - ds;
    const here = wanted ?? offsetAt(v, at);
    const before = wanted ?? offsetAt(v, at - 0.5),
      after = wanted ?? offsetAt(v, at + 0.5);
    const slope = after - before,
      curve = 4 * (after - 2 * here + before);
    const way = h < 0 ? -1 : 1;
    const turn = clamp(
      curve - pull * (v.side - here) - way * hold * (Math.tan(v.yaw) - slope),
      -most,
      most,
    );
    v.wheel = turn;
    v.yaw = clamp(v.yaw + turn * h, -0.7, 0.7);
    v.side += Math.tan(v.yaw) * h;
  }
}

// Move the body from the line to where its own wheels have put it.
export function settle(v) {
  const base = (v.base ??= {});
  base.x = v.x;
  base.z = v.z;
  base.angle = v.angle;
  if (!v.side && !v.yaw) return;
  v.x -= Math.cos(base.angle) * v.side;
  v.z += Math.sin(base.angle) * v.side;
  v.angle -= v.yaw;
  v.steer -= Math.atan((v.kind === "bus" ? 6.1976 : 2.75) * (v.wheel ?? 0));
}
