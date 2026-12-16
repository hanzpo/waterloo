import { seek } from "./citizens.js";
import { delta } from "./motion.js";

// Someone on their way. The route and the hour come from the plan. The body
// finds its own way along it: round people, posts and parked cars, and over a
// road when no car is close.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const at = [0, 0];

function sample({ points, marks }, s) {
  s = clamp(s, 0, marks.at(-1));
  const i = seek(marks, s);
  const a = points[i],
    b = points[i + 1];
  const f = (s - marks[i]) / (marks[i + 1] - marks[i] || 1);
  at[0] = a[0] + (b[0] - a[0]) * f;
  at[1] = a[1] + (b[1] - a[1]) * f;
  return at;
}

export function strider(line, { pace, s = 0, due = null, bias = 0 }) {
  const state = { x: 0, z: 0, angle: 0, speed: 0, y: undefined };
  const total = line.marks.at(-1);
  let idle = 0,
    mark = s,
    tries = 0;
  const point = (d) => {
    const [x, z] = sample(line, d);
    if (!bias || d < 2 || d > total - 2) return [x, z];
    const [u, v] = sample(line, d + 0.5);
    const l = Math.hypot(u - x, v - z) || 1;
    return [x - ((v - z) / l) * bias, z + ((u - x) / l) * bias];
  };
  const lane = {
    agent: true,
    h: line.points[seek(line.marks, s)][2] ?? 0,
    pace,
    get done() {
      return s > total - 0.45;
    },
    get left() {
      return total - s;
    },
    get s() {
      return s;
    },
    step() {},
    at() {
      [state.x, state.z] = point(s);
      const [x, z] = point(s + 0.6);
      state.angle = Math.atan2(x - state.x, z - state.z);
      return state;
    },
    aim(p, dt, waiting) {
      let best = Infinity,
        next = s;
      for (let k = 0; k <= 8; k++) {
        const [x, z] = point(s + k * 0.5);
        const d = (x - p.x) ** 2 + (z - p.z) ** 2;
        if (d < best - 1e-4) [best, next] = [d, s + k * 0.5];
      }
      s = Math.min(total, next);
      if (s - mark > 0.4) {
        mark = s;
        idle = tries = 0;
      } else if (!waiting) idle += dt;
      // Something fills the way. Aim farther on, and start again from there
      // when nobody is looking.
      if (idle > 2.2) {
        idle = 0;
        tries++;
        mark = s = Math.min(total, s + 1.2);
        if (tries > 3 && !(p.seen && p.range < 60)) {
          [p.x, p.z] = point(s);
          tries = 0;
        }
      }
      const [x, z] = point(s + 1.5);
      const behind = due ? due() - s : 0;
      return {
        heading: Math.atan2(x - p.x, z - p.z),
        goal: pace * clamp(1 + behind / 60, 0.88, 1.14),
      };
    },
  };
  return lane;
}

// A round through the halls of a building: walk to a room, stay for some
// time, walk to the next one.
export function rounds(row, clock, shift, stature) {
  const pace = (1.12 + ((shift * 13) % 31) / 100) * stature;
  let lap = 0;
  const legs = row.map(([stay, ...packed]) => {
    const points = [],
      marks = [0];
    let x = 0,
      y = 0,
      z = 0;
    for (let i = 0; i < packed.length; i += 3) {
      x += packed[i];
      y += packed[i + 1];
      z += packed[i + 2];
      points.push([x / 100, z / 100, y / 100]);
      const n = points.length;
      if (n > 1)
        marks.push(marks[n - 2] + Math.hypot(points[n - 1][0] - points[n - 2][0], points[n - 1][1] - points[n - 2][1]));
    }
    const walk = marks.at(-1) / pace;
    const leg = { points, marks, from: lap, walk, stay };
    lap += walk + stay;
    return leg;
  });
  let index = 0,
    lane,
    rest = 0,
    face = 0;
  const now = () => (((clock() + shift * 53) % lap) + lap) % lap;
  const round = {
    agent: true,
    done: false,
    left: Infinity,
    pace,
    coffee: true,
    step() {},
    // Where the plan has this person now, for when nobody is near.
    sync() {
      const t = now();
      index = legs.findLastIndex((leg) => leg.from <= t);
      const leg = legs[index];
      const s = Math.min(leg.marks.at(-1), (t - leg.from) * pace);
      lane = strider(leg, { pace, s, bias: -0.35 });
      rest = Math.max(0, leg.from + leg.walk + leg.stay - t);
      round.h = lane.h;
    },
    at: () => lane.at(),
    aim(p, dt, waiting) {
      if (!lane.done) {
        rest = legs[index].stay;
        face = p.angle;
        p.phoneOut = false;
        return lane.aim(p, dt, waiting);
      }
      rest -= dt;
      if (rest > 0) {
        p.phoneOut = (index * 7 + shift) % 5 < 2;
        return { heading: face + Math.PI * 0.6, goal: 0 };
      }
      index = (index + 1) % legs.length;
      lane = strider(legs[index], { pace, bias: -0.35 });
      return { heading: p.angle, goal: 0 };
    },
  };
  round.sync();
  return round;
}

// Turn a little for someone who comes the other way or walks slower.
export function giveWay(p, heading, player, people) {
  const fx = Math.sin(heading),
    fz = Math.cos(heading);
  let turn = 0,
    slow = 1,
    near = 1.9;
  const look = (o) => {
    const dx = o.x - p.x,
      dz = o.z - p.z;
    if (o === p || dx * dx + dz * dz > 4 || Math.abs((o.y ?? p.y) - p.y) > 1) return;
    const ahead = dx * fx + dz * fz,
      left = dx * fz - dz * fx;
    if (ahead < 0.1 || ahead > near || Math.abs(left) > 0.62) return;
    const speed = o.speed ?? 0;
    if (p.speed - speed * Math.cos(delta(heading, o.angle ?? 0)) < 0.15 && ahead > 0.7) return;
    near = ahead;
    turn = (left > -0.12 ? -1 : 1) * 0.75 * (1.15 - ahead / 2);
    slow = ahead < 0.55 ? 0.35 : 1;
  };
  if (!player.car && !player.bus && !player.ion) look(player);
  for (const o of people) look(o);
  return { turn, slow };
}

// Whether a car gets here before this person is across its path.
export function danger(p, heading, pace, cars) {
  const ux = Math.sin(heading) * pace,
    uz = Math.cos(heading) * pace;
  for (const car of cars) {
    const v = Math.abs(car.velocity ?? car.v ?? 0);
    if (v < 0.9 || Math.abs((car.y ?? 0) - p.y) > 2) continue;
    const way = (car.velocity ?? car.v) < 0 ? -1 : 1;
    const s = Math.sin(car.angle) * way,
      c = Math.cos(car.angle) * way;
    const dx = p.x - car.x,
      dz = p.z - car.z;
    const ahead = dx * s + dz * c,
      side = dx * c - dz * s;
    const end = (car.length ?? 4.6) / 2;
    if (ahead < -end || ahead > 4 + v * 4) continue;
    const half = (car.width ?? 1.85) / 2 + 0.55;
    if (Math.abs(side) <= half) continue;
    const across = (ux * c - uz * s) * -Math.sign(side);
    if (across < 0.25) continue;
    const enter = (Math.abs(side) - half) / across,
      exit = (Math.abs(side) + half) / across;
    if (enter > 1.1) continue;
    const along = ux * s + uz * c;
    const closing = Math.max(0.5, v - along);
    if ((ahead - end) / closing < exit + 0.7) return true;
  }
  return false;
}
