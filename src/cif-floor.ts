import type { Vector3 } from "three";
import type { Player } from "./motion.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { cifGrade, cifSite } from "./cif-grade.ts";
import { doors, slopes, floors, seats } from "./cif-plan.ts";

export const cifDoors = doors.map(
  ([name, x, z, angle, width, y, inside, banks, dark]) => ({
    building: "CIF",
    name,
    x,
    z,
    angle,
    width,
    y,
    banks,
    internal: !!inside,
    clear: width - 0.146,
    post: banks > 1 ? 0.113 : 0,
    single: width < 1.4,
    dark: !!dark,
  }),
);

// Approach the right-hand pair clear of the central mullion.
const main = cifDoors.find((d) => d.name === "Main doors")!;
export const entrance = [
  main.x + (Math.cos(main.angle) * (main.clear + main.post)) / 4,
  main.z - (Math.sin(main.angle) * (main.clear + main.post)) / 4,
  main.angle,
];

const flights = slopes.map(([a, b, width, steps, name]) => ({
  ...flight(a as number[], b as number[], width as number, steps as number),
  name,
}));
// Each aisle climbs the left edge of a block of seating. Carry its
// profile over the benches as well, including the smaller visitors' stand.
const bleachers: {
  left: number;
  right: number;
  front: number;
  back: number;
  name: string;
  surface: (v: number) => number;
}[] = [];
for (const [[x, y, z], [, high, back], width, , name] of slopes as [
  number[],
  number[],
  number,
  number,
  string,
][]) {
  const arena = name === "Arena · Gallery";
  if (!arena && name !== "Warrior Field · Grandstand") continue;
  const left = x - width / 2;
  const span = arena ? 10.146 : x < -200 ? 7.233 : 8.381;
  bleachers.push({
    left,
    right: left + span,
    front: z,
    back,
    name,
    surface: (v: number) =>
      y + ((high - y) * (z - Math.max(back, v))) / (z - back),
  });
}
function standAt(x: number, z: number) {
  if (x < -276 || x > -104 || z < -659 || z > -570) return;
  for (const s of bleachers)
    if (x >= s.left && x < s.right && z >= s.back && z <= s.front) return s;
  return undefined;
}

// Keep the eye above the next bench, even on a seated orbit across the
// back guard. Leave the angle alone along the footpath behind the stand.
export function cifCameraFloor(cam: Vector3, player: Player) {
  if (cam.x < -286 || cam.x > -94 || cam.z < -668 || cam.z > -570) return;
  let stand = standAt(cam.x, cam.z);
  if (!stand) {
    stand = standAt(player.x, player.z);
    if (!stand || cam.z > stand.back) return;
  }
  const guard = Math.min(1.03, Math.max(0, stand.back - cam.z) * 0.46);
  return stand.surface(cam.z) + 1.169 + guard;
}

function interior(x: number, z: number, label: true): string | undefined;
function interior(x: number, z: number): number | undefined;
function interior(x: number, z: number, label = false) {
  if (x < -285 || x > -37 || z < -659 || z > -539) return;
  for (const f of flights) {
    const y = f.tread(x, z);
    if (y !== undefined) return label ? (f.name as string) : y;
  }
  const stand = standAt(x, z);
  if (stand) return label ? stand.name : stand.surface(z);
  for (const [name, y, p] of floors) {
    if (
      typeof (p as (number | number[])[])[0] === "number"
        ? x >= (p as number[])[0] &&
          z >= (p as number[])[1] &&
          x <= (p as number[])[2] &&
          z <= (p as number[])[3]
        : onPlan(x, z, p as number[][])
    )
      return label ? name : y;
  }
  return undefined;
}

export function cifLevel(x: number, z: number) {
  if (cifSite(x, z)) return interior(x, z) ?? cifGrade(x, z);
  return undefined;
}

export function cifLocation(x: number, z: number) {
  if (!cifSite(x, z)) return "";
  const name = interior(x, z, true);
  if (name) return name.startsWith("Warrior Field") ? name : "CIF · " + name;
  return x > -329 && x < -171 && z > -569.54 && z < -489 ? "Warrior Field" : "";
}

export function inCif(x: number, z: number) {
  const name = interior(x, z, true);
  return (
    !!name && !name.startsWith("Lot W ·") && !name.startsWith("Warrior Field ·")
  );
}

export function cifCeiling(x: number, z: number) {
  if (x < -172 || x > -37 || z < -659 || z > -548) return;
  const room = interior(x, z, true);
  if (!room || room.startsWith("Lot W ·")) return;
  if (room === "Icefield Arena" || room === "Arena · Gallery")
    return Math.min(
      14.3,
      7.93 + 0.49 * (17.26 - Math.abs(z + 641.5)),
      7.93 + 0.49 * (33.84 - Math.abs(x + 129.71)),
    );
  if (room === "Fitness Studio") return 7.03;
  if (room === "Fitness Centre") return 9.05;
  if (["Gym 1", "Gym 2", "Gym 3"].includes(room)) return 10.68;
  return 7.93;
}

export function cifSeatNear(x: number, z: number, h: number) {
  if (x < -276 || x > -86 || z < -659 || z > -492) return;
  let best!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    },
    range = 0.676;
  for (const [i, [sx, sz, y, angle, ax, az, ay]] of seats.entries()) {
    if (Math.abs(h - ay) > 0.312) continue;
    const distance = Math.hypot(x - ax, z - az);
    if (distance >= range) continue;
    range = distance;
    best = { id: "CIF/" + i, x: sx, z: sz, y, angle, approach: [ax, az, ay] };
  }
  return best;
}
