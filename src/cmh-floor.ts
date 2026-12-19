import { axes, onPlan } from "./plan.ts";
import { entries, ground, decks } from "./cmh-walls.ts";

export const millar = axes(542, 366, 0.4392);
export const garden = axes(...millar.point(33.12, 11.85), 0.20965);
export const millarFloor = 0.687;
export const millarDoors = entries.map(
  ([name, x, y, z, angle, width, head, internal]) => ({
    name,
    x,
    y,
    z,
    angle,
    width,
    head,
    internal,
    building: "CMH",
    kind: "shop",
    finish: 0xa5a29b,
  }),
);

const nearby = (x: number, z: number) =>
  x >= 515 && x <= 602 && z >= 315 && z <= 412;
const frames = [millar, garden];
export function millarLocation(x: number, z: number, y: number) {
  if (!nearby(x, z) || y > 5.44) return;
  const [u, v] = millar.local(x, z);
  if (!onPlan(u, v, ground)) return;
  if (u > 12.523 && v < 10.294) return "CMH · The Market";
  const [r, s] = garden.local(x, z);
  if (r > -10.946 && s > 2.534 && s < 25.093) return "CMH · Study lounge";
  if (u >= -1.37 && u < 7.03 && v > 33.128) return "CMH · Fitness";
  if (u < -1.37 && v > 27.69) return "CMH · Laundry";
  if (u < 7.47 && v > 21.34 && v < 27.69) return "CMH · Study room";
  if (u < 4.74 && v < -1.29 && v > -17.8) return "CMH · Games room";
  return "Claudette Millar Hall";
}

const circuits = frames.map((_, i) => decks.filter(([frame]) => frame === i));
export function millarLevel(x: number, z: number) {
  if (!nearby(x, z)) return;
  for (let i = 0; i < frames.length; i++) {
    const [u, v] = frames[i].local(x, z);
    if (i === 0 && onPlan(u, v, ground)) return millarFloor;
    for (const [, l, n, r, s, a, b, along] of circuits[i]) {
      if (u < l || u > r || v < n || v > s) continue;
      if (a === b) return a;
      return a + (b - a) * (along ? (v - n) / (s - n) : (u - l) / (r - l));
    }
    if (i === 1 && u >= 6.071 && v >= 10.17) {
      // Radius at the very edge of each chord, including the small flat
      // between adjacent arcs. Ease the short rises over half a stride.
      const dx = u - 6.071,
        dz = v - 10.17;
      const phase = Math.PI / 36;
      const r =
        (Math.hypot(dx, dz) *
          Math.cos((Math.atan2(dz, dx) % phase) - phase / 2)) /
        Math.cos(phase / 2);
      if (r <= 14.764) {
        let h = millarFloor;
        for (let j = 0; j < 3; j++)
          h -= 0.161 * Math.max(0, Math.min(1, (r - 9.25 - j * 1.76) / 0.468));
        // The last riser drops directly to the lawn at the outside chord.
        return h - 0.204 * Math.max(0, (r - 14.244) / 0.52);
      }
    }
  }
  return undefined;
}
