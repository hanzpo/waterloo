import type { Auditorium } from "./engineering-upper-floor.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { Build, textures as t } from "./build.ts";
import {
  upperHalls,
  roomDepth,
  rowZ,
  rise,
  rearRise,
  topLevel,
  turnSteps,
  rearZ,
  returnZ,
  samples,
  workshop,
  workshops,
  partition,
  pairs,
  taskRows,
} from "./engineering-upper-floor.ts";
import {
  addRoom,
  chair,
  worktop,
  leg,
  ceiling,
  strip,
  diffuser,
  lectern,
  wallClock,
  projector,
} from "./engineering-furniture.ts";

function finish(color: number, roughness: number) {
  return new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide });
}
const riser = finish(0x514e4c, 0.87),
  edge = finish(0xb8aea1, 0.49);
const wallFinish = finish(0xd3d0c9, 0.839),
  maple = finish(0xd9af68, 0.564),
  inlay = finish(0x8a6644, 0.51);
const black = 0x272528,
  metal = 0x98958e,
  steel = 0x474744;
const carpet = 0.009;
const pi = Math.PI;
function rowCurve(h: (typeof upperHalls)[number], row: number) {
  const span = h.offset ? 7.047 : 7.447;
  return [0, ...samples(h.cx - span, h.cx + span, 20), h.w].map((x) => [
    x,
    rowZ(h, row, x),
  ]);
}
function tiers(b: Build, h: (typeof upperHalls)[number], backLine: number[][]) {
  const {
    cx,
    w,
    board: [l, r],
  } = h;
  const front = h.reverse
    ? [
        [0, 0],
        [l, 0],
        [l, 1.026],
        [w, 1.026],
      ]
    : [
        [0, 1.026],
        [r, 1.026],
        [r, 0],
        [w, 0],
      ];
  const curves = [2, 3, 4, 5, 6].map((row) => rowCurve(h, row));
  b.floor([...front, ...curves[0].toReversed()], carpet, t.broadloom);
  for (const [i, curve] of curves.entries()) {
    const y = carpet + (i + 1) * rise;
    b.floor(
      [...curve, ...(curves[i + 1] ?? backLine).toReversed()],
      y,
      t.broadloom,
    );
    for (let j = 1; j < curve.length; j++) {
      const a = curve[j - 1],
        c = curve[j];
      b.wall(a, c, y - rise, rise - 0.028, riser);
      const d = Math.abs((a[0] + c[0]) / 2 - cx);
      b.wall(
        a,
        c,
        y - 0.028,
        0.028,
        d < 0.675 || d > cx - 1.107 ? edge : riser,
      );
    }
  }
}
// Miter the bends as one sweep. Shared rings keep the elbows smooth
// without stacking the caps of seven independent cylinders per rail.
const iron = new T.MeshStandardMaterial({ color: steel, roughness: 0.48 });
function rail(b: Build, points: number[][], radius: number, caps: boolean) {
  const path = points.map((p: number[]) => new T.Vector3(...p));
  const pos: [number, number, number][] = [],
    uv: number[][] = [],
    idx: number[] = [];
  const tangent = new T.Vector3(),
    across = new T.Vector3(),
    side = new T.Vector3();
  const count = 8;
  const v = new T.Vector3();
  for (let i = 0; i < path.length; i++) {
    const first = path[Math.max(0, i - 1)],
      last = path[Math.min(i + 1, path.length - 1)];
    const before = path[i].clone().sub(first).normalize();
    const after = last.clone().sub(path[i]).normalize();
    tangent.addVectors(before, after).normalize();
    across.set(0, 0, 1).cross(tangent).normalize();
    side.crossVectors(tangent, across);
    const bend = radius / tangent.dot(i ? before : after);
    for (let j = 0; j < count; j++) {
      const angle = (2 * pi * j) / count;
      pos.push(
        v
          .copy(path[i])
          .addScaledVector(across, bend * Math.cos(angle))
          .addScaledVector(side, radius * Math.sin(angle))
          .toArray(),
      );
      uv.push([i, j / count]);
      if (i) {
        const a = (i - 1) * count + j,
          c = (i - 1) * count + ((j + 1) % count);
        idx.push(a, c, c + count, a, c + count, a + count);
      }
    }
  }
  if (caps)
    for (const i of [0, path.length - 1]) {
      const base = pos.length;
      for (let j = 0; j < count; j++) {
        pos.push(pos[i * count + j]);
        uv.push([0, 0]);
      }
      for (let j = 1; j < count - 1; j++)
        if (i) idx.push(base, base + j, base + j + 1);
        else idx.push(base, base + j + 1, base + j);
    }
  b.face(pos, iron, uv, idx);
}

