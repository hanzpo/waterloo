import { hAngle, hPoint } from "./h-grade.ts";

function shelter(
  id: number,
  u: number,
  v: number,
  y: number,
  angle: number,
  benches: number[],
  post?: number,
) {
  const [x, z] = hPoint(u, v);
  const places = benches.flatMap((a) => [a - 0.394, a + 0.394]);
  return {
    id,
    x,
    z,
    y,
    angle,
    c: Math.cos(angle),
    s: Math.sin(angle),
    places,
    post,
  };
}
const avenue = [-2.438, -0.268, 1.928];
const stops = [
  shelter(2676, 51.595, 58.884, -5.263, hAngle - 0.023, avenue, 0.629),
  shelter(
    1090,
    125.527,
    92.801,
    -4.924,
    hAngle + Math.PI - 0.024,
    avenue,
    0.629,
  ),
  shelter(2515, 52.449, -10.416, -2.799, hAngle - 0.013, [0.583]),
];

function offset(
  { x, z, c, s }: { x: number; z: number; c: number; s: number },
  u: number,
  v: number,
): [number, number] {
  return [x + c * u + s * v, z - s * u + c * v];
}
export function platformPoint(u: number, v: number, east = false) {
  return offset(stops[Number(east)], u, v);
}

// The open front of each seat faces the curb. Never pull a passenger
// through the back of the shelter or the central stanchion to sit.
export function southBench(x: number, z: number, y: number) {
  for (const stop of stops) {
    const { x: x0, z: z0, y: base, s, c, id, angle, places, post } = stop;
    if (
      Math.abs(x - x0) > 4.5 ||
      Math.abs(z - z0) > 4.5 ||
      Math.abs(y - base) > 0.16
    )
      continue;
    const front = (x - x0) * s + (z - z0) * c;
    if (front < 0.417 || front > 1.057) return;
    const along = (x - x0) * c - (z - z0) * s;
    if (post !== undefined && Math.abs(along - post) < 0.316) return;
    const i = places.findIndex((u) => Math.abs(along - u) < 0.385);
    if (i < 0) return;
    const [sx, sz] = offset(stop, places[i], -0.119);
    return {
      id: "GRT/" + id + "/" + i,
      x: sx,
      z: sz,
      y: base + 0.448,
      angle,
      approach: [x, z, y],
    };
  }
  return undefined;
}
