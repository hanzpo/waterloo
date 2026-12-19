import type { Car, Knock } from "./types.ts";
import { clamp, ease } from "./scalar.ts";

// What crashes have done to a car, as a short list of dents in its own frame:
// where, which way the metal went in, and how deep. The list alone decides
// how the car looks and drives, so players only need to share the list.
// x is to the driver's side, y up and z ahead, in metres from the ground at
// the middle of the car. A dent is [x, y, z, way, deep] in tenths of a metre,
// tenths of a radian and centimetres.
const dentLimit = 8;
const deepest = 60;

export function validDents(list: unknown): list is number[] {
  return (
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= dentLimit * 5 &&
    list.length % 5 === 0 &&
    list.every((n: number, i) => {
      const k = i % 5;
      return (
        Number.isInteger(n) &&
        (k === 0
          ? Math.abs(n) <= 13
          : k === 1
            ? n >= 0 && n <= 15
            : k === 2
              ? Math.abs(n) <= 28
              : k === 3
                ? n >= 0 && n <= 62
                : n > 0 && n <= deepest)
      );
    })
  );
}

export function dentsOf(list: number[] = []) {
  const dents: {
    x: number;
    y: number;
    z: number;
    nx: number;
    nz: number;
    deep: number;
  }[] = [];
  for (let i = 0; i + 4 < list.length; i += 5) {
    const way = list[i + 3] / 10;
    dents.push({
      x: list[i] / 10,
      y: list[i + 1] / 10,
      z: list[i + 2] / 10,
      nx: Math.sin(way),
      nz: Math.cos(way),
      deep: list[i + 4] / 100,
    });
  }
  return dents;
}

// Adds a knock to a list and returns the new list, or the same one if the
// knock was too soft to leave a mark.
export function dent(list: number[] = [], knock: Knock) {
  const size = Math.hypot(knock.nx, knock.nz);
  if (size < 0.5) return list;
  const force = knock.speed + Math.min(knock.along * 0.12, 1.6);
  if (force < 2.2) return list;
  // The doors and sills are stiffer than the crumple zones at both ends.
  const end = Math.abs(knock.z) > 1.35 && Math.abs(knock.nz) > 0.45;
  const deep = clamp((force - 1.4) * (end ? 2.5 : 1.15), 2, end ? 56 : 18);
  let way = Math.atan2(knock.nx, knock.nz);
  if (way < 0) way += 2 * Math.PI;
  const mark = [
    clamp(Math.round(knock.x * 10), -13, 13),
    clamp(Math.round(knock.y * 10), 0, 15),
    clamp(Math.round(knock.z * 10), -28, 28),
    Math.round(way * 10) % 63,
    Math.round(deep),
  ];
  const next = list.slice();
  let best = -1,
    near = list.length >= dentLimit * 5 ? Infinity : 5.5;
  for (let i = 0; i < next.length; i += 5) {
    const turn = Math.abs(((next[i + 3] - mark[3] + 94) % 63) - 31);
    const d =
      Math.hypot(next[i] - mark[0], next[i + 2] - mark[2]) + turn * 0.35;
    if (d < near) {
      near = d;
      best = i;
    }
  }
  if (best < 0) return [...next, ...mark];
  const old = next[best + 4];
  const most = Math.max(old, end ? 56 : 18);
  const sum = Math.min(most, Math.round(Math.hypot(old, mark[4])));
  if (sum === old) return list;
  if (mark[4] > old) next.splice(best, 5, ...mark);
  next[best + 4] = sum;
  return next;
}

