import type { journey } from "./commuters.ts";
import type { quadLane } from "./laurier-quad-walks.ts";
import type { Car } from "./types.ts";
import { damp, delta } from "./motion.ts";
import { front } from "./coffee-order.ts";

// Distances along one path. Customers approach on the east side of the
// rotunda, wrap around the clock, then turn south towards the till. Keep
// the east-west walk at z = -110.63 clear while the line is stationary.
const approach = [
  [232.401, -139.223],
  [232.431, -121.534],
  [232.265, -119.133],
  [230.492, -117.856],
  [227.865, -117.446],
];
const waiting = [
  [206.342, -106.953],
  [205.786, -107.837],
  [205.56, -108.778],
  [205.592, -109.723],
  [206.036, -111.53],
  [206.362, -112.45],
  [206.684, -113.426],
  [206.873, -114.423],
  [207.151, -115.374],
  [207.827, -116.1],
  [208.633, -116.639],
  [209.582, -116.944],
  [210.606, -117.074],
  [211.521, -117.187],
  [212.457, -117.268],
  [213.417, -117.245],
  [214.442, -117.202],
  [215.396, -117.178],
  [216.331, -117.112],
  [217.251, -117.071],
  [218.263, -117.014],
  [219.203, -117.037],
  [220.233, -117.11],
  [221.146, -117.218],
  [222.137, -117.304],
  [223.018, -117.351],
  [223.991, -117.333],
  [224.939, -117.382],
  [225.94, -117.401],
  [226.874, -117.418],
];
// The automated WatCard and collection walks follow the counter edge.
// Leave the strip in front of the case clear for both, and step across
// the hall behind the player before approaching the hand-off shelf.
const service = [
  [206.707, -107.877],
  [207.415, -108.365],
  [209.848, -108.386],
  [211.247, -108.037],
  [211.803, -107.013],
];
const exit = [
  [212.596, -107.782],
  [213.779, -108.513],
  [226.442, -108.878],
  [230.405, -109.48],
  [232.858, -111.516],
  [233.338, -113.379],
  [233.351, -138.952],
];
const path = [...approach, ...waiting.slice().reverse(), ...service, ...exit];
const till = approach.length + waiting.length - 1;
const marks = [0];
for (let i = 1; i < path.length; i++)
  marks.push(
    marks[i - 1] +
      Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
  );
const pickup = marks[till + service.length];
const order = marks[till];
const end = marks.at(-1);

// Leave the opening through the first bend at full width. In the
// longer stretch, each new student chooses their own stopping distance.
function stop(rank: number, offset: number) {
  return marks[till - rank] + (rank > 4 ? offset : 0);
}

export interface Pos {
  x: number;
  y: number;
  z: number;
  angle: number;
  speed: number;
  stance?: number;
}

function lane(s: number, stature: number) {
  const side = (Math.random() - 0.5) * 0.309;
  const glance = (Math.random() - 0.5) * 1.245;
  const lean = (Math.random() - 0.5) * 1.5;
  const pace = (1.259 + Math.random() * 0.283) * stature;
  const pos: Pos = { x: 0, y: front.y, z: 0, angle: 0, speed: 0 };
  let i = 1,
    idle = Math.random() * 23;
  function sample(dt: number) {
    while (i < path.length - 1 && s > marks[i]) i++;
    const [x, z] = path[i - 1],
      [u, v] = path[i];
    const length = marks[i] - marks[i - 1];
    const dx = (u - x) / length,
      dz = (v - z) / length;
    const offset = s - marks[i - 1];
    const space = Math.max(
      0,
      Math.min(1, s - marks[approach.length], marks[till - 4] - s),
    );
    const drift =
      side * (1 + 0.67 * space) * Math.min(1, Math.max(0, order - s - 0.64));
    pos.x = x + offset * dx + drift * dz;
    pos.z = z + offset * dz - drift * dx;
    const [a, b] = path[i + 1] ?? path[i];
    const heading = Math.atan2(dx, dz);
    const bend = Math.min(0.5, Math.max(0, offset - length + 0.63));
    const turn = heading + bend * delta(heading, Math.atan2(a - u, b - v));
    idle += dt;
    const still = Math.max(0, 1 - pos.speed * 2.6);
    pos.stance = (lean + 0.28 * Math.sin(idle * 0.74)) * still;
    const looking = (glance + 0.14 * Math.sin(idle * 0.828)) * still;
    const face = s === order ? 0.289 : s === pickup ? -0.41 : turn + looking;
    pos.angle = dt
      ? pos.angle + delta(pos.angle, face) * (1 - Math.exp(-7 * dt))
      : face;
  }
  sample(0);
  const track = {
    coffee: true,
    bag: Math.random() < 0.68 ? Math.floor(Math.random() * 6) : -1,
    cup: false,
    pace,
    h: front.y,
    target: s,
    get distance() {
      return s;
    },
    at: () => pos,
    step(dt: number) {
      const left = Math.max(0, track.target - s);
      const goal = Math.min(pace, Math.sqrt(3.6 * left));
      pos.speed = damp(pos.speed, goal, 4.6, dt);
      if (left <= pos.speed * dt + 0.001) {
        s += left;
        pos.speed = 0;
      } else s += pos.speed * dt;
      sample(dt);
    },
    keep(p: Car, x: number, z: number) {
      // Preserve lane spacing when somebody passes with a shoulder bag.
      const limit = s >= order - 1 && s <= pickup + 1 ? 0.065 : 0.206;
      p.x = x + Math.max(-limit, Math.min(limit, p.x - x));
      p.z = z + Math.max(-limit, Math.min(limit, p.z - z));
    },
  };
  return track;
}

