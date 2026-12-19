import { clamp } from "./scalar.ts";
import { delta } from "./motion.ts";
import { lerp, smoothstep as ease } from "./ease.ts";

// Getting in: walk to the door, pull it open by the handle, step into the
// gap, put one leg in, sit, bring the other leg in and pull the door shut. Getting out runs the
// other way and ends with a push that swings the door closed.
// Every position is in the car's glTF frame, +X the driver's side.
const wide = (door: CarDoor) => door.swing ?? 0.95;
const turn = (a: number, b: number, u: number) => a + delta(a, b) * u;

interface Spot {
  x: number;
  z: number;
}
interface Point extends Spot {
  y: number;
}
interface Entry {
  mode: string;
  t?: number;
  length?: number | undefined;
  start?: { x: number; z: number; angle: number } | null;
  from?: { x: number; z: number; yaw: number } | undefined;
  body?: number[] | null | undefined;
  path?: { x: number; z: number }[] | undefined;
}
type Spots = ReturnType<typeof entrySpots>;

// The hinged driver's door, see mountDoor.
interface CarDoor {
  hinge: Spot;
  rear: number;
  length: number;
  belt: number;
  pull: [number, number, number];
  angle: number;
  swing?: number;
  set(angle: number): void;
  point(s: number, y: number, out: number): Point;
}
interface Scene {
  entry: Entry;
  spots: Spots;
  door: CarDoor;
  cushion: number[];
}
interface Phase {
  name: string;
  duration: number | typeof walkTime;
  pose(u: number, scene: Scene, pose: EntryPose): void;
}

// The driver's root in the cabin frame, with one hand and both feet.
export interface EntryPose extends Point {
  phase: string;
  yaw: number;
  seat: number;
  speed: number;
  reach: { side: number; point: Point; w: number } | null;
  steps: {
    lock: number;
    near: Spot & { t: number };
    last: Spot & { t: number };
  } | null;
}

export function entrySpots(door: CarDoor, cushion: number[]) {
  const x = door.hinge.x;
  return {
    door: { x: x + 0.4, z: door.rear - 0.25, yaw: -0.75 },
    gap: { x: x + 0.2, z: Math.max(cushion[2] + 0.08, door.rear + 0.15) },
    out: { x: x + 0.75, z: door.rear - 0.1, yaw: 0.43 },
  };
}
// A box edge strictly between the two points, with the box as [x0, z0, x1, z1].
function crosses(a: Spot, b: Spot, [x0, z0, x1, z1]: number[]) {
  let t0 = 0,
    t1 = 1;
  for (const [p, d, lo, hi] of [
    [a.x, b.x - a.x, x0, x1],
    [a.z, b.z - a.z, z0, z1],
  ]) {
    if (Math.abs(d) < 1e-9) {
      if (p <= lo || p >= hi) return false;
      continue;
    }
    let u = (lo - p) / d,
      v = (hi - p) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 >= t1) return false;
  }
  return true;
}
// The shortest walk from the driver's start to the door that keeps clear
// of the body, around the nearer end of the car when it is in the way.
export function entryPath(
  from: Spot,
  door: Spot,
  body?: number[] | null,
): Spot[] {
  if (!body) return [from, door];
  const [x0, z0, x1, z1] = body;
  const solid = [
    x0 - 0.12,
    z0 - 0.12,
    Math.min(x1 + 0.12, door.x - 0.05),
    z1 + 0.12,
  ];
  const m = 0.5;
  const nodes = [
    from,
    door,
    { x: x0 - m, z: z0 - m },
    { x: x1 + m, z: z0 - m },
    { x: x0 - m, z: z1 + m },
    { x: x1 + m, z: z1 + m },
  ];
  const cost = nodes.map(() => Infinity),
    back = nodes.map(() => -1),
    done = nodes.map(() => false);
  cost[0] = 0;
  for (;;) {
    let i = -1;
    for (let k = 0; k < nodes.length; k++)
      if (!done[k] && cost[k] < Infinity && (i < 0 || cost[k] < cost[i])) i = k;
    if (i < 0 || i === 1) break;
    done[i] = true;
    for (let k = 0; k < nodes.length; k++) {
      if (done[k] || crosses(nodes[i], nodes[k], solid)) continue;
      const c =
        cost[i] + Math.hypot(nodes[k].x - nodes[i].x, nodes[k].z - nodes[i].z);
      if (c < cost[k]) [cost[k], back[k]] = [c, i];
    }
  }
  if (back[1] < 0) return [from, door];
  const path: Spot[] = [];
  for (let i = 1; i >= 0; i = back[i]) path.unshift(nodes[i]);
  return path;
}
const pathLength = (path: Spot[]) =>
  path.reduce(
    (sum, b, i) =>
      i ? sum + Math.hypot(b.x - path[i - 1].x, b.z - path[i - 1].z) : sum,
    0,
  );
