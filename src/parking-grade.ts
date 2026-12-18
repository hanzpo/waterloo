import type { ParkedPose } from "./types.ts";
import { Matrix4, Quaternion, Vector3 } from "three";
import { eastGrade } from "./east-grade.ts";

const up = new Vector3(0, 1, 0);
// Fit one plane through the four tyre contacts. A single derivative at
// the centre would tip a car near a change in the asphalt crossfall.
export function axlePlane(
  x: number,
  z: number,
  a: number,
  sample: (x: number, z: number, y: number) => number | undefined = eastGrade,
  halfBase = 1.35,
  y = 0,
) {
  const s = Math.sin(a),
    c = Math.cos(a),
    halfTrack = 0.786;
  const foot = (i: number, j: number) =>
    sample(
      x + c * i * halfTrack + s * j * halfBase,
      z - s * i * halfTrack + c * j * halfBase,
      y,
    )!;
  const lf = foot(-1, 1),
    rf = foot(1, 1),
    lr = foot(-1, -1),
    rr = foot(1, -1);
  const side = (rf + rr - lf - lr) / (4 * halfTrack),
    forward = (lf + rf - lr - rr) / (4 * halfBase);
  const normal = new Vector3(
    -c * side - s * forward,
    1,
    s * side - c * forward,
  ).normalize();
  const slope = new Matrix4().makeRotationFromQuaternion(
    new Quaternion().setFromUnitVectors(up, normal),
  );
  return {
    slope,
    height: (lf + rf + lr + rr) / 4,
    grade: Math.hypot(side, forward),
    forward,
    feet: [lf, rf, lr, rr],
    warp: Math.abs(lf + rr - lr - rf) / 4,
  };
}
export function parkOnSlope(
  parking: ParkedPose[][],
  m: number,
  x: number,
  z: number,
  a: number,
  paint: number,
) {
  const { slope, height } = axlePlane(x, z, a);
  parking[m].push([x, z, a, 0.966, paint, height + 0.032, slope]);
}
