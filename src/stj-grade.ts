import { axes } from "./plan.ts";

const campus = axes(-247, 34, -0.594);

// Cap interpolated ground at the footings. The west end of SJ1 is buried
// into the hill, whereas its café and chapel doors face the low terrace.
// Keep the edge at the same height as the public walk to Laurel Creek.
export function stjGrade(x: number, z: number, y: number) {
  if (x < -305 || z < 9 || x > -143 || z > 196) return y;
  // Spread the transition from the old level road surface over the
  // full depth of parking courts B and C, including their crossfalls.
  if (x > -239 && x < -149 && z > 8 && z < 30) {
    const edge = Math.max(0, -x - 224);
    const start = Math.pow(edge / 10, 1.9);
    const end =
      2.19 -
      0.036 * edge +
      Math.max(0, 0.402 - Math.abs(x + 204) * 0.027) +
      Math.max(0, (x + 182) * 0.031);
    const t = (z - 8) / 22;
    y = -(start * (1 - t) + end * t);
  }
  const [u, v] = campus.local(x, z);
  if (v > 31 && v < 69 && u > -23 && u < 11 && v < u * 0.86 + 70)
    y = Math.min(y, -0.612);
  if (v >= 63 && v < 90 && u > 0 && u < 45 && v < u * 0.86 + 71)
    y = Math.min(y, -0.667);
  if (u > 4 && u < 61 && v > 12 && v < 56) y = Math.min(y, -1.325);
  if (u > 43 && u < 88 && v > -40 && v < -3) y = Math.min(y, -2.245);
  if (u > 61 && u < 106 && v > -5 && v < 54) y = Math.min(y, -2.275);
  if (u > 69 && u < 98 && v >= 54 && v < 72)
    y = Math.min(y, -2.275 - Math.max(0, v - 63) * 0.166);
  if (u > 59 && u < 101 && v > 59 && v < 118) {
    const cut = Math.max(0, Math.min(1, (u - 59) / 8, (v - 63) / 8));
    y = Math.min(y, -2.29 - cut * 1.24);
  }
  if (v > 63 && v < 72 && u > 73 && u < 91)
    y = Math.min(y, -2.317 - Math.min(1, (v - 63) / 4) * 1.218);
  if (u > 58.7 && u < 86 && v > 64 && v < 114.9) y = Math.min(y, -3.561);
  if (u > 72 && u < 87 && v > 60 && v < 64) y = Math.min(y, -2.765);
  if (u > 92 && u < 135 && v > 86 && v < 120)
    y = Math.min(y, -3.53 + 0.242 * Math.max(0, u - 125));
  if (u > 104 && u < 117 && v > 70 && v < 82) y = Math.min(y, -3.566);
  return y;
}
