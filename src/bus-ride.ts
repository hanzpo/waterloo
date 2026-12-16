import type { Player } from "./motion.ts";
import type { Car, SceneMesh } from "./types.ts";
import type { Walls } from "./motion.ts";
import type { trafficPlan } from "./traffic.ts";
import { Matrix4, Vector3 } from "three";
import { lfs } from "./bus-model.ts";
import { busDent } from "./bus-crush.ts";
import { cabin } from "./cabin.ts";
import { pushOut, shell, shove } from "./hull.ts";
import { clamp, delta } from "./motion.ts";

const floor = 0.352;
const body = lfs.width / 2;
const sill = 1.62;
const end = lfs.length / 2;
// Both doors open to the kerb, on local -X.
const doors = [4.897, -1.137];
// The clear floor for a pair of shoulders, from the model: z, then the kerb
// and driver sides. The fare box, the driver's partition and the front wheel
// wells narrow the way in. Two steps lead to the raised rear.
const aisle = [
  [5.45, -0.98, -0.45],
  [4.7, -0.98, -0.45],
  [4.35, -0.5, -0.15],
  [4.15, -0.3, -0.1],
  [4, -0.25, -0.1],
  [3.75, -0.25, 0.25],
  [2.75, -0.25, 0.25],
  [2.6, -0.38, 0.38],
  [-0.4, -0.38, 0.38],
  [-0.8, -0.98, 0.38],
  [-1.55, -0.98, 0.38],
  [-1.9, -0.2, 0.2],
  [-4.75, -0.2, 0.2],
];
const passable = (car: any, z: number) =>
  car.open > 0.8 && doors.some((door) => Math.abs(z - door) < 0.34);
function floorAt(z: number) {
  if (z > -1.85) return floor;
  if (z > -2) return 0.51;
  return z > -2.42 ? 0.675 : 0.83;
}
function span(z: number): [number, number] {
  let i = 1;
  while (i < aisle.length - 1 && z < aisle[i][0]) i++;
  const [a, lo, hi] = aisle[i - 1],
    [b, low, high] = aisle[i];
  const t = clamp((a - z) / (a - b), 0, 1);
  return [lo + (low - lo) * t, hi + (high - hi) * t];
}
const names = {
  1123: "Davis Centre",
  2515: "South Campus Hall",
  2516: "Environment",
  2530: "Quantum-Nano Centre",
  2518: "University Club",
  2519: "Hallman",
};
const seats: {
  x: number;
  z: number;
  y: number;
  yaw: number;
  approach: number[];
}[] = [];
for (const [x, from] of [
  [0.93, -1.365],
  [-0.93, 0.015],
])
  for (let z = from; z < 2.4; z += 0.46)
    seats.push({
      x,
      z,
      y: floor + 0.446,
      yaw: x > 0 ? -Math.PI / 2 : Math.PI / 2,
      approach: [Math.sign(x) * 0.38, z],
    });
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mod = (a: number, n: number) => ((a % n) + n) % n;
const at = new Vector3();

function world(car: any, x: number, y: number, z: number) {
  const root = car.mesh.root;
  return at.set(x, y, z).applyQuaternion(root.quaternion).add(root.position);
}
function local(car: Car, x: number, z: number): [number, number] {
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  const dx = x - car.x,
    dz = z - car.z;
  return [dx * c - dz * s, dx * s + dz * c];
}
const remaining = (car: any) => car.hold - car.dwell;

const rider = cabin({
  key: "bus",
  seats,
  body,
  sill,
  yaw: (r: any) => r.car.angle,
  put: (r: any, x: number, y: number, z: number) => world(r.car, x, y, z),
  code: (r: any) => r.car.code,
  floor: floorAt,
  side: () => -1,
  passable: (r: any, z: number) => passable(r.car, z),
  lost: (r: any) => r.car.gone || !r.car.mesh,
  clamp(r: any, x: number, z: number, p: any): [number, number] {
    if (r.x < -0.98 && passable(r.car, r.z) && !passable(r.car, z)) z = r.z;
    z = clamp(z, p.board ? -1.5 : -4.75, 5.45);
    let [lo, hi] = span(z);
    if (passable(r.car, z)) lo = -sill - 0.1;
    // Round a corner of the aisle, but do not jump past one.
    if (Math.abs(clamp(x, lo, hi) - x) > 1.6 * Math.abs(z - r.z) + 0.04) {
      z = r.z;
      [lo, hi] = span(z);
      if (passable(r.car, z)) lo = -sill - 0.1;
    }
    return [clamp(x, lo, hi), z];
  },
});
const { place } = rider;

