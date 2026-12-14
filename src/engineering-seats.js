import { gearSeats } from "./design-gear-floor.js";
import { mmeSeats } from "./design-teach-floor.js";
import { theatreSeats, third } from "./engineering-theatres-floor.js";

import { upperSeats } from "./engineering-upper-floor.js";

import { conradSeats } from "./engineering-conrad-floor.js";
import { ideasSeats } from "./engineering-ideas-floor.js";
import { labSeats } from "./engineering-ground-floor.js";
import { atriumSeats, outreachSeats } from "./engineering-outreach-floor.js";
import { facultySeats } from "./engineering-faculty-floor.js";
const seats = [
  [...labSeats, ...outreachSeats, ...atriumSeats],
  [...conradSeats, ...ideasSeats, ...gearSeats],
  [...theatreSeats, ...mmeSeats],
  ...upperSeats,
  [],
  facultySeats,
].map((a) => a.filter((c) => c.approach));

export function engineeringSeatNear(x, z, y) {
  if (x < 363 || x > 438 || z < -83 || z > 16) return;
  const row = Math.round((y - third.level) / 4.37) + 2;
  if (!seats[row]) return;
  let nearest = 0.407 ** 2,
    seat;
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
