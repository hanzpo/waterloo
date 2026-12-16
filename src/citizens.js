import { torontoTime } from "./class-change.js";
import { unpack } from "./town-cars.js";

// The people of the town. Each one has a home, a class or a job, places to
// eat and places to go, and a plan for the day. All of it comes from their
// number and the date, so every player meets the same person in the same
// street. Nobody has a body until a player is near.
const hour = 3600,
  minute = 60;
// The plan of a day runs from four in the morning to the next four.
const dawn = 4 * hour;
export const population = 16000;

export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A walk as a line of points with the distance to each of them. Keep to the
// right, and in a street without a footpath keep beside the kerb.
export function trace(paths, steps, from, to) {
  const line = [[...from.door], [...from.front]],
    sides = [0, 0];
  for (const step of steps) {
    const { points, side } = paths[Math.abs(step) - 1];
    const n = points.length / 2;
    for (let k = 0; k < n; k++) {
      const i = step > 0 ? k : n - 1 - k;
      const p = [points[2 * i], points[2 * i + 1]];
      const last = line.at(-1);
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.3) {
        sides[sides.length - 1] = Math.min(sides.at(-1) || side, side);
        continue;
      }
      line.push(p);
      sides.push(side);
    }
  }
  line.push([...to.front], [...to.door]);
  sides.push(0, 0);
  const n = line.length;
  const out = [],
    marks = [0];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)],
      b = line[i],
      c = line[Math.min(n - 1, i + 1)];
    let ux = b[0] - a[0],
      uz = b[1] - a[1],
      vx = c[0] - b[0],
      vz = c[1] - b[1];
    const u = Math.hypot(ux, uz) || 1,
      v = Math.hypot(vx, vz) || 1;
    ux = ux / u + vx / v;
    uz = uz / u + vz / v;
    const l = Math.hypot(ux, uz);
    const side = l > 0.5 ? sides[i] : 0;
    const p = l > 0.5 ? [b[0] - (uz / l) * side, b[1] + (ux / l) * side] : b;
    if (i) marks.push(marks[i - 1] + Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]));
    out.push(p);
  }
  return { points: out, marks, length: marks.at(-1) };
}