const route = (entry: Entry, spots: Spots) =>
  (entry.path ??= entryPath(entry.from!, spots.door, entry.body));
export function walkTime(entry: Entry, spots: Spots) {
  if (!entry.from) return 0;
  const path = route(entry, spots);
  const d = pathLength(path);
  return path.length > 2 ? clamp(d / 1.6, 1, 8) : clamp(d / 1.5, 0.25, 1.3);
}
// The door point nearest a reaching shoulder, slightly inside or outside.
function grab(
  door: CarDoor,
  shoulder: Spot,
  y: number,
  out: number,
  from = 0.35,
) {
  const a = door.angle,
    dx = Math.sin(a),
    dz = -Math.cos(a);
  const s = clamp(
    (shoulder.x - door.hinge.x) * dx + (shoulder.z - door.hinge.z) * dz,
    from,
    door.length - 0.08,
  );
  return door.point(s, y, out);
}
const innerHandle = (door: CarDoor, [cx, , cz]: number[]) =>
  grab(door, { x: cx + 0.2, z: cz + 0.1 }, door.belt - 0.14, -0.06);
function hand(pose: EntryPose, side: number, w: number, point: () => Point) {
  if (w > 0) pose.reach = { side, point: point(), w };
}
function seated(pose: EntryPose, [x, y, z]: number[]) {
  Object.assign(pose, { x, y, z, yaw: 0, seat: 1 });
}
function move(pose: EntryPose, a: Spot, b: Spot, k: number) {
  pose.x = lerp(a.x, b.x, k);
  pose.z = lerp(a.z, b.z, k);
}

// From standing in the gap (u = 0) to sitting (u = 1). The near foot goes in
// over the sill first while the other one carries the weight. The hips drop
// below the roof and slide across, then the last foot follows. Getting out
// runs the same way backwards. Feet stand at fixed points beside the car.
function settle(
  u: number,
  yaw: number,
  { spots: { gap }, door, cushion: [cx, cy, cz] }: Scene,
  pose: EntryPose,
) {
  door.set(wide(door));
  const down = ease((u - 0.15) / 0.5),
    over = ease((u - 0.27) / 0.45);
  pose.x = lerp(gap.x, cx, over);
  pose.z = lerp(gap.z, cz, over);
  pose.y = cy * down;
  pose.yaw = yaw * (1 - over);
  pose.seat = down;
  const c = Math.cos(yaw) * 0.1,
    s = Math.sin(yaw) * 0.1;
  pose.steps = {
    lock: ease(u / 0.12),
    near: { x: gap.x - c, z: gap.z + s, t: clamp((u - 0.04) / 0.34, 0, 1) },
    last: { x: gap.x + c, z: gap.z - s, t: clamp((u - 0.6) / 0.36, 0, 1) },
  };
}

