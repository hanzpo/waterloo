import type { Vector3 } from "three";
import type { Axles } from "./wheel-contact.ts";
// Metres in the glTF frame. Positive X is the rider's left, Z points ahead.
const rise = 1 / Math.hypot(1, 0.172);
export const limeLayout = {
  frontAxle: [0, 0.1524, 0.50673],
  rearAxle: [0, 0.127, -0.50673],
  axis: [0, rise, -0.172 * rise],
  maxSteer: 0.52,
  grip: [0.228, 1.111, 0.273],
  gripRadius: 0.016,
  deckHeight: 0.145,
  deckWidth: 0.16,
  mat: [-0.322, 0.12],
};
export const limeAxles: Axles = {
  front: limeLayout.frontAxle[2],
  rear: limeLayout.rearAxle[2],
  radii: [limeLayout.frontAxle[1], limeLayout.rearAxle[1]],
  belly: 0.07,
};

export function limeSteer(angle: number) {
  return Math.max(-limeLayout.maxSteer, Math.min(limeLayout.maxSteer, angle));
}

// Rotate with the raked fork. The caller supplies a mutable three.js vector
// so both hand targets can be updated each frame without temporary objects.
export function limeGrip(side: number, steer: number, target: Vector3) {
  const { frontAxle, axis, grip } = limeLayout;
  const x = side * grip[0],
    y = grip[1] - frontAxle[1],
    z = grip[2] - frontAxle[2];
  const a = limeSteer(steer),
    c = Math.cos(a),
    s = Math.sin(a);
  const dot = (axis[1] * y + axis[2] * z) * (1 - c);
  return target.set(
    x * c + (axis[1] * z - axis[2] * y) * s,
    frontAxle[1] + y * c + axis[2] * x * s + axis[1] * dot,
    frontAxle[2] + z * c - axis[1] * x * s + axis[2] * dot,
  );
}
