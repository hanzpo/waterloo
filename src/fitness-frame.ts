import { middle, weights, cardio } from "./fitness-floor.ts";

export const gymColumns: number[][] = [];
for (const v of [-4.82, 1.041, 6.894, 12.755]) {
  for (const [u, w] of [
    [25.983, 0.54],
    [30.66, 0.567],
    [35.633, 0.438],
  ]) {
    gymColumns.push([u, v, cardio, 3.58, w, 0.349]);
    gymColumns.push([u, v, middle, 0.362, w, 0.522]);
  }
}
for (const [u, v] of [
  [26.132, -10.673],
  [30.672, -10.673],
  [35.535, -10.673],
])
  gymColumns.push([u, v, middle, 0.354, 0.677, 0.659]);
for (const [u, axis] of [
  [36.04, [-8.39, -2.401, 3.448, 9.547]],
  [41.617, [-8.39, -2.4, 3.452, 9.565, 15.433]],
] satisfies [number, number[]][]) {
  for (const v of axis)
    gymColumns.push([u, v, cardio, 3.756, u < 37 ? 0.317 : 0.473, 0.49]);
}
for (const [u, axis] of [
  [41.523, [-2.364, 3.605, 9.612, 15.688]],
  [47.394, [-2.364, 3.605]],
] satisfies [number, number[]][])
  for (const v of axis) gymColumns.push([u, v, weights, 0.33, 0.468, 0.468]);

// Recessed linear LEDs are parallel to the main run in the two new
// sections. The old building has a separate suspended lighting track.
export const gymLights: number[][] = [];
for (const u of [27.258, 30.029, 33.442, 35.466]) {
  for (const [v, d] of [
    [-7.791, 4.639],
    [-1.964, 4.877],
    [3.893, 4.838],
    [9.745, 4.848],
    [15.263, 4.593],
  ])
    gymLights.push([u, v, 3.249, d]);
}
for (const u of [27.372, 29.935, 32.38, 35.05]) {
  for (const [v, d] of [
    [-13.466, 4.215],
    [-7.77, 5.471],
    [-1.831, 5.424],
    [4.206, 5.508],
    [10.353, 5.611],
  ]) {
    if (u > 31 && (v > -4.412 || u > 33)) continue;
    gymLights.push([u, v, 0.309, d]);
  }
}
for (const u of [38.505, 40.913, 43.562, 46.274, 48.809, 51.736]) {
  for (const v of [-5.057, 0.625, 6.301, 11.968, 17.283]) {
    if ((u > 47.92 && v > 9.37) || (u < 39 && v > 14)) continue;
    gymLights.push([u, v, 0.299, 5.28]);
  }
}
for (const u of [37.22, 41.314, 44.413, 47.407]) {
  for (const v of [-7.388, -1.452, 4.451, 10.339, 16.474]) {
    if ((u < 42 && v > 15) || (u === 37.22 && v === -7.388)) continue;
    gymLights.push([u, v, 3.794, 5.331]);
  }
}
