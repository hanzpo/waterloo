import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { nrbFrame } from "./nrb-frame.ts";

// Longitudinal metres from 2814A towards the half landing of CPH 3876.
// The CPH end is skew to the glazing and cuts both ribbons at z=235.06.
const skew = 1.534198565 / 65.196188121;
const point = (s: number, q: number) => nrbFrame.point(-s, q - s * skew);
const north = 235.06;
const rise = Math.sin(-nrbFrame.angle) + skew * Math.cos(nrbFrame.angle);
const end = (q: number) => (point(0, q)[1] - north) / rise;

export function bridgeLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if ((h as number) < 2.9 || x < 352 || x > 400 || z < north || z > 284.5)
    return;
  const [u, v] = nrbFrame.local(x, z);
  const s = -u;
  if (s < 0.356 || Math.abs(v + s * skew) > 1.4) return;
  // Flat thresholds at both doors, with the crest above the grass
  // separating Ring Road and University Avenue.
  if (s <= 2) return 4.07;
  if (s < 32.8) return 4.07 + ((s - 2) * 0.083) / 30.8;
  if (s < 63.65) return 4.153 - ((s - 32.8) * 0.268) / 30.85;
  return 3.885;
}

export function bridgeWalls(walls: Walls) {
  for (const q of [-1.268, 1.268])
    walls
      .between(3.18, 6.51)
      .add(point(0.28, q), point(end(q), q), 0.089, true);

  // The three concrete fins are on the central island and two grass verges.
  // Their collision ends below the floor, leaving the crossing continuous.
  const piers = walls.between(-3.4, 2.95);
  for (const s of [17.173, 32.5, 47.7]) {
    const corners = [
      point(s - 0.384, -1.306),
      point(s + 0.384, -1.306),
      point(s + 0.384, 1.306),
      point(s - 0.384, 1.306),
    ];
    for (let i = 0; i < corners.length; i++)
      piers.add(corners[i], corners[(i + 1) % 4], 0.018, true);
  }
}
