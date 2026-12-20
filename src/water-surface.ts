import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
export const creekTime = { value: 0 };

// A streamed building may arrive after bounce() has wrapped the creek.
// Reuse the ripple effect alone so lighting is applied once per material.
export function waterSurface(source: MeshStandardMaterial) {
  const surface = source.clone();
  surface.onBeforeCompile = ripples;
  return surface;
}

// Mix the shorter wind chop with a slower counter-directional swell.
// Only the water shader samples it. No extra scene render for reflections.
export const ripples = own("ripples");
