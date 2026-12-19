import type { MeshStandardMaterial } from "three";
import { carLot, carMods, carPaints } from "./directory.ts";

export type Style = number[];

const wheels = [
  null,
  { colour: 0x0e0f11, metalness: 0.45, roughness: 0.34 },
  { colour: 0x3a3e43, metalness: 0.8, roughness: 0.3 },
  { colour: 0x7d5f35, metalness: 0.85, roughness: 0.27 },
  { colour: 0xf2f4f6, metalness: 1, roughness: 0.05 },
];
const tints = [
  null,
  { shade: 0.7, opacity: 0.55 },
  { shade: 0.45, opacity: 0.72 },
  { shade: 0.2, opacity: 0.9 },
];
const tunes = [1, 1.12, 1.25];

export const stock = (): Style => carMods.map(() => 0);

export function validStyle(style: unknown): style is Style {
  return (
    Array.isArray(style) &&
    style.length === carMods.length &&
    style.every(
      (n, i) => Number.isInteger(n) && n >= 0 && n < carMods[i].options.length,
    )
  );
}

export function paintOf(kind: string, style?: Style | null) {
  const pick = style?.[0] ?? 0;
  if (pick) return carPaints[pick - 1].colour;
  return carLot.find((car) => car.kind === kind)?.paint ?? 0x697378;
}

export const tuneOf = (style?: Style | null) => tunes[style?.[3] ?? 0] ?? 1;

// Wheels and window tint change the car's own materials. Paint is set where
// the car is drawn, because parked cars share one material.
export function fit(mat: MeshStandardMaterial, style?: Style | null) {
  if (!style) return mat;
  const wheel = wheels[style[1]],
    tint = tints[style[2]];
  if (wheel && mat.name === "alloy") {
    mat.color.set(wheel.colour);
    mat.metalness = wheel.metalness;
    mat.roughness = wheel.roughness;
  }
  if (tint && /^glass/.test(mat.name)) {
    mat.color.multiplyScalar(tint.shade);
    if (mat.transparent) mat.opacity = Math.max(mat.opacity, tint.opacity);
  }
  return mat;
}