// How the damage changes the way the car drives.
export function wear(
  list: number[],
  layout?: string,
  axles?: Car["mesh"]["axles"],
) {
  let nose = 0,
    tail = 0,
    left = 0,
    right = 0;
  const wheels: Record<string, number> = { FL: 0, FR: 0, RL: 0, RR: 0 };
  for (const d of dentsOf(list)) {
    const hit = d.deep * (1 - Math.min(0.6, Math.abs(d.x) * 0.5));
    if (d.z < -1.2) tail += hit;
    if (d.z > 1.2) {
      nose += hit;
      if (d.x > 0.35) left += d.deep;
      if (d.x < -0.35) right += d.deep;
    }
    for (const code in wheels) {
      const front = code[0] === "F";
      const axle = front ? axles?.front : axles?.rear;
      const x = (code[1] === "L" ? 1 : -1) * (axle?.x ?? 0.8),
        z = axle?.z ?? (front ? 1.4 : -1.3);
      const r = Math.hypot(d.x - x, (d.z - z) * 0.8);
      if (r < 0.95) wheels[code] += d.deep * (1 - r / 0.95);
    }
  }
  const rear = layout === "supercar",
    dual = layout === "electric";
  const damage = rear ? tail + 0.25 * nose : dual ? 0.5 * (nose + tail) : nose;
  const engine = clamp(damage / 0.75, 0, 1);
  return {
    engine,
    fumeEnd: rear || (dual && tail > nose) ? -1 : 1,
    power: 1 - 0.45 * engine,
    // The car pulls to the side of the bent front wheel.
    bent: clamp((left - right) * 0.035, -0.014, 0.014),
    wheels,
  };
}

// A repeatable crease pattern that is the same at the same place, so parts
// that meet at a seam stay together.
const crease = (x: number, y: number, z: number) =>
  Math.sin(x * 11.3 + z * 7.1) * Math.sin(y * 13.7 - x * 5.3 + 1.7) +
  0.6 * Math.sin(z * 19.1 + y * 9.4 + x * 3.1);

// Where a point of the body goes. Metal near the knock moves in with it, the
// metal behind it folds, and the bonnet or boot lid rises as it folds.
export function crumple(
  dents: {
    x: number;
    y: number;
    z: number;
    nx: number;
    nz: number;
    deep: number;
  }[],
  x: number,
  y: number,
  z: number,
  out: number[],
  seed = 0,
) {
  let X = x,
    Y = y,
    Z = z,
    worn = 0;
  for (const d of dents) {
    const dx = X - d.x,
      dy = Y - d.y,
      dz = Z - d.z;
    const into = dx * d.nx + dz * d.nz,
      off = dx * d.nz - dz * d.nx;
    const end = Math.abs(d.nz) > 0.6;
    const wide = (end ? 0.62 : 0.5) + d.deep * 1.3,
      tall = 0.55 + d.deep * 1.2;
    const spread = ease(1.25 * (1 - (off / wide) ** 2 - (dy / tall) ** 2));
    if (spread <= 0) continue;
    const zone = d.deep * 3.2 + 0.12;
    if (into > zone || into < -0.6) continue;
    const t = clamp(into / zone, 0, 1);
    const move = d.deep * spread * (1 - t);
    const fold = spread * Math.sin(Math.PI * t);
    const rough =
      crease(X + seed, Y, Z) *
      Math.min(0.035, d.deep * 0.16) *
      spread *
      (1 - t);
    X += d.nx * (move + rough);
    Z += d.nz * (move + rough);
    if (end && y > 0.62)
      Y += d.deep * 0.34 * fold * Math.min(1, (y - 0.62) * 4);
    Y += rough * 0.6;
    worn = Math.max(worn, spread * (1 - t) * Math.min(1, 0.35 + d.deep * 3));
  }
  // The engine at one end and the axle at the other stop the metal.
  Z = clamp(
    Z,
    z - 0.06 - 0.45 * Math.max(0, z - 1),
    z + 0.06 + 0.45 * Math.max(0, -1.2 - z),
  );
  X = clamp(X, x - 0.2, x + 0.2);
  out[0] = X;
  out[1] = Y;
  out[2] = Z;
  return worn;
}

// Which panes a car has lost. A pane cracks first and then falls out.
const panes = ["front", "rear", "left", "right"];
export function glassState(list: number[]) {
  const state: Record<string, number> = {
    front: 0,
    rear: 0,
    left: 0,
    right: 0,
  };
  for (const d of dentsOf(list)) {
    const strong = d.deep * 100;
    if (d.nz < -0.5 && d.z > 0)
      state.front = Math.max(state.front, strong / 17);
    if (d.nz > 0.5 && d.z < 0) state.rear = Math.max(state.rear, strong / 13);
    if (Math.abs(d.nx) > 0.6 && Math.abs(d.z) < 1.7)
      state[d.x > 0 ? "left" : "right"] = Math.max(
        state[d.x > 0 ? "left" : "right"],
        strong / 7,
      );
  }
  for (const pane of panes)
    state[pane] = state[pane] >= 2 ? 2 : state[pane] >= 1 ? 1 : 0;
  return state;
}
