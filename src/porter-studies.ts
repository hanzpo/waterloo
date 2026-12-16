import type { AisleSeat } from "./types.ts";
// Campus plan coordinates for the bookable rooms above the journals.
import { levels } from "./library-floor.ts";

const rooms: [string, number, number, number, number, number, number][] = [
  ["6A", 6, 59.532, 183.819, 2.256, 3, 58.05],
  ["7A", 7, 59.623, 183.129, 1.694, 2, 58.316],
  ["8A", 8, 59.623, 183.129, 1.694, 2, 58.316],
  ["9A", 9, 59.623, 183.129, 1.694, 2, 58.316],
  ["10A", 10, 59.586, 183.644, 1.751, 2, 58.257],
  ["10B", 10, 63.481, 185.625, 2.478, 3, 61.859],
];

export interface Chair {
  id: string;
  number: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  form: string;
  colour: number;
  approach: number[] | undefined;
}
export const roomTables = rooms.map(([name, n, x, z, width, count, aisle]) => {
  const chairs: Chair[] = [];
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++)
      chairs.push({
        id: "LIB/" + name + "/" + chairs.length,
        number: name,
        x: x + ((i + 0.5) / count - 0.5) * width,
        z: z + side * 0.615,
        y: levels[n]! + 0.462,
        angle: side > 0 ? Math.PI : 0,
        form: "sled",
        colour: n === 6 ? 0x456371 : 0x4b3257,
        approach: i === 0 ? [aisle, z + side * 0.486, levels[n]!] : undefined,
      });
  return { n, x, z, width, chairs };
});

const roomSeats = roomTables.flatMap(({ chairs }) => chairs);
const aisleSeats = roomSeats.filter((s) => s.approach) as AisleSeat[];
export function studySeatNear(x: number, z: number, y: number) {
  if (x < 56 || x > 66 || z < 181 || z > 188 || y < levels[6]! - 0.4) return;
  let best: AisleSeat | undefined,
    nearest = 0.49 ** 2;
  for (const seat of aisleSeats) {
    const [a, b, floor] = seat.approach;
    if (Math.abs(floor - y) > 0.4) continue;
    const d = (x - a) ** 2 + (z - b) ** 2;
    if (d < nearest) {
      nearest = d;
      best = seat;
    }
  }
  return best;
}
