import type { Walls } from "./motion.ts";
import { planWalls } from "./plan-walk.ts";
import { onPlan } from "./plan.ts";
import { rooms, entries, aisleSeats } from "./e2-plan.ts";
import { layers } from "./e2-walls.ts";
import { e2Grade } from "./e2-grade.ts";
import { roomSeats } from "./room-seats.ts";

// Facilities 002E2_01FLR to 04FLR. The main entrance, the two raised
// passage landings and the lower RCH walk all have different floor levels.
const floors2 = [-1.68, 2.03, 5.74, 9.45];
const [one, two, three, four] = floors2;
const west = -0.204;
const shop = 1.148;
const between = (x: number, a: number, b: number) => x >= a && x <= b;
const slope = (x: number, a: number, b: number, h: number, k: number) =>
  h + (k - h) * Math.min(1, Math.max(0, (x - a) / (b - a)));
const near = (y: number, a: number, b: number) =>
  Math.abs(y - a) <= Math.abs(y - b) ? a : b;
const chairAt = roomSeats("E2", rooms, aisleSeats);
export function e2SeatNear(x: number, z: number, y: number) {
  if (x < 198.901 || x > 316.444 || z < 92.43 || z > 221.17) return;
  return chairAt(x, z, y);
}
const blue: (number | string)[] = [
  1762, 1786, 1728, 1713, 2350, 2340, 1792, 1717,
];
const green: (number | string)[] = [
  1736, 1732, 1737, 1733, 1731, 1779, 1782, 1783, 3356,
];
const wood: (number | string)[] = [
  2347, 2343, 3347, 3324, 3321, 2318, 2323, 4402, 4404,
];
function doorFinish(id: number | string) {
  if (blue.includes(id)) return 0x456e96;
  if (green.includes(id)) return 0xc1cd83;
  if (wood.includes(id)) return 0xb69165;
  return 0x76b4c0;
}
interface E2Door {
  x: number;
  z: number;
  y: number;
  angle: number;
  width: number;
  single?: boolean;
  name: string | number;
  building: string;
  internal: boolean;
  room?: string | number | undefined;
  kind?: string | undefined;
  finish?: number | undefined;
  storey?: number | undefined;
}
export const e2Doors: E2Door[] = entries.map(
  ([id, x, z, y, angle, width, usage]) => {
    const teaching = !usage;
    const single = width < 1.7;
    return {
      x,
      z,
      y,
      angle,
      width,
      single,
      name: teaching ? "E2 " + id : id,
      building: "E2",
      internal: usage !== "street",
      room: teaching ? id : undefined,
      kind: teaching ? "lecture" : undefined,
      // Corridor blue, green and the occasional wood door from the tour.
      finish: teaching ? doorFinish(id) : undefined,
      storey: teaching ? floors2.indexOf(y) + 1 : undefined,
    };
  },
);
e2Doors.push({
  building: "E2",
  x: 260.998,
  z: 91.992,
  y: shop,
  angle: Math.PI,
  width: 2.208,
  internal: true,
  kind: "workshop",
  name: "E3 workshop passage",
});
export function e2Walls(walls: Walls) {
  planWalls(walls, layers);
}

const passage = [
  [202.349, 154.98],
  [204.478, 154.98],
  [204.478, 158.09],
  [203.184, 161.897],
  [203.184, 164.981],
  [199.361, 164.981],
  [199.361, 161.15],
  [202.349, 156.863],
];
function westSteps(x: number, z: number, h: number) {
  // Two stacked switchbacks. The first landing is also an exterior door.
  const pair = (b: number, half: number, t: number) =>
    x < 200.639
      ? slope(z, 146.52, 150.267, t, half)
      : slope(z, 146.52, 150.267, b, half);
  return near(h, pair(one, west, two), pair(two, 3.885, three));
}

function centralSteps(x: number, z: number, h: number) {
  // The stair from the gallery is straight with a short level pause.
  // Above that it doubles back, leaving a narrow route to the south wing.
  if (x < 261.46 || x > 264.824 || z < 148.682 || z > 157.956) return;
  if (z > 154.723 && (h > 0.534 || x > 263.358)) return;
  const lower =
    x <= 263.358
      ? z <= 154.436
        ? slope(z, 149.851, 154.436, two, -0.668)
        : slope(z, 156.156, 157.956, -0.668, one)
      : one;
  const upper = slope(z, 148.688, 152.038, x < 263.358 ? three : two, 3.885);
  if (z > 154.723) return lower;
  if (h < -0.93 && z < 149.85) return one;
  return near(h, lower, upper);
}

