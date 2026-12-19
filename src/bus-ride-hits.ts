import type { ShellSection } from "./hull.ts";
import type { Player, Walls } from "./motion.ts";
import type { Bus } from "./road-types.ts";
import type { Car, Knock } from "./types.ts";
import { Matrix4, Vector3 } from "three";
import { busDent } from "./bus-crush.ts";
import { lfs } from "./bus-model.ts";
import { body, end, local, world } from "./bus-ride-frame.ts";
import { shell, shove } from "./hull.ts";
import { clamp } from "./scalar.ts";

// The solid body of each bus, and what a car does to it.
export function busHits(buses: Bus[], walls: Walls) {
  // The flat ends need a bar across each corner that the long edge rounds off.
  function solid(car: Bus, p: Player) {
    car.shell ??= shell(walls);
    const at = (x: number, z: number): [number, number] => {
      const pos = world(car, x, 0, z);
      return [pos.x, pos.z];
    };
    const r = 0.25;
    const bar = (z: number): ShellSection => [
      at(-body + r, z),
      at(body - r, z),
      r,
    ];
    car.shell.set(
      [
        [at(0, body - end), at(0, end - body), body],
        bar(end - r),
        bar(r - end),
      ],
      car.y! - 0.38,
      car.y! + lfs.height,
      p,
    );
  }

  function ram(own: Car) {
    let force = 0;
    for (const car of buses) {
      if (!car.shell?.edges.length) continue;
      if ((own.x - car.x) ** 2 + (own.z - car.z) ** 2 > 110) continue;
      const vx = car.v * Math.sin(car.angle) + (car.push?.vx ?? 0),
        vz = car.v * Math.cos(car.angle) + (car.push?.vz ?? 0);
      force = Math.max(force, shove(own, car.shell.edges, walls, vx, vz));
    }
    return force;
  }

  // A car has hit something at this point. If it is a bus, the bus slides,
  // turns, rocks and takes a dent, and the driver stops. Returns the bus.
  function bump(
    { at: [x, z, nx, nz], speed }: Pick<Knock, "at" | "speed">,
    clock: number,
  ) {
    if (speed < 2) return;
    for (const car of buses) {
      if (!car.mesh?.root.visible) continue;
      const [u, v] = local(car, x, z);
      if (Math.abs(u) > body + 0.5 || Math.abs(v) > end + 0.5) continue;
      const tip = Math.min(0.5, 0.025 * speed);
      const jolt = (car.jolt ??= { x: 0, z: 0, vx: 0, vz: 0 });
      jolt.vx += nx * tip;
      jolt.vz += nz * tip;
      if (speed > 3) {
        const s = Math.sin(car.angle),
          c = Math.cos(car.angle);
        const across = s * nz - c * nx,
          along = -s * nx - c * nz;
        if (car.line) {
          const kick = Math.min(4.6, 0.17 * speed);
          const push = (car.push ??= {
            x: 0,
            z: 0,
            turn: 0,
            vx: 0,
            vz: 0,
            w: 0,
          });
          push.vx -= nx * kick;
          push.vz -= nz * kick;
          push.w = clamp(
            push.w + 0.081 * kick * (v * across - u * along),
            -1.5,
            1.5,
          );
        }
        car.dents = busDent(
          car.dents,
          { x: u, z: v, nx: across, nz: along, speed },
          { body, end },
        );
        if (!(car.halt! > clock)) car.honk = clock + 0.7;
        car.halt = Math.max(
          car.halt ?? 0,
          clock + clamp(2 + 0.3 * speed, 3, 9),
        );
      }
      return car;
    }
    return undefined;
  }

  // How far the sides of a pushed bus are inside walls and posts.
  function depth(car: Bus, x: number, z: number, angle: number) {
    const s = Math.sin(angle),
      c = Math.cos(angle),
      r = 0.35;
    let sum = 0;
    for (let i = -5; i <= 5; i++)
      for (const u of [r - body, body - r]) {
        const v = (i * (end - r)) / 5;
        const px = x + u * c + v * s,
          pz = z - u * s + v * c;
        for (const e of walls.near(px, pz)) {
          if (car.shell?.edges.includes(e)) continue;
          if (e.lowY > car.y! + 1.2 || e.highY < car.y! + 0.4) continue;
          const t = clamp(
            ((px - e.x) * e.dx + (pz - e.z) * e.dz) /
              (e.dx * e.dx + e.dz * e.dz || 1),
            0,
            1,
          );
          const d = Math.hypot(px - e.x - t * e.dx, pz - e.z - t * e.dz);
          sum += Math.max(0, r + e.r - d);
        }
      }
    return sum;
  }

  // Move a bus off its route after a hit. The locked wheels scrub the speed
  // off. When the bus drives on, it steers back to its lane.
  function slide(car: Bus, dt: number) {
    const { push } = car;
    if (!push) return;
    const { x, z, angle } = car;
    let left = Math.min(dt, 0.1);
    while (left > 0 && (push.vx || push.vz || push.w)) {
      const h = Math.min(left, 1 / 60);
      left -= h;
      const speed = Math.hypot(push.vx, push.vz);
      const keep = speed > 5.2 * h ? 1 - (5.2 * h) / speed : 0;
      push.vx *= keep;
      push.vz *= keep;
      push.w = Math.sign(push.w) * Math.max(0, Math.abs(push.w) - 2.8 * h);
      const to = {
        x: push.x + push.vx * h,
        z: push.z + push.vz * h,
        turn: clamp(push.turn + push.w * h, -0.45, 0.45),
      };
      const before = depth(car, x + push.x, z + push.z, angle + push.turn);
      if (
        Math.hypot(to.x, to.z) > 3.5 ||
        depth(car, x + to.x, z + to.z, angle + to.turn) > before + 1e-3
      ) {
        push.vx = push.vz = push.w = 0;
        break;
      }
      Object.assign(push, to);
    }
    const back = Math.exp((-Math.abs(car.v) * dt) / 6);
    push.x *= back;
    push.z *= back;
    push.turn *= back;
    if (
      !push.vx &&
      !push.vz &&
      !push.w &&
      Math.hypot(push.x, push.z) < 0.01 &&
      Math.abs(push.turn) < 0.002
    ) {
      car.push = null;
      return;
    }
    car.x += push.x;
    car.z += push.z;
    car.angle += push.turn;
  }

  // Rock the body on its springs. The hit is low, so the roof first leans
  // toward it. The lift keeps the wheels out of the road.
  const lean = new Matrix4(),
    axis = new Vector3();
  function rock(car: Bus, dt: number) {
    const { jolt } = car;
    if (!jolt) return;
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 90) {
      const h = Math.min(left, 1 / 90);
      jolt.vx -= (46 * jolt.x + 3.2 * jolt.vx) * h;
      jolt.vz -= (46 * jolt.z + 3.2 * jolt.vz) * h;
      jolt.x += jolt.vx * h;
      jolt.z += jolt.vz * h;
    }
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle);
    const roll = jolt.x * c - jolt.z * s,
      pitch = 0.4 * (jolt.x * s + jolt.z * c);
    const tilt = Math.hypot(roll, pitch);
    if (tilt < 3e-4 && Math.hypot(jolt.vx, jolt.vz) < 2e-3) {
      car.jolt = null;
      return;
    }
    if (tilt < 1e-6) return;
    const x = roll * c + pitch * s,
      z = pitch * c - roll * s;
    lean.makeRotationAxis(axis.set(z / tilt, 0, -x / tilt), tilt);
    car.slope = car.slope ? lean.clone().multiply(car.slope) : lean.clone();
    car.y! += body * Math.abs(Math.sin(roll)) + 3 * Math.abs(Math.sin(pitch));
  }

  return { solid, ram, bump, slide, rock };
}
