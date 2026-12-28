import { shopsNear } from "./lots.ts";

// Along each street, keep its core busy and taper into the side streets.
// Coordinates are the two ends of the strip, followed by its radius.
const districts = [
  [2330, 3410, 3295, 4500, 395], // Downtown Kitchener
  [1380, 1030, 1150, 1870, 280], // Uptown Waterloo
  [430, 75, 720, 165, 170], // University Shops Plaza
  [1020, 162, 1620, 195, 180], // University Avenue
  [1200, 305, 1510, 335, 265], // Laurier
  [2260, 165, 2480, -209, 195], // Conestoga College
  [2460, -2150, 2640, -1940, 255], // Conestoga Mall
  [-3160, 2290, -2950, 2960, 240], // The Boardwalk
  [1050, -4370, 1260, -4370, 170], // Farmers' Market
  [-1820, -660, -1945, -607, 150], // Laurelwood
  [-3445, 1260, -3350, 1300, 155], // Westside Marketplace
  [4300, 3490, 5510, 3540, 120, 0.62], // Victoria North shops
  [6040, 3575, 6250, 3590, 130, 0.72], // Frederick and Victoria
  [1930, -860, 2030, -640, 155, 0.66], // King and Weber
  [2015, 145, 2110, 255, 140, 0.74], // University and Weber
  [129, 3950, 220, 3950, 130, 0.72], // Westmount and Victoria
  [2150, 1040, 2210, 1210, 145], // Bridgeport Plaza
];

export function footTraffic(x: number, z: number) {
  let busy = 0;
  for (const [a, b, c, d, r, peak = 1] of districts) {
    const dx = c - a,
      dz = d - b;
    const t = Math.max(
      0,
      Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
    );
    const distance = Math.hypot(x - a - t * dx, z - b - t * dz);
    busy = Math.max(busy, peak * Math.min(1, 2 - (2 * distance) / r));
    if (busy >= 1) return 1;
  }
  return Math.max(busy, Math.min(1, shopsNear(x, z) / 4));
}