export function busActions(
  plan: ReturnType<typeof trafficPlan>,
  buses: any,
  walls: Walls,
) {
  const { stops } = plan;
  const L = plan.road.length;

  // Walls, doors and the push of a moving bus, after each step. The road
  // traffic reports its own hits.
  function cross(p: Player, fromX: number, fromZ: number, dt = 1 / 60) {
    if (p.ion || p.bus || p.indoor || p.car || p.seated || p.tap) return;
    for (const car of buses) {
      if (!car.mesh?.root.visible || car.gone) continue;
      if ((p.x - car.x) ** 2 + (p.z - car.z) ** 2 > 60) continue;
      const [x, z] = local(car, p.x, p.z);
      const height = p.y - car.y;
      if (
        Math.abs(x) >= sill ||
        Math.abs(z) >= end + 0.3 ||
        height > lfs.height ||
        height < -1
      )
        continue;
      if (
        rider.ready(p) &&
        rider.level(height - floor) &&
        x < 0 &&
        local(car, fromX, fromZ)[0] < x &&
        passable(car, z)
      ) {
        rider.enter(p, {
          car,
          x,
          y: Math.max(0, height),
          z,
          side: -1,
          yaw: car.angle,
        });
        return;
      }
      pushOut(
        p,
        { x, z, half: sill, end: end + 0.3, angle: car.angle, speed: car.v },
        dt,
      );
      return;
    }
  }

  // The flat ends need a bar across each corner that the long edge rounds off.
  function solid(car: any, p: Player) {
    car.shell ??= shell(walls);
    const at = (x: number, z: number): [number, number] => {
      const pos = world(car, x, 0, z);
      return [pos.x, pos.z];
    };
    const r = 0.25;
    const bar = (z: number): [number[], number[], number] => [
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
      car.y - 0.38,
      car.y + lfs.height,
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
    { at: [x, z, nx, nz], speed }: { at: any; speed: number },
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
        if (!(car.halt > clock)) car.honk = clock + 0.7;
        car.halt = Math.max(
          car.halt ?? 0,
          clock + clamp(2 + 0.3 * speed, 3, 9),
        );
      }
      return car;
    }
  }

  // How far the sides of a pushed bus are inside walls and posts.
  function depth(car: any, x: number, z: number, angle: number) {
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
          if (e.lowY > car.y + 1.2 || e.highY < car.y + 0.4) continue;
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
  function slide(car: any, dt: number) {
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
  function rock(car: any, dt: number) {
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
    car.y += body * Math.abs(Math.sin(roll)) + 3 * Math.abs(Math.sin(pitch));
  }

  function sync(p: Player) {
    const r = p.bus;
    if (!r) return 0;
    if (!r.car.mesh) return 0;
    place(p);
    const turn = delta(r.yaw, r.car.angle);
    r.yaw = r.car.angle;
    return turn;
  }

  function label(p: any) {
    const car = p.bus?.car;
    if (!car) return;
    if (car.line) {
      if (car.stop) return remaining(car) < 3 ? "Doors closing" : car.stop.name;
      return "Next stop " + car.next.name;
    }
    if (car.dwell > 0 && !car.served) {
      if (remaining(car) < 3) return "Doors closing";
      const here = stops.find(
        (stop) => Math.abs(mod(stop.u - car.u + L / 2, L) - L / 2) < 1,
      );
      if (here) return (names as any)[here.id];
    }
    let best = Infinity,
      next!: {
        id: number;
        u: number;
        depth: number;
        enter: number;
        level: number;
        leave: number;
        end: number;
      };
    for (const stop of stops) {
      const gap = mod(stop.u - car.u + (car.served ? -0.75 : 0.75), L);
      if (gap < best) {
        best = gap;
        next = stop;
      }
    }
    return next && "Next stop " + (names as any)[next.id];
  }

  function camera(p: any, camera: SceneMesh, yaw: number, pitch: number) {
    const r = p.bus;
    const rel = yaw - r.car.angle;
    const sin = Math.sin(rel),
      cos = Math.cos(rel);
    const seat = p.seatBlend || 0;
    let distance = Math.min(
      2.16,
      (1.05 - Math.sign(sin) * r.x) / Math.max(0.001, Math.abs(sin)),
      (cos > 0 ? 5.6 - r.z : 5.3 + r.z) / Math.max(0.001, Math.abs(cos)),
    );
    if (Math.abs(r.x) > 1.0) distance = 0;
    distance *= ease((distance - 0.64) / 0.41);
    const visible = distance > 0.73;
    const base = p.y - seat * 0.446;
    const height = (visible ? 1.358 : 1.608) - seat * 0.485;
    const h = clamp(
      height + Math.sin(pitch) * distance,
      0.658,
      2.5 - floorAt(r.z),
    );
    const d = distance * Math.cos(pitch);
    camera.position.set(
      p.x + Math.sin(yaw) * d,
      base + h,
      p.z + Math.cos(yaw) * d,
    );
    camera.rotation.set(
      d < 0.01 ? -pitch : -Math.atan2(h - height, d),
      yaw,
      0,
      "YXZ",
    );
    return visible;
  }

  function carry(o: Player, ride: any) {
    const car = buses.find((bus: any) => bus.code === ride.code);
    if (!car?.mesh?.root.visible) return false;
    place(o, { ...ride, car });
    return true;
  }

  return {
    prompt: rider.prompt,
    cross,
    solid,
    bump,
    slide,
    rock,
    ram,
    step: rider.step,
    sync,
    label,
    camera,
    carry,
    leave: rider.leave,
  };
}
