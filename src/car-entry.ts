import type { PlanDoor } from "./plan.ts";
import type { Car } from "./types.ts";
import type { Frame } from "./plan.ts";
import type { mountDoor } from "./car-door.ts";
import { clamp, delta } from "./motion.ts";
import { lerp, smoothstep as ease } from "./ease.ts";

// Getting in: walk to the door, pull it open by the handle, step into the
// gap, put one leg in, sit, bring the other leg in and pull the door shut. Getting out runs the
// other way and ends with a push that swings the door closed.
// Every position is in the car's glTF frame, +X the driver's side.
const wide = 0.95;
const turn = (a: number, b: number, u: number) => a + delta(a, b) * u;

export function entrySpots(
  door:
    | NonNullable<ReturnType<typeof mountDoor>>
    | {
        hinge: { x: number; z: number };
        rear: number;
        length: number;
        belt: number;
        pull: number[];
        angle: number;
        set: (a: any) => void;
        point: (s: any, y: any, out: any) => { x: number; y: any; z: number };
      },
  cushion: number[],
) {
  const x = door.hinge.x;
  return {
    door: { x: x + 0.4, z: door.rear - 0.25, yaw: -0.75 },
    gap: { x: x + 0.2, z: Math.max(cushion[2] + 0.08, door.rear + 0.15) },
    out: { x: x + 0.75, z: door.rear - 0.1, yaw: 0.43 },
  };
}
// A box edge strictly between the two points, with the box as [x0, z0, x1, z1].
function crosses(a: Car, b: Car, [x0, z0, x1, z1]: number[]) {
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
  from: { x: number; z: number; yaw: number },
  door: any,
  body: any,
) {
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
  const path: any[] = [];
  for (let i = 1; i >= 0; i = back[i]) path.unshift(nodes[i]);
  return path;
}
const pathLength = (path: any[]) =>
  path.reduce(
    (sum: number, b: Car, i: number) =>
      i ? sum + Math.hypot(b.x - path[i - 1].x, b.z - path[i - 1].z) : sum,
    0,
  );
