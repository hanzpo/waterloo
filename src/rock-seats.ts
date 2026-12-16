import { axes } from "./plan.ts";
import { breakPool, gardenGrade } from "./rock-court-grade.ts";

// Plan centre, direction toward the pool, timber length, places either
// side of the centre bar. The two longer plinths face one another.
export const courtBenches = [
  [86.462, -53.223, 0, 3.752, 2],
  [90.331, -45.77, Math.PI, 3.824, 2],
  [84.694, -48.273, Math.PI / 2, 5.101, 3],
  [92.181, -50.496, -Math.PI / 2, 5.398, 3],
].map(([x, z, angle, length, places]) => ({
  ...axes(x, z, angle),
  length,
  places,
}));

export const gardenSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach: (number | undefined)[];
}[] = [];
for (const [i, { point, angle, length, places }] of courtBenches.entries()) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < places; j++) {
      const u = side * (0.423 + (j * (length / 2 - 0.913)) / (places - 1));
      // Backless, so a player can sit facing the sculpture or the path.
      for (const facing of [1, -1]) {
        const [x, z] = point(u, 0.051 * facing);
        const [a, b] = point(u, 0.802 * facing);
        gardenSeats.push({
          id: "Break/" + [i, side, j].join("/"),
          x,
          z,
          y: breakPool.deck + 0.452,
          angle: facing === 1 ? angle : angle + Math.PI,
          approach: [a, b, gardenGrade(a, b)],
        });
      }
    }
  }
}

export function gardenSeatNear(x: number, z: number, y: number) {
  if (
    Math.abs(y - breakPool.deck) > 0.34 ||
    Math.abs(x - breakPool.x) > 5.13 ||
    Math.abs(z - breakPool.z) > 5.13
  )
    return;
  let nearest!: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: (number | undefined)[];
  };
  let range = 0.481 ** 2;
  for (const seat of gardenSeats) {
    const [u, v] = seat.approach;
    const d = (x - u!) ** 2 + (z - v!) ** 2;
    if (d < range) {
      range = d;
      nearest = seat;
    }
  }
  return nearest;
}
