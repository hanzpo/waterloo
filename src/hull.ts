import type { Player } from "./motion.ts";
import type { Edge } from "./types.ts";
import type { Walls } from "./motion.ts";
import type { Car } from "./types.ts";
import { carPoint, clearRoad, halfWidth, knock } from "./driving.ts";
import { clamp } from "./motion.ts";

// The solid shell of a bus or a train section. Everything else in the world
// meets the rounded wall edges. The player meets the true box, which stays
// solid when the vehicle crosses a whole body width in one slow frame.
export interface Shell {
  edges: {
    x: number;
    z: number;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  }[];
  set: (sections: number[][], low: number, high: number, person: any) => void;
  clear: () => void;
  person?: any;
}

export function shell(walls: Walls) {
  const edges: {
    x: number;
    z: number;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  }[] = [];
  let contact: ((body: any) => boolean) | null = null,
    still = "";
  return {
    edges,
    set(sections: number[][], low: number, high: number, person: any) {
      const spot = sections.flat(2).join();
      if (spot === still && this.person === person) return;
      this.clear();
      still = spot;
      contact ??= (body: any) => body === this.person;
      this.person = person;
      const layer = walls.between(low, high);
      for (const [a, b, r] of sections) {
        const edge = layer.add(a, b, r);
        edge.vehicle = true;
        edge.contact = contact;
        edges.push(edge);
      }
    },
    clear() {
      for (const edge of edges) walls.remove(edge);
      edges.length = 0;
      still = "";
    },
  } as Shell;
}

const shallow = 0.35;
const lastHit = new WeakMap<Player, any>();
function report(
  body: Player,
  speed: number,
  side: number,
  from: { x: any; z: number },
  hit: (from: any, speed: number, side: number) => void,
) {
  const now = performance.now();
  if (now - (lastHit.get(body) ?? -1e9) < 1500) return;
  lastHit.set(body, now);
  hit(from, speed, side);
}

// box: the body in the vehicle's frame (x, z), the vehicle's half width and
// half length with the body's clearance, its heading and its signed speed.
// Returns whether the body was inside.
export function pushOut(
  p: Player,
  {
    x,
    z,
    half,
    end,
    angle,
    speed,
  }: {
    x: number;
    z: number;
    half: number;
    end: number;
    angle: number;
    speed: number;
  },
  dt: number,
  hit?: (from: any, closing: any, side: any) => any,
) {
  const across = half - Math.abs(x),
    along = end - Math.abs(z);
  if (across <= 0 || along <= 0) return false;
  const s = Math.sin(angle),
    c = Math.cos(angle);
  const side = Math.sign(x) || 1;
  const moving = Math.abs(speed) > 1.3;
  const dir = Math.sign(speed);
  if (moving && hit && !p.down && dir * z > end - 1.6) {
    const closing = Math.abs(speed) - dir * (p.vx * s + p.vz * c);
    if (closing > 1.3 && Math.abs(x) < half - 0.12) {
      const u = -side,
        v = -0.4 * dir;
      const from = { x: p.x + u * c + v * s, z: p.z - u * s + v * c };
      report(p, closing, side, from, hit);
    }
  }
  const px = p.x,
    pz = p.z;
  if (!moving && along < across) {
    const k = Math.sign(z) * along;
    p.x += k * s;
    p.z += k * c;
  } else {
    // From under the nose a body slides clear instead of jumping sideways.
    const k = side * (across > shallow ? Math.min(across, 5.5 * dt) : across);
    p.x += k * c;
    p.z -= k * s;
  }
  if (p.board) p.bounce(px, pz, 0.35);
  return true;
}
// Push a driven car out of the shell and pass on the vehicle's motion.
// vx, vz is the world velocity of the shell. Returns the closing speed.
export function shove(
  car: Car,
  edges: {
    x: number;
    z: number;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  }[],
  walls: Walls,
  vx: number,
  vz: number,
) {
  const end = car.length / 2 - halfWidth;
  const pose = {
    x: car.x,
    y: car.y,
    z: car.z,
    angle: car.angle,
    length: car.length,
  };
  let nx = 0,
    nz = 0,
    arm = 0;
  for (let k = 0; k < 5; k++) {
    let deepest = 0.002,
      best!: number[];
    for (let i = -2; i <= 2; i++) {
      const q = carPoint(pose, 0, (i * end) / 2);
      for (const e of edges) {
        if (q.y < e.lowY || q.y > e.highY) continue;
        const t = clamp(
          ((q.x - e.x) * e.dx + (q.z - e.z) * e.dz) /
            (e.dx * e.dx + e.dz * e.dz || 1),
          0,
          1,
        );
        const dx = q.x - e.x - t * e.dx,
          dz = q.z - e.z - t * e.dz,
          d = Math.hypot(dx, dz) || 1e-6;
        const depth = halfWidth + e.r - d;
        if (depth > deepest) {
          deepest = depth;
          best = [dx / d, dz / d, (i * end) / 2];
        }
      }
    }
    if (!best) break;
    [nx, nz, arm] = best;
    pose.x += nx * (deepest + 0.01);
    pose.z += nz * (deepest + 0.01);
  }
  if (!nx && !nz) return 0;
  const low = edges.map((e) => e.lowY);
  for (const e of edges) e.lowY = Infinity;
  const clear = clearRoad(pose, walls);
  edges.forEach((e, i) => (e.lowY = low[i]));
  if (!clear) return 0;
  car.x = pose.x;
  car.z = pose.z;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const u = car.velocity ?? 0,
    v = car.slide ?? 0;
  const closing = (vx - u * s - v * c) * nx + (vz - u * c + v * s) * nz;
  if (closing <= 0) return 0;
  const j = 1.15 * closing;
  car.velocity = u + j * (nx * s + nz * c);
  car.slide = v + j * (nx * c - nz * s);
  car.spin = clamp(
    (car.spin ?? 0) + 0.35 * arm * j * (nx * c - nz * s),
    -2.5,
    2.5,
  );
  if (closing > 1) {
    const at = carPoint(pose, 0, arm);
    const point = { x: at.x - nx * halfWidth, z: at.z - nz * halfWidth };
    knock(car, { point, nx, nz }, closing);
  }
  return closing;
}
