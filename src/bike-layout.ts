import type { Axles } from "./wheel-contact.ts";
import { smoothstep } from "./ease.ts";

// Metres in the rider's frame: ground at y = 0, +Z ahead, +X the rider's left.
export const bikeLayout: {
  ready: boolean;
  axis: number[];
  pivot: number[];
  grips: number[][];
  saddle: number[];
  crank: number[];
  pedals: number[][];
  axles: Axles;
} = {
  ready: false,
  axis: [0, 1, 0],
  pivot: [0, 0, 0],
  grips: [],
  saddle: [0, 0.9, -0.2],
  crank: [0, 0.26, 0],
  pedals: [],
  axles: { front: 0.524, rear: -0.524, radii: [0.329, 0.329], belly: 0.1 },
};

// How far beside the bike the rider's body is while a leg swings over it.
// "ride" goes from 0, standing next to it, to 1, astride.
export const besideBike = 0.42;
export const bikeOffset = (ride: number) =>
  besideBike * (1 - smoothstep((ride - 0.25) / 0.45));
