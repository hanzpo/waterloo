import type { Walls } from "./motion.ts";
// The upper lane behind Williams is separated from the campus walk by a
// concrete wall. The stair runs along the wall in a notch cut out of the
// upper lane. Coordinates from the Lake Erie 2018 airborne laser returns.
export const engineeringDatum = 2.195;
export const plazaDatum = 3.554;
const E = engineeringDatum,
  P = plazaDatum;
export const alleyCut = [
  [386.41, 26.02],
  [560, 26.02],
  [560, 39.64],
  [386.41, 39.64],
];
const [[west, north], , [east, south]] = alleyCut;
export const plazaStair = {
  start: 475.219,
  toe: 477.163,
  crest: 479.114,
  end: 480.937,
  depth: 1.517,
  low: 2.398,
  high: P,
  treads: 7,
};
const { start, toe, crest, end, depth, low, high } = plazaStair;
export const stairSurface = (x: number) =>
  low + (high - low) * Math.min(1, Math.max(0, (x - toe) / (crest - toe)));
const base = (x: number) => 31.581 - 0.0359 * (x - 477);
const brink = E + ((P - E) * depth) / (south - 33.14);

// [station, retaining face, lower path, upper lane, path width, verge height].
// The low point is at the drive between E6 and E7. The wall dies out west
// of the first bin. The route between the two western shops stays step free.
const profile = [
  [west, 33.14, E, E, 2.43, brink],
  [391.27, 34.76, 2.653, 2.653, 2.87, 2.87],
  [399.38, 34.43, 2.917, 2.917, 2.973, 3.074],
  [408.71, 34.055, 3.01, 3.01, 2.942, 3.156],
  [414.087, 33.842, 3.056, 3.056, 2.924, 3.218],
  [417.825, 33.731, 3.068, 3.068, 2.926, 3.314],
  [421.863, 33.523, 3.064, 3.41, 2.857, 3.476],
  [428.575, 33.267, 2.769, 3.527, 2.861, P],
  [435.81, 33.033, 2.474, P, 2.872, P],
  [444.38, 32.747, 2.193, P, 2.851, P],
  [451.33, 32.478, 2.202, P, 2.852, P],
  [461.11, 32.112, 2.296, P, 2.843, P],
  [469.452, 31.863, 2.35, P, 2.81, P],
  [start, base(start), low, P, 2.807, P],
  [toe, base(toe), low, P, 2.807, P],
  [crest, base(crest), low, P, 2.807, P],
  [end, base(end), low, P, 2.807, P],
  [488.22, 31.177, 2.369, 3.734, 2.804, 3.727],
  [497.15, 30.895, 2.338, 3.77, 2.796, 3.736],
  [504.66, 30.633, 2.401, P, 2.784, P],
  [511.91, 30.362, 2.477, 3.286, 2.601, 3.31],
  [519.407, 30.098, 2.669, 3.394, 2.176, 3.389],
  [528.331, 29.775, 3.074, P, 2.083, 3.573],
  [538.532, 29.407, 3.286, 3.716, 1.787, 3.699],
  [545.155, 29.178, 3.594, 3.594, 1.61, 3.732],
  [552.5, 29.09, 3.718, 3.718, 1.723, 3.852],
  [east, 28.25, 4.108, 4.108, 1.93, 4.177],
];
const at = (x: number, z: number, y: number): [number, number, number] => [
  x,
  y,
  z,
];
// The asphalt behind units 26–38 rises from the Engineering 6 walk.
// Keep the lower E6 landing and the two ends of its stair at their datums.
// prettier-ignore
const rearLane = new Map([
  [488.22, [E,3.783]],[497.15,[E,3.805]],[504.66,[E,3.7877]],
  [511.91,[2.31,3.771]],[519.407,[2.689,3.745]],[528.331,[3.05,3.863]],
  [538.532,[3.22,4.019]],[545.155,[3.47,4.135]],[552.5,[3.672,4.237]],
  [east,[4.108,4.438]]
]);
export const sections = profile.map(([x, z, lo, hi, width, apron]) => {
  // Once the wall ends, continue the crossfall at x=560 without a lip
  // where the narrow sidewalk joins the drive behind the pub.
  const [n, s] = rearLane.get(x) ?? [E, P];
  const point = (v: number, y: number) =>
    at(x, v, x === east ? lo + ((s - lo) * (v - z)) / (south - z) : y);
  return [
    point(north, n),
    point(z - width, lo),
    point(z, lo),
    point(z, hi),
    point(z + depth, apron),
    point(south, s),
  ];
});
function strip(x: number) {
  let i = 1;
  while (i < sections.length - 1 && x > sections[i][0][0]) i++;
  return i;
}
function lerpZ(
  x: number,
  a: [number, number, number],
  b: [number, number, number],
) {
  return a[2] + ((b[2] - a[2]) * (x - a[0])) / (b[0] - a[0]);
}
export function fenceZ(x: number) {
  const i = strip(x);
  return lerpZ(x, sections[i - 1][2], sections[i][2]);
}
export function alleyGrade(x: number, z: number) {
  if (x < west || x > east || z < north || z > south) return;
  const i = strip(x),
    A = sections[i - 1],
    B = sections[i];
  const edge = lerpZ(x, A[2], B[2]);
  if (x >= start && x <= end && z >= edge && z <= edge + depth)
    return stairSurface(x);
  const k =
    z < edge ? (z < lerpZ(x, A[1], B[1]) ? 0 : 1) : z < edge + depth ? 3 : 4;
  const a = A[k],
    b = B[k],
    c = B[k + 1],
    d = A[k + 1];
  // Both triangles share a diagonal from the upper left in plan to lower right.
  const diag = lerpZ(x, a, c);
  const slope =
    z < diag ? (c[1] - b[1]) / (c[2] - b[2]) : (d[1] - a[1]) / (d[2] - a[2]);
  return (
    a[1] + ((c[1] - a[1]) * (x - a[0])) / (c[0] - a[0]) + slope * (z - diag)
  );
}
export function alleyWalls(walls: Walls) {
  const layer = walls.between(E - 1, P + 1.3);
  for (let i = 1; i < sections.length; i++) {
    const [a, , z] = sections[i - 1][2],
      [b, , v] = sections[i][2];
    if (a < 417.825 || b > 545.155) continue;
    if (a >= start && b <= end) continue;
    layer.add([a, z], [b, v], 0.064, false);
  }
  const q = (x: number, v: number): [number, number] => [x, fenceZ(x) + v];
  layer.add(q(start, 0), q(start, depth), 0.055, false);
  layer.add(q(start, depth), q(crest, depth), 0.055, false);
  layer.add(q(toe, 0), q(end, 0), 0.044, false);
  layer.add(q(end, 0), q(end, depth), 0.055, false);
}
