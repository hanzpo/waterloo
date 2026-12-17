import { clamp, ease } from "./scalar.ts";
import type {
  Carried,
  BusRide,
  CabinSeat,
  CabinSitting,
  CabinWalk,
  Ride,
  TrainRide,
} from "./types.ts";
import type { Peer } from "./multiplayer.ts";
import { Vector3 } from "three";
import type { Solid } from "./motion.ts";
import { delta, Player } from "./motion.ts";
import { groundY } from "./ground-height.ts";

// Riding is a matter of place. Anyone who passes an open door at floor
// height moves in the vehicle's frame from then on, whether they walk, roll
// or fall in, and leaves it the same way. The vehicle only describes its
// cabin: where a local point is, how far the walls are and which door is open.
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const indoorTop = 2.4;
const open: Solid = { resolve() {} };

function halt(p: Player) {
  p.vx = p.vz = p.turn = p.lean = p.speed = p.pushX = p.pushZ = p.waving = 0;
  p.change(p.board ? "coast" : "idle");
}

// A rider keeps the local position and heading whatever carries them.
export const localFrame = (
  p: Partial<Pick<Player, "ion" | "bus" | "aboard">>,
) => p.ion ?? p.bus ?? p.aboard;

// Only sitting down uses an assisted walk along the aisle.
function walkTo(r: Ride, steps: number[][]) {
  let x = r.x,
    z = r.z,
    length = 0;
  const legs: CabinWalk["legs"] = [];
  for (const [u, v] of steps) {
    const d = Math.hypot(u - x, v - z);
    if (d > 0.005) {
      legs.push({ x, z, u, v, start: length, d });
      length += d;
    }
    x = u;
    z = v;
  }
  return {
    legs,
    t: 0,
    length,
    duration: Math.max(0.18, length / 2.16 + 0.14),
  } as CabinWalk;
}

interface Cabin<R extends Ride> {
  // The player field that holds the ride.
  key: "ion" | "bus";
  // Local seats with an approach point in the aisle.
  seats: CabinSeat[];
  // Half the width of the shell, and where feet meet the kerb.
  body: number;
  sill: number;
  // World heading of the floor at z.
  yaw(r: R, z: number): number;
  // World position of a local point.
  put(r: R, x: number, y: number, z: number): Vector3;
  code(r: R): number | undefined;
  floor(z: number): number;
  // The side whose doors are in use.
  side(r: R): number;
  // Whether a body fits through a door at z.
  passable(r: R, z: number): boolean;
  // The nearest free place to x, z.
  clamp(r: R, x: number, z: number, p: Player): [number, number];
  // Whether the vehicle is gone.
  lost(r: R): boolean;
}

interface Stick {
  x: number;
  y: number;
  brake?: number | boolean;
}

type Entering = "heading" | "vx" | "vz" | "sill";

interface Prompt {
  label: string;
  gap?: number;
  use(notify?: (msg: string) => void): void;
}

