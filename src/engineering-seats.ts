import type { AisleSeat } from "./types.ts";
import { gearSeats } from "./design-gear-floor.ts";
import { mmeSeats } from "./design-teach-floor.ts";
import { theatreSeats, third } from "./engineering-theatres-floor.ts";

import { upperSeats } from "./engineering-upper-floor.ts";

import { conradSeats } from "./engineering-conrad-floor.ts";
import { ideasSeats } from "./engineering-ideas-floor.ts";
import { labSeats } from "./engineering-ground-floor.ts";
import { atriumSeats, outreachSeats } from "./engineering-outreach-floor.ts";
import { facultySeats } from "./engineering-faculty-floor.ts";
const seats = [
  [...labSeats, ...outreachSeats, ...atriumSeats],
  [...conradSeats, ...ideasSeats, ...gearSeats],
  [...theatreSeats, ...mmeSeats],
  ...upperSeats,
  [],
  facultySeats,
].map(
  (a) => (a as Partial<AisleSeat>[]).filter((c) => c.approach) as AisleSeat[],
);

export function engineeringSeatNear(x: number, z: number, y: number) {
  if (x < 363 || x > 438 || z < -83 || z > 16) return;
  const row = Math.round((y - third.level) / 4.37) + 2;
  if (!seats[row]) return;
  let nearest = 0.407 ** 2,
    seat!: AisleSeat;
  for (const chair of seats[row]) {
    const [u, v, h] = chair.approach;
    if (Math.abs(y - h) > 0.174) continue;
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d < nearest) {
      nearest = d;
      seat = chair;
    }
  }
  return seat;
}
