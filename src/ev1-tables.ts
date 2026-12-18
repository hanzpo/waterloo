import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import { detail } from "./health-detail.ts";
import { ev1Chairs, ev1Tables } from "./ev1-floor.ts";

const ink = 0x242629,
  zinc = 0x999c9a,
  walnut = 0x815534;
const finishes: Record<string, number> = {
  fixed: 0x315750,
  loose: 0x384246,
  lab: 0x282d2d,
  defence: 0x406256,
  computer: ink,
  coffee: 0x323537,
  meeting: 0x474a4f,
  seminar: 0x274d52,
  board: 0x2b353b,
  graduate: 0x416869,
};
// A pair of round ends keeps the collision clear of the circulation aisle.
export function obstacle(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  height = 0.776,
) {
  const r = Math.min(w, d) * 0.476,
    l = w / 2 - r,
    k = d / 2 - r;
  const layer = b.walls.between(y - 0.149, y + height - 0.027);
  const a = [x - l, z - k],
    c = [x + l, z + k];
  layer.add(a, c, r, false);
  if (Math.min(l, k) > 0.059)
    layer.add([x - l, z + k], [x + l, z - k], r, false);
}
function chair(
  b: Build,
  item: {
    room: number | string;
    id: string;
    x: number;
    z: number;
    y: number;
    floor: number;
    angle: number;
    type: string;
  },
  i: number,
) {
  const { x, z, floor: y, angle: a, type: k } = item;
  const high = k === "lab",
    fixed = k === "fixed";
  const h = high ? 0.13 : 0.006;
  const hull = finishes[k] ?? [0xb5c764, 0x42494b, 0x363b38, 0xbdc876][i % 4];
  b.shape(chairShell, x, y + h, z, 1, 1, 1, hull, a);
  if (!fixed && !high && k !== "computer" && k !== "board")
    b.shape(chairSled, x, y + h, z, 1, 1, 1, zinc, a, 0, 0, t.zinc);
  else {
    b.pole(x, y + 0.218 + h * 0.5, z, 0.065, 0.417 + h, ink);
    b.pole(x, y + 0.297 + h, z, 0.047, 0.199, zinc);
    if (fixed) {
      b.pole(x, y + 0.028, z, 0.254, 0.047, 0x4b5151);
      b.box(x + 0.189, y + 0.119, z, 0.383, 0.055, 0.059, 0x484e4f);
    } else {
      for (const angle of [a, a + Math.PI / 2])
        b.box(x, y + 0.067, z, 0.513, 0.039, 0.044, ink, angle);
      b.pole(x, y + 0.08, z, 0.123, 0.094, ink);
      if (high) {
        b.pole(x, y + 0.178, z, 0.393, 0.029, zinc);
        b.pole(x, y + 0.196, z, 0.318, 0.015, ink);
      }
    }
  }
  b.contact(x, z, 0.758, 0.751, y + 0.012, a);
  obstacle(b, x, y, z, 0.411, 0.414, 0.782);
}
function table(
  b: Build,
  row: {
    room: number | string;
    floor: number;
    x: number;
    z: number;
    w: number;
    d: number;
    finish: string;
  },
) {
  const { x, z, floor: y, w, d, finish: k, room } = row;
  const high = k === "lab",
    dark = high || k === "coffee",
    fixed = k === "fixed";
  const height = high ? 0.889 : 0.749;
  const top = y + height;
  const oak = k === "garden" || k === "round";
  const tone = dark
    ? 0x383331
    : oak
      ? 0xca9c62
      : k === "computer"
        ? 0xc1ad8e
        : k === "board"
          ? 0xae8156
          : 0xd6b588;
  if (k === "round") {
    b.pole(x, top - 0.024, z, w, 0.047, tone);
    b.pole(x, top - 0.063, z, w - 0.03, 0.031, walnut);
    b.pole(x, y + 0.35, z, 0.112, 0.697, zinc);
    b.pole(x, y + 0.034, z, 0.643, 0.067, 0x505354);
  } else {
    b.box(x, top - 0.022, z, w, 0.044, d, tone);
    b.box(
      x,
      top - 0.053,
      z,
      w - 0.018,
      0.017,
      d - 0.018,
      dark ? 0x151719 : walnut,
    );
    for (const dx of [-1, 1]) {
      const u = x + dx * (w / 2 - 0.127);
      if (d > w * 2.1) {
        if (dx < 0) continue;
        for (const dz of [-1, 1]) {
          const v = z + dz * (d / 2 - 0.183);
          b.box(x, y + 0.35, v, 0.07, 0.69, 0.061, ink);
          b.box(x, y + 0.021, v, w - 0.044, 0.039, 0.076, ink);
        }
        b.box(
          x + 0.186,
          top - 0.216,
          z,
          0.046,
          0.336,
          d - 0.139,
          fixed ? 0x725542 : 0x66655d,
        );
      } else if (
        k === "computer" ||
        k === "garden" ||
        k === "meeting" ||
        k === "board"
      ) {
        b.box(
          u,
          y + 0.363,
          z,
          0.078,
          0.689,
          d * 0.59,
          k === "board" ? walnut : 0x515355,
        );
        b.box(u, y + 0.027, z, 0.108, 0.046, d - 0.103, zinc);
      } else
        for (const dz of [-1, 1]) {
          const wood = room === 136;
          b.box(
            u,
            y + height * 0.457,
            z + dz * (d / 2 - 0.101),
            wood ? 0.078 : 0.043,
            height - 0.062,
            wood ? 0.078 : 0.043,
            wood ? walnut : ink,
          );
        }
    }
    if (k === "board" || k === "seminar" || high) {
      b.box(
        x,
        top - 0.109,
        z,
        w - 0.168,
        0.094,
        d - 0.163,
        room === 136 ? 0xb28259 : 0x463e38,
      );
      if (!high) {
        b.box(x, top + 0.007, z, 0.274, 0.013, 0.166, ink);
        b.box(x + 0.038, top + 0.016, z, 0.106, 0.008, 0.086, 0x797972);
      }
    }
    if (k === "computer") {
      b.box(x, top - 0.222, z - 0.267, w - 0.078, 0.342, 0.057, 0x686562);
      b.box(x, top - 0.13, z - 0.2, w - 0.141, 0.057, 0.105, 0x454444);
    }
  }
  b.contact(x, z, w + 0.627, d + 0.627, y + 0.007);
  obstacle(b, x, y, z, w, d, height);
}
function screen(
  b: Build,
  { x, z, floor: y }: { x: number; z: number; floor: number },
  i: number,
) {
  const p = z - 0.761,
    h = y + 0.75;
  b.box(x, h + 0.018, p, 0.24, 0.032, 0.194, zinc);
  b.box(x, h + 0.137, p - 0.024, 0.068, 0.242, 0.048, zinc);
  b.box(x, h + 0.337, p, 0.587, 0.362, 0.05, ink);
  b.box(
    x,
    h + 0.346,
    p + 0.028,
    0.557,
    0.317,
    0.007,
    i % 8 === 2 ? 0x394f59 : 0x182027,
  );
  b.box(x + 0.225, h + 0.169, p + 0.03, 0.009, 0.006, 0.005, 0x9ccb5b);
  b.box(x, h + 0.012, p + 0.354, 0.393, 0.023, 0.145, ink);
  b.box(x + 0.281, h + 0.018, p + 0.377, 0.061, 0.039, 0.102, ink);
}
export function ev1Furniture(b: Build) {
  const rooms = new Set(ev1Tables.map((t) => t.room));
  for (const room of rooms) {
    const tables = ev1Tables.filter((t) => t.room === room);
    const { floor: y } = tables[0];
    const mid = (key: string) =>
      tables.reduce((a, t) => a + (t[key as keyof typeof t] as number), 0) /
      tables.length;
    const openRooms: (number | string)[] = [
      130, 131, 134, 136, 139, 240, 250, 325, 353, 354, 221,
    ];
    const open = openRooms.includes(room);
    detail(
      b,
      "EV1 " + room + " · furnishings",
      mid("x"),
      y + 1,
      mid("z"),
      room === 250 ? 32 : 22,
      (g) => {
        for (const o of tables) table(g, o);
        let i = 0;
        for (const o of ev1Chairs)
          if (o.room === room) {
            chair(g, o, i);
            if (room === 240) screen(g, o, i);
            ++i;
          }
      },
      open ? undefined : y - 0.29,
      open ? undefined : y + 4.116,
    );
  }
}
