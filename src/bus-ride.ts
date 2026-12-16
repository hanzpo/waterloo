import { clamp } from "./scalar.ts";
import type { Player, Walls } from "./motion.ts";
import type { Aboard, Carried, BusRide } from "./types.ts";
import type { PerspectiveCamera } from "three";
import type { Bus } from "./road-types.ts";
import type { trafficPlan } from "./traffic.ts";
import { lfs } from "./bus-model.ts";
import { body, end, local, world } from "./bus-ride-frame.ts";
import { busHits } from "./bus-ride-hits.ts";
import { cabin } from "./cabin.ts";
import { cabinCamera } from "./cabin-camera.ts";
import { pushOut } from "./hull.ts";
import { delta } from "./motion.ts";

const floor = 0.352,
  cushion = 0.446;
const sill = 1.62;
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
const passable = (car: Bus, z: number) =>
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
const names: Record<number, string> = {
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
      y: floor + cushion,
      yaw: x > 0 ? -Math.PI / 2 : Math.PI / 2,
      approach: [Math.sign(x) * 0.38, z],
    });
const mod = (a: number, n: number) => ((a % n) + n) % n;
const remaining = (car: Bus) => car.hold - car.dwell;

const rider = cabin<BusRide>({
  key: "bus",
  seats,
  body,
  sill,
  yaw: (r) => r.car.angle,
  put: (r, x, y, z) => world(r.car, x, y, z),
  code: (r) => r.car.code,
  floor: floorAt,
  side: () => -1,
  passable: (r, z) => passable(r.car, z),
  lost: (r) => r.car.gone || !r.car.mesh,
  clamp(r, x: number, z: number, p: Player): [number, number] {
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
  buses: Bus[],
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
      const height = p.y - car.y!;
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

  function sync(p: Player) {
    const r = p.bus;
    if (!r) return 0;
    if (!r.car.mesh) return 0;
    place(p);
    const turn = delta(r.yaw, r.car.angle);
    r.yaw = r.car.angle;
    return turn;
  }

  function label(p: Player) {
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
      if (here) return names[here.id];
    }
    let best = Infinity,
      next!: (typeof stops)[number];
    for (const stop of stops) {
      const gap = mod(stop.u - car.u + (car.served ? -0.75 : 0.75), L);
      if (gap < best) {
        best = gap;
        next = stop;
      }
    }
    return next && "Next stop " + names[next.id];
  }

  const room = {
    wall: 1.05,
    doorway: 1,
    front: 5.6,
    rear: -5.3,
    cushion,
    top: 0,
  };
  function camera(
    p: Player,
    camera: PerspectiveCamera,
    yaw: number,
    pitch: number,
  ) {
    const r = p.bus!;
    room.top = 2.5 - floorAt(r.z);
    return cabinCamera(p, r, camera, yaw, pitch, yaw - r.car.angle, room);
  }

  function carry(o: Carried, ride: Aboard) {
    const car = buses.find((bus) => bus.code === ride.code);
    if (!car?.mesh?.root.visible) return false;
    place(o, { ...ride, car });
    return true;
  }

  return {
    prompt: rider.prompt,
    cross,
    ...busHits(buses, walls),
    step: rider.step,
    sync,
    label,
    camera,
    carry,
    leave: rider.leave,
  };
}
