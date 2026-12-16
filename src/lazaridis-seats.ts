import type { AisleSeat } from "./types.ts";
import { theatreChairs } from "./lazaridis-theatre.ts";
import { loungeSeat } from "./lazaridis-lounge.ts";
import { galleryChairs } from "./lazaridis-atrium.ts";
import { caseChairs } from "./lazaridis-teaching.ts";
import { laz } from "./laurier.ts";
import { cafeStools, cafeTables } from "./lazaridis-cafe.ts";

function places() {
  const seats: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  }[] = [];
  function chair(
    u: number,
    v: number,
    y: number,
    angle: number,
    a: number,
    b: number,
    floor = 0.08,
  ) {
    const [x, z] = laz.point(u, v);
    seats.push({
      id: "LAZ/" + seats.length,
      x,
      z,
      y,
      angle: laz.angle + angle,
      approach: [...laz.point(a, b), floor],
    });
  }
  for (const [u, v] of cafeTables) {
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * Math.PI) / 2;
      const x = Math.sin(a),
        z = Math.cos(a);
      chair(
        u + 0.79 * x,
        v + 0.79 * z,
        0.54,
        a + Math.PI,
        u + 1.45 * x,
        v + 1.45 * z,
      );
    }
  }
  for (const [u, v, angle] of cafeStools)
    chair(
      u,
      v,
      0.801,
      angle,
      u - 0.707 * Math.sin(angle),
      v - 0.707 * Math.cos(angle),
    );
  for (const k of [-1, 1])
    for (const v of [22.82, 23.86, 24.9])
      chair(
        27.74 + k * 0.987,
        v,
        0.54,
        (-k * Math.PI) / 2,
        27.74 + k * 1.73,
        v,
      );
  caseChairs(chair);
  galleryChairs(chair);
  loungeSeat(chair);
  theatreChairs(chair);
  return seats;
}

const reach = 0.472;
const cell = (n: number) => Math.floor(n / 4);
function seatIndex() {
  const index = new Map<number, AisleSeat[]>();
  for (const chair of places()) {
    const [x, z] = chair.approach;
    for (let i = cell(x - reach); i <= cell(x + reach); i++)
      for (let j = cell(z - reach); j <= cell(z + reach); j++) {
        const key = i * 64 + j;
        if (!index.has(key)) index.set(key, []);
        index.get(key)!.push!(chair)!;
      }
  }
  return index;
}

let nearby: Map<number, AisleSeat[]>;
export function lazSeatNear(x: number, z: number, y: number) {
  if (x < 1206 || x > 1303 || z < 88 || z > 153) return;
  nearby ??= seatIndex();
  const seats = nearby.get(cell(x) * 64 + cell(z));
  if (!seats) return;
  let nearest = reach ** 2,
    seat: AisleSeat | undefined;
  for (const chair of seats) {
    const [u, v, h] = chair.approach;
    if (Math.abs(y - h) > 0.18) continue;
    const distance = (x - u) ** 2 + (z - v) ** 2;
    if (distance < nearest) {
      nearest = distance;
      seat = chair;
    }
  }
  return seat;
}
