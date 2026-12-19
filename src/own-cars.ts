import type { Car } from "./types.ts";

// The cars this player owns, for the map. One at its spot under the ground is
// not out.
export const ownCars = new Set<Car>();

// The ones that stand at home.
export const homeCars = new Set<Car>();

export function* carsOut(driving: Car | null) {
  for (const car of ownCars)
    if (
      car !== driving &&
      !homeCars.has(car) &&
      (car.x !== car.origin.x || car.z !== car.origin.z)
    )
      yield car;
}

// A car seen from above, its front up, about `size` pixels long.
export function carIcon(g: CanvasRenderingContext2D, size: number) {
  const k = size / 24;
  g.save();
  g.scale(k, k);
  g.beginPath();
  g.roundRect(-7, -12, 14, 24, 4);
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#121b1c";
  g.lineWidth = 3;
  g.stroke();
  g.fill();
  g.fillStyle = "#3a8ee6";
  g.beginPath();
  g.roundRect(-5, 2, 10, 5, 1.5);
  g.fill();
  g.beginPath();
  g.roundRect(-5, -9, 10, 3.5, 1.5);
  g.fill();
  g.restore();
}
