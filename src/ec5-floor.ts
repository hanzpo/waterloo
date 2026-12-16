import type { AisleSeat } from "./types.ts";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import {
  outline,
  climbs,
  landings,
  rows,
  rooms,
  aisleSeats,
} from "./ec5-plan.ts";
import { layers } from "./ec5-walls.ts";
import { ec5Approach } from "./ec5-approaches.ts";

import { ec5Frame, ec5Levels } from "./ec5-frame.ts";

const { local, point } = ec5Frame;
const [main] = ec5Levels;
const stairs = climbs.map(([a, b, width, count]) => {
  const campus = ([u, y, v]: number[]) => {
    const [x, z] = point(u, v);
    return [x, y, z];
  };
  return flight(
    campus(a as number[]),
    campus(b as number[]),
    width as number,
    count as number,
  );
});
const nearby = (x: number, z: number) =>
  x >= 438 && x <= 505 && z >= -365 && z <= -294;
// The public aisle follows the curve of the seat bank. Blend the nosings
// for walking while leaving seats at their actual riser elevations.
function theatre(u: number, v: number) {
  if (v < 28.195 || v > 37.384 || u < 9.966 || u > 24.57) return main;
  if (u >= 22.977) {
    if (v <= 31.151) return main;
    if (v >= 34.057) return rows.at(-1)![1];
    return main + ((v - 31.151) * (rows.at(-1)![1] - main)) / 2.906;
  }
  const q = u - 21.86 + Math.sqrt(21.86 ** 2 - (v - 32.767) ** 2);
  // Keep the centre of each tread flat under the aisle seats.
  const halfStep = 0.212;
  for (let i = 1; i < rows.length; i++) {
    const [stop, low] = rows[i];
    if (q > stop + halfStep) continue;
    const high = rows[i - 1][1];
    const t = Math.max(0, (q - stop + halfStep) / (2 * halfStep));
    return high + t * (low - high);
  }
  return rows.at(-1)![1];
}

function storey(h: number) {
  for (let i = 1; i < ec5Levels.length; i++)
    if (h < (ec5Levels[i - 1] + ec5Levels[i]) / 2) return i - 1;
  return ec5Levels.length - 1;
}
export function ec5Level(x: number, z: number, h: number = 0) {
  if (!nearby(x, z)) return;
  const [u, v] = local(x, z);
  const i = storey(h);
  if (!onPlan(u, v, outline[i ? 1 : 0])) return ec5Approach(x, z);
  for (const f of stairs) {
    const y = f.tread(x, z);
    if (y !== undefined && Math.abs(h - y) < 0.82) return y;
  }
  for (const [y, p] of landings)
    if (Math.abs(h - y) < 0.82 && onPlan(u, v, p)) return y;
  return i ? ec5Levels[i] : theatre(u, v);
}
export function ec5Location(x: number, z: number, h = main) {
  if (!nearby(x, z)) return;
  const i = storey(h);
  const [u, v] = local(x, z);
  if (!onPlan(u, v, outline[i ? 1 : 0])) return;
  for (const [id, w, n, y, e, s] of rooms) {
    if (y !== ec5Levels[i] || u < w || u > e || v < n || v > s) continue;
    // The two classroom envelopes overlap across corridor 1812.
    if (id === "1026" && v > 41.432 - Math.max(u - 42.836, 0) * 0.6577)
      continue;
    if (
      id === "1027" &&
      v < Math.max(39.307, 42.857 - Math.max(u - 43.23, 0) * 0.6483)
    )
      continue;
    if (
      id === "2301" &&
      v < 26.873 &&
      (u - 21.546) ** 2 + (v - 26.873) ** 2 > 3.478 ** 2
    )
      continue;
    if (id === "1024") return "EC5 · Tim Hortons";
    if (id === "1111") return "EC5 1111 · Enterprise Theatre";
    if (id === "1121") return "EC5 · Waterloo Studio";
    return "EC5 " + id;
  }
  if (!i) return "East Campus 5";
  return "EC5 · Floor " + (i + 1);
}

// Two end seats per row, followed by the ordinary level-floor rooms.
const endSeats = (rows.length - 1) * 2;
const flatSeats = roomSeats("EC5", rooms, aisleSeats.slice(endSeats));
const theatreSeats = aisleSeats.slice(0, endSeats);
export function ec5SeatNear(x: number, z: number, h: number) {
  if (!nearby(x, z)) return;
  const [u, v] = local(x, z);
  let seat: Omit<AisleSeat, "approach"> | undefined = flatSeats(u, v, h);
  if (
    !seat &&
    u >= 9.966 &&
    u < 20.145 &&
    v > 28.195 &&
    v < 37.384 &&
    h < main + 0.2
  ) {
    let best = 1.277;
    for (const [i, [a, b, y, angle, right]] of theatreSeats.entries()) {
      const dx = u - a,
        dz = v - b;
      if (Math.abs(dx * Math.sin(angle) + dz * Math.cos(angle)) > 0.465)
        continue;
      if (
        (dx * Math.cos(angle) - dz * Math.sin(angle)) * (right ? 1 : -1) <
        0.39
      )
        continue;
      const d = dx * dx + dz * dz;
      if (d >= best) continue;
      best = d;
      seat = { id: "EC5/1111/" + i, x: a, z: b, y, angle };
    }
  }
  if (!seat) return;
  const [sx, sz] = point(seat.x, seat.z);
  return { ...seat, x: sx, z: sz, approach: [x, z, h] };
}

export function ec5Walls(walls: Walls) {
  planWalls(walls, layers, point);
  for (const f of stairs) stairEdges(walls, f);
}