function workshopLanding(x: number, z: number, h: number) {
  if (!between(x, 255.67, 262.573) || z > 107.54) return;
  if (z <= 95.894 && (x < 261.142 || h > 0.338 || z < 92.434)) return shop;
  if (x >= 261.142) return;
  if (x < 258.146) {
    return slope(z, 97.181, 102.201, shop, one);
  }
  // The bottom corridor passes under the rising end of the ramp.
  return h < 0.3 && z > 101.44 ? one : slope(z, 95.894, 107.541, shop, two);
}
function roofSteps(x: number, z: number, h: number) {
  if (h < 3.51 || !between(z, 141.139, 143.775)) return;
  for (const [left, right] of [
    [257.838, 261.86],
    [274.301, 278.126],
  ]) {
    if (!between(x, left, right)) continue;
    return slope(x, left + 1.249, right, 7.595, z > 142.457 ? three : four);
  }
  return undefined;
}

function wing(x: number, z: number, h: number) {
  if (between(x, 260.49, 264.93) && between(z, 221.162, 224.336)) {
    const u = slope(x, 261.972, 264.927, 0, z < 222.735 ? -1.855 : 1.855);
    return near(h, 0.175 + u, 3.885 + u);
  }
  if (h > 0.372 && z <= 226.58) {
    const l = z > 157.116 ? 258.468 : 260.47;
    const r = z > 157.116 ? 270.954 : 269.519;
    if (between(x, l, r)) return near(h, two, three);
  }
  if (z <= 225.271 && between(x, 259.84, 269.117)) {
    if (between(z, 162.417, 166.117) && !between(x, 260.955, 267.997)) return;
    return one;
  }
  if (h > 0.641 && z > 226.58 && z <= 237.944 && between(x, 264.304, 268.267))
    return near(h, two, three);
  return undefined;
}
function interior(x: number, z: number, h: number) {
  if (x < 191.35 || x > 316.447 || z < 91.992 || z > 237.944) return;
  if (x < 198.901) {
    if (h > 4 && between(z, 143.89, 146.44))
      return slope(x, 192.967, 197.857, 7.51, three);
    return;
  }
  if (
    h < -1.18 &&
    x < 204.5 &&
    z >= 154.98 &&
    z <= 164.981 &&
    onPlan(x, z, passage)
  )
    return -2.6;
  const steps = centralSteps(x, z, h);
  if (steps !== undefined) return steps;
  if (z > 154.981) return wing(x, z, h);
  if (z < 133.534) {
    if (
      between(x, 253.12, 272.932) &&
      (z >= 92.43 || between(x, 259.412, 262.571))
    )
      return workshopLanding(x, z, h) ?? near(h, one, two);
    if (
      z >= 103.887 &&
      x >= 286.817 &&
      x <= 316.44 &&
      (z > 109.199 || x >= 287.69) &&
      (z < 129.561 || x > 288.08)
    )
      return one;
    return;
  }
  if (z >= 146.52 && z <= 154.35 && x <= 202.39) return westSteps(x, z, h);
  if (h < 0.156 && between(x, 202.349, 204.479) && z >= 149.24)
    return slope(z, 149.24, 151.411, one, -2.6);
  const penthouse = roofSteps(x, z, h);
  if (penthouse !== undefined) return penthouse;
  if (h > 7.57 && between(x, 250.406, 279.97) && between(z, 141.108, 149.51))
    return four;
  return near(h, near(h, one, two), three);
}
export function e2Level(x: number, z: number, h: number = 0) {
  if (z < 91.992 && between(x, 259.466, 262.53)) return;
  return interior(x, z, h) ?? e2Grade(x, z);
}
export function e2Location(x: number, z: number, h = 0) {
  const y = interior(x, z, h);
  if (y === undefined) return;
  if (x < 198.901) return "E2 · Physics bridge";
  if (y < one - 0.16) return "E2 · Coutts passage";
  if (z < 107.549 && x < 261.15) return "E2 · Workshop ramp";
  if (z > 226.58) return "E2 · Douglas Wright bridge";
  if (z >= 162.4 && z < 166.12 && y === one) return "E2 · South entrance";
  if (y === one && z > 146.49 && z < 162.417 && between(x, 261.47, 269.122))
    return "E2 · South lobby";
  for (const [id, x1, z1, b, x2, z2] of rooms) {
    if (b !== y || !between(x, x1, x2) || !between(z, z1, z2)) continue;
    if (id === 1792) return "E2 1792 · WEEF lab";
    return "E2 " + id;
  }
  const floor = floors2.indexOf(y) + 1;
  return floor ? "E2 · Level " + floor : "E2 · Stairs";
}
