import { meetingSeatNear } from "./davis-seminar-floor.ts";
import {
  fanPoint,
  degree,
  fans,
  clubs,
  carpet,
  bottom,
  rotundaSurface,
} from "./davis-rotunda-floor.ts";
import {
  theatres,
  seats,
  ft,
  nosing,
  tier,
  halfAisle,
  rowEnd,
  lectureSurface,
} from "./davis-lecture-floor.ts";

// Reach from the open side of each bank only. Keep the origin of the
// sit/stand transition on the same tread as the seat being used.
function bankEnds() {
  const places: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[] | [number, number, number | undefined];
  }[] = [];
  for (const f of fans) {
    for (const [i, [r, a, b, count]] of f.banks.entries()) {
      const radius = r + 0.692;
      const floor =
        bottom(f) + f.steps.filter((h) => h < r + 0.16).length * f.rise;
      for (const side of [-1, 1]) {
        const end = side < 0 ? a : b;
        const bearing = end - (side * (b - a) * 0.5) / count;
        const [x, z] = fanPoint(radius, bearing);
        const [u, v] = fanPoint(
          radius,
          end + (side * 0.414) / (radius * degree),
        );
        places.push({
          id: ["DC", f.room, i, side].join("/"),
          x,
          z,
          y: floor + 0.451,
          angle: -bearing * degree,
          approach: [u, v, rotundaSurface(u, v) ?? carpet],
        });
      }
    }
  }
  for (const item of clubs) {
    if (!item.entry) continue;
    const [x, z] = item.at(1.28);
    places.push({
      id: item.id,
      x,
      z,
      y: carpet + 0.408,
      angle: item.angle,
      approach: [...item.entry, carpet],
    });
  }
  for (const h of theatres) {
    for (let row = 0; row < seats.length; row++) {
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          const edge = end === 1 ? rowEnd(row) : halfAisle;
          const cross = side * (edge - 0.378 * end);
          const step = nosing(row, cross) + 0.312;
          const [x, z] = ft(h, step, h.s * cross);
          const off = side * (edge + 0.5 * end);
          const [a, b] = ft(h, nosing(row, off) + 0.478, h.s * off);
          places.push({
            id: ["DC", h.room, row, side, end].join("/"),
            x,
            z,
            y: tier(row) + 0.446,
            angle:
              (h.s * Math.PI) / 2 +
              Math.atan(0.044 * side * (Math.abs(cross) - halfAisle)),
            approach: [a, b, lectureSurface(a, b)] as [
              number,
              number,
              number | undefined,
            ],
          });
        }
      }
    }
  }
  return places;
}
export const davisSeats = bankEnds();
export function davisSeatNear(x: number, z: number, y: number) {
  if (z > -48) return meetingSeatNear(x, z, y);
  if (y > 0.336 || y < -2.411 || x < 175 || x > 257 || z < -145 || z > -115)
    return;
  let nearest!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[] | [number, number, number | undefined];
    },
    distance = 0.514 ** 2;
  for (const seat of davisSeats) {
    const [u, v, h] = seat.approach;
    if (Math.abs(y - h!) > 0.218) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < distance) {
      distance = d;
      nearest = seat;
    }
  }
  return nearest;
}
