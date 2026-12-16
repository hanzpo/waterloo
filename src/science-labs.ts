import type { Point } from "./types.ts";
import * as T from "three";
import { Build, PI } from "./build.ts";
import { site } from "./site.ts";
import { axes } from "./plan.ts";
import { swivelChair } from "./lecture.ts";
import {
  conference,
  seminars,
  seminarRows,
  labs,
  fixtures,
} from "./stc-rooms.ts";

const maple = 0xd5ae7d,
  silver = 0xa5a9ab,
  shell = 0x6f777d,
  ink = 0x2b3035;
const white = 0xe6e6df,
  black = 0x282931;
const chair = swivelChair();
function finish(
  b: Build,
  batch: Build,
  x: number,
  z: number,
  y: number,
  range: number,
  enclosed = false,
) {
  const group = batch.finish();
  group.userData.center = new T.Vector3(x, y + 1.24, z);
  group.userData.range = range;
  if (enclosed) {
    group.userData.eyeMin = y - 0.39;
    group.userData.eyeMax = y + 3.86;
  }
  for (const part of group.children) part.castShadow = false;
  b.group.add(group);
}
function seat(
  b: Build,
  [x, z]: number[] | Point,
  y: number,
  a: number,
  c: number,
) {
  b.shape(chair, x, y + 0.448, z, 1, 1, 1, c, a + PI);
  b.pole(x, y + 0.221, z, 0.059, 0.407, ink);
  for (const shift of [-0.523, 1.047])
    b.box(x, y + 0.054, z, 0.467, 0.041, 0.059, silver, a + shift);
}
function worktable(
  s: ReturnType<typeof site>,
  u: number,
  v: number,
  y: number,
  d: number,
  w: number,
) {
  s.box(u, y + 0.742, v, d, 0.049, w, maple);
  s.box(u, y + 0.698, v, d - 0.059, 0.053, w - 0.076, ink);
  for (const side of [-1, 1]) {
    const x = v + side * (w * 0.5 - 0.142);
    s.box(u, y + 0.359, x, 0.096, 0.657, 0.047, silver);
    s.box(u, y + 0.044, x, d - 0.044, 0.059, 0.076, ink);
  }
}
function seminar(b: Build, room: (typeof seminars)[number]) {
  const { y, frame, places, span } = room;
  const batch = new Build(Infinity),
    s = site(batch, frame);
  for (const { u, v, width, side } of seminarRows(room)) {
    worktable(s, u, v, y, 0.522, width);
    for (let j = 0; j < places; j++)
      seat(
        batch,
        frame.point(u + 0.486, side * (0.932 + j * 0.644)),
        y,
        frame.angle - PI / 2,
        room.name === "2002" ? 0x395673 : shell,
      );
  }
  s.box(0.134, y + 1.482, 0, 0.081, 1.436, span - 0.847, silver);
  s.box(0.183, y + 1.481, 0, 0.03, 1.369, span - 0.909, 0xf4f5ec);
  s.box(0.205, y + 0.778, 0, 0.153, 0.041, span - 0.846, silver);
  for (let j = 0; j < 3; j++)
    s.box(
      0.241,
      y + 0.813,
      1.28 + j * 0.162,
      0.025,
      0.024,
      0.123,
      [0x863938, ink, 0x335ca5][j],
    );
  s.box(0.278, y + 2.782, 0, 0.147, 0.136, 3.52, ink);
  s.box(0.284, y + 2.356, 0, 0.032, 0.756, 3.224, 0xf0eee8);
  s.box(0.287, y + 1.969, 0, 0.053, 0.044, 3.26, black);
  s.box(4.379, y + 2.739, 0, 0.461, 0.167, 0.352, white);
  const ceiling =
    room.name === "1019" ? 2.967 : room.name === "3014" ? 4.212 : 4.121;
  s.pole(4.417, y + (ceiling + 2.789) / 2, 0, 0.048, ceiling - 2.789, silver);
  s.box(4.417, y + ceiling - 0.032, 0, 0.217, 0.064, 0.193, ink);
  s.box(4.144, y + 2.739, 0.087, 0.025, 0.097, 0.104, ink);
  for (let j = 0; j < 6; j++)
    s.box(4.144, y + 2.689 + 0.019 * j, -0.087, 0.022, 0.009, 0.121, ink);
  const v = span * 0.262;
  worktable(s, 1.081, v, y, 0.798, 1.11);
  s.box(1.017, y + 0.924, v, 0.109, 0.319, 0.105, silver);
  s.box(1.147, y + 1.153, v, 0.047, 0.331, 0.537, ink);
  s.box(1.172, y + 1.154, v, 0.011, 0.297, 0.508, 0x414b52);
  s.box(1.233, y + 0.789, v, 0.17, 0.029, 0.431, ink);
  finish(b, batch, ...frame.point(4.711, 0), y, 14, room.name === "1019");
}
function conferenceRoom(b: Build) {
  const { x, z, y } = conference;
  const batch = new Build(Infinity),
    s = site(batch, axes(x, z, PI / 2));
  worktable(s, 0, 0, y, 1.197, 3.493);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      seat(
        batch,
        [x + (j - 1.5) * 0.692, z + side * 0.87],
        y,
        side > 0 ? PI : 0,
        shell,
      );
    seat(batch, [x + side * 1.961, z], y, (-side * PI) / 2, shell);
  }
  batch.box(16.428, y + 1.471, z, 0.088, 1.096, 1.843, ink);
  batch.box(16.481, y + 1.472, z, 0.023, 1.027, 1.775, 0x233043);
  batch.box(x, y + 0.784, z, 0.279, 0.036, 0.109, silver);
  finish(b, batch, x, z, y, 11, true);
}

