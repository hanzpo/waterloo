import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { villageGrid } from "./clv-survey.ts";

// These stations straddle the seam between campus and the streamed city.
// The two lawns meet the same level outer ring.
export const lakeWest = -1600,
  lakeNorth = -1000,
  lakeEast = -1000,
  lakeSouth = -400,
  lakeStep = 8;

export function lakeGrade(x: number, z: number) {
  if (x < lakeWest || x > lakeEast || z < lakeNorth || z > lakeSouth) return;
  const sx = (x - lakeWest) / lakeStep,
    sz = (z - lakeNorth) / lakeStep;
  const i = Math.min(Math.floor(sx), villageGrid[0].length - 2),
    j = Math.min(Math.floor(sz), villageGrid.length - 2);
  const a = villageGrid[j],
    b = villageGrid[j + 1],
    u = sx - i,
    v = sz - j;
  return (
    (a[i] * (1 - Math.max(u, v)) +
      b[i + 1] * Math.min(u, v) +
      (u > v ? a[i + 1] * (u - v) : b[i] * (v - u))) /
    1000
  );
}

export function lakeGround(b: Build, grass: MeshStandardMaterial) {
  for (let j = 0; j < villageGrid.length - 1; j++) {
    const a = villageGrid[j],
      c = villageGrid[j + 1];
    const z = lakeNorth + j * lakeStep,
      v = z + lakeStep;
    for (let i = 0; i < a.length - 1; i++) {
      const x = lakeWest + i * lakeStep,
        u = x + lakeStep;
      const ring = [
        [x, a[i] / 1000 - 0.018, z],
        [u, a[i + 1] / 1000 - 0.018, z],
        [u, c[i + 1] / 1000 - 0.018, v],
        [x, c[i] / 1000 - 0.018, v],
      ];
      b.face(
        ring,
        grass,
        ring.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
}