// Each phase runs from u = 0 to 1 over its duration in seconds. The walk
// up to the door lasts as long as the distance from where the driver was.
const phases: Record<string, Phase[]> = {
  in: [
    {
      name: "walk",
      duration: walkTime,
      pose(u: number, { entry, spots, door }: Scene, pose: EntryPose) {
        const from = entry.from!;
        const path = route(entry, spots);
        const total = pathLength(path);
        let left = ease(u) * total,
          i = 1;
        for (; i < path.length - 1; i++) {
          const d = Math.hypot(
            path[i].x - path[i - 1].x,
            path[i].z - path[i - 1].z,
          );
          if (left <= d) break;
          left -= d;
        }
        const a = path[i - 1],
          b = path[i],
          d = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const k = clamp(left / d, 0, 1);
        const heading = Math.atan2(b.x - a.x, b.z - a.z);
        move(pose, a, b, k);
        pose.y = 0;
        const last = i === path.length - 1;
        if (path.length === 2)
          pose.yaw =
            u < 0.6
              ? turn(from.yaw, heading, ease(u / 0.3))
              : turn(heading, spots.door.yaw, ease((u - 0.6) / 0.4));
        else {
          const before =
            i === 1
              ? from.yaw
              : Math.atan2(a.x - path[i - 2].x, a.z - path[i - 2].z);
          pose.yaw =
            last && k > 0.6
              ? turn(heading, spots.door.yaw, ease((k - 0.6) / 0.4))
              : turn(before, heading, ease(k / (i === 1 ? 0.3 : 0.25)));
        }
        pose.speed =
          path.length > 2
            ? (6 * u * (1 - u) * total) / walkTime(entry, spots)
            : 1.45 * Math.sin(Math.PI * u) ** 0.5;
        pose.seat = 0;
        door.set(0);
      },
    },
    {
      name: "open",
      duration: 0.6,
      pose(u: number, { spots, door }: Scene, pose: EntryPose) {
        Object.assign(pose, spots.door, { y: 0, seat: 0 });
        door.set(
          u < 0.7
            ? 0.45 * ease((u - 0.25) / 0.45)
            : lerp(0.45, wide(door), ease((u - 0.7) / 0.3)),
        );
        hand(pose, 1, Math.min(ease(u / 0.25), 1 - ease((u - 0.7) / 0.2)), () =>
          door.point(...door.pull),
        );
      },
    },
    {
      name: "step",
      duration: 0.45,
      pose(u: number, { spots, door }: Scene, pose: EntryPose) {
        door.set(wide(door));
        const k = ease(u);
        move(pose, spots.door, spots.gap, k);
        pose.y = 0;
        pose.yaw = turn(spots.door.yaw, 0, k);
        pose.speed = 1.1 * Math.sin(Math.PI * u);
        pose.seat = 0;
      },
    },
    {
      name: "sit",
      duration: 1.3,
      pose(u: number, scene: Scene, pose: EntryPose) {
        settle(u, 0, scene, pose);
      },
    },
    {
      name: "shut",
      duration: 0.55,
      pose(u: number, { door, cushion }: Scene, pose: EntryPose) {
        seated(pose, cushion);
        door.set(wide(door) * (1 - ease((u - 0.25) / 0.65) ** 1.6));
        hand(pose, 1, Math.min(ease(u / 0.3), 1 - ease((u - 0.65) / 0.3)), () =>
          innerHandle(door, cushion),
        );
      },
    },
  ],
  out: [
    {
      name: "open",
      duration: 0.5,
      pose(u: number, { door, cushion }: Scene, pose: EntryPose) {
        seated(pose, cushion);
        door.set(
          u < 0.8
            ? 0.5 * ease((u - 0.3) / 0.5)
            : lerp(0.5, wide(door), ease((u - 0.8) / 0.2)),
        );
        hand(pose, 1, Math.min(ease(u / 0.3), 1 - ease((u - 0.8) / 0.2)), () =>
          innerHandle(door, cushion),
        );
      },
    },
    {
      name: "rise",
      duration: 1.2,
      pose(u: number, scene: Scene, pose: EntryPose) {
        settle(1 - u, 0.4, scene, pose);
      },
    },
    {
      name: "step",
      duration: 0.55,
      pose(u: number, { spots, door }: Scene, pose: EntryPose) {
        door.set(wide(door));
        const k = ease(u);
        move(pose, spots.gap, spots.out, k);
        pose.y = 0;
        pose.yaw = turn(0.4, spots.out.yaw, k);
        pose.speed = 1.3 * Math.sin(Math.PI * u);
        pose.seat = 0;
      },
    },
    {
      name: "shut",
      duration: 0.5,
      pose(u: number, { spots, door }: Scene, pose: EntryPose) {
        Object.assign(pose, spots.out, { y: 0, seat: 0 });
        door.set(wide(door) * (1 - ease(u / 0.85) ** 1.4));
        hand(
          pose,
          -1,
          Math.min(ease(u / 0.2), 1 - ease((u - 0.55) / 0.25)),
          () => door.point(door.length - 0.1, door.belt - 0.05, 0.04),
        );
      },
    },
  ],
};
const span = (phase: Phase, entry: Entry, spots: Spots) =>
  typeof phase.duration === "function"
    ? phase.duration(entry, spots)
    : phase.duration;

export function entryLength(entry: Entry, spots: Spots) {
  return phases[entry.mode].reduce(
    (sum, phase) => sum + span(phase, entry, spots),
    0,
  );
}
// The current phase and its progress. The last phase holds at u = 1.
function phaseAt(entry: Entry, spots: Spots) {
  const list = phases[entry.mode];
  let time = entry.t!;
  for (const phase of list) {
    const d = span(phase, entry, spots);
    if (time < d || phase === list.at(-1))
      return [phase, clamp(time / d, 0, 1)] as const;
    time -= d;
  }
  return undefined;
}

// Fill `pose` for the entry at its current time: phase name, root position
// and yaw, seat blend, door angle, stepping speed and an optional hand target.
export function entryPose(
  entry: Entry,
  door: CarDoor,
  cushion: number[],
  pose: EntryPose,
) {
  const spots = entrySpots(door, cushion);
  const [phase, u] = phaseAt(entry, spots)!;
  pose.phase = phase.name;
  pose.reach = null;
  pose.steps = null;
  pose.speed = 0;
  phase.pose(u, { entry, spots, door, cushion }, pose);
  return pose;
}