export function cabin<R extends BusRide | TrainRide>(it: Cabin<R>) {
  const { key, seats, body, sill } = it;
  const at = new Vector3();

  function place(
    p: Carried,
    r: Pick<R, Exclude<keyof R, "vx" | "vz" | "side" | "sill" | "yaw">> = (
      p as Player
    )[key] as R,
  ) {
    at.copy(it.put(r as R, r.x, r.y, r.z));
    p.x = at.x;
    p.z = at.z;
    p.y = p.base = at.y;
    p.angle = it.yaw(r as R, r.z) + r.heading;
  }

  function doorstep(r: R) {
    const { x, y, z } = it.put(r, r.side * sill, it.floor(r.z), r.z);
    return { x, y, z };
  }

  function enter(p: Player, entry: Omit<R, Entering>) {
    const r = entry as R;
    const yaw = it.yaw(r, r.z);
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    Object.assign(r, {
      heading: p.angle - yaw,
      vx: p.vx * c - p.vz * s,
      vz: p.vx * s + p.vz * c,
    });
    r.sill = doorstep(r);
    p[key] = r as never;
    p.vx = p.vz = p.turn = p.pushX = p.pushZ = p.waving = p.vy = 0;
    p.air = p.leap = p.thrust = p.crouching = false;
    p.action = null;
    p.crouch = 0;
    if (!p.board) p.lean = 0;
  }

  // Every way out of the vehicle ends here. A board that was parked aboard
  // goes with the rider who is getting on it.
  function exit(p: Player) {
    if (p[key]?.mounting && p.board) p.board.aboard = null;
    p[key] = null;
  }

  function leave(p: Player) {
    if (!p[key]) return;
    exit(p);
    p.seated = null;
    p.seatBlend = 0;
    halt(p);
  }

  // Step onto whatever is below the door. A drop deeper than a kerb is a fall.
  function settle(p: Player, x: number, y: number, z: number) {
    const ground = groundY(x, z, y);
    p.x = x;
    p.z = z;
    if (y - ground > p.stepLimit.down) {
      p.y = y;
      p.base = ground;
      p.air = true;
      p.vy = 0;
    } else p.y = p.base = ground;
  }

  function land(p: Player, r: R) {
    const yaw = it.yaw(r, r.z);
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    at.copy(it.put(r, r.x, it.floor(r.z), r.z));
    exit(p);
    settle(p, at.x, at.y, at.z);
    p.vx = r.vx * c + r.vz * s;
    p.vz = r.vz * c - r.vx * s;
  }

  function sit(p: Player, seat: CabinSeat) {
    const r = p[key] as R;
    halt(p);
    p.seatBlend = r.vx = r.vz = 0;
    p.seated = {
      kind: key,
      t: 0,
      leaving: false,
      target: { angle: it.yaw(r, seat.z) + seat.yaw },
      local: seat,
      origin: [r.x, r.z],
      heading: r.heading,
    };
  }

  function seating(p: Player, dt: number, input: Stick) {
    const s = p.seated as CabinSitting;
    if (s.t === 1 && Math.hypot(input.x, input.y) > 0.34) s.leaving = true;
    const r = p[key] as R,
      seat = s.local;
    s.t = clamp(s.t + dt * (s.leaving ? -1.54 : 1.16), 0, 1);
    const slide = ease((s.t - 0.123) / 0.733);
    r.x = mix(s.origin[0], seat.x, slide);
    r.z = mix(s.origin[1], seat.z, slide);
    r.heading = s.heading + delta(s.heading, seat.yaw) * ease(s.t / 0.673);
    s.target.angle = it.yaw(r, seat.z) + seat.yaw;
    p.seatBlend = ease((s.t - 0.37) / 0.63);
    r.y = mix(it.floor(r.z), seat.y, p.seatBlend);
    if (s.t === 0 && s.leaving) p.seated = null;
  }

  function transfer(p: Player, dt: number) {
    const r = p[key] as R,
      walk = r.walk!;
    const { legs } = walk;
    walk.t += dt;
    if (walk.t >= walk.duration) {
      const end = legs.at(-1)!;
      r.x = end.u;
      r.z = end.v;
      r.walk = null;
      if (!taken(walk.target!, r, others)) sit(p, walk.target!);
      return;
    }
    // Short acceleration ramps leave a constant gait along the aisle.
    const f = walk.t / walk.duration,
      a = Math.min(0.26, 0.14 / walk.duration);
    const path =
      ((f < a
        ? (f * f) / (2 * a)
        : f > 1 - a
          ? 1 - a - (1 - f) ** 2 / (2 * a)
          : f - a / 2) *
        walk.length) /
      (1 - a);
    const leg = legs.find((l) => path <= l.start + l.d) || legs.at(-1)!;
    const u = clamp((path - leg.start) / leg.d, 0, 1);
    r.x = mix(leg.x, leg.u, u);
    r.z = mix(leg.z, leg.v, u);
    const target = Math.atan2(leg.u - leg.x, leg.v - leg.z);
    r.heading += clamp(delta(r.heading, target), -10 * dt, 10 * dt);
  }

  function stroll(r: R, input: Stick, yaw: number, dt: number) {
    const mag = Math.min(1, Math.hypot(input.x, input.y));
    const moving = mag > 0.05;
    const heading = moving
      ? yaw + Math.atan2(-input.x, input.y) + Math.PI - it.yaw(r, r.z)
      : r.heading;
    const diff = delta(r.heading, heading);
    r.heading += clamp(diff, -8.9 * dt, 8.9 * dt);
    const speed = moving ? mag * 1.78 * Math.max(0, Math.cos(diff)) : 0;
    const dx = speed * Math.sin(heading) - r.vx,
      dz = speed * Math.cos(heading) - r.vz;
    const m = Math.min(
      1,
      (dt * (moving ? 9.2 : 14)) / (Math.hypot(dx, dz) || 1),
    );
    r.vx += dx * m;
    r.vz += dz * m;
  }

  // A scooter or bike steers as it does on the street, at walking pace.
  // Its own step works on the player, so lend it the local frame.
  function roll(p: Player, r: R, input: Stick, dt: number) {
    p.angle = r.heading;
    p.vx = r.vx;
    p.vz = r.vz;
    p.scoot(dt, input.x, input.y, input.brake, true);
    const fast = Math.hypot(p.vx, p.vz);
    const k = fast > 2.4 ? Math.max(2.4, fast - 14 * dt) / fast : 1;
    r.heading = p.angle;
    r.vx = p.vx * k;
    r.vz = p.vz * k;
  }

  function move(p: Player, r: R, dt: number) {
    const x = r.x + r.vx * dt,
      z = r.z + r.vz * dt;
    [r.x, r.z] = it.clamp(r, x, z, p);
    if (p.board) {
      [p.x, p.z, p.vx, p.vz, p.angle] = [r.x, r.z, r.vx, r.vz, r.heading];
      p.bounce(x, z, 0.2);
      r.vx = p.vx;
      r.vz = p.vz;
    } else {
      if (Math.abs(x - r.x) > 1e-6) r.vx = 0;
      if (Math.abs(z - r.z) > 1e-6) r.vz = 0;
    }
    r.side = it.side(r);
    r.sill = r.side * r.x > body ? doorstep(r) : null;
  }

  // Getting on and off works as it does on the street, in the local frame.
  // A parked one stays on the floor where it was left and travels along.
  function lend(p: Player, r: R, run: () => void) {
    [p.x, p.z, p.angle] = [r.x, r.z, r.heading];
    run();
    [r.x, r.z, r.heading] = [p.x, p.z, p.angle];
  }
  function mounting(p: Player, r: R, dt: number) {
    const board = p.board!;
    const spot = board.aboard!;
    if (!r.mounting) {
      r.mounting = true;
      p.mountStart = { x: r.x, z: r.z, angle: r.heading };
    }
    r.vx = r.vz = 0;
    p.board = {
      x: spot.x,
      z: spot.z,
      angle: spot.heading,
      kind: board.kind,
    };
    lend(p, r, () => p.stepOn(dt, open));
    p.board = board;
    if (p.state === "mount") return;
    r.mounting = false;
    board.aboard = null;
  }
  function dismounting(p: Player, r: R, dt: number) {
    r.vx = r.vz = 0;
    const board = p.board!;
    const { x, z, heading } = r;
    lend(p, r, () => p.stepOff(dt, open));
    if (p.board) return;
    board.aboard = { code: it.code(r)!, x, y: it.floor(z), z, heading };
    [r.x, r.z] = it.clamp(r, r.x, r.z, p);
  }

  // What a rider does aboard. One thing at a time, in this order.
  type Doing =
    | "sitting"
    | "mounting"
    | "dismounting"
    | "to a seat"
    | "rolling"
    | "on foot";
  function doing(p: Player, r: R): Doing {
    if (p.seated) return "sitting";
    if (p.board && p.state === "mount") return "mounting";
    if (p.board && p.state === "dismount") return "dismounting";
    if (r.walk) return "to a seat";
    return p.board ? "rolling" : "on foot";
  }

  function step(p: Player, dt: number, input: Stick, yaw: number) {
    const r = p[key] as R;
    if (dt <= 0 || !r) return;
    if (it.lost(r)) {
      leave(p);
      settle(p, p.x, p.y, p.z);
      return;
    }
    // If the tab slept while the doors shut on the threshold, the rider is
    // still at the kerb, not at the new position of the vehicle.
    if (r.sill && (it.side(r) !== r.side || !it.passable(r, r.z))) {
      const { x, y, z } = r.sill;
      exit(p);
      settle(p, x, y, z);
      halt(p);
      return;
    }
    const { x, z } = r;
    const now = doing(p, r);
    if (now !== "mounting") r.mounting = false;
    if (now === "sitting") seating(p, dt, input);
    else {
      if (now === "mounting") mounting(p, r, dt);
      else if (now === "dismounting") dismounting(p, r, dt);
      else if (now === "to a seat") transfer(p, dt);
      else {
        if (now === "rolling") roll(p, r, input, dt);
        else stroll(r, input, yaw, dt);
        move(p, r, dt);
      }
      const rise = it.floor(r.z) - r.y;
      r.y += clamp(rise, -2.6 * dt, 2.6 * dt);
    }
    place(p);
    p.time += dt;
    const moving = now === "sitting" ? 0 : Math.hypot(r.x - x, r.z - z);
    if (p.board) p.speed = Math.hypot(r.vx, r.vz);
    else if (p.state !== "dismount") {
      p.speed = Math.min(2.78, moving / dt);
      p.change(p.speed < 0.095 ? "idle" : "walk");
      if (moving)
        p.stride = (p.stride + moving / Player.strideLength(p.speed)) % 1;
    }
    if (r.sill && r.side * r.x >= sill && r.vx * r.side > 0) land(p, r);
  }

  // The people aboard, as the last prompt saw them.
  let others: Map<number, Peer> | undefined;
  const taken = (seat: CabinSeat, r: R, peers?: Map<number, Peer>) => {
    for (const o of peers?.values?.() ?? []) {
      if (!o.aboard?.seat || o.aboard.code !== it.code(r)) continue;
      if (Math.hypot(o.aboard.x - seat.x, o.aboard.z - seat.z) < 0.3)
        return true;
    }
    return false;
  };

  function nearestSeat(r: R, peers?: Map<number, Peer>) {
    let seat: CabinSeat | undefined,
      best = Infinity;
    for (const target of seats) {
      const dx = target.x - r.x,
        dz = target.z - r.z;
      if (Math.abs(dz) > 1.43) continue;
      const cost =
        dx * dx +
        dz * dz -
        0.3 * (dx * Math.sin(r.heading) + dz * Math.cos(r.heading));
      if (cost < best && !taken(target, r, peers)) {
        seat = target;
        best = cost;
      }
    }
    return seat;
  }

  function prompt(p: Player, peers?: Map<number, Peer>): Prompt | undefined {
    const r = p[key] as R;
    others = peers;
    if (!r || p.board || r.walk || p.seated?.leaving) return;
    if (p.seated)
      return {
        label: "Stand up",
        use() {
          if (p.seated?.kind === key) p.seated.leaving = true;
        },
      };
    if (Math.abs(r.x) > 0.95) return;
    const target = nearestSeat(r, peers);
    if (target)
      return {
        label: "Sit down",
        gap: Math.hypot(target.approach[0] - r.x, target.approach[1] - r.z),
        use() {
          if (p[key] !== r || r.walk || p.seated || taken(target, r, others))
            return;
          r.vx = r.vz = 0;
          const walk = walkTo(r, [
            [0, r.z],
            [0, target.approach[1]],
            target.approach,
          ]);
          if (walk.length < 0.085) sit(p, target);
          else {
            r.walk = walk;
            walk.target = target;
          }
        },
      };
    return undefined;
  }

  // A ramp at the sill lets wheels in wherever a person can step up, and a
  // jump can come in from above.
  const ready = (p: Player) =>
    !p.ion &&
    !p.bus &&
    !p.car &&
    !p.seated &&
    !p.tap &&
    !p.down &&
    !p.hop &&
    p.state !== "mount" &&
    p.state !== "dismount";
  const level = (rise: number) => rise >= -Player.leg.up && rise < indoorTop;

  return { place, enter, leave, step, prompt, ready, level };
}
