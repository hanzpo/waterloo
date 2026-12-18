import type { CrossingSite } from "./types.ts";
// Survey frame for the straight south of the Plaza. r measures across
// the tracks towards the shops, s runs downhill towards Waterloo Park.
// The turn at the foot of the Laurel Trail occurs before the road bend.
export const railYaw = Math.atan2(42.304, 90.612);
const c = Math.cos(railYaw),
  h = Math.sin(railYaw);
export function railPoint(r: number, s: number): [number, number] {
  return [408.5 + r * c + s * h, 175.36 - r * h + s * c];
}
export function railPosition(x: number, z: number): [number, number] {
  return [
    (x - 408.5) * c - (z - 175.36) * h,
    (x - 408.5) * h + (z - 175.36) * c,
  ];
}

// The pedestrian path near Hakka Nation is square to the track.
// On University the expansion joints run along the rails and the two
// sidewalks follow the road. The skew is ds/dr at the median.
export const plazaSouth: CrossingSite = [
  ...railPoint(0.374, 1.492),
  railYaw,
  3.682,
  14.337,
];
export const university = [
  ...railPoint(0.216, 58.329),
  railYaw,
  28.483,
  13.529,
  "road",
  -0.2476,
] satisfies CrossingSite;
export const universitySites: CrossingSite[] = [plazaSouth, university];
export const roadTaper = 1.481;
export function universityRise(x: number, z: number) {
  if (x < 400 || x > 447 || z < 170 || z > 246) return 0;
  const [r, s] = railPosition(x, z);
  const [u, v] =
    s < 24
      ? [r - 0.374, s - 1.492]
      : [r - 0.216, s - 58.329 - (r - 0.216) * university[6]];
  const site = s < 24 ? plazaSouth : university;
  const edge = site[4] / 2 - Math.abs(u);
  const side = site[3] / 2 - Math.abs(v);
  if (edge <= 0 || side <= 0) return 0;
  return (
    0.132 *
    Math.min(1, edge / (site === plazaSouth ? 0.444 : roadTaper), side / 0.444)
  );
}

// Corners of the two fenced banks. The side next to the retail strip
// follows the lip of the drain, then splays outward beside the walk.
// The locations at the north tips are shared with the older bend.
const line = (...rows: number[][]) => rows.map(([r, s]) => railPoint(r, s));
const trailSide = [
  [356.743, 76.747],
  ...line(
    [-6.356, -102.757],
    [-7.529, -94.417],
    [-8.094, -82.792],
    [-8.13, -61.72],
    [-8.169, -39.831],
    [-8.097, -22.126],
    [-8.103, -8.511],
    [-8.055, -1.372],
    [-7.612, -0.601],
    [-6.351, -0.411],
  ),
];
const shopsSide = [
  [368.787, 74.762],
  ...line(
    [6.49, -96.145],
    [6.433, -84.318],
    [6.507, -72.514],
    [6.681, -60.838],
    [6.899, -51.242],
    [7.891, -37.917],
    [9.883, -25.114],
    [11.246, -18.735],
    [11.638, -12.892],
    [11.723, -7.013],
    [11.724, -0.431],
    [7.139, -0.467],
  ),
];
export const railFences = [
  trailSide,
  shopsSide,
  line(
    [-6.052, 3.347],
    [-7.995, 3.382],
    [-8.12, 8.749],
    [-8.175, 22.63],
    [-8.408, 35.494],
    [-8.283, 43.944],
    [-7.927, 44.678],
    [-6.85, 45.279],
  ),
  line(
    [6.947, 3.401],
    [11.61, 3.441],
    [11.842, 6.553],
    [12.12, 13.128],
    [12.614, 18.886],
    [13.178, 26.295],
    [13.621, 33.737],
    [14.136, 39.693],
    [13.408, 40.944],
    [7.638, 42.293],
  ),
  line([-7.651, 74.422], [-8.061, 74.975], [-8.037, 85.117], [-7.532, 101.192]),
  line([7.828, 70.925], [9.563, 70.57], [9.375, 85.11], [9.395, 103.22]),
];