function rear(b: Build, h: Auditorium) {
  // One cut line is shared by the back of the last tier, the angled
  // maple partitions and the four independent runs of stair treads.
  const breaks = new Set([0, h.w]);
  for (const [door, l, r] of h.back) {
    for (const x of [door - 1.026, door + 1.026, l, r]) breaks.add(x);
    for (const d of turnSteps) {
      breaks.add(l + d);
      breaks.add(r - d);
    }
  }
  const sparse = [...breaks].sort((a: number, b: number) => a - b),
    xs = [0];
  for (let i = 1; i < sparse.length; i++) {
    const x = sparse[i - 1],
      y = sparse[i];
    xs.push(...samples(x, y, Math.ceil((y - x) / 0.834)).slice(1));
  }
  const line = xs.map((x) => [x, rearZ(h!, x)]);
  tiers(b, h!, line);
  const [pierX, pierZ, pierW, pierD] = h.pier;
  if (h.reverse) b.box(pierX, 1.784, pierZ, pierW, 3.568, pierD, 0xb2aca1);
  const level = carpet + topLevel;
  let prevY = level;
  for (let i = 1; i < xs.length; i++) {
    const x1 = xs[i - 1],
      x2 = xs[i];
    const mid = (x1 + x2) * 0.5;
    const a = line[i - 1],
      c = line[i];
    const vestibule = h.back.find(([, l, r]) => mid > l && mid < r);
    const opening = h.back.find(([x]) => Math.abs(mid - x) < 1.026);
    const d = [x1, opening ? roomDepth : returnZ(h, x1)],
      e = [x2, opening ? roomDepth : returnZ(h, x2)];
    let y = level;
    if (vestibule) {
      const [, l, r] = vestibule;
      const dist = Math.min(mid - l, r - mid);
      const cuts = turnSteps.filter((d) => dist > d).length;
      y = level - cuts * rearRise;
      const offset = (point: number[], s: number): [number, number] => [
        point[0],
        point[1] + s,
      ];
      const p = offset(a, -0.072),
        q = offset(c, -0.072),
        s = offset(c, 0.072),
        t = offset(a, 0.072);
      const cap = 2.196;
      b.wall(p, q, level, cap - level, maple);
      b.wall(t, s, y, cap - y, maple);
      b.floor([p, q, s, t], cap, inlay);
      if (Math.abs(x1 - l) < 0.001) b.wall(p, t, level, cap - level, inlay);
      if (Math.abs(x2 - r) < 0.001) b.wall(q, s, level, cap - level, inlay);
    }
    if (Math.abs(y - prevY) > 0.01) {
      const top = Math.max(y, prevY);
      b.wall(a, d, top - rearRise, rearRise - 0.033, riser);
      b.wall(a, d, top - 0.033, 0.033, edge);
    }
    b.floor([a, c, e, d], y, t.broadloom);
    if (!opening) {
      b.wall(
        d,
        e,
        carpet,
        3.276,
        mid > pierX - pierW * 0.5 && mid < pierX + pierW * 0.5
          ? t.stone
          : wallFinish,
      );
      b.wall([x1, d[1] - 0.016], [x2, e[1] - 0.016], y, 0.112, riser);
    }
    prevY = y;
  }
  for (const [door, l, r] of h.back) {
    for (const x of [door - 1.026, door + 1.026]) {
      b.wall(
        [x, returnZ(h, x)],
        [x, roomDepth - 0.11],
        carpet,
        3.274,
        wallFinish,
      );
      b.wall([x, roomDepth - 0.11], [x, roomDepth], 2.196, 1.087, wallFinish);
    }
    for (const [start, dir] of [
      [l, 1],
      [r, -1],
    ]) {
      // Retain one black rail along each face of every return, with
      // horizontal overrun above the upper and lower steps.
      for (const front of [true, false]) {
        const pt = (d: number, y: number) => {
          const x = start + d * dir;
          const z = front ? rearZ(h!, x) + 0.142 : returnZ(h, x) - 0.093;
          return [x, y, z];
        };
        const a = pt(-0.127, 1.577),
          p = pt(0.091, 1.577),
          q = pt(0.929, 0.979),
          c = pt(1.1, 0.979);
        rail(b, [pt(-0.127, 1.481), a, p, q, c, pt(1.1, 0.883)], 0.022, true);
        for (const [position, height] of [
          [0.104, level - rearRise],
          [0.872, carpet + rearRise],
        ]) {
          const t = (position - 0.091) / 0.838;
          const head = p.map((v, i) => v + t * (q[i] - v));
          rail(b, [[head[0], height - 0.004, head[2]], head], 0.017, false);
        }
      }
    }
  }
  // The ceiling steps down above both passage doors. The two black
  // PTZ heads sit under it facing the lecturing position.
  b.box(h.cx, 3.439, 14.917, h.w - 0.009, 0.411, 1.182, 0xd9d6d0);
  const eye = 3.136;
  for (const x of [h.cx - 3.317, h.cx + 3.237]) {
    b.box(x, 3.177, 14.21, 0.248, 0.073, 0.232, black);
    b.pole(x, eye - 0.068, 14.193, 0.147, 0.144, 0x222124);
    b.pole(x, eye - 0.089, 14.133, 0.098, 0.089, 0x18181b, 0, pi / 2);
    b.pole(x, eye - 0.088, 14.082, 0.062, 0.027, 0x516771, 0, pi / 2);
  }
  wallClock(b, h.cx + 0.437, 2.838, 15.202, pi);
}
function rows(b: Build, h: (typeof upperHalls)[number]) {
  for (const { row, y, a, b: end, seats, open, side } of h.banks) {
    const height = carpet + y;
    const z = (x: number) => rowZ(h, row, x) - (open ? 0.417 : 0);
    const start = open ? a + 0.012 * side : a;
    const x = samples(start, end, Math.ceil(Math.abs(start - end) / 0.735));
    worktop(
      b,
      x.map((u) => [u, z(u)]),
      x.map((u) => [u, z(u) + 0.453]),
      height,
    );
    const inset = side * 0.146;
    for (const u of samples(
      start + inset,
      end - inset,
      open ? 1 : Math.ceil(seats.length / 2),
    )) {
      const angle = Math.atan((z(u - 0.08) - z(u + 0.08)) / 0.16);
      leg(b, u, height, z(u) + 0.267, angle, 0.309);
    }
    for (const seat of seats) chair(b, seat.px, height, seat.pz, seat.yaw);
  }
}
function classroomCeiling(b: Build, h: (typeof upperHalls)[number]) {
  ceiling(b, 0, 0, h.w, roomDepth, 3.642);
  const mid = h.w * 0.5;
  for (const z of [1.837, 4.876, 7.923, 10.966, 14.016])
    strip(b, mid, 3.565, z, h.w - 0.343);
  for (const z of [3.349, 6.395, 9.442, 12.488]) {
    for (const d of [-5.486, -0.609, 5.486]) diffuser(b, mid + d, 3.642, z);
    for (const d of [-3.046, 2.437]) {
      b.pole(mid + d, 3.632, z, 0.214, 0.029, 0x9f9b97);
      b.pole(mid + d, 3.611, z, 0.184, 0.016, 0xc9c5be);
    }
  }
}
function screen(b: Build, x: number, z: number, w: number) {
  b.box(x, 3.151, z, w + 0.176, 0.142, 0.174, metal);
  b.box(x, 2.019, z + 0.063, w + 0.087, 2.125, 0.024, black);
  b.box(x, 2.019, z + 0.081, w, 2.046, 0.019, 0xeeeae4);
  b.box(x, 0.947, z + 0.076, w + 0.131, 0.034, 0.052, 0x302f32);
}
function front(b: Build, h: (typeof upperHalls)[number]) {
  const [l, r] = h.board,
    x = (l + r) * 0.5;
  const width = r - l - 0.486;
  b.box(x, 1.761, 1.201, width, 2.248, 0.082, 0xb5afa5);
  for (const i of [-1, 0, 1])
    b.box(
      x + (i * width) / 3,
      1.75,
      1.266,
      width / 3 - 0.051,
      2.153,
      0.059,
      0xdddcd7,
      0,
      0,
      0,
      t.painted,
    );
  b.box(x, 0.664, 1.304, width - 0.06, 0.059, 0.13, metal);
  for (const offset of [-3.75, 3.75]) {
    const middle = x + offset;
    screen(b, middle, 1.441, 3.596);
    projector(b, middle, 3.641, 8.627, pi);
  }
  for (const z of [1.487, 2.896, 13.888]) {
    for (const d of [1, h.w - 1])
      b.box(d, 3.444, z, 0.28, 0.146, 0.251, 0xbcb7b1);
  }
  const [u, v] = h.lectern;
  lectern(b, u, carpet, v, 0);
  for (const side of [1, -1]) {
    const shift = side === 1 ? 0.143 : h.w - 0.143;
    for (const z of [4.297, 7.665, 11.083]) {
      b.box(shift, 2.982, z, 0.08, 0.401, 0.235, 0xb0afaa);
      b.box(shift + side * 0.05, 2.979, z, 0.036, 0.335, 0.19, 0x595758);
    }
  }
}
function taskSpace(b: Build) {
  // The 4th-floor folding wall is drawn closed in this layout. Both
  // panel faces sit on separate planes, fixed below a continuous rail.
  for (const sign of [-1, 1]) {
    const z = partition + sign * 0.131;
    b.box(6.247, 3.292, z, 12.197, 0.126, 0.105, 0x74716c);
    b.box(6.247, 0.105, z, 12.198, 0.122, 0.071, 0x817c74);
    for (const [l, r] of [
      [0.174, 3.253],
      [3.276, 6.241],
      [6.264, 9.343],
      [9.366, 12.299],
    ]) {
      b.box((l + r) * 0.5, 1.696, z, r - l, 3.044, 0.06, 0xc2bbb0);
      for (const d of [-1, 1])
        b.box(
          (l + r) * 0.5 + d * ((r - l) * 0.5 - 0.012),
          1.717,
          z + sign * 0.03,
          0.018,
          2.959,
          0.011,
          0x837f77,
        );
    }
  }
  ceiling(b, 0, 0, 12.48, roomDepth, 3.369);
  b.floor(
    [
      [0, 0.943],
      [1.827, 0.943],
      [1.827, 0],
      [11.578, 0],
      [11.578, 1.719],
      [12.48, 1.719],
      [12.48, 13.768],
      [11.578, 13.768],
      [11.578, roomDepth],
      [1.827, roomDepth],
      [1.827, roomDepth - 0.943],
      [0, roomDepth - 0.943],
    ],
    carpet,
    t.broadloom,
  );
  for (const room of workshops) {
    const {
      start,
      lectern: [u, v],
    } = room;
    const z = start + 3.872;
    b.box(12.314, 1.711, z, 0.091, 2.073, 3.745, metal);
    b.box(12.244, 1.718, z, 0.067, 1.947, 3.636, 0xe7e5df, 0, 0, 0, t.painted);
    b.box(12.198, 0.712, z, 0.183, 0.052, 3.637, steel);
    b.box(12.177, 2.972, z, 0.164, 0.141, 3.724, metal);
    b.box(12.137, 2.834, z, 0.032, 0.069, 3.615, black);
    projector(b, 6.329, 3.368, z, pi / 2);
    lectern(b, u, carpet, v, -pi / 2);
    for (const x of [1.79, 4.835, 7.881, 10.926]) {
      strip(b, x, 3.289, z, 7.117, pi / 2);
      for (const d of [-1.824, 1.824]) diffuser(b, x + 0.793, 3.369, z + d);
    }
    for (const x of taskRows) {
      for (const c of pairs) {
        const pos = c + start;
        b.box(x, 0.734, pos, 0.582, 0.039, 1.122, 0xcfb895);
        b.box(x, 0.659, pos, 0.082, 0.128, 1.024, 0x3e3c39);
        for (const sign of [-1, 1])
          leg(b, x, carpet, pos + sign * 0.438, pi / 2);
      }
    }
    for (const { px, pz, yaw } of room.seats!)
      chair(b, px, carpet, pz, yaw, true);
    wallClock(b, 0.15, 2.741, z - 0.389, pi / 2);
  }
}
export function engineeringUpper(world: World | Build) {
  for (const hall of upperHalls) {
    const b = new Build(Infinity);
    rear(b, hall);
    classroomCeiling(b, hall);
    rows(b, hall);
    front(b, hall);
    addRoom(world, b, hall.frame, "E7 " + hall.id, hall.cx, 7.728, 28);
  }
  const b = new Build(Infinity);
  taskSpace(b);
  addRoom(world, b, workshop, "E7 4433 / 4437", 6.23, 7.746, 28);
}