// A few fixed fittings identify each work bay. Black counters over
// pale drawers, exposed silver services and jointed white extractor
// hoods follow the architect's photographs of the two lab types.
function island(
  batch: Build,
  y: number,
  table: (string | number)[],
  index: number,
) {
  const [x, z, w, d, a, type] = table;
  const frame = axes(x as number, z as number, a as number),
    s = site(batch, frame);
  const optics = type === "optics",
    short = type === "bench" || type === "service",
    hood = type === "hood";
  const n = Math.max(2, Math.round((w as number) / (optics ? 1.431 : 1.076)));
  const granite = optics ? 0x45484a : 0x25282b;
  s.box(
    0,
    y + 0.079,
    0,
    (w as number) - 0.178,
    0.15,
    (d as number) - 0.188,
    shell,
  );
  s.box(
    0,
    y + 0.517,
    0,
    (w as number) - 0.057,
    0.755,
    (d as number) - 0.093,
    white,
  );
  s.box(0, y + 0.919, 0, w as number, 0.058, d as number, granite);
  if (!short)
    s.box(0, y + 1.152, 0, (w as number) - 0.035, 0.415, 0.123, granite);
  if (hood) {
    for (const q of [-1, 1]) {
      s.box(q * 1.152, y + 1.706, 0, 1.992, 1.554, (d as number) - 0.01, white);
      for (const side of [-1, 1]) {
        s.box(
          q * 1.152,
          y + 1.612,
          side * (d as number) * 0.5,
          1.659,
          1.119,
          0.029,
          0x60737a,
        );
        s.box(
          q * 1.152,
          y + 1.729,
          side * ((d as number) * 0.5 + 0.019),
          1.657,
          0.043,
          0.052,
          silver,
        );
        s.box(
          q * 1.152,
          y + 1.104,
          side * ((d as number) * 0.5 + 0.031),
          1.744,
          0.049,
          0.12,
          ink,
        );
      }
      s.pole(q * 1.152, y + 3.144, 0, 0.543, 1.329, silver);
    }
  }
  for (const side of short ? [1] : [-1, 1]) {
    for (let k = 0; k < n; k++) {
      const u = (w as number) * ((k + 0.5) / n - 0.5);
      const face = side * ((d as number) / 2 - 0.042);
      s.box(
        u,
        y + 0.542,
        face,
        (w as number) / n - 0.034,
        0.706,
        0.029,
        0xe9eae6,
      );
      for (const h of [0.41, 0.769])
        s.box(u, y + h, face + side * 0.046, 0.202, 0.023, 0.044, 0x858d91);
      if (!short)
        s.box(
          u,
          y + 1.137,
          side * 0.066,
          0.19,
          0.098,
          0.017,
          (index + k) % 3 ? 0xd5d7d9 : 0x446b8c,
        );
      if (optics) {
        const v = 0.376 * side;
        s.box(u, y + 0.981, v, 0.241, 0.071, 0.289, 0x34383a);
        s.box(
          u - 0.053,
          y + 1.183,
          v - side * 0.079,
          0.11,
          0.405,
          0.095,
          white,
        );
        s.box(u, y + 1.167, v, 0.203, 0.035, 0.168, ink);
        s.box(u, y + 1.383, v, 0.177, 0.099, 0.158, white);
        s.pole(u, y + 1.469, v, 0.061, 0.126, ink);
      }
      if (
        type === "service" ||
        (optics && side < 0) ||
        hood ||
        (index + k) % 3 === 1
      )
        continue;
      const v = side * ((d as number) * 0.5 + 0.236);
      s.pole(u, y + 0.608, v, 0.376, 0.075, ink);
      s.pole(u, y + 0.293, v, 0.053, 0.567, silver);
      s.pole(u, y + 0.038, v, 0.407, 0.049, silver);
      s.box(u, y + 0.806, v + side * 0.147, 0.317, 0.256, 0.042, ink);
    }
  }
  if (!hood && !short && !optics) {
    const p = (u: number, v: number, h: number): [number, number, number] => {
      const [px, pz] = frame.point(u, v);
      return [px, y + h, pz];
    };
    const total = Math.max(1, Math.round((w as number) / 3.102));
    for (let i = 0; i < total; i++) {
      const u = (w as number) * ((i + 0.5) / total - 0.5);
      batch.tube(p(u, 0, 3.693), p(u, 0, 2.814), 0.104, white);
      for (const side of [-1, 1]) {
        batch.tube(
          p(u, 0, 2.814),
          p(u + 0.218, side * 0.397, 2.389),
          0.088,
          white,
        );
        batch.tube(
          p(u + 0.218, side * 0.397, 2.389),
          p(u - 0.03, side * 0.478, 1.951),
          0.085,
          white,
        );
        s.pole(u - 0.03, y + 1.907, side * 0.478, 0.19, 0.142, silver);
      }
    }
  }
}
export function teachingRooms(b: Build) {
  for (const room of seminars) seminar(b, room);
  conferenceRoom(b);
  for (const { y, tables } of fixtures) {
    const batch = new Build(Infinity);
    tables.forEach((table, i) => island(batch, y, table, i));
    finish(b, batch, 27.311, 71.134, y, 26);
  }
  for (const { y, tables, bounds } of labs) {
    const [a, n, q, r] = bounds,
      batch = new Build(Infinity);
    tables.forEach((table, i) => island(batch, y, table, i));
    finish(b, batch, (a + q) / 2, (n + r) / 2, y, 21);
  }
}
