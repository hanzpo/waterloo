import type { Point } from "./types.ts";
import { axes } from "./plan.ts";
import { footprints } from "./ech-plan.ts";

// Ground floor scale bar and the west corner below the Fine Arts windows.
// The east wing faces Phillip. Its second floor opens directly to that street.
export const echScale = 0.09754;
export const echFrame = axes(460.18, -44.586, 0.03165);
export const echPoint = (u: number, v: number) =>
  echFrame.point((u - 337) * echScale, (v - 837) * echScale);
export function echLocal(x: number, z: number): [number, number] {
  const [u, v] = echFrame.local(x, z);
  return [337 + u / echScale, 837 + v / echScale];
}

// Subtract convex cells of the L-shaped foundation from the existing
// graded triangles. The return against Phillip is nearly a storey deep.
export const echCuts = footprints[0][1].map(
  ([l, n, r, s]): [Point, Point, Point, Point] => [
    echPoint(l, n),
    echPoint(r, n),
    echPoint(r, s),
    echPoint(l, s),
  ],
);
