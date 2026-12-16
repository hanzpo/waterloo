import { engineeringDatum } from "./east-grade.ts";

// Perkins&Will plans. Stations are measured on the 2000 px drawings
// relative to the crop at (366, 440). East and south are scaled separately
// against the outside faces of the two wings. Coordinates refer to the
// walking surface. Local north differs from campus north by 1.31 degrees.
export const dx = 0.0755468,
  dz = 0.07315,
  c = 0.99974,
  s = 0.0228,
  scale = c * c + s * s;
export const rotation = Math.atan2(s, c);
export const X = (u) => 365.14 + dx * (u - 35.276);
export const Z = (v) => -75.907 + dz * (v - 6.12);
export const sitePoint = (x, z) => [
  365.14 + c * (x - 365.14) + s * (z + 32.37),
  -32.37 + c * (z + 32.37) - s * (x - 365.14),
];
export const planPoint = (x, z) => [
  365.14 + (c * (x - 365.14) - s * (z + 32.37)) / scale,
  -32.37 + (c * (z + 32.37) + s * (x - 365.14)) / scale,
];
export const station = (u, v) => sitePoint(X(u), Z(v));
export function drawing(x, z) {
  const [a, b] = planPoint(x, z);
  return [35.276 + (a - 365.14) / dx, 6.12 + (b + 75.907) / dz];
}
export const localLevels = [0.059, 4.24, 8.61, 12.98, 17.35, 21.72, 26.09];
export const levels = localLevels.map((y) => engineeringDatum + y);

// A local frame looking along the university's landscape-format sheets.
// Across the page follows +v on the older plans, down the page follows −u.
export const roomRotation = rotation - Math.PI / 2;
export function roomFrame(u0, v0, building, floor) {
  const at = (x, z) => station(u0 - z / dx, v0 + x / dz);
  const local = (u, v) => [(v - v0) * dz, (u0 - u) * dx];
  const level = levels[floor - 1];
  function door(name, a, b, angle, width, options = {}) {
    const [x, z] = at(a, b);
    return {
      building,
      name,
      x,
      z,
      y: level,
      angle: roomRotation + angle,
      width,
      clear: width - 0.106,
      kind: "engineering-room",
      storey: floor,
      internal: true,
      swing: 1,
      ...options,
    };
  }
  return { at, local, door, level };
}
