// Survey frame for stop 2518. Increasing u follows a Route 30 bus toward
// Federation Hall. v increases across the boarding edge onto the sidewalk.
const c = 0.5298542782272302,
  s = 0.8480887004578597;
export const clubPoint = (u: number, v: number): [number, number] => [
  -201.8 + c * u + s * v,
  -329.89 - s * u + c * v,
];
// Lip of the gutter, back of the landing and top of each strip. The two
// ends of the platform slope down to meet the crosswalk and block paving.
export const landing = [
  [-16.847, 7.441, 9.946, 0.034],
  [-15.649, 7.074, 9.889, 0.082],
  [-14.001, 6.949, 9.845, 0.111],
  [-6.078, 6.874, 9.78, 0.111],
  [-1.456, 6.748, 9.696, 0.111],
  [0.817, 6.689, 9.651, 0.111],
  [2.671, 6.468, 9.481, 0.111],
  [5.873, 5.853, 8.928, 0.111],
  [7.286, 5.58, 8.642, 0.091],
  [8.575, 5.499, 8.553, 0.064],
  [10.361, 5.591, 8.655, 0.034],
];
export function clubLandingY(x: number, z: number) {
  if (x < -205 || x > -187 || z < -337 || z > -309) return;
  const u = (x + 201.8) * c - (z + 329.89) * s;
  if (u <= landing[0][0] || u >= landing.at(-1)![0]) return;
  const v = (x + 201.8) * s + (z + 329.89) * c;
  let i = 1;
  while (u > landing[i][0]) i++;
  const a = landing[i - 1],
    q = landing[i];
  const t = (u - a[0]) / (q[0] - a[0]);
  const lerp = (k: number) => a[k] + t * (q[k] - a[k]);
  const verge = lerp(2);
  // Follow the change in level over a shoe-length on either side of a
  // lip. There is uninterrupted concrete under the shelter itself.
  const stop = Math.min(
    v - lerp(1),
    Math.max(verge - v, Math.min(12.098 - v, u + 6.078, -1.456 - u)),
  );
  if (stop <= -0.147) return;
  return (lerp(3) - 0.034) * Math.min(1, (stop + 0.147) / 0.289);
}