export const lineCapacity = (phone: boolean) => (phone ? 16 : 27);

export function davisLine({
  phone,
  free,
  start,
  release,
}: {
  phone: boolean;
  free: (player: Car) => any;
  start: (slot: any, kind: string, lane: any) => any;
  release: (slot: any) => void;
}) {
  const customers: {
    slot: any;
    track: any;
    offset: number;
    across: boolean;
    leaving: boolean;
    check: number;
    time: number;
    gap: number;
  }[] = [];
  const limit = lineCapacity(phone);
  let incoming = 0;
  function arrive(s: number, player: Car, rank?: number) {
    const slot = free(player);
    if (!slot) return;
    const offset = (Math.random() - 0.5) * 0.31;
    if (rank !== undefined) {
      const ahead = customers.at(-1)?.track.distance ?? Infinity;
      s = Math.min(ahead - 0.811, stop(rank, offset));
    }
    const track = lane(s, slot.n.stature);
    start(slot, "coffee", track);
    // Dephase the idle and look-around cycles of a freshly loaded group.
    slot.n.time = Math.random() * 12;
    customers.push({
      slot,
      track,
      offset,
      across: false,
      leaving: false,
      check: Math.random() * 14,
      time: 7.6 + Math.random() * 5.8,
      gap: 0.122 + Math.random() * 0.127,
    });
  }
  return function update(dt: number, player: Car) {
    if (
      !customers.length &&
      (Math.abs(player.x - 211.2) >= 42 || Math.abs(player.z + 111.8) >= 42)
    )
      return 0;
    const distance = Math.hypot(player.x - 211.2, player.z + 111.8);
    const near =
      distance < (customers.length ? 47 : 42) &&
      player.y > -1.4 &&
      player.y < 12.3 &&
      player.z < (customers.length ? -90 : -92);
    for (let i = customers.length - 1; i >= 0; i--) {
      const { slot, track } = customers[i];
      if (!near || track.distance === end) {
        release(slot);
        customers.splice(i, 1);
      }
    }
    if (!near) return 0;
    if (!customers.length) {
      const size = phone ? 14 : 23;
      for (let i = 0; i < size; i++) arrive(0, player, i);
      arrive(marks[till - size] - 4.68, player);
      arrive(marks[till - size] - 13.1, player);
      incoming = 4;
    }
    incoming -= dt;
    if (
      incoming <= 0 &&
      customers.length < limit &&
      (customers.at(-1)?.track.distance ?? Infinity) > 3.7 &&
      Math.hypot(player.x - path[0][0], player.z - path[0][1]) > 8
    ) {
      arrive(0, player);
      incoming = 5.8 + Math.random() * 3.2;
    }
    let rank = 0,
      ahead = Infinity;
    for (const customer of customers) {
      const {
        slot: { n },
        track,
      } = customer;
      const s = track.distance;
      if ((s === order || s === pickup) && n.free() && !n.down) {
        customer.time -= dt;
        if (customer.time <= 0) {
          if (s === pickup) customer.leaving = true;
          else {
            customer.across = true;
            customer.time = 2.4 + Math.random() * 2.6;
          }
        }
      }
      let target = customer.leaving ? end : pickup;
      if (!customer.across) {
        // Wait until the person ahead steps away. This sends a small
        // wave of movement down the line after each order, one at a time.
        const next = stop(rank++, customer.offset);
        const gap = rank === 1 ? 1.32 : customer.gap;
        target = ahead >= next + gap ? next : stop(rank, customer.offset);
      }
      track.target = Math.min(target!, ahead - 0.795);
      ahead = s;
      customer.check = (customer.check + dt) % 15;
      track.cup = customer.leaving || (s === pickup && customer.time <= 0.53);
      n.phoneOut = s < order - 1.41 && customer.check < 6.135;
    }
    return limit;
  };
}
