import type { ParkedPose } from "./types.ts";
import type { Matrix4 } from "three";
import { axlePlane } from "./parking-grade.ts";
import { hAngle, hPoint } from "./h-grade.ts";
import { southGrade } from "./south-grade.ts";

const white = 0xe6e6e2,
  pearl = 0xd7d6cf,
  silver = 0xb3b9bf,
  smoke = 0x81868c,
  slate = 0x484e53,
  black = 0x222329,
  blue = 0x2d4e78,
  navy = 0x333c52,
  red = 0x8a2830,
  burgundy = 0x571e28,
  sand = 0xb7afa3;

// H uses the sloping lot frame. Angles are measured from the fall line
// in degrees, with the front of the car pointing down the hill at zero.
// Keep the aisles, card machines, loading stripes and curb drops free.
const hCars = [
  // Upper lot. The spaces by the retaining wall and flag court are
  // parallel to the drive, with a short double row between them.
  [1, 14.602, 13.356, 181, smoke],
  [1, 17.056, 13.204, 177.6, slate],
  [0, 22.079, 13.534, 2.6, blue],
  [0, 24.832, 13.591, 178.7, black],
  [0, 30.036, 13.436, 3.2, white],
  [1, 32.697, 13.692, 176.9, red],
  [0, 37.887, 13.884, 1.7, navy],
  [1, 45.593, 13.793, 181.4, navy],
  [0, 50.978, 13.913, 184.8, silver],
  [1, 53.529, 14.026, -1.3, pearl],
  [0, 7.902, 21.779, 90.7, navy],
  [0, 7.871, 24.389, 266.5, red],
  [0, 59.877, 37.317, 87.3, white],
  [1, 59.832, 34.768, 270.9, black],
  [1, 19.267, 24.842, 177.7, burgundy],
  [0, 21.853, 24.822, 0.3, black],
  [0, 29.682, 24.936, 182.1, slate],
  [0, 37.404, 25.188, -3.2, white],
  [1, 42.475, 24.962, 178.3, sand],
  [0, 47.57, 25.22, 181.1, navy],
  [0, 26.958, 30.459, 1.5, pearl],
  [1, 37.331, 30.644, 182.1, silver],
  [0, 6.248, 41.953, 2.7, burgundy],
  [1, 16.584, 42.041, 180.1, pearl],
  [0, 29.38, 42.224, -1.8, white],
  [0, 42.169, 42.547, 179.8, black],
  [1, 52.566, 42.295, 2.7, navy],
  // Long lower lot. Clusters at the two stair landings and Hagey end.
  [0, -13.227, 12.906, 180.7, navy],
  [1, -16.025, 12.599, 2.5, black],
  [0, -34.369, 12.645, -1.3, silver],
  [0, -36.831, 12.586, 176.1, slate],
  [1, -42.287, 12.48, 1.4, navy],
  [0, -47.648, 12.558, 178.4, red],
  [1, -71.289, 12.469, -1.1, white],
  [0, -86.972, 12.383, 180, smoke],
  [0, -97.682, 12.113, 184.6, pearl],
  [1, -102.93, 12.252, 2.6, slate],
  [0, -108.347, 12.222, -3.4, black],
  [1, -124.325, 12.101, 1.3, navy],
  [0, -129.526, 12.022, -1.1, burgundy],
  [0, -139.934, 12.184, 180.3, black],
  [0, -145.402, 11.902, 3.6, silver],
  [1, -137.246, 23.435, 2.1, sand],
  [0, -129.601, 23.557, 178.4, slate],
  [0, -127.063, 23.571, -0.6, navy],
  [1, -114.244, 23.746, 181.9, silver],
  [1, -106.441, 23.685, -1.3, black],
  [0, -103.873, 23.633, 2.6, white],
  [0, -72.987, 24.018, 178.8, pearl],
  [1, -44.639, 24.266, 181.8, slate],
  [0, -39.639, 24.197, -2.4, white],
  [1, -26.656, 24.197, 178.1, black],
  [0, -21.551, 24.3, 1.2, navy],
  [0, -137.422, 29.101, 178.8, red],
  [0, -121.955, 29.083, 2.9, black],
  [1, -111.729, 29.066, 180.6, blue],
  [0, -62.65, 29.636, 1.4, slate],
  [0, -57.523, 29.561, 178.2, pearl],
  [1, -49.834, 29.614, 3.2, burgundy],
  [0, -41.992, 29.802, 180.8, navy],
  [0, -29.252, 29.808, 179.9, black],
  [0, -19.004, 30.038, 1.7, silver],
  [1, -150.373, 40.388, 178.2, silver],
  [0, -142.569, 40.651, 4.2, black],
  [0, -137.598, 40.373, -1.1, red],
  [1, -119.564, 40.791, -0.3, slate],
  [0, -60.351, 41.427, 180.9, navy],
  [0, -34.751, 41.511, 181.8, white],
  [1, -21.991, 41.749, 2.6, black],
  [0, -14.152, 41.772, 177.1, white],
  [0, -11.589, 41.893, -0.8, navy],
];

// Ground coordinates for the short Tatham Centre rows. Keep the two
// accessible stalls and their common aisle empty for arrivals.
const serviceCars = [
  [0, 123.313, 329.045, 179.5, white],
  [1, 125.903, 329.071, 1.4, burgundy],
  [0, 121.017, 349.364, 180.3, smoke],
  [0, 126.112, 349.432, -1.7, navy],
  [1, 128.428, 349.302, 178.9, silver],
];

function vehicle(
  parking: [number, number, number, number, number, number, Matrix4][][],
  m: number,
  x: number,
  z: number,
  a: number,
  paint: number,
) {
  const { slope, height } = axlePlane(x, z, a, southGrade);
  parking[m].push([x, z, a, 0.967, paint, height + 0.032, slope]);
}

// This lot was surveyed after the Lester and park registrations.
// Keep a separate batch so saved car IDs keep their existing origins.
export function receivingBays() {
  const parking = [[], []];
  for (const [m, x, z, degrees, paint] of [
    [0, 237.011, 283.547, 1.131, pearl],
    [1, 245.036, 283.654, 179.381, blue],
    [0, 247.541, 283.992, 2.043, silver],
    [1, 241.354, 289.584, 179.31, smoke],
    [0, 247.623, 289.731, 181.571, navy],
    [1, 243.245, 262.602, 97.119, white],
  ])
    vehicle(parking, m, x, z, (degrees * Math.PI) / 180, paint);
  return parking;
}

export function receivingCycles(): ParkedPose[] {
  return [
    [229.576, 287.476, -0.047, 0x721f2c],
    [231.13, 286.655, Math.PI + 0.042, 0x334459],
  ].map(([x, z, a, paint]) => {
    const { slope, height } = axlePlane(x, z, a, southGrade, 0.528);
    return [x, z, a, 0.954, paint, height + 0.127, slope];
  });
}

export function southBays() {
  const parking = [[], []];
  for (const [m, u, v, degrees, paint] of hCars)
    vehicle(
      parking,
      m,
      ...hPoint(u, v),
      hAngle + (degrees * Math.PI) / 180,
      paint,
    );
  for (const [m, x, z, degrees, paint] of serviceCars)
    vehicle(parking, m, x, z, (degrees * Math.PI) / 180, paint);
  return parking;
}