export function citizens(town, size = population) {
  const kinds = ["home", "study", "food", "outing"];
  const places = town.places.map(([kind, name, x, z, u, v, weight], id) => ({
    id,
    kind: kinds[kind],
    name,
    door: [x, z],
    front: [u, v],
    weight,
    ways: [],
  }));
  const paths = town.path.map(([side, ...row]) => ({ side: side / 10, points: unpack(row) }));
  for (const path of paths) {
    const { points } = path;
    let length = 0;
    path.x0 = path.x1 = points[0];
    path.z0 = path.z1 = points[1];
    for (let i = 2; i < points.length; i += 2) {
      length += Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
      path.x0 = Math.min(path.x0, points[i]);
      path.x1 = Math.max(path.x1, points[i]);
      path.z0 = Math.min(path.z0, points[i + 1]);
      path.z1 = Math.max(path.z1, points[i + 1]);
    }
    path.length = length;
  }
  const walks = town.walks.map(([a, b, ...steps]) => {
    const walk = { a: places[a], b: places[b], steps, length: 5, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
    for (const step of steps) {
      const path = paths[Math.abs(step) - 1];
      walk.length += path.length;
      walk.x0 = Math.min(walk.x0, path.x0);
      walk.x1 = Math.max(walk.x1, path.x1);
      walk.z0 = Math.min(walk.z0, path.z0);
      walk.z1 = Math.max(walk.z1, path.z1);
    }
    walk.a.ways.push({ to: walk.b, walk, back: false });
    walk.b.ways.push({ to: walk.a, walk, back: true });
    return walk;
  });
  const homes = places.filter((p) => p.kind === "home" && p.ways.length);
  const totals = [];
  let total = 0;
  for (const p of homes) totals.push((total += p.weight));

  // The walks of one person in one day, as start times in seconds after
  // midnight.
  function day(id, date, weekday) {
    const who = dice(id * 7919 + 13),
      today = dice(id * 104729 + date * 31 + 7);
    const pick = who() * total;
    const home = homes[totals.findIndex((t) => t > pick)];
    const role = who();
    const pace = 1.22 + 0.36 * who(),
      late = who() < 0.08 ? 11 * hour : 0;
    const legs = [];
    let at = home,
      t;
    const go = (kind, start, spare = 0) => {
      const choices = at.ways.filter(
        ({ to }) =>
          (kind === "home" ? to === home : to.kind === kind) &&
          (kind === "home" || at === home || to.ways.some((w) => w.to === home) || today() < 0.15),
      );
      if (!choices.length) return false;
      let sum = 0;
      for (const { to, walk } of choices) sum += to.weight * Math.exp(-walk.length / 900);
      let mark = today() * sum;
      const way = choices.find(({ to, walk }) => (mark -= to.weight * Math.exp(-walk.length / 900)) <= 0) ?? choices[0];
      const lasts = way.walk.length / pace;
      const leave = Math.max(t ?? 0, spare ? start - lasts - spare : start);
      legs.push({ id, way, pace, start: leave + late, end: leave + late + lasts });
      at = way.to;
      t = leave + lasts;
      return true;
    };
    // A class ends at 20 or 50 minutes past the hour.
    const bell = (after) => {
      const base = Math.floor(after / hour) * hour;
      for (const m of [20, 50, 80, 110])
        if (base + m * minute >= after) return base + m * minute + today() * 4 * minute;
    };
    const student = role < 0.42,
      worker = role < 0.72;
    if (weekday && (student || worker)) {
      const first = student
        ? (8.5 + Math.floor(today() ** 1.3 * 5)) * hour
        : (8 + today() * 1.5) * hour;
      const job = student || who() < 0.25 ? ["study", "food", "outing"] : who() < 0.5 ? ["outing", "food"] : ["food", "outing"];
      if (!job.some((kind) => go(kind, first, (2 + 6 * today()) * minute))) return legs;
      const work = at;
      let fed = false;
      const until = (student ? 14.5 + 4 * today() : 16 + 2 * today()) * hour;
      while (t < until && legs.length < 12) {
        t =
          student && today() < 0.55
            ? bell(t + 40 * minute)
            : t + (student ? 0.5 + 1.2 * today() : 1.6 + today()) * hour;
        const noon = t > 11.2 * hour && t < 14.6 * hour;
        if (noon && !fed && today() < 0.8) {
          fed = true;
          if (go("food", t)) {
            t += (18 + 25 * today()) * minute;
            if (student) go("study", t);
            else {
              const back = at.ways.find((w) => w.to === work);
              if (back) go(work.kind, t);
            }
          }
        } else if (t < until && student) go(today() < 0.82 ? "study" : "food", t);
        else if (!student && t < until) t += 20 * minute;
      }
      t = Math.max(t, until);
      if (today() < 0.45 && go("food", t)) t += (25 + 30 * today()) * minute;
      else if (today() < 0.4 && go("outing", t)) t += (30 + 60 * today()) * minute;
    } else {
      t = (5.5 + 8.5 * today()) * hour;
      const trips = 2 + Math.floor(4 * today());
      for (let i = 0; i < trips; i++) {
        go(today() < 0.5 ? "food" : weekday || today() < 0.8 ? "outing" : "study", t);
        t += (25 + 70 * today()) * minute;
      }
    }
    const return_ = () => {
      if (at === home) return true;
      if (go("home", t)) return true;
      // Go by way of a place that has a walk home.
      const via = at.ways.filter(({ to }) => to.ways.some((w) => w.to === home));
      if (!via.length) return false;
      const kind = via[Math.floor(today() * via.length)].to.kind;
      if (!go(kind, t)) return false;
      t += 15 * minute;
      return go("home", t);
    };
    if (!return_()) return legs;
    if (today() < (weekday ? 0.4 : 0.6)) {
      t = Math.max(t + 30 * minute, (18 + 2.5 * today()) * hour);
      if (go(today() < 0.6 ? "food" : "outing", t)) {
        t += (35 + 80 * today()) * minute;
        if (today() < 0.35 && go("outing", t)) t += (30 + 60 * today()) * minute;
        return_();
      }
    }
    return legs;
  }

  // Plan a few people at a time. The legs of a day go in a box for each
  // five minutes that they touch.
  const slot = 5 * minute;
  const days = new Map();
  function plan(date, weekday) {
    const book = { next: 0, boxes: new Map() };
    book.fill = (count) => {
      const end = Math.min(size, book.next + count);
      for (; book.next < end; book.next++)
        for (const leg of day(book.next, date, weekday))
          for (let i = Math.floor(leg.start / slot); i <= leg.end / slot; i++) {
            if (!book.boxes.has(i)) book.boxes.set(i, []);
            book.boxes.get(i).push(leg);
          }
      return book.next >= size;
    };
    return book;
  }
  let anchor;
  // Seconds after midnight, on the day that began at the last dawn.
  function local(clock) {
    if (!anchor || Math.abs(clock - anchor.clock) > 600) {
      const { day, minutes } = torontoTime(clock);
      anchor = { clock, day, seconds: minutes * minute };
    }
    let seconds = anchor.seconds + clock - anchor.clock,
      weekday = anchor.day,
      date = Math.round((clock - seconds) / (24 * hour));
    if (seconds < dawn) {
      seconds += 24 * hour;
      weekday = (weekday + 6) % 7;
      date--;
    }
    return { seconds, date, weekday: weekday > 0 && weekday < 6 };
  }
  const found = [];
  // Plan the day a little in each frame. True when the plan is complete.
  function ready(clock, count = 150) {
    const { date, weekday } = local(clock);
    if (!days.has(date)) {
      for (const old of days.keys()) if (Math.abs(old - date) > 1) days.delete(old);
      days.set(date, plan(date, weekday));
    }
    const book = days.get(date);
    return (book.ready ||= book.fill(count));
  }
  // Everyone who is on a walk near a point now.
  function near(clock, { x, z }, range) {
    found.length = 0;
    const { seconds, date } = local(clock);
    const book = days.get(date);
    if (!book) return found;
    for (const leg of book.boxes.get(Math.floor(seconds / slot)) ?? []) {
      if (leg.start > seconds || leg.end <= seconds) continue;
      const { walk, back } = leg.way;
      if (x < walk.x0 - range || x > walk.x1 + range || z < walk.z0 - range || z > walk.z1 + range) continue;
      const s = (seconds - leg.start) * leg.pace;
      const line = route(leg.way);
      const i = seek(line.marks, s);
      const [ax, az] = line.points[i],
        [bx, bz] = line.points[i + 1];
      const f = (s - line.marks[i]) / (line.marks[i + 1] - line.marks[i] || 1);
      const px = ax + (bx - ax) * f,
        pz = az + (bz - az) * f;
      const d = Math.hypot(px - x, pz - z);
      if (d < range) found.push({ leg, line, s, d, x: px, z: pz, back });
    }
    return found;
  }
  function route(way) {
    const { walk, back } = way;
    const key = back ? "home" : "away";
    return (walk[key] ??= back
      ? trace(paths, walk.steps.toReversed().map((s) => -s), walk.b, walk.a)
      : trace(paths, walk.steps, walk.a, walk.b));
  }
  // How far along the walk the plan says someone is now.
  const due = (leg, clock) => (local(clock).seconds - leg.start) * leg.pace;
  return { places, paths, walks, near, ready, due, day, local, route };
}

export function seek(marks, s) {
  let lo = 0,
    hi = marks.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (marks[mid] <= s) lo = mid;
    else hi = mid;
  }
  return lo;
}
