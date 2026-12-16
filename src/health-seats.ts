import { matthewsSeats } from "./matthews-seats.ts";
import { southSeats } from "./hallman-south-seats.ts";
import { hallmanSeats } from "./hallman-seats.ts";
import { aisleSeats1689 } from "./exp-1689-plan.ts";
import { expFloors, gallery } from "./health-levels.ts";

const [one] = expFloors;
const { PI } = Math;
// Tables run north/south. Keep a continuous side passage linking both
// classroom doors. Row-end seats have an approach in that passage.
interface Chair {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

export const room1686 = [9, 9, 8, 8, 8, 8].map((n, i) => {
  const x = -51.172 + i * 1.54;
  const chairs = Array.from(
    { length: n },
    (_, j) =>
      ({
        id: "EXP/1686/" + i + "/" + j,
        x: x + 0.548 + 0.025 * Math.sin(i + 3 * j),
        z: -352.191 - 0.593 * j,
        y: one + 0.459,
        angle: -PI / 2 + 0.074 * Math.cos(7 * i + 4 * j),
      }) as Chair,
  );
  chairs[0].approach = [x + 0.507, -351.443, one];
  return { x, chairs };
});

export const room2677: {
  id: string;
  x: number;
  y: number;
  z: number;
  angle: number;
  approach: number[];
}[] = [];
for (const end of [-1, 1]) {
  for (let j = 0; j < 8; j++) {
    const x = -34.604 + 0.712 * j;
    room2677.push({
      id: "EXP/2677/" + end + "/" + j,
      x,
      y: gallery + 0.461,
      z: -316.136 + end * (1.144 + 0.032 * Math.cos(5 * j)),
      angle: (end > 0 ? PI : 0) + 0.047 * Math.sin(j * 5 + end),
      approach: [x, -316.136 + end * 1.641, gallery],
    });
  }
  room2677.push({
    id: "EXP/2677/end/" + end,
    x: -32.112 + end * 3.323,
    y: gallery + 0.461,
    z: -316.136,
    angle: (-end * PI) / 2,
    approach: [-32.112 + end * 3.34, -315.409, gallery],
  });
}

const healthSeats = [
  ...matthewsSeats,
  ...aisleSeats1689,
  ...hallmanSeats,
  ...southSeats,
  ...room1686.map((r) => r.chairs[0]),
  ...room2677,
];
const grid = new Map<number, (Chair & { approach: number[] })[]>(),
  cell = (x: number) => Math.floor(x / 4),
  reach = 0.493;
for (const seat of healthSeats) {
  const [x, z] = seat.approach!;
  for (let i = cell(x - reach); i <= cell(x + reach); i++)
    for (let j = cell(z - reach); j <= cell(z + reach); j++) {
      const key = i * 1000 + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(seat as Chair & { approach: number[] });
    }
}
export function healthSeatNear(x: number, z: number, y: number) {
  const candidates = grid.get(cell(x) * 1000 + cell(z));
  if (!candidates) return;
  let d = reach * reach,
    best: (Chair & { approach: number[] }) | undefined;
  for (const s of candidates) {
    const [u, v, h] = s.approach;
    if (Math.abs(h - y) > 0.3) continue;
    const dist = (u - x) ** 2 + (v - z) ** 2;
    if (dist < d) {
      d = dist;
      best = s;
    }
  }
  return best;
}
