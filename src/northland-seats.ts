import type { Frame } from "./plan.ts";
import { northland, northlandFixtures } from "./northland-floor.ts";
import { depotFloor } from "./northfield-floor.ts";
import { roomSeats } from "./room-seats.ts";

const dining: { world: Frame; seats: ReturnType<typeof roomSeats> }[] = [];
for (const unit of northland) {
  const { left, right, depth, world } = unit;
  const tables: [number, number, number, number, boolean][] = [],
    patio: [number, number, number, number, boolean][] = [];
  northlandFixtures(unit, (kind, u, v) => {
    if (kind !== "table" && kind !== "patio") return;
    const outside = kind === "patio";
    const base = outside ? 0.019 : depotFloor;
    const target = outside ? patio : tables;
    const aisle = u < (left + right) / 2;
    for (const end of [-1, 1]) {
      target.push([
        u,
        v + end * 0.742,
        base + 0.466,
        end < 0 ? 0 : Math.PI,
        end < 0 === aisle,
      ]);
    }
  });
  if (!tables.length) continue;
  const seats = roomSeats(
    unit.id,
    [
      ["Dining", left, -depth, depotFloor, right, 0],
      ["Patio", -8.1, 0, 0.019, -1.35, 7.06],
    ],
    [...tables, ...patio],
  );
  dining.push({ world, seats });
}

export function northlandSeatNear(x: number, z: number, y: number) {
  if (x < 2220 || z > -2980 || z < -3110 || x > 2320) return;
  for (const { world, seats } of dining) {
    const seat = seats(...world.local(x, z), y);
    if (!seat) continue;
    [seat.x, seat.z] = world.point(seat.x, seat.z);
    seat.angle += world.angle;
    seat.approach = [x, z, y];
    return seat;
  }
  return undefined;
}