const route = (
  entry: {
    mode: string;
    from: { x: number; z: number; yaw: number };
    path?: any;
    body?: any;
  },
  spots: Frame,
) => (entry.path ??= entryPath(entry.from, spots.door, entry.body));
export function walkTime(
  entry: { mode: string; from: { x: number; z: number; yaw: number } },
  spots: Frame,
) {
  if (!entry.from) return 0;
  const path = route(entry, spots);
  const d = pathLength(path);
  return path.length > 2 ? clamp(d / 1.6, 1, 8) : clamp(d / 1.5, 0.25, 1.3);
}
// The door point nearest a reaching shoulder, slightly inside or outside.
function grab(
  door: any,
  shoulder: Pick<Car, "x" | "z">,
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
const innerHandle = (door: any, [cx, , cz]: number[]) =>
  grab(door, { x: cx + 0.2, z: cz + 0.1 }, door.belt - 0.14, -0.06);
function hand(pose: any, side: number, w: number, point: () => any) {
  if (w > 0) pose.reach = { side, point: point(), w };
}
function seated(pose: any, [x, y, z]: number[]) {
  Object.assign(pose, { x, y, z, yaw: 0, seat: 1 });
}
function move(pose: Car, a: Car, b: Car, k: number) {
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
  {
    spots: { gap },
    door,
    cushion: [cx, cy, cz],
  }: { spots: any; door: any; cushion: any },
  pose: any,
) {
  door.set(wide);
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
const phases = {
  in: [
    {
      name: "walk",
      duration: walkTime,
      pose(
        u: number,
        {
          entry,
          spots,
          door,
        }: {
          entry: { mode: string; from: { x: number; z: number; yaw: number } };
          spots: Frame;
          door: any;
        },
        pose: any,
      ) {
        const { from } = entry;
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
              : turn(heading, (spots.door as any).yaw, ease((u - 0.6) / 0.4));
        else {
          const before =
            i === 1
              ? from.yaw
              : Math.atan2(a.x - path[i - 2].x, a.z - path[i - 2].z);
          pose.yaw =
            last && k > 0.6
              ? turn(heading, (spots.door as any).yaw, ease((k - 0.6) / 0.4))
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
      pose(u: number, { spots, door }: { spots: Frame; door: any }, pose: any) {
        Object.assign(pose, spots.door, { y: 0, seat: 0 });
        door.set(
          u < 0.7
            ? 0.45 * ease((u - 0.25) / 0.45)
            : lerp(0.45, wide, ease((u - 0.7) / 0.3)),
        );
        hand(pose, 1, Math.min(ease(u / 0.25), 1 - ease((u - 0.7) / 0.2)), () =>
          door.point(...door.pull),
        );
      },
    },
    {
      name: "step",
      duration: 0.45,
      pose(u: number, { spots, door }: { spots: any; door: any }, pose: any) {
        door.set(wide);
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
      pose(u: number, scene: any, pose: any) {
        settle(u, 0, scene, pose);
      },
    },
    {
      name: "shut",
      duration: 0.55,
      pose(
        u: number,
        { door, cushion }: { door: any; cushion: number[] },
        pose: any,
      ) {
        seated(pose, cushion);
        door.set(wide * (1 - ease((u - 0.25) / 0.65) ** 1.6));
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
      pose(
        u: number,
        { door, cushion }: { door: any; cushion: number[] },
        pose: any,
      ) {
        seated(pose, cushion);
        door.set(
          u < 0.8
            ? 0.5 * ease((u - 0.3) / 0.5)
            : lerp(0.5, wide, ease((u - 0.8) / 0.2)),
        );
        hand(pose, 1, Math.min(ease(u / 0.3), 1 - ease((u - 0.8) / 0.2)), () =>
          innerHandle(door, cushion),
        );
      },
    },
    {
      name: "rise",
      duration: 1.2,
      pose(u: number, scene: any, pose: any) {
        settle(1 - u, 0.4, scene, pose);
      },
    },
    {
      name: "step",
      duration: 0.55,
      pose(u: number, { spots, door }: { spots: any; door: any }, pose: any) {
        door.set(wide);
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
      pose(u: number, { spots, door }: { spots: any; door: any }, pose: any) {
        Object.assign(pose, spots.out, { y: 0, seat: 0 });
        door.set(wide * (1 - ease(u / 0.85) ** 1.4));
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
const span = (
  phase: any,
  entry: {
    mode: string;
    t?: number;
    start?: { x: number; z: number; angle: number };
    remote?: boolean;
    from?: { x: number; z: number; yaw: number };
  },
  spots: {
    door: { x: any; z: number; yaw: number };
    gap: { x: any; z: number };
    out: { x: any; z: number; yaw: number };
  },
) =>
  typeof phase.duration === "function"
    ? phase.duration(entry, spots)
    : phase.duration;

export function entryLength(
  entry: {
    mode: string;
    t?: number;
    start?: { x: number; z: number; angle: number };
    remote?: boolean;
    from?: { x: number; z: number; yaw: number };
  },
  spots: ReturnType<typeof entrySpots>,
) {
  return phases[entry.mode as keyof typeof phases].reduce(
    (sum, phase) => sum + span(phase, entry, spots),
    0,
  );
}
// The current phase and its progress. The last phase holds at u = 1.
function phaseAt(
  entry: {
    mode: string;
    t: number;
    start?: { x: number; z: number; angle: number };
    remote?: boolean;
    from?: { x: number; z: number; yaw: number };
  },
  spots: ReturnType<typeof entrySpots>,
) {
  const list = phases[entry.mode as keyof typeof phases];
  let time = entry.t;
  for (const phase of list) {
    const d = span(phase, entry, spots);
    if (time < d || phase === list.at(-1))
      return [phase, clamp(time / d, 0, 1)];
    time -= d;
  }
}

// Fill `pose` for the entry at its current time: phase name, root position
// and yaw, seat blend, door angle, stepping speed and an optional hand target.
export function entryPose(
  entry: {
    mode: string;
    t: number;
    start?: { x: number; z: number; angle: number };
    remote?: boolean;
    from?: { x: number; z: number; yaw: number };
  },
  door:
    | NonNullable<ReturnType<typeof mountDoor>>
    | {
        hinge: { x: number; z: number };
        rear: number;
        length: number;
        belt: number;
        pull: number[];
        angle: number;
        set: (a: any) => void;
        point: (s: any, y: any, out: any) => { x: number; y: any; z: number };
      },
  cushion: number[],
  pose: any,
) {
  const spots = entrySpots(door, cushion);
  const [phase, u] = phaseAt(entry, spots)!;
  pose.phase = (phase as any).name;
  pose.reach = null;
  pose.steps = null;
  pose.speed = 0;
  (phase as any).pose(u, { entry, spots, door, cushion }, pose);
  return pose;
}
